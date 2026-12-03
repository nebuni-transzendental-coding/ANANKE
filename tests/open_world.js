// ANANKE - F4, open world. Runs the predictions W1-W4 and the negative controls
// NC1-NC2 in OPEN_WORLD.md.
//
//     node tests/open_world.js
//
// Changes nothing in src/. W1, W3 and W4 use the real Bus; W2 uses a transport
// that keeps the one promise Decision C asks of every transport - it stamps the
// sender - and otherwise delays, reorders and drops.

'use strict';

const { Context } = require('../src/vm.js');
const { Bus } = require('../src/bus.js');
const { assemble } = require('../src/assembler.js');

// ---- seeded randomness ------------------------------------------------------
function rng(seed) {
    return function () {
        seed = (seed + 0x6D2B79F5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}
const pick = (r, xs) => xs[Math.floor(r() * xs.length)];

// ---- tracing ----------------------------------------------------------------
// Records what happened, so the invariants can be checked against the record and
// not against the machine's own state.
class Traced extends Context {
    constructor(program, opts, trace, bus) {
        super(program, opts);
        this.trace = trace;
        this.busLog = bus.log;
    }
    opAttest(ins) {
        const offer = this.incomingOffers[0];
        const st = super.opAttest(ins);
        if (offer && st === 'running') {
            this.trace.attests.push({ by: this.name, from: offer.from, offerId: offer.offerId,
                                      n: offer.n, t: this.trace.clock++ });
        }
        return st;
    }
    opSeal(ins) {
        const top = this.top();
        const st = super.opSeal(ins);
        if (st === 'running' && top && top.kind === 'potential') {
            this.trace.seals.push({ c: this.name, peer: this.peer, offerId: top.offerId, n: top.n,
                                    t: this.trace.clock++, logLen: this.busLog.length });
        }
        return st;
    }
}

// NC1 only: Decision D's peer binding removed. Needs the endpoint, which vm.js keeps
// out of reach - so the harness captures it at connect time. A planted fault.
class NoBinding extends Traced {
    drain() {
        const ep = this.trace.captured.get(this.name);
        let msg;
        while ((msg = ep.poll()) !== null) {
            if (msg.from === this.name) continue;
            if (msg.type === 'offer') this.incomingOffers.push(msg);
            else if (msg.type === 'attestation') this.attestations.add(msg.offerId);  // no peer check
        }
    }
}

function capturing(bus, trace) {
    return { log: bus.log, connect(name) { const ep = bus.connect(name); trace.captured.set(name, ep); return ep; } };
}

// ---- a transport that stamps and nothing more (W2) ----------------------------
class LossyBus {
    constructor(r) {
        const inboxes = new Map();
        const transit = [];
        this.log = [];
        const log = this.log;
        this.connect = function (name) {
            if (inboxes.has(name)) throw new Error('NAME_TAKEN: "' + name + '"');
            const box = [];
            inboxes.set(name, box);
            return Object.freeze({
                name,
                send(to, msg) { transit.push({ to, msg: Object.freeze(Object.assign({}, msg, { from: name })) }); return true; },
                poll() { return box.length === 0 ? null : box.shift(); },
                pending() { return box.length; }
            });
        };
        // Each round: every message in transit is dropped (10 %), held back (40 %)
        // or delivered (50 %); the delivered ones arrive in shuffled order.
        this.tick = function () {
            const deliver = [];
            for (let i = transit.length - 1; i >= 0; i--) {
                const x = r();
                if (x < 0.1) transit.splice(i, 1);
                else if (x >= 0.5) deliver.push(transit.splice(i, 1)[0]);
            }
            for (let i = deliver.length - 1; i > 0; i--) {
                const j = Math.floor(r() * (i + 1));
                [deliver[i], deliver[j]] = [deliver[j], deliver[i]];
            }
            for (const d of deliver) {
                const box = inboxes.get(d.to);
                if (box) { box.push(d.msg); log.push({ delivered: true, to: d.to, msg: d.msg }); }
            }
        };
    }
}

// ---- random worlds ------------------------------------------------------------
const PIECES = [
    ['PROPOSE N', 'OFFER', 'SEAL'],
    ['PROPOSE N', 'OFFER', 'ATTEST', 'SEAL'],
    ['ATTEST'], ['ATTEST'], ['ADD'], ['SHOW'], ['OFFER'], ['SEAL'], ['PROPOSE N']
];
function randomSource(r) {
    const lines = [];
    const k = 2 + Math.floor(r() * 5);
    for (let i = 0; i < k; i++) for (const l of pick(r, PIECES)) lines.push(l.replace('N', String(Math.floor(r() * 100))));
    lines.push('HALT');
    return lines.join('\n');
}

function world(seed, opts) {
    const r = rng(seed);
    const trace = { attests: [], seals: [], clock: 0, captured: new Map() };
    const realBus = opts.lossy ? new LossyBus(r) : new Bus();
    const bus = opts.noBinding ? capturing(realBus, trace) : realBus;
    const n = 3 + Math.floor(r() * 4);
    const names = Array.from({ length: n }, (_, i) => 'c' + i);
    const Kind = opts.noBinding ? NoBinding : Traced;
    const ctxs = names.map(name => {
        const others = names.filter(x => x !== name).concat(['ghost', null]);
        return new Kind(assemble(randomSource(r)), { name, peer: pick(r, others), bus }, trace, realBus);
    });
    const tenants = opts.tenants
        ? Array.from({ length: 2 }, (_, i) => realBus.connect('t' + i)) : [];

    for (let round = 0; round < 80; round++) {
        if (ctxs.every(c => c.status === 'halted' || c.status === 'error')) break;
        const order = ctxs.slice().sort(() => r() - 0.5);
        for (const c of order) c.step();
        for (const t of tenants) {
            const to = pick(r, names);
            t.send(to, { type: 'attestation', offerId: to + '#' + Math.floor(r() * 3) });
            t.send(to, { type: 'offer', offerId: t.name + '#' + round, n: 7 });
        }
        if (opts.lossy) realBus.tick();
    }
    return { trace, log: realBus.log };
}

// ---- the invariants -----------------------------------------------------------
function violations(trace, log) {
    const v = [];
    for (const s of trace.seals) {
        const ia = s.peer !== null && s.peer !== s.c && log.slice(0, s.logLen).some(e =>
            e.delivered && e.to === s.c && e.msg.type === 'attestation' &&
            e.msg.from === s.peer && e.msg.offerId === s.offerId);
        if (!ia) v.push('I_A');
        const ib = trace.attests.some(a =>
            a.by === s.peer && a.from === s.c && a.offerId === s.offerId && a.n === s.n && a.t < s.t);
        if (!ib) v.push('I_B');
    }
    return v;
}

function sweep(label, opts, runs) {
    let bad = 0, seals = 0;
    const kinds = new Set();
    for (let i = 0; i < runs; i++) {
        const { trace, log } = world(20261202 + i, opts);
        seals += trace.seals.length;
        const v = violations(trace, log);
        if (v.length) { bad++; v.forEach(x => kinds.add(x)); }
    }
    return { label, bad, seals, kinds: [...kinds].sort().join(',') || '-' };
}

const results = [];
function check(name, ok, lines) {
    results.push(ok);
    console.log((ok ? 'OK  ' : 'FAIL') + ' ' + name);
    for (const l of lines) console.log('       ' + l);
    console.log('');
}
const show = s => s.label + ': ' + s.bad + ' runs with violations (' + s.kinds + '), ' + s.seals + ' seals';

const RUNS = 2000;
const w1 = sweep('W1 3-6 contexts, in-order bus', {}, RUNS);
check('W1  more than two contexts: I_A and I_B hold, seals happen', w1.bad === 0 && w1.seals > 0, [show(w1)]);

const w2 = sweep('W2 delaying, reordering, dropping transport', { lossy: true }, RUNS);
check('W2  transport that only stamps: I_A and I_B hold, fewer seals', w2.bad === 0 && w2.seals > 0 && w2.seals < w1.seals, [show(w2)]);

const w3 = sweep('W3 plus two foreign tenants forging', { tenants: true }, RUNS);
check('W3  foreign tenants under fresh names: I_A and I_B hold', w3.bad === 0 && w3.seals > 0, [show(w3)]);

// ---- W4: a tenant holds the peer's name first ----------------------------------
(function () {
    const bus = new Bus();
    const trace = { attests: [], seals: [], clock: 0 };
    const squatter = bus.connect('p');
    const c = new Traced(assemble('PROPOSE 42\nOFFER\nSEAL\nSHOW\nHALT'), { name: 'c', peer: 'p', bus }, trace, bus);
    for (let i = 0; i < 10; i++) {
        c.step();
        let m;
        while ((m = squatter.poll()) !== null) {
            if (m.type === 'offer') squatter.send(m.from, { type: 'attestation', offerId: m.offerId });
        }
    }
    let lockedOut = '';
    try { new Context(assemble('ATTEST\nHALT'), { name: 'p', peer: 'c', bus }); }
    catch (e) { lockedOut = e.message.split(':')[0]; }
    const v = violations(trace, bus.log);
    check('W4  a tenant holds the peer name: Value without any ATTEST, real peer locked out',
          c.output.join() === '42' && !v.includes('I_A') && v.includes('I_B') && lockedOut === 'NAME_TAKEN',
          ['c: ' + c.status + ', output ' + JSON.stringify(c.output) + ', ATTESTs executed: ' + trace.attests.length,
           'I_A ' + (v.includes('I_A') ? 'violated' : 'holds') + ', I_B ' + (v.includes('I_B') ? 'violated' : 'holds'),
           'constructing the real context p: ' + (lockedOut || 'succeeded')]);
})();

// ---- W5 (added 2026-12-03, after a model review; not a prediction) ------------
// The peer's name is held by a raw client, as in W4, and it attests alice#0 before
// alice has offered anything: offer ids are predictable. Runs through by design -
// the same boundary as W4, one step earlier in time.
(function () {
    const bus = new Bus();
    const trace = { attests: [], seals: [], clock: 0 };
    const bob = bus.connect('bob');
    const alice = new Traced(assemble('PROPOSE 42\nOFFER\nSEAL\nSHOW\nHALT'), { name: 'alice', peer: 'bob', bus }, trace, bus);
    bob.send('alice', { type: 'attestation', offerId: 'alice#0' });
    const offeredBefore = bus.log.some(e => e.msg.type === 'offer');
    for (let i = 0; i < 6; i++) alice.step();
    const v = violations(trace, bus.log);
    check('W5  the attestation arrives before the offer exists: Value without any ATTEST',
          !offeredBefore && alice.output.join() === '42' && !v.includes('I_A') && v.includes('I_B'),
          ['offer sent before the attestation: ' + offeredBefore + '; alice: ' + alice.status + ', output ' + JSON.stringify(alice.output),
           'I_A ' + (v.includes('I_A') ? 'violated' : 'holds') + ', I_B ' + (v.includes('I_B') ? 'violated' : 'holds')]);
})();

// ---- negative controls: the checker must fire ----------------------------------
const nc1 = sweep('NC1 W3 with the peer binding removed', { tenants: true, noBinding: true }, RUNS);
check('NC1 binding removed: I_A fires', nc1.bad > 0 && nc1.kinds.includes('I_A'), [show(nc1)]);

(function () {
    const bus = new Bus();
    const trace = { attests: [], seals: [], clock: 0 };
    const solo = new Traced(assemble('PROPOSE 42\nOFFER\nSEAL\nSHOW\nHALT'), { name: 'solo', bus }, trace, bus);
    for (let i = 0; i < 5; i++) solo.step();
    const before = solo.status;
    solo.attestations.add('solo#0');
    for (let i = 0; i < 5; i++) solo.step();
    const v = violations(trace, bus.log);
    check('NC2 field write attestations.add: I_A fires', before === 'blocked' && v.includes('I_A'),
          ['before the write: ' + before + '; after: ' + solo.status + ', output ' + JSON.stringify(solo.output),
           'violations: ' + (v.join(',') || '-')]);
})();

const passed = results.filter(Boolean).length;
console.log(passed + ' of ' + results.length + ' expectations confirmed.');
process.exit(passed === results.length ? 0 : 1);
