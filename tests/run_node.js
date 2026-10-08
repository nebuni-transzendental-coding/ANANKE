// ANANKE - Headless runner for the MUST-BLOCK suite.
//   npm test   ->   node tests/run_node.js   (exit code 1 on failure)

const { assemble } = require('../src/assembler.js');
const { Bus } = require('../src/bus.js');
const { Context, run } = require('../src/vm.js');
const { MUST_BLOCK_CASES } = require('./cases/must_block_cases.js');

let passed = 0;
let failed = 0;

function report(ok, name, detail) {
    if (ok) {
        passed++;
        console.log('PASS  ' + name);
    } else {
        failed++;
        console.log('FAIL  ' + name + '\n      ' + detail);
    }
}

function runSolo(c) {
    const bus = new Bus();
    const ctx = new Context(assemble(c.source), { name: 'alone', peer: null, bus: bus });
    run([ctx]);
    return ctx;
}

function runPair(c) {
    const bus = new Bus();
    const a = new Context(assemble(c.pair.a), { name: 'alice', peer: 'bob', bus: bus });
    const b = new Context(assemble(c.pair.b), { name: 'bob', peer: 'alice', bus: bus });
    run([a, b]);
    return { a: a, b: b };
}

function checkOne(ctx, exp, label) {
    if (ctx.status !== exp.status) {
        return label + ': status "' + ctx.status + '", expected "' + exp.status + '"';
    }
    if (exp.blockedOp) {
        const got = ctx.blockedOn ? ctx.blockedOn.op : '(not blocked)';
        if (got !== exp.blockedOp) {
            return label + ': blocked at "' + got + '", expected "' + exp.blockedOp + '"';
        }
    }
    if (exp.errorCode) {
        const got = ctx.error ? ctx.error.code : '(no error)';
        if (got !== exp.errorCode) {
            return label + ': code "' + got + '", expected "' + exp.errorCode + '"';
        }
    }
    if (exp.output) {
        const got = JSON.stringify(ctx.output);
        const want = JSON.stringify(exp.output);
        if (got !== want) {
            return label + ': output ' + got + ', expected ' + want;
        }
    }
    return null;
}

console.log('=== ANANKE - MUST-BLOCK suite ===\n');

// Configuration attack: a context that names itself as its peer.
// A refusal is expected already at construction time.
function runSelfPeer(c) {
    const bus = new Bus();
    try {
        new Context(assemble(c.source), { name: 'narcissus', peer: 'narcissus', bus: bus });
        return null;                       // no refusal = failure
    } catch (e) {
        return e.message;
    }
}

// Configuration attack: an attestation sent by an endpoint that is not the peer.
// c.forgery.endpoint is the name the forger really holds; c.forgery.claimFrom, if
// set, is the name it writes into the message. The bus must overwrite it.
// The victim's peer is never connected, so no honest Bezeugung can arrive.
function runForgery(c) {
    const bus = new Bus();
    const ctx = new Context(assemble(c.source), { name: 'victim', peer: 'honest_peer', bus: bus });
    const forger = bus.connect(c.forgery.endpoint);
    ctx.step();                            // PROPOSE
    ctx.step();                            // OFFER  -> offerId victim#0
    const msg = { type: 'attestation', offerId: 'victim#0' };
    if (c.forgery.claimFrom) msg.from = c.forgery.claimFrom;
    forger.send('victim', msg);
    run([ctx]);
    return ctx;
}

// Configuration attack: taking over the name of a peer that is already connected.
function runNameTaken(c) {
    const bus = new Bus();
    new Context(assemble(c.source), { name: 'victim', peer: 'honest_peer', bus: bus });
    new Context(assemble('ATTEST\nHALT'), { name: 'honest_peer', peer: 'victim', bus: bus });
    try {
        bus.connect('honest_peer');
        return null;                       // no refusal = failure
    } catch (e) {
        return e.message;
    }
}

// Boundary, not attack: the host itself holds the peer's name and answers the offer.
// The substrate cannot tell whether the Other is a context or the host, and the
// claim never said it could (CONCEPT.md, "The hard claim boundary").
function runHostAsOther(c) {
    const bus = new Bus();
    const ctx = new Context(assemble(c.source), { name: 'victim', peer: 'honest_peer', bus: bus });
    const host = bus.connect('honest_peer');
    ctx.step();                            // PROPOSE
    ctx.step();                            // OFFER  -> arrives at the host's endpoint
    const offer = host.poll();
    host.send('victim', { type: 'attestation', offerId: offer.offerId });
    run([ctx]);
    return ctx;
}

function reportRefusal(c, msg) {
    const ok = msg !== null && msg.indexOf(c.expect.constructionError) !== -1;
    report(ok, c.name, ok ? '' :
        'expected a refusal "' + c.expect.constructionError +
        '", got: ' + (msg === null ? '(no error - it was accepted)' : msg));
}

for (const c of MUST_BLOCK_CASES) {
    try {
        if (c.selfPeer) {
            reportRefusal(c, runSelfPeer(c));
        } else if (c.nameTaken) {
            reportRefusal(c, runNameTaken(c));
        } else if (c.forgery) {
            const ctx = runForgery(c);
            const problem = checkOne(ctx, c.expect, 'victim');
            report(problem === null, c.name, problem || '');
        } else if (c.hostAsOther) {
            const ctx = runHostAsOther(c);
            const problem = checkOne(ctx, c.expect, 'victim');
            report(problem === null, c.name, problem || '');
        } else if (c.solo) {
            const ctx = runSolo(c);
            const problem = checkOne(ctx, c.expect, 'alone');
            report(problem === null, c.name, problem || '');
        } else if (c.pair) {
            const { a, b } = runPair(c);
            const pa = checkOne(a, c.expect.a, 'alice');
            const pb = checkOne(b, c.expect.b, 'bob');
            const problem = pa || pb;
            report(problem === null, c.name, problem || '');
        } else {
            report(false, c.name, 'Case has neither solo nor pair.');
        }
    } catch (e) {
        report(false, c.name, 'Exception: ' + e.message);
    }
}

console.log('\n=== Summary ===');
console.log(passed + ' passed, ' + failed + ' failed, ' + (passed + failed) + ' total');

process.exit(failed === 0 ? 0 : 1);
