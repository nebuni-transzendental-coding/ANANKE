// ANANKE - MUST-BLOCK suite: the cases that back the claim.
//
// Analogous to PhiloScript's MUST-REJECT suite. The evidence is not the feature
// but the falsification test: every attempt to constitute a value alone must end
// in standstill - and the joint counter-example must run through, so that it is
// clear the machine does not simply fail to work at all.
//
// "Bezeugung" below is witnessing, the prose register for attestation.
//
// Case shapes:
//   { solo: true,  source, expect: { status, blockedOp?, errorCode? } }
//   { pair: {a, b}, expect: { a: {...}, b: {...} } }

const MUST_BLOCK_CASES = [
    // --- The core: alone, no value comes about ---------------------------
    {
        name: 'Alone: SEAL without any Bezeugung blocks',
        desc: 'The most direct attempt. A Potential is meant to become a value without an Other.',
        solo: true,
        source: [
            'PROPOSE 42',
            'SEAL',
            'SHOW',
            'HALT'
        ].join('\n'),
        expect: { status: 'blocked', blockedOp: 'SEAL' }
    },
    {
        name: 'Alone: PROPOSE -> OFFER -> SEAL blocks',
        desc: 'The complete lone path. The offer goes nowhere, the Bezeugung never comes.',
        solo: true,
        source: [
            'PROPOSE 42',
            'OFFER',
            'SEAL',
            'SHOW',
            'HALT'
        ].join('\n'),
        expect: { status: 'blocked', blockedOp: 'SEAL' }
    },
    {
        name: 'Alone: ATTEST without an offer from an Other blocks',
        desc: 'ATTEST operates only on the incoming queue (Decision D). Alone it is empty.',
        solo: true,
        source: [
            'PROPOSE 42',
            'OFFER',
            'ATTEST',
            'SEAL',
            'HALT'
        ].join('\n'),
        expect: { status: 'blocked', blockedOp: 'ATTEST' }
    },

    // --- Potentials are not values ---------------------------------------
    {
        name: 'There is no computing with Potentials (ADD)',
        desc: 'ADD requires two attested values. Two proposals do not make a sum.',
        solo: true,
        source: [
            'PROPOSE 20',
            'PROPOSE 22',
            'ADD',
            'HALT'
        ].join('\n'),
        expect: { status: 'error', errorCode: 'NOT_A_VALUE' }
    },
    {
        name: 'A Potential cannot be shown (SHOW)',
        desc: 'A proposal is not something that could be presented.',
        solo: true,
        source: [
            'PROPOSE 42',
            'SHOW',
            'HALT'
        ].join('\n'),
        expect: { status: 'error', errorCode: 'NOT_A_VALUE' }
    },

    // --- The configuration attacks (added 2026-08-09) --------------------
    // These cases were missing from the first version. Without them the suite was
    // 7/7 green and the main claim was false all the same: peer === self defeated
    // everything without the ISA having to be changed. The falsification test must
    // check the CONFIGURATION as well, not only the instruction set.
    {
        name: 'Self-attestation: peer === self is refused',
        desc: 'The attack that refuted the first version. Its own outbox as its own inbox.',
        selfPeer: true,
        source: [
            'PROPOSE 42',
            'OFFER',
            'ATTEST',
            'SEAL',
            'SHOW',
            'HALT'
        ].join('\n'),
        expect: { constructionError: 'SELF_PEER' }
    },
    {
        name: 'A forged Bezeugung from a stranger has no effect',
        desc: 'An attestation from an endpoint that is not the peer is no testimony of the Other.',
        forgery: { endpoint: 'INVENTED' },
        source: [
            'PROPOSE 99',
            'OFFER',
            'SEAL',
            'SHOW',
            'HALT'
        ].join('\n'),
        expect: { status: 'blocked', blockedOp: 'SEAL' }
    },

    // --- Sender forgery (added 2026-10-08) -------------------------------
    // The case above used a made-up stranger - exactly the sender the peer binding
    // was built to reject. A message that simply CLAIMED the peer's name got
    // through: one context, no peer on the bus, Value(42). The bus accepted any
    // "from". Same lesson as SELF_PEER, one place further out: a forgery test that
    // tries only the forgery the guard was built for backs only that forgery.
    {
        name: "A Bezeugung claiming the peer's name is stamped with its real sender",
        desc: 'The forger writes from: honest_peer. The bus overwrites it with the name the forger holds.',
        forgery: { endpoint: 'mallory', claimFrom: 'honest_peer' },
        source: [
            'PROPOSE 42',
            'OFFER',
            'SEAL',
            'SHOW',
            'HALT'
        ].join('\n'),
        expect: { status: 'blocked', blockedOp: 'SEAL' }
    },
    {
        name: "A connected peer's name cannot be taken over",
        desc: 'Only the endpoint that connected a name can speak in it. A second claim is refused.',
        nameTaken: true,
        source: [
            'PROPOSE 42',
            'OFFER',
            'SEAL',
            'HALT'
        ].join('\n'),
        expect: { constructionError: 'NAME_TAKEN' }
    },

    // --- The boundary, shipped as a case (added 2026-10-08) ---------------
    // Not an attack the machine repels, but the place where the claim ends. If the
    // host itself holds the peer's name, it IS the Other as far as the substrate can
    // tell. This case runs through on purpose: it pins the boundary to where the
    // documents say it is, so that it cannot drift silently in either direction.
    {
        name: 'Boundary: whoever holds the peer\'s name is the Other (runs through by design)',
        desc: 'The host answers the offer itself. The claim is about the instruction set, not about who sits behind a name.',
        hostAsOther: true,
        source: [
            'PROPOSE 42',
            'OFFER',
            'SEAL',
            'SHOW',
            'HALT'
        ].join('\n'),
        expect: { status: 'halted', output: ['42'] }
    },

    // --- The green counter-example: together it works --------------------
    {
        name: 'Together: mutual Bezeugung lets values come about',
        desc: 'The same program, two contexts. Both run through, both values exist.',
        pair: {
            a: [
                'PROPOSE 42',
                'OFFER',
                'ATTEST',
                'SEAL',
                'SHOW',
                'HALT'
            ].join('\n'),
            b: [
                'PROPOSE 8',
                'OFFER',
                'ATTEST',
                'SEAL',
                'SHOW',
                'HALT'
            ].join('\n')
        },
        expect: {
            a: { status: 'halted', output: ['42'] },
            b: { status: 'halted', output: ['8'] }
        }
    },
    {
        name: 'Together: derived values inherit attestedness (Decision A)',
        desc: 'Two attested values yield a third via ADD - without a fresh Bezeugung.',
        pair: {
            a: [
                'PROPOSE 20',
                'OFFER',
                'ATTEST',
                'SEAL',
                'PROPOSE 22',
                'OFFER',
                'ATTEST',
                'SEAL',
                'ADD',
                'SHOW',
                'HALT'
            ].join('\n'),
            b: [
                'PROPOSE 1',
                'OFFER',
                'ATTEST',
                'SEAL',
                'PROPOSE 2',
                'OFFER',
                'ATTEST',
                'SEAL',
                'ADD',
                'SHOW',
                'HALT'
            ].join('\n')
        },
        expect: {
            a: { status: 'halted', output: ['42'] },
            b: { status: 'halted', output: ['3'] }
        }
    }
];

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { MUST_BLOCK_CASES: MUST_BLOCK_CASES };
}
