const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const source = fs.readFileSync(process.argv[2] || 'hall.js', 'utf8');
function setup(lowfx = false) {
  let nextId = 1, now = 0, draws = 0, releases = 0;
  const pending = new Map(), images = [];
  const context2d = { clearRect() {}, drawImage() { draws++; }, save() {}, restore() {} };
  const cv = { width: 640, height: 560, isConnected: true, getContext: () => context2d };
  class Image {
    constructor() { this.complete = false; this.naturalWidth = 0; images.push(this); }
    set src(v) { this.url = v; }
    get src() { return this.url; }
    removeAttribute() { this.url = ''; releases++; }
    load() { this.complete = true; this.naturalWidth = this.naturalHeight = 1024; if(this.onload) this.onload(); }
    fail() { this.complete = true; this.naturalWidth = 0; if(this.onerror) this.onerror(); }
  }
  const box = vm.createContext({
    console, Map, Set, Image, __cv: cv,
    M: {lowfx, fav: [], un: [], found: [], hallF: {q:'',g:-1,own:'all',fav:0}},
    U: {u23: {sks: []}, u59: {sks: []}}, UD: [], GN: [], GC: [], HID: 8,
    IM: {}, window: {}, av: v => v, performance: {now: () => now},
    requestAnimationFrame(fn) {const id = nextId++; pending.set(id,fn); return id;},
    cancelAnimationFrame(id) {pending.delete(id);},
    document: {getElementById: () => null, querySelectorAll: () => [], querySelector: () => null},
    show() {}, bind() {}, slot() {}, ucv() {}, setTimeout() {},
  });
  vm.runInContext(source, box);
  const viewer = vm.runInContext('hallViewer(__cv)', box);
  function step(ms = 16.6667) {now += ms; const batch = [...pending.values()]; pending.clear(); batch.forEach(fn => fn(now));}
  return {box, viewer, cv, images, step, pending, get draws(){return draws;}, get releases(){return releases;}};
}
const cases = [
 ['static art stops repainting after it loads', () => {
   const h = setup(); h.viewer.show('u23','art'); h.step(); h.images[0].load(); h.step();
   assert.equal(h.draws,1); assert.equal(h.pending.size,0);
   h.step(); assert.equal(h.draws,1);
 }],
 ['static art waits for image completion without a polling loop', () => {
   const h = setup(); h.viewer.show('u23','art'); h.step(); assert.equal(h.pending.size,0);
   h.images[0].load(); assert.equal(h.pending.size,1); h.step(); assert.equal(h.draws,1);
 }],
 ['failed static image does not keep an animation loop alive', () => {
   const h = setup(); h.viewer.show('u23','art'); h.step(); h.images[0].fail(); h.step();
   assert.equal(h.pending.size,0); assert.equal(h.draws,0);
 }],
 ['normal idle retains exactly one loop and clears references on exit', () => {
   const h = setup(); h.viewer.show('u23','idle'); h.step(); h.images[0].load(); h.step();
   assert.equal(h.pending.size,1); const before = h.draws; h.step(); assert.equal(h.draws,before+1);
   h.viewer.clear(); assert.equal(h.pending.size,0); assert.equal(h.viewer.refs(),0);
 }],
 ['low-effects idle is static but still loads the artwork', () => {
   const h = setup(true); h.viewer.show('u23','idle'); h.step(); h.images[0].load(); h.step();
   assert.equal(h.draws,1); assert.equal(h.pending.size,0);
 }],
 ['detached animated canvas releases the loop and images', () => {
   const h = setup(); h.viewer.show('u23','idle'); h.step(); h.images[0].load(); h.step();
   h.cv.isConnected = false; h.step(); assert.equal(h.pending.size,0); assert.equal(h.viewer.refs(),0);
   assert.ok(h.releases > 0);
 }],
 ['late image completion cannot restart a cleared viewer', () => {
   const h = setup(); h.viewer.show('u23','art'); h.step(); const old = h.images[0];
   h.viewer.clear(); old.load(); h.step(); assert.equal(h.pending.size,0); assert.equal(h.draws,0);
 }],
 ['switching units ignores the previous image completion', () => {
   const h = setup(); h.viewer.show('u23','art'); h.step(); const old = h.images[0];
   h.viewer.show('u59','art'); h.step(); const current = h.images[1]; old.load();
   assert.equal(h.pending.size,0); current.load(); h.step(); assert.equal(h.draws,1); assert.equal(h.viewer.refs(),1);
 }],
 ['empty hall filter closes the previous viewer', () => {
   const h = setup(); h.viewer.show('u23','idle'); h.step(); h.box.__viewer = h.viewer;
   vm.runInContext('HV=__viewer; hallPanel()', h.box);
   assert.equal(h.pending.size,0); assert.equal(h.viewer.refs(),0); assert.equal(vm.runInContext('HV',h.box),null);
 }],
];
let failures = 0;
for (const [name, run] of cases) {
  try {run(); console.log('PASS '+name);} catch(e) {failures++; console.log('FAIL '+name+' — '+e.message);}
}
console.log(JSON.stringify({tests:cases.length,passed:cases.length-failures,failed:failures}));
process.exitCode = failures ? 1 : 0;
