'use strict';

// Independently authored reference experiment. This is not a game patch.
// Every clock is an integer combat tick. The caller supplies resolved hit facts.
class WeatherPressure {
  constructor(options = {}) {
    this.cfg = { cols: 6, rows: 4, tickHz: 30, charges: 6, windowTicks: 60,
      damageMultiplier: 1.25, extraPush: 20, ccWindowTicks: 60, ccBudget: 40,
      maxActors: 30, maxTargets: 512, maxAttacks: 4096, maxCasts: 256,
      ...options };
    this.runId = options.runId || 'reference-run';
    this.simulationEpoch = options.simulationEpoch ?? 1;
    this.tick = 0;
    this.paused = false;
    this.actorHighWater = 0;
    this.targetHighWater = 0;
    this.attackHighWater = 0;
    this.castHighWater = 0;
    this.actors = new Map();
    this.targets = new Map();
    this.attacks = new Map();
    this.casts = new Map();
    this.pressure = new Map();
    this.cc = new Map();
    if (!['cols','rows','tickHz','charges','windowTicks','ccWindowTicks','maxActors','maxTargets','maxAttacks','maxCasts']
          .every(k => Number.isSafeInteger(this.cfg[k]) && this.cfg[k] > 0) ||
        !['damageMultiplier','extraPush','ccBudget'].every(k => Number.isFinite(this.cfg[k]) && this.cfg[k] >= 0) ||
        !Number.isSafeInteger(this.simulationEpoch) || this.simulationEpoch < 1)
      throw new Error('invalid-reference-config');
  }
  static legacyAdjacent(receiverAnchor, sourceAnchor, cols) {
    if (receiverAnchor === sourceAnchor) return false;
    return Math.abs(receiverAnchor % cols - sourceAnchor % cols) <= 1 &&
      Math.abs(Math.floor(receiverAnchor / cols) - Math.floor(sourceAnchor / cols)) <= 1;
  }
  scope(runId, simulationEpoch) { return runId === this.runId && simulationEpoch === this.simulationEpoch; }
  addActor(actor) {
    const a = { width: 1, height: 1, temporary: false, ...actor };
    if (!Number.isSafeInteger(a.id) || a.id <= this.actorHighWater) throw new Error('actor-id-reuse');
    if (this.actors.size >= this.cfg.maxActors) throw new Error('actor-budget');
    this.validatePlacement(a, null);
    this.actorHighWater = a.id;
    this.actors.set(a.id, a);
    if (a.unitId === 'u59') this.pressure.set(a.id, []);
  }
  validatePlacement(a, ignoreId) {
    const { cols, rows } = this.cfg;
    if (![a.anchor, a.width, a.height].every(Number.isInteger) || a.anchor < 0 ||
        a.width < 1 || a.height < 1 || a.anchor % cols + a.width > cols ||
        Math.floor(a.anchor / cols) + a.height > rows) throw new Error('illegal-footprint');
    const cells = new Set();
    for (let y = 0; y < a.height; y++) for (let x = 0; x < a.width; x++) cells.add(a.anchor + y * cols + x);
    for (const b of this.actors.values()) {
      if (b.id === ignoreId) continue;
      for (let y = 0; y < b.height; y++) for (let x = 0; x < b.width; x++)
        if (cells.has(b.anchor + y * cols + x)) throw new Error('overlapping-footprint');
    }
  }
  moveActor(id, anchor) {
    const a = this.actors.get(id); if (!a) throw new Error('missing-actor');
    const next = { ...a, anchor }; this.validatePlacement(next, id); this.actors.set(id, next);
  }
  removeActor(id) { this.actors.delete(id); this.pressure.delete(id); }
  addTarget(t) {
    if (!Number.isSafeInteger(t.id) || t.id <= this.targetHighWater) throw new Error('target-id-reuse');
    if (this.targets.size >= this.cfg.maxTargets) throw new Error('target-budget');
    if ('position' in t && (!Number.isFinite(t.position) || t.position < 0)) throw new Error('invalid-target-position');
    this.targetHighWater = t.id;
    this.targets.set(t.id, { boss: false, alive: true, position: 1000, ...t });
  }
  removeTarget(id) { this.targets.delete(id); this.cc.delete(id); }
  updateTarget(id, delta) {
    const t = this.targets.get(id); if (!t) throw new Error('missing-target');
    if ('id' in delta || 'boss' in delta) throw new Error('target-identity-immutable');
    if ('position' in delta && (!Number.isFinite(delta.position) || delta.position < 0)) throw new Error('invalid-target-position');
    Object.assign(t, delta);
  }
  advanceTo(tick) {
    if (!Number.isSafeInteger(tick) || tick < this.tick) throw new Error('nonmonotone-combat-time');
    if (this.paused) return this.tick;
    this.tick = tick;
    for (const [id, q] of this.pressure) this.pressure.set(id, q.filter(t => t > tick - this.cfg.windowTicks));
    for (const [id, q] of this.cc) {
      const live = q.filter(e => e.tick > tick - this.cfg.ccWindowTicks);
      if (live.length) this.cc.set(id, live); else this.cc.delete(id);
    }
    return this.tick;
  }
  launch({ runId = this.runId, simulationEpoch = this.simulationEpoch, seq, sourceId, kind = 'normal' }) {
    if (!this.scope(runId, simulationEpoch)) return { accepted: false, reason: 'wrong-gameplay-scope' };
    if (this.paused) return { accepted: false, reason: 'paused-retry-on-combat-resume' };
    if (!Number.isSafeInteger(seq) || seq <= this.attackHighWater) return { accepted: false, reason: 'old-attack' };
    const source = this.actors.get(sourceId);
    if (!source) return { accepted: false, reason: 'missing-source' };
    if (kind !== 'normal' || source.temporary || source.ownerKind === 'pet') {
      this.attackHighWater = seq;
      return { accepted: false, reason: 'ineligible-kind' };
    }
    const recipients = [...this.actors.values()].filter(a => a.unitId === 'u59' && a.id !== sourceId &&
      WeatherPressure.legacyAdjacent(a.anchor, source.anchor, this.cfg.cols)).map(a => a.id);
    if (!recipients.length) { this.attackHighWater = seq; return { accepted: false, reason: 'no-recipient' }; }
    if (this.attacks.size >= this.cfg.maxAttacks) throw new Error('attack-budget-no-silent-drop');
    this.attackHighWater = seq;
    this.attacks.set(seq, { sourceId, recipients, credited: new Set() });
    return { accepted: true, recipients: recipients.slice() };
  }
  hit({ runId = this.runId, simulationEpoch = this.simulationEpoch, seq, targetWasAlive = true, hpDamage = 0, shieldDamage = 0 }) {
    if (!this.scope(runId, simulationEpoch)) return { credited: [], reason: 'wrong-gameplay-scope' };
    if (this.paused) return { credited: [], reason: 'paused-retry-on-combat-resume' };
    const a = this.attacks.get(seq);
    if (!a) return { credited: [], reason: 'unknown-or-retired-attack' };
    // Positive shield absorption is a hit even if HP is unchanged. Kills count.
    if (!targetWasAlive || !Number.isFinite(hpDamage) || !Number.isFinite(shieldDamage) ||
        hpDamage < 0 || shieldDamage < 0 || hpDamage + shieldDamage <= 0)
      return { credited: [], reason: 'no-applied-damage' };
    const credited = [];
    for (const id of a.recipients) {
      if (!this.actors.has(id) || !this.pressure.has(id) || a.credited.has(id)) continue;
      a.credited.add(id);
      const q = this.pressure.get(id);
      q.push(this.tick);
      if (q.length > this.cfg.charges) q.shift();
      credited.push(id);
    }
    return { credited };
  }
  retireAttack(seq) { this.attacks.delete(seq); }
  commitSignature({ runId = this.runId, simulationEpoch = this.simulationEpoch, seq, casterId, targets }) {
    if (!this.scope(runId, simulationEpoch)) return { committed: false, reason: 'wrong-gameplay-scope' };
    if (this.paused) return { committed: false, reason: 'paused-retry-on-combat-resume' };
    if (!Number.isSafeInteger(seq) || seq <= this.castHighWater) return { committed: false, reason: 'old-cast' };
    const caster = this.actors.get(casterId);
    if (!caster || caster.unitId !== 'u59') return { committed: false, reason: 'invalid-caster' };
    const valid = [...new Set(targets)].filter(id => this.targets.get(id)?.alive).slice(0, 8);
    if (!valid.length) { this.castHighWater = seq; return { committed: false, reason: 'empty-target' }; }
    if (this.casts.size >= this.cfg.maxCasts) throw new Error('cast-budget-no-consumption');
    const q = this.pressure.get(casterId).filter(t => t > this.tick - this.cfg.windowTicks);
    const enhanced = q.length === this.cfg.charges;
    this.castHighWater = seq;
    this.pressure.set(casterId, enhanced ? [] : q);
    this.casts.set(seq, { casterId, targets: valid, enhanced, resolved: new Set() });
    return { committed: true, enhanced, damageMultiplier: enhanced ? this.cfg.damageMultiplier : 1 };
  }
  resolveSignatureHit({ runId = this.runId, simulationEpoch = this.simulationEpoch, seq, targetId }) {
    if (!this.scope(runId, simulationEpoch)) return { extraPush: 0, reason: 'wrong-gameplay-scope' };
    if (this.paused) return { extraPush: 0, reason: 'paused-retry-on-combat-resume' };
    const cast = this.casts.get(seq), target = this.targets.get(targetId);
    if (!cast || !target || !cast.targets.includes(targetId) || cast.resolved.has(targetId))
      return { extraPush: 0, reason: 'unknown-or-duplicate-hit' };
    cast.resolved.add(targetId);
    const multiplier = cast.enhanced ? this.cfg.damageMultiplier : 1;
    if (!cast.enhanced || target.boss || !target.alive) return { extraPush: 0, damageMultiplier: multiplier };
    const log = (this.cc.get(targetId) || []).filter(e => e.tick > this.tick - this.cfg.ccWindowTicks);
    const available = Math.max(0, this.cfg.ccBudget - log.reduce((s, e) => s + e.distance, 0));
    // target.position is the real post-damage, post-legacy-push position.
    const applied = Math.min(this.cfg.extraPush, available, Math.max(0, target.position));
    if (applied > 0) {
      target.position -= applied;
      // Aggregate one entry per combat tick: arbitrarily small clamped pushes
      // cannot grow this ledger beyond ccWindowTicks entries per target.
      if (log.length && log[log.length - 1].tick === this.tick) log[log.length - 1].distance += applied;
      else log.push({ tick: this.tick, distance: applied });
      this.cc.set(targetId, log);
    }
    return { extraPush: applied, damageMultiplier: multiplier };
  }
  retireCast(seq) { this.casts.delete(seq); }
  capture() {
    const serialMap = (m, convert = x => x) => [...m].map(([k, v]) => [k, convert(v)]);
    return { schema: 1, cfg: { ...this.cfg }, runId: this.runId, simulationEpoch: this.simulationEpoch, tick: this.tick, paused: this.paused,
      actorHighWater: this.actorHighWater, targetHighWater: this.targetHighWater,
      attackHighWater: this.attackHighWater, castHighWater: this.castHighWater,
      actors: serialMap(this.actors, a => ({ ...a })), targets: serialMap(this.targets, t => ({ ...t })),
      pressure: serialMap(this.pressure, a => a.slice()), cc: serialMap(this.cc, a => a.map(e => ({ ...e }))),
      attacks: serialMap(this.attacks, a => ({ ...a, recipients: a.recipients.slice(), credited: [...a.credited] })),
      casts: serialMap(this.casts, c => ({ ...c, targets: c.targets.slice(), resolved: [...c.resolved] })) };
  }
  static restore(raw) {
    const s = JSON.parse(JSON.stringify(raw));
    if (s.schema !== 1) throw new Error('unsupported-checkpoint-preserve-original');
    if (!Number.isSafeInteger(s.simulationEpoch) || s.simulationEpoch < 1) throw new Error('invalid-simulation-epoch');
    const m = new WeatherPressure(s.cfg);
    Object.assign(m, { runId: s.runId, simulationEpoch: s.simulationEpoch, tick: s.tick, paused: s.paused,
      actorHighWater: s.actorHighWater, targetHighWater: s.targetHighWater,
      attackHighWater: s.attackHighWater, castHighWater: s.castHighWater });
    for (const name of ['actors','targets','pressure','cc','attacks','casts']) m[name] = new Map(s[name]);
    for (const a of m.attacks.values()) a.credited = new Set(a.credited);
    for (const c of m.casts.values()) c.resolved = new Set(c.resolved);
    if (m.actors.size > m.cfg.maxActors || m.targets.size > m.cfg.maxTargets ||
        m.attacks.size > m.cfg.maxAttacks || m.casts.size > m.cfg.maxCasts) throw new Error('checkpoint-budget');
    for (const [id, q] of m.pressure) if (m.actors.get(id)?.unitId !== 'u59' || q.length > m.cfg.charges ||
        q.some(t => !Number.isSafeInteger(t) || t > m.tick)) throw new Error('checkpoint-pressure');
    return m;
  }
}

module.exports = { WeatherPressure };
