// ANANKE - Die zwei Seinsarten.
//
// Ein Literal erzeugt IMMER ein Potential, nie einen Wert. Das ist die tragende
// Setzung der Maschine (siehe DESIGN.md): Wert-Sein selbst ist an Bezeugung durch
// einen zweiten Ausfuehrungskontext gebunden.
//
// Beide Arten sind eingefroren - eine Seinsart laesst sich nicht nachtraeglich
// umschreiben.

const POTENTIAL = 'potential';
const VALUE = 'value';

// Potential - ein Vorschlag. Traegt eine Zahl, ist aber KEIN Wert.
// offerId wird gesetzt, sobald das Potential dem Peer angeboten wurde (OFFER).
function Potential(n, offerId) {
    return Object.freeze({
        kind: POTENTIAL,
        n: n,
        offerId: (offerId === undefined ? null : offerId),
        toString: function () {
            return 'Potential(' + n + ')';
        }
    });
}

// Value - ein bezeugter Wert. Existiert. Nur damit ist Berechnung moeglich.
function Value(n) {
    return Object.freeze({
        kind: VALUE,
        n: n,
        toString: function () {
            return 'Value(' + n + ')';
        }
    });
}

function isPotential(x) {
    return !!x && x.kind === POTENTIAL;
}

function isValue(x) {
    return !!x && x.kind === VALUE;
}

// Export fuer Browser (globale Funktionen) und Node.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        POTENTIAL: POTENTIAL,
        VALUE: VALUE,
        Potential: Potential,
        Value: Value,
        isPotential: isPotential,
        isValue: isValue
    };
}
