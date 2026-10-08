// ANANKE - The machine.
//
// An execution context (Context) is a stack machine. The load-bearing point
// (DESIGN.md, "The exhaustion argument over the ISA"):
//
//   There is exactly ONE instruction that turns a Potential into a value: SEAL.
//   SEAL requires a Bezeugung (witnessing, the prose register for attestation).
//   A Bezeugung arises exclusively through ATTEST. ATTEST operates exclusively on
//   the INCOMING queue (offers from the peer), never on its own stack (Decision D).
//   A context without an Other has no incoming offers -> no Bezeugung -> SEAL
//   blocks indefinitely.
//
// Decision B (DESIGN.md): the lone context BLOCKS, it does not fail.
// An error would say "you did something wrong". Blocking says "the condition
// has not come about" - the ontological, not the procedural tone.

let V;
if (typeof module !== 'undefined' && module.exports) {
    V = require('./values.js');
} else {
    // Browser: values.js was loaded beforehand as a <script> (global functions)
    V = {
        Potential: Potential, Value: Value,
        isPotential: isPotential, isValue: isValue
    };
}

// Each context's bus endpoint, kept out of reach of every caller (Decision E).
// Were it a property, anyone holding the peer's Context object could send an
// attestation in the peer's name that the peer never produced by ATTEST.
const endpoints = new WeakMap();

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
        this.peer = opts.peer || null;   // null = there is no Other

        // SELF_PEER - the configuration attack that defeated the load-bearing
        // condition. Without this guard the outbox was the inbox: a single context
        // with peer === name ran OFFER -> ATTEST -> SEAL and constituted a value
        // entirely alone. The ISA was unchanged and correct throughout - the gap
        // sat in the configuration. Decision D holds only with this guard.
        if (this.peer !== null && this.peer === this.name) {
            throw new Error('SELF_PEER: A context cannot be its own peer. ' +
                'Self-attestation would defeat the load-bearing condition of the machine.');
        }

        // Decision E: the context claims its own name on the bus and speaks only
        // through the endpoint it gets back. The bus stamps "from"; a second claim
        // on the same name is refused (NAME_TAKEN).
        if (opts.bus) endpoints.set(this, opts.bus.connect(this.name));

        this.program = program;
        this.pc = 0;
        this.stack = [];

        this.status = STATUS.RUNNING;
        this.error = null;        // { code, message, line }
        this.blockedOn = null;    // { op, line, why }
        this.output = [];

        this.incomingOffers = [];      // offers from the peer, waiting for ATTEST
        this.attestations = new Set(); // offerIds the peer has attested
        this.offerSeq = 0;
        this.stepCount = 0;
    }

    // Sort incoming messages. A Bezeugung is state, an offer is work that
    // waits for ATTEST.
    drain() {
        const endpoint = endpoints.get(this);
        if (!endpoint) return;
        let msg;
        while ((msg = endpoint.poll()) !== null) {
            // Own messages attest nothing - testimony about oneself is not testimony.
            if (msg.from === this.name) continue;

            if (msg.type === 'offer') {
                this.incomingOffers.push(msg);
            } else if (msg.type === 'attestation') {
                // A Bezeugung is bound to the identity of the peer. An attestation
                // from just anywhere (invented sender, foreign context) is no
                // testimony of the Other and is discarded.
                if (msg.from === this.peer) this.attestations.add(msg.offerId);
            }
        }
    }

    step() {
        if (this.status === STATUS.HALTED || this.status === STATUS.ERROR) return this.status;

        this.drain();
        this.stepCount++;

        const ins = this.program[this.pc];
        if (!ins) return this.halt();          // end of program = HALT

        switch (ins.op) {
            case 'PROPOSE': return this.opPropose(ins);
            case 'OFFER':   return this.opOffer(ins);
            case 'ATTEST':  return this.opAttest(ins);
            case 'SEAL':    return this.opSeal(ins);
            case 'ADD':     return this.opAdd(ins);
            case 'SHOW':    return this.opShow(ins);
            case 'HALT':    return this.halt();
            default:
                return this.fail('UNKNOWN_OP', 'Unknown instruction "' + ins.op + '".', ins);
        }
    }

    // --- Instructions ----------------------------------------------------

    // A literal ALWAYS produces a Potential. There is no instruction that
    // turns a literal directly into a value.
    opPropose(ins) {
        this.stack.push(V.Potential(ins.arg));
        return this.advance();
    }

    // Make the topmost Potential available to the peer for Bezeugung.
    opOffer(ins) {
        const top = this.top();
        if (top === undefined) return this.fail('STACK_UNDERFLOW', 'OFFER on an empty stack.', ins);
        if (!V.isPotential(top)) {
            return this.fail('NOT_A_POTENTIAL', 'OFFER requires a Potential; values are already attested.', ins);
        }

        let offerId = top.offerId;
        if (!offerId) {
            offerId = this.name + '#' + (this.offerSeq++);
            this.stack[this.stack.length - 1] = V.Potential(top.n, offerId);
        }

        // Without a peer the message goes nowhere - not an error, simply no event.
        const endpoint = endpoints.get(this);
        if (endpoint && this.peer) {
            endpoint.send(this.peer, { type: 'offer', offerId: offerId, n: top.n });
        }
        return this.advance();
    }

    // Attest an offer from the OTHER. Never operates on its own stack
    // (Decision D) - which is why self-attestation is not expressible.
    opAttest(ins) {
        if (this.incomingOffers.length === 0) {
            return this.block(ins, 'No offer from an Other present.');
        }
        const offer = this.incomingOffers.shift();
        const endpoint = endpoints.get(this);
        if (endpoint) {
            endpoint.send(offer.from, { type: 'attestation', offerId: offer.offerId });
        }
        return this.advance();
    }

    // The ONLY transition Potential -> Value. Requires a Bezeugung from another.
    opSeal(ins) {
        const top = this.top();
        if (top === undefined) return this.fail('STACK_UNDERFLOW', 'SEAL on an empty stack.', ins);
        if (!V.isPotential(top)) {
            return this.fail('NOT_A_POTENTIAL', 'SEAL requires a Potential.', ins);
        }
        if (!top.offerId || !this.attestations.has(top.offerId)) {
            return this.block(ins, 'No Bezeugung from another context for this Potential.');
        }
        this.stack[this.stack.length - 1] = V.Value(top.n);
        return this.advance();
    }

    // Decision A: the attested arises from the attested - derived values
    // inherit attestedness and therefore need no fresh Bezeugung.
    opAdd(ins) {
        if (this.stack.length < 2) return this.fail('STACK_UNDERFLOW', 'ADD requires two elements.', ins);
        const b = this.stack.pop();
        const a = this.stack.pop();
        if (!V.isValue(a) || !V.isValue(b)) {
            return this.fail('NOT_A_VALUE',
                'ADD requires two attested values. There is no computing with a Potential.', ins);
        }
        this.stack.push(V.Value(a.n + b.n));
        return this.advance();
    }

    opShow(ins) {
        const top = this.top();
        if (top === undefined) return this.fail('STACK_UNDERFLOW', 'SHOW on an empty stack.', ins);
        if (!V.isValue(top)) {
            return this.fail('NOT_A_VALUE',
                'SHOW requires an attested value. A Potential is not something that could be shown.', ins);
        }
        this.output.push(String(top.n));
        return this.advance();
    }

    // --- State transitions -----------------------------------------------

    top() {
        return this.stack[this.stack.length - 1];
    }

    advance() {
        this.pc++;
        this.status = STATUS.RUNNING;
        this.blockedOn = null;
        return this.status;
    }

    // Blocking means: the pc stays where it is. The next step() tries again.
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

// Driver: lets several contexts take steps in turn.
// Stops when all are done OR when nobody can make progress any more
// (all blocked, nothing in flight) - that is the standstill the lone
// context reaches structurally.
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
            const endpoint = endpoints.get(c);
            return !!endpoint && endpoint.pending() > 0;
        });

        if (noneCanProceed && !messagesInFlight) break;   // standstill
    }

    return {
        rounds: rounds,
        deadlocked: contexts.some(c => c.status === STATUS.BLOCKED)
    };
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { Context: Context, run: run, STATUS: STATUS };
}
