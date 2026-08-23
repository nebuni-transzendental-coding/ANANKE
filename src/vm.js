// ANANKE - Die Maschine.
//
// Ein Ausfuehrungskontext (Context) ist eine Stack-Maschine. Der tragende Punkt
// (DESIGN.md, "Der strukturelle Beweis"):
//
//   Es gibt genau EINE Instruktion, die ein Potential in einen Wert ueberfuehrt: SEAL.
//   SEAL verlangt eine Bezeugung. Bezeugungen entstehen ausschliesslich durch ATTEST.
//   ATTEST operiert ausschliesslich auf der EINGANGS-Warteschlange (Angebote des Peers),
//   nie auf dem eigenen Stack (Entscheidung D). Ein Kontext ohne Anderen hat keine
//   eingehenden Angebote -> keine Bezeugung -> SEAL blockiert unbegrenzt.
//
// Entscheidung B (DESIGN.md): der einsame Kontext BLOCKIERT, er scheitert nicht.
// Ein Fehler hiesse "du hast etwas falsch gemacht". Blockieren heisst "die Bedingung
// ist nicht eingetreten" - der ontologische, nicht der prozedurale Ton.

let V;
if (typeof module !== 'undefined' && module.exports) {
    V = require('./values.js');
} else {
    // Browser: values.js wurde vorher als <script> geladen (globale Funktionen)
    V = {
        Potential: Potential, Value: Value,
        isPotential: isPotential, isValue: isValue
    };
}

const STATUS = {
    RUNNING: 'running',
    BLOCKED: 'blocked',
    HALTED: 'halted',
    ERROR: 'error'
};

class Context {
    constructor(program, opts) {
        opts = opts || {};
        this.name = opts.name || 'ctx';
        this.peer = opts.peer || null;   // null = es gibt keinen Anderen
        this.bus = opts.bus || null;

        // SELF_PEER - der Konfigurations-Angriff, der die tragende Bedingung aushebelte.
        // Ohne diesen Guard war der Postausgang der eigene Posteingang: ein einzelner
        // Kontext mit peer === name durchlief OFFER -> ATTEST -> SEAL und konstituierte
        // einen Wert voellig allein. Der ISA war dabei unveraendert korrekt - die Luecke
        // sass in der Konfiguration. Entscheidung D gilt erst mit diesem Guard.
        if (this.peer !== null && this.peer === this.name) {
            throw new Error('SELF_PEER: Ein Kontext kann nicht sein eigener Peer sein. ' +
                'Selbstbezeugung wuerde die tragende Bedingung der Maschine aufheben.');
        }

        this.program = program;
        this.pc = 0;
        this.stack = [];

        this.status = STATUS.RUNNING;
        this.error = null;        // { code, message, line }
        this.blockedOn = null;    // { op, line, why }
        this.output = [];

        this.incomingOffers = [];      // Angebote des Peers, die auf ATTEST warten
        this.attestations = new Set(); // offerIds, die der Peer bezeugt hat
        this.offerSeq = 0;
        this.stepCount = 0;
    }

    // Eingegangene Nachrichten einsortieren. Bezeugungen sind Zustand, Angebote
    // sind Arbeit, die auf ATTEST wartet.
    drain() {
        if (!this.bus) return;
        let msg;
        while ((msg = this.bus.poll(this.name)) !== null) {
            // Eigene Nachrichten bezeugen nichts - ein Zeugnis ueber sich selbst ist keines.
            if (msg.from === this.name) continue;

            if (msg.type === 'offer') {
                this.incomingOffers.push(msg);
            } else if (msg.type === 'attestation') {
                // Bezeugungen sind an die Identitaet des Peers gebunden. Eine Attestierung
                // von irgendwoher (erfundener Absender, fremder Kontext) ist kein Zeugnis
                // des Anderen und wird verworfen.
                if (msg.from === this.peer) this.attestations.add(msg.offerId);
            }
        }
    }

    step() {
        if (this.status === STATUS.HALTED || this.status === STATUS.ERROR) return this.status;

        this.drain();
        this.stepCount++;

        const ins = this.program[this.pc];
        if (!ins) return this.halt();          // Programmende = HALT

        switch (ins.op) {
            case 'PROPOSE': return this.opPropose(ins);
            case 'OFFER':   return this.opOffer(ins);
            case 'ATTEST':  return this.opAttest(ins);
            case 'SEAL':    return this.opSeal(ins);
            case 'ADD':     return this.opAdd(ins);
            case 'SHOW':    return this.opShow(ins);
            case 'HALT':    return this.halt();
            default:
                return this.fail('UNKNOWN_OP', 'Unbekannte Instruktion "' + ins.op + '".', ins);
        }
    }

    // --- Instruktionen ---------------------------------------------------

    // Ein Literal erzeugt IMMER ein Potential. Es gibt keine Instruktion,
    // die aus einem Literal direkt einen Wert macht.
    opPropose(ins) {
        this.stack.push(V.Potential(ins.arg));
        return this.advance();
    }

    // Das oberste Potential dem Peer zur Bezeugung bereitstellen.
    opOffer(ins) {
        const top = this.top();
        if (top === undefined) return this.fail('STACK_UNDERFLOW', 'OFFER auf leerem Stack.', ins);
        if (!V.isPotential(top)) {
            return this.fail('NOT_A_POTENTIAL', 'OFFER verlangt ein Potential; Werte sind bereits bezeugt.', ins);
        }

        let offerId = top.offerId;
        if (!offerId) {
            offerId = this.name + '#' + (this.offerSeq++);
            this.stack[this.stack.length - 1] = V.Potential(top.n, offerId);
        }

        // Ohne Peer geht die Nachricht ins Leere - kein Fehler, schlicht kein Ereignis.
        if (this.bus && this.peer) {
            this.bus.send(this.peer, {
                type: 'offer', from: this.name, offerId: offerId, n: top.n
            });
        }
        return this.advance();
    }

    // Ein Angebot des ANDEREN bezeugen. Operiert nie auf dem eigenen Stack
    // (Entscheidung D) - deshalb ist Selbstbezeugung nicht ausdrueckbar.
    opAttest(ins) {
        if (this.incomingOffers.length === 0) {
            return this.block(ins, 'Kein Angebot eines Anderen vorhanden.');
        }
        const offer = this.incomingOffers.shift();
        if (this.bus) {
            this.bus.send(offer.from, {
                type: 'attestation', from: this.name, offerId: offer.offerId
            });
        }
        return this.advance();
    }

    // Der EINZIGE Uebergang Potential -> Value. Verlangt eine fremde Bezeugung.
    opSeal(ins) {
        const top = this.top();
        if (top === undefined) return this.fail('STACK_UNDERFLOW', 'SEAL auf leerem Stack.', ins);
        if (!V.isPotential(top)) {
            return this.fail('NOT_A_POTENTIAL', 'SEAL verlangt ein Potential.', ins);
        }
        if (!top.offerId || !this.attestations.has(top.offerId)) {
            return this.block(ins, 'Keine fremde Bezeugung fuer dieses Potential.');
        }
        this.stack[this.stack.length - 1] = V.Value(top.n);
        return this.advance();
    }

    // Entscheidung A: Bezeugtes entsteht aus Bezeugtem - abgeleitete Werte
    // erben Bezeugtheit, brauchen also keine erneute Bezeugung.
    opAdd(ins) {
        if (this.stack.length < 2) return this.fail('STACK_UNDERFLOW', 'ADD verlangt zwei Elemente.', ins);
        const b = this.stack.pop();
        const a = this.stack.pop();
        if (!V.isValue(a) || !V.isValue(b)) {
            return this.fail('NOT_A_VALUE',
                'ADD verlangt zwei bezeugte Werte. Mit einem Potential laesst sich nicht rechnen.', ins);
        }
        this.stack.push(V.Value(a.n + b.n));
        return this.advance();
    }

    opShow(ins) {
        const top = this.top();
        if (top === undefined) return this.fail('STACK_UNDERFLOW', 'SHOW auf leerem Stack.', ins);
        if (!V.isValue(top)) {
            return this.fail('NOT_A_VALUE',
                'SHOW verlangt einen bezeugten Wert. Ein Potential ist nichts, das gezeigt werden koennte.', ins);
        }
        this.output.push(String(top.n));
        return this.advance();
    }

    // --- Zustandsuebergaenge ---------------------------------------------

    top() {
        return this.stack[this.stack.length - 1];
    }

    advance() {
        this.pc++;
        this.status = STATUS.RUNNING;
        this.blockedOn = null;
        return this.status;
    }

    // Blockieren heisst: pc bleibt stehen. Der naechste step() versucht es erneut.
    block(ins, why) {
        this.status = STATUS.BLOCKED;
        this.blockedOn = { op: ins.op, line: ins.line, why: why };
        return this.status;
    }

    halt() {
        this.status = STATUS.HALTED;
        this.blockedOn = null;
        return this.status;
    }

    fail(code, message, ins) {
        this.status = STATUS.ERROR;
        this.error = { code: code, message: message, line: ins ? ins.line : null };
        return this.status;
    }
}

// Treiber: laesst mehrere Kontexte abwechselnd Schritte tun.
// Bricht ab, wenn alle fertig sind ODER wenn niemand mehr vorankommen kann
// (alle blockiert, nichts mehr unterwegs) - das ist der Stillstand, den der
// einsame Kontext strukturell erreicht.
function run(contexts, maxRounds) {
    maxRounds = maxRounds || 500;
    let rounds = 0;

    while (rounds < maxRounds) {
        const allDone = contexts.every(c =>
            c.status === STATUS.HALTED || c.status === STATUS.ERROR);
        if (allDone) break;

        for (const c of contexts) c.step();
        rounds++;

        const noneCanProceed = contexts.every(c =>
            c.status === STATUS.BLOCKED || c.status === STATUS.HALTED || c.status === STATUS.ERROR);
        const messagesInFlight = contexts.some(c => {
            if (!c.bus) return false;
            const box = c.bus.inboxes.get(c.name);
            return !!box && box.length > 0;
        });

        if (noneCanProceed && !messagesInFlight) break;   // Stillstand
    }

    return {
        rounds: rounds,
        deadlocked: contexts.some(c => c.status === STATUS.BLOCKED)
    };
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { Context: Context, run: run, STATUS: STATUS };
}
