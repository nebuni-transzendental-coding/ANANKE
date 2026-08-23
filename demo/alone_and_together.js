// ANANKE - Die Demo: dasselbe Programm, allein und zu zweit.
//   node demo/alone_and_together.js

const { assemble } = require('../src/assembler.js');
const { Bus } = require('../src/bus.js');
const { Context, run } = require('../src/vm.js');

const PROGRAM = [
    'PROPOSE 42',   // ein Vorschlag - noch kein Wert
    'OFFER',        // dem Anderen zur Bezeugung hinhalten
    'ATTEST',       // den Anderen bezeugen
    'SEAL',         // erst jetzt kann ein Wert entstehen
    'SHOW',
    'HALT'
].join('\n');

function line(ch) { return ch.repeat(64); }

function describeStack(ctx) {
    if (ctx.stack.length === 0) return '(leer)';
    return ctx.stack.map(x => x.toString()).join('  ');
}

// --- I. Allein -------------------------------------------------------

console.log('\n' + line('='));
console.log('  I. EIN KONTEXT, ALLEIN');
console.log(line('='));
console.log('\n' + PROGRAM.split('\n').map(l => '    ' + l).join('\n') + '\n');

const soloBus = new Bus();
soloBus.connect('allein');
const solo = new Context(assemble(PROGRAM), { name: 'allein', peer: null, bus: soloBus });
const soloResult = run([solo]);

console.log('  Status      : ' + solo.status.toUpperCase());
if (solo.blockedOn) {
    console.log('  Steht bei   : ' + solo.blockedOn.op + ' (Zeile ' + solo.blockedOn.line + ')');
    console.log('  Grund       : ' + solo.blockedOn.why);
}
console.log('  Stack       : ' + describeStack(solo));
console.log('  Ausgabe     : ' + (solo.output.length ? solo.output.join(', ') : '(nichts)'));
console.log('\n  Das ist kein Fehler und kein Timeout. Der Zustand ist schlicht');
console.log('  nicht eingetreten. Der Wert 42 existiert nicht - es liegt ein');
console.log('  Vorschlag auf dem Stack, mehr nicht.');

// --- II. Zu zweit ----------------------------------------------------

console.log('\n' + line('='));
console.log('  II. DASSELBE PROGRAMM, ZWEI KONTEXTE');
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
    console.log('    Ausgabe   : ' + (ctx.output.length ? ctx.output.join(', ') : '(nichts)'));
}

console.log('\n  Beide durchgelaufen. Aus demselben Vorschlag ist ein Wert geworden -');
console.log('  nicht durch eine zusaetzliche Instruktion, sondern durch den Anderen.');

// --- III. Was hier belegt ist ---------------------------------------

console.log('\n' + line('='));
console.log('  III. WAS DAMIT BELEGT IST - UND WAS NICHT');
console.log(line('='));
console.log('\n  Belegt: Der Instruktionssatz enthaelt keinen Pfad von Potential zu');
console.log('  Value innerhalb eines Ausfuehrungskontexts. SEAL ist der einzige');
console.log('  Uebergang; er verlangt eine Bezeugung; Bezeugungen entstehen nur');
console.log('  durch ATTEST; ATTEST liest nur die Eingangs-Warteschlange.');
console.log('\n  NICHT belegt: dass am anderen Ende ein anderer Mensch sitzt. Ein');
console.log('  Mensch kann beide Kontexte betreiben. Das behaupten wir auch nicht');
console.log('  - siehe CONCEPT.md, "Die Ehrlichkeits-Grenze".\n');
