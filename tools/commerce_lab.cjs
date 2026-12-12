'use strict';
// In-memory nonconsumable rights model, strictly for synthetic fixtures.
// No provider, account service, combat inventory, disk or game save access.
// The event lookup stands in for a verified server journal. It does NOT
// authenticate real receipts. Only event IDs cross the simulated client boundary.
const assert = require('node:assert/strict');

const terminal = new Set(['canceled', 'refunded', 'revoked']);
const transitions = {
  pending: ['paid', ...terminal],
  paid: ['refunded', 'revoked']
};

function commerceLab({ catalog, accounts, lookup, giftAllowed = () => false }) {
  const products = new Map();
  for (const { id, giftOnly = false } of catalog) {
    assert(typeof id === 'string' && id && !products.has(id), 'invalid catalog');
    products.set(id, { giftOnly });
  }
  const people = new Set(accounts);
  const orders = new Map(), seen = new Map();

  // Keep the order as the single source of truth. Never apply additive
  // inventory deltas on retries, reconnection, or login on a second device.
  function restore(account) {
    assert(people.has(account), 'unknown account');
    return [...orders.values()].filter(o => o.owner === account &&
      o.status === 'paid' && (o.buyer === account || o.claimed))
      .map(o => o.product).sort();
  }

  function apply(eventId) {
    const event = lookup(eventId);
    assert(event && typeof eventId === 'string' && eventId &&
      event.id === eventId && event.environment === 'offline-test', 'unverified event');
    const { order, buyer, owner, product, action } = event;
    assert(typeof order === 'string' && order && people.has(buyer) &&
      people.has(owner) && products.has(product), 'unknown order, account or item');
    const key = JSON.stringify([order, buyer, owner, product, action,
      event.actor, event.confirmedRecipient]);
    if (seen.has(eventId)) {
      assert.equal(seen.get(eventId), key, 'event identity changed');
      return 'duplicate';
    }
    const current = orders.get(order);
    if (current) {
      assert(current.owner === owner && current.buyer === buyer &&
        current.product === product, 'order identity changed');
    }
    const gift = products.get(product).giftOnly;
    assert(gift ? owner !== buyer : owner === buyer, 'transfer prohibited');

    if (action === 'claim') {
      assert(gift && current?.status === 'paid' && !current.claimed, 'not claimable');
      assert(event.actor === owner && giftAllowed(buyer, owner), 'recipient not authorized');
      current.claimed = true;
    } else {
      // A terminal notice arriving first must block delayed grants forever.
      if (!current) {
        assert(action === 'pending' || action === 'paid' || terminal.has(action), 'bad state');
        if (!terminal.has(action)) {
          if (gift) assert(event.confirmedRecipient === owner &&
            giftAllowed(buyer, owner), 'recipient not confirmed');
          for (const o of orders.values()) {
            assert(o.owner !== owner || o.product !== product || terminal.has(o.status),
              'duplicate right or reservation');
          }
        }
      } else {
        assert(transitions[current.status]?.includes(action), 'invalid transition');
        if (gift && action === 'paid') assert(giftAllowed(buyer, owner), 'gift blocked');
      }
      orders.set(order, { owner, buyer, product, status: action, claimed: false });
    }
    seen.set(eventId, key);
    return 'accepted';
  }
  return { apply, restore };
}
module.exports = { commerceLab };
