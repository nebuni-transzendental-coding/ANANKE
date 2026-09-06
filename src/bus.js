// ANANKE - The channel between execution contexts.
//
// Decision C (DESIGN.md): the transport is interchangeable. The claim hangs on the
// instruction set, not on the channel. v0 uses this in-memory bus (testable headless);
// a TCP version can serve the same interface: connect / send / poll.
//
// Message kinds - "Bezeugung" is witnessing, the prose register for attestation:
//   { type: 'offer',       from, offerId, n }  - a Potential is offered up for Bezeugung
//   { type: 'attestation', from, offerId }     - a Bezeugung comes back

class Bus {
    constructor() {
        this.inboxes = new Map();
        this.log = [];   // complete delivery history (for the demo, for tracing)
    }

    connect(name) {
        if (!this.inboxes.has(name)) this.inboxes.set(name, []);
    }

    send(to, msg) {
        if (!this.inboxes.has(to)) {
            // No such context: the message never arrives. Not an error -
            // delivery to an Other that does not exist is simply not an event.
            this.log.push({ delivered: false, to: to, msg: msg });
            return false;
        }
        this.inboxes.get(to).push(msg);
        this.log.push({ delivered: true, to: to, msg: msg });
        return true;
    }

    poll(name) {
        const box = this.inboxes.get(name);
        if (!box || box.length === 0) return null;
        return box.shift();
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { Bus: Bus };
}
