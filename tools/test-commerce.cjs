'use strict';
// Run node tools/test-commerce.cjs. Offline fixtures only.
const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { commerceLab } = require('./commerce_lab.cjs');

// Use the existing trusted checkout's collection catalog and trial logic.
// The isolated decoration is deliberately absent from the public store.
const html = readFileSync(path.join(__dirname, '../play/index.html'), 'utf8');
const start = html.indexOf('function collectionCore(');
const end = html.indexOf('const COLLECTION_SAVE_KEY', start);
assert(start > 0 && end > start);
const core = Function(html.slice(start, end) + '\nreturn collectionCore([])')();
const catalog = core.catalog.filter(p => p.mock).map(({ id }) => ({ id }));
const decoration = 'lab-decoration-only';
catalog.push({ id: decoration, giftOnly: true });

function fixture() {
  const events = new Map();
  let allowed = true;
  const open = () => commerceLab({ catalog, accounts: ['A', 'B', 'C'],
    lookup: id => events.get(id),
    giftAllowed: (a, b) => allowed && a === 'A' && b === 'B' });
  const ledger = open();
  function send(id, action, changes = {}) {
    events.set(id, { environment: 'offline-test', order: 'one', buyer: 'A',
      owner: 'A', product: 'starter', id, action, ...changes });
    return ledger.apply(id);
  }
  return { ...ledger, send, open, block() { allowed = false; } };
}

test('actual trial catalog rejects non-trial items and repeated grants', () => {
  const tokens = core.state.tokens;
  for (const p of core.catalog) {
    assert.equal(core.mockBuy(p.id), p.mock);
    assert.equal(core.mockBuy(p.id), false);
  }
  assert.equal(core.state.receipts.length, catalog.length - 1);
  assert.equal(core.state.tokens, tokens);
  assert(!core.catalog.some(p => p.id === decoration));
});

test('unknown, live, unsupported and unlinked account events grant nothing', () => {
  const x = fixture();
  assert.throws(() => x.apply('missing'), /unverified/);
  for (const change of [{ environment: 'live' }, { product: 'diamonds' },
    { buyer: 'guest' }, { owner: 'guest' }, { product: 'speed' }]) {
    assert.throws(() => x.send('e', 'paid', change));
  }
  assert.deepEqual(x.restore('A'), []);
  assert.throws(() => x.restore('guest'), /account/);
});

test('pending, retry, journal replay and overlapping reservations', () => {
  const x = fixture();
  x.send('p', 'pending');
  assert.deepEqual(x.restore('A'), []);
  assert.throws(() => x.send('other', 'pending', { order: 'two' }), /duplicate/);
  x.send('g', 'paid');
  assert.throws(() => x.send('other', 'paid', { order: 'two' }), /duplicate/);
  assert.throws(() => x.send('new-event', 'paid'), /transition/);
  const fresh = x.open();
  for (const id of ['p','g','p','g']) fresh.apply(id);
  for (const client of [x, fresh]) {
    const list = client.restore('A');
    list.push('growth');
    assert.deepEqual(client.restore('A'), ['starter']);
    assert.deepEqual(client.restore('B'), []);
  }
});

test('same event or order cannot change account, item or buyer', () => {
  const x = fixture();
  x.send('p', 'pending');
  assert.throws(() => x.send('p', 'pending', { product: 'growth' }), /event identity/);
  for (const edit of [{ buyer: 'B', owner: 'B' }, { product: 'growth' }, { owner: 'B' }])
    assert.throws(() => x.send('g', 'paid', edit), /order identity/);
  x.send('g', 'paid');
  assert.throws(() => x.send('g2', 'paid', { order:'two', owner:'B' }), /transfer/);
  assert.deepEqual(x.restore('B'), []);
});

test('cancellation, refund, revocation and delayed notices cannot revive an order', () => {
  for (const terminal of ['canceled','refunded','revoked']) {
    const x = fixture();
    x.send('p', 'pending');
    if (terminal !== 'canceled') x.send('g', 'paid');
    x.send('t', terminal);
    assert.equal(x.apply('t'), 'duplicate');
    if (terminal !== 'canceled') assert.equal(x.apply('g'), 'duplicate');
    assert.throws(() => x.send('late', 'paid'), /transition/);
    assert.deepEqual(x.restore('A'), []);
    x.send('new', 'paid', { order: 'new' });
    x.apply('t');
    assert.deepEqual(x.restore('A'), ['starter']);
    const y = fixture();
    y.send('t', terminal);
    assert.throws(() => y.send('g', 'paid'), /transition/);
  }
});

const gift = { product: decoration, owner: 'B', confirmedRecipient: 'B' };
test('only a confirmed eligible recipient can claim once and refund removes their item', () => {
  const x = fixture();
  for (const edit of [{ owner:'A' }, { confirmedRecipient:'C' },
    { owner:'C', confirmedRecipient:'C' }])
    assert.throws(() => x.send('invalid', 'pending', { ...gift, ...edit }));
  x.send('p', 'pending', gift);
  assert.throws(() => x.send('notyet', 'claim', { ...gift, actor:'B' }), /claimable/);
  x.send('g', 'paid', gift);
  assert.deepEqual(x.restore('B'), []);
  assert.throws(() => x.send('fake', 'claim', { ...gift, actor:'C' }), /authorized/);
  x.send('claim', 'claim', { ...gift, actor:'B' });
  assert.equal(x.apply('claim'), 'duplicate');
  assert.throws(() => x.send('claim', 'claim', { ...gift, actor:'C' }), /event identity/);
  assert.throws(() => x.send('again', 'claim', { ...gift, actor:'B' }), /claimable/);
  assert.deepEqual(x.restore('A'), []);
  assert.deepEqual(x.restore('B'), [decoration]);
  x.block();
  x.send('r', 'refunded', gift);
  assert.deepEqual(x.restore('B'), []);
});

test('a newly blocked account cannot claim; revocation remains available', () => {
  const x = fixture();
  x.send('g', 'paid', gift);
  x.block();
  assert.throws(() => x.send('claim', 'claim', { ...gift, actor:'B' }), /authorized/);
  x.send('r', 'revoked', gift);
  assert.deepEqual(x.restore('B'), []);
});
