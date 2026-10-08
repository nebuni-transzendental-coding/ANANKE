// ANANKE - The channel between execution contexts.
//
// Decision C (DESIGN.md): the transport is interchangeable. The claim hangs on the
// instruction set, not on the channel. v0 uses this in-memory bus (testable headless);
// a TCP version can serve the same interface: connect -> endpoint { send, poll, pending }.
//
// Decision E (DESIGN.md, 2026-10-08): the bus, not the sender, writes "from".
// Until then the bus had a public send(to, msg) that delivered whatever "from" the
// caller wrote. A single context, with no peer on the bus at all, reached Value(42)
// because one message claimed the peer's name. The suite never saw it: its forgery
// case used a made-up stranger, the one sender the peer binding was built to reject.
// Now a name is held by exactly one endpoint, only that endpoint can speak in it,
// and the inboxes are not reachable from outside.
//
// Message kinds - "Bezeugung" is witnessing, the prose register for attestation:
//   { type: 'offer',       from, offerId, n }  - a Potential is offered up for Bezeugung
//   { type: 'attestation', from, offerId }     - a Bezeugung comes back

class Bus {
    constructor() {
        const inboxes = new Map();   // private: no caller can push into an inbox
        const log = [];              // complete delivery history (for tracing)

        this.log = log;

        // Claims a name on this bus and returns the only handle that can speak in it.
        this.connect = function (name) {
            if (inboxes.has(name)) {
                throw new Error('NAME_TAKEN: "' + name + '" is already connected to this bus. ' +
                    'Only the endpoint that connected a name can speak in it.');
            }
            const box = [];
            inboxes.set(name, box);

            return Object.freeze({
                name: name,
                send: function (to, msg) {
                    // The sender's own claim about who it is does not count.
                    const stamped = Object.freeze(Object.assign({}, msg, { from: name }));
                    const target = inboxes.get(to);
                    if (!target) {
                        // No such context: the message never arrives. Not an error -
                        // delivery to an Other that does not exist is simply not an event.
                        log.push({ delivered: false, to: to, msg: stamped });
                        return false;
                    }
                    target.push(stamped);
                    log.push({ delivered: true, to: to, msg: stamped });
                    return true;
                },
                poll: function () {
                    return box.length === 0 ? null : box.shift();
                },
                pending: function () {
                    return box.length;
                }
            });
        };

        Object.freeze(this);
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { Bus: Bus };
}
