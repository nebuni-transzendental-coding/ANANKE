// ANANKE - Assembler: readable text -> program (a list of instructions).
//
// Deliberately minimal. ANANKE is not a language-design project; the argument
// sits in the instruction set (DESIGN.md), not in the surface syntax.
//
// Syntax:
//   PROPOSE 42        ; comments after ';' or '//'
//   OFFER
//   ATTEST
//   SEAL
//   ADD
//   SHOW
//   HALT

const OPS_WITH_ARG = ['PROPOSE'];
const OPS_NO_ARG = ['OFFER', 'ATTEST', 'SEAL', 'ADD', 'SHOW', 'HALT'];

function assemble(source) {
    const program = [];
    const lines = String(source).split('\n');

    for (let i = 0; i < lines.length; i++) {
        let line = lines[i];

        // strip comments
        const semi = line.indexOf(';');
        if (semi !== -1) line = line.slice(0, semi);
        const slashes = line.indexOf('//');
        if (slashes !== -1) line = line.slice(0, slashes);

        line = line.trim();
        if (line === '') continue;

        const parts = line.split(/\s+/);
        const op = parts[0].toUpperCase();

        if (OPS_WITH_ARG.indexOf(op) !== -1) {
            if (parts.length < 2) {
                throw new Error('Line ' + (i + 1) + ': ' + op + ' needs an argument.');
            }
            // Added 2026-12-03: extra words after an instruction were silently dropped.
            if (parts.length > 2) {
                throw new Error('Line ' + (i + 1) + ': ' + op + ' takes one argument, not ' + (parts.length - 1) + '.');
            }
            const n = Number(parts[1]);
            if (!isFinite(n)) {
                throw new Error('Line ' + (i + 1) + ': "' + parts[1] + '" is not a number.');
            }
            program.push({ op: op, arg: n, line: i + 1 });
        } else if (OPS_NO_ARG.indexOf(op) !== -1) {
            if (parts.length > 1) {
                throw new Error('Line ' + (i + 1) + ': ' + op + ' takes no argument.');
            }
            program.push({ op: op, arg: null, line: i + 1 });
        } else {
            throw new Error('Line ' + (i + 1) + ': unknown instruction "' + parts[0] + '".');
        }
    }

    return program;
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { assemble: assemble, OPS_WITH_ARG: OPS_WITH_ARG, OPS_NO_ARG: OPS_NO_ARG };
}
