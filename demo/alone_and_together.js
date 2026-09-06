// ANANKE - The demo: the same program, alone and together.
//   node demo/alone_and_together.js
//
// "Bezeugung" below is witnessing, the prose register for attestation.

const { assemble } = require('../src/assembler.js');
const { Bus } = require('../src/bus.js');
const { Context, run } = require('../src/vm.js');

const PROGRAM = [
    'PROPOSE 42',   // a proposal - not yet a value
    'OFFER',        // hold it out to the Other for Bezeugung
    'ATTEST',       // attest the Other
    'SEAL',         // only now can a value come about
    'SHOW',
    'HALT'
].join('\n');

function line(ch) { return ch.repeat(64); }

function describeStack(ctx) {
    if (ctx.stack.length === 0) return '(empty)';
    return ctx.stack.map(x => x.toString()).join('  ');
}

// --- I. Alone --------------------------------------------------------

console.log('\n' + line('='));
console.log('  I. ONE CONTEXT, ALONE');
console.log(line('='));
console.log('\n' + PROGRAM.split('\n').map(l => '    ' + l).join('\n') + '\n');

const soloBus = new Bus();
soloBus.connect('alone');
const solo = new Context(assemble(PROGRAM), { name: 'alone', peer: null, bus: soloBus });
const soloResult = run([solo]);

console.log('  Status      : ' + solo.status.toUpperCase());
if (solo.blockedOn) {
    console.log('  Blocked at  : ' + solo.blockedOn.op + ' (line ' + solo.blockedOn.line + ')');
    console.log('  Reason      : ' + solo.blockedOn.why);
}
console.log('  Stack       : ' + describeStack(solo));
console.log('  Output      : ' + (solo.output.length ? solo.output.join(', ') : '(nothing)'));
console.log('\n  This is not an error and not a timeout. The state has simply not');
console.log('  come about. The value 42 does not exist - there is a proposal on');
console.log('  the stack, nothing more.');

// --- II. Together ----------------------------------------------------

console.log('\n' + line('='));
console.log('  II. THE SAME PROGRAM, TWO CONTEXTS');
console.log(line('='));

const bus = new Bus();
bus.connect('alice');
bus.connect('bob');

const alice = new Context(assemble(PROGRAM), { name: 'alice', peer: 'bob', bus: bus });
const bob = new Context(assemble(PROGRAM), { name: 'bob', peer: 'alice', bus: bus });

const pairResult = run([alice, bob]);

for (const ctx of [alice, bob]) {
    console.log('\n  [' + ctx.name + ']');
    console.log('    Status    : ' + ctx.status.toUpperCase());
    console.log('    Stack     : ' + describeStack(ctx));
    console.log('    Output    : ' + (ctx.output.length ? ctx.output.join(', ') : '(nothing)'));
}

console.log('\n  Both ran through. The same proposal has become a value -');
console.log('  not through an additional instruction, but through the Other.');

// --- III. What this shows --------------------------------------------

console.log('\n' + line('='));
console.log('  III. WHAT THIS BACKS - AND WHAT IT DOES NOT');
console.log(line('='));
console.log('\n  Backed: the instruction set contains no path from Potential to');
console.log('  Value within a single execution context. SEAL is the only');
console.log('  transition; it requires a Bezeugung; a Bezeugung arises only');
console.log('  through ATTEST; ATTEST reads only the incoming queue.');
console.log('\n  NOT backed: that another human sits at the other end. One human');
console.log('  can operate both contexts. We do not claim that either');
console.log('  - see CONCEPT.md, "The hard claim boundary".\n');
