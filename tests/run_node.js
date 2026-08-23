// ANANKE - Headless-Runner fuer die MUST-BLOCK-Suite.
//   npm test   ->   node tests/run_node.js   (Exit-Code 1 bei Fehlschlag)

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
    bus.connect('alone');
    const ctx = new Context(assemble(c.source), { name: 'alone', peer: null, bus: bus });
    run([ctx]);
    return ctx;
}

function runPair(c) {
    const bus = new Bus();
    bus.connect('alice');
    bus.connect('bob');
    const a = new Context(assemble(c.pair.a), { name: 'alice', peer: 'bob', bus: bus });
    const b = new Context(assemble(c.pair.b), { name: 'bob', peer: 'alice', bus: bus });
    run([a, b]);
    return { a: a, b: b };
}

function checkOne(ctx, exp, label) {
    if (ctx.status !== exp.status) {
        return label + ': status "' + ctx.status + '", erwartet "' + exp.status + '"';
    }
    if (exp.blockedOp) {
        const got = ctx.blockedOn ? ctx.blockedOn.op : '(nicht blockiert)';
        if (got !== exp.blockedOp) {
            return label + ': blockiert bei "' + got + '", erwartet "' + exp.blockedOp + '"';
        }
    }
    if (exp.errorCode) {
        const got = ctx.error ? ctx.error.code : '(kein Fehler)';
        if (got !== exp.errorCode) {
            return label + ': Code "' + got + '", erwartet "' + exp.errorCode + '"';
        }
    }
    if (exp.output) {
        const got = JSON.stringify(ctx.output);
        const want = JSON.stringify(exp.output);
        if (got !== want) {
            return label + ': Ausgabe ' + got + ', erwartet ' + want;
        }
    }
    return null;
}

console.log('=== ANANKE - MUST-BLOCK-Suite ===\n');

// Konfigurations-Angriff: ein Kontext, der sich selbst als Peer angibt.
// Erwartet wird eine Verweigerung schon bei der Konstruktion.
function runSelfPeer(c) {
    const bus = new Bus();
    bus.connect('narziss');
    try {
        new Context(assemble(c.source), { name: 'narziss', peer: 'narziss', bus: bus });
        return null;                       // keine Verweigerung = Fehlschlag
    } catch (e) {
        return e.message;
    }
}

// Konfigurations-Angriff: eine Attestierung von einem Absender, der nie verbunden war.
function runForgedAttestation(c) {
    const bus = new Bus();
    bus.connect('opfer');
    const ctx = new Context(assemble(c.source), { name: 'opfer', peer: 'ehrlicher_peer', bus: bus });
    ctx.step();                            // PROPOSE
    ctx.step();                            // OFFER  -> offerId opfer#0
    bus.send('opfer', { type: 'attestation', from: 'ERFUNDEN', offerId: 'opfer#0' });
    run([ctx]);
    return ctx;
}

for (const c of MUST_BLOCK_CASES) {
    try {
        if (c.selfPeer) {
            const msg = runSelfPeer(c);
            const ok = msg !== null && msg.indexOf(c.expect.constructionError) !== -1;
            report(ok, c.name, ok ? '' :
                'erwartet Konstruktions-Verweigerung "' + c.expect.constructionError +
                '", bekam: ' + (msg === null ? '(kein Fehler - Kontext wurde akzeptiert)' : msg));
        } else if (c.forgedAttestation) {
            const ctx = runForgedAttestation(c);
            const problem = checkOne(ctx, c.expect, 'opfer');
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
            report(false, c.name, 'Fall hat weder solo noch pair.');
        }
    } catch (e) {
        report(false, c.name, 'Ausnahme: ' + e.message);
    }
}

console.log('\n=== Zusammenfassung ===');
console.log(passed + ' passed, ' + failed + ' failed, ' + (passed + failed) + ' total');

process.exit(failed === 0 ? 0 : 1);
