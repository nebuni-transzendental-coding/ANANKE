// ANANKE - Assembler: lesbarer Text -> Programm (Liste von Instruktionen).
//
// Bewusst minimal. ANANKE ist kein Sprach-Design-Projekt; der Beweis liegt im
// Instruktionssatz (DESIGN.md), nicht in der Oberflaeche.
//
// Syntax:
//   PROPOSE 42        ; Kommentare nach ';' oder '//'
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

        // Kommentare abschneiden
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
                throw new Error('Zeile ' + (i + 1) + ': ' + op + ' braucht ein Argument.');
            }
            const n = Number(parts[1]);
            if (!isFinite(n)) {
                throw new Error('Zeile ' + (i + 1) + ': "' + parts[1] + '" ist keine Zahl.');
            }
            program.push({ op: op, arg: n, line: i + 1 });
        } else if (OPS_NO_ARG.indexOf(op) !== -1) {
            program.push({ op: op, arg: null, line: i + 1 });
        } else {
            throw new Error('Zeile ' + (i + 1) + ': unbekannte Instruktion "' + parts[0] + '".');
        }
    }

    return program;
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { assemble: assemble, OPS_WITH_ARG: OPS_WITH_ARG, OPS_NO_ARG: OPS_NO_ARG };
}
