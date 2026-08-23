// ANANKE - MUST-BLOCK-Suite: die Faelle, die den Claim belegen.
//
// Analog zu PhiloScripts MUST-REJECT-Suite. Der Beweis ist nicht das Feature,
// sondern der Widerspruchstest: jeder Versuch, allein einen Wert zu konstituieren,
// muss im Stillstand enden - und das gemeinsame Gegenbeispiel muss durchlaufen,
// damit klar ist, dass die Maschine nicht einfach generell nicht funktioniert.
//
// Fall-Formen:
//   { solo: true,  source, expect: { status, blockedOp?, errorCode? } }
//   { pair: {a, b}, expect: { a: {...}, b: {...} } }

const MUST_BLOCK_CASES = [
    // --- Der Kern: allein entsteht kein Wert -----------------------------
    {
        name: 'Einsam: SEAL ohne jede Bezeugung blockiert',
        desc: 'Der direkteste Versuch. Ein Potential soll ohne Anderen zum Wert werden.',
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
        name: 'Einsam: PROPOSE -> OFFER -> SEAL blockiert',
        desc: 'Der vollstaendige einsame Pfad. Das Angebot geht ins Leere, die Bezeugung kommt nie.',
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
        name: 'Einsam: ATTEST ohne Angebot eines Anderen blockiert',
        desc: 'ATTEST operiert nur auf der Eingangs-Warteschlange (Entscheidung D). Allein ist sie leer.',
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

    // --- Potentiale sind keine Werte -------------------------------------
    {
        name: 'Mit Potentialen laesst sich nicht rechnen (ADD)',
        desc: 'ADD verlangt zwei bezeugte Werte. Zwei Vorschlaege ergeben keine Summe.',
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
        name: 'Ein Potential kann nicht gezeigt werden (SHOW)',
        desc: 'Ein Vorschlag ist nichts, das vorgewiesen werden koennte.',
        solo: true,
        source: [
            'PROPOSE 42',
            'SHOW',
            'HALT'
        ].join('\n'),
        expect: { status: 'error', errorCode: 'NOT_A_VALUE' }
    },

    // --- Die Konfigurations-Angriffe (nachgetragen 2026-08-09) -----------
    // Diese Faelle fehlten in der ersten Fassung. Ohne sie war 7/7 gruen und der
    // Hauptclaim trotzdem falsch: peer === self hebelte alles aus, ohne dass der
    // ISA veraendert werden musste. Der Widerspruchstest muss die KONFIGURATION
    // mitpruefen, nicht nur den Instruktionssatz.
    {
        name: 'Selbstbezeugung: peer === self wird verweigert',
        desc: 'Der Angriff, der die erste Fassung widerlegte. Eigener Postausgang als eigener Posteingang.',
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
        name: 'Gefaelschte Bezeugung eines Fremden wirkt nicht',
        desc: 'Eine Attestierung von einem nie verbundenen Absender ist kein Zeugnis des Anderen.',
        forgedAttestation: true,
        source: [
            'PROPOSE 99',
            'OFFER',
            'SEAL',
            'SHOW',
            'HALT'
        ].join('\n'),
        expect: { status: 'blocked', blockedOp: 'SEAL' }
    },

    // --- Der gruene Gegenbeweis: gemeinsam geht es --------------------
    {
        name: 'Zu zweit: wechselseitige Bezeugung laesst Werte entstehen',
        desc: 'Dasselbe Programm, zwei Kontexte. Beide laufen durch, beide Werte existieren.',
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
        name: 'Zu zweit: abgeleitete Werte erben Bezeugtheit (Entscheidung A)',
        desc: 'Zwei bezeugte Werte ergeben per ADD einen dritten - ohne erneute Bezeugung.',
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
