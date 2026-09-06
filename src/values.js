// ANANKE - The two modes of being.
//
// A literal ALWAYS produces a Potential, never a Value. That is the load-bearing
// premise of the machine (see DESIGN.md): being a value is itself bound to
// Bezeugung (witnessing, the prose register for attestation) by a second
// execution context.
//
// Both kinds are frozen - a mode of being cannot be rewritten after the fact.

const POTENTIAL = 'potential';
const VALUE = 'value';

// Potential - a proposal. Carries a number, but is NOT a value.
// offerId is set as soon as the Potential has been offered to the peer (OFFER).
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

// Value - an attested value. Exists. Only with it is computation possible.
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

// Export for the browser (global functions) and for Node.js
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
