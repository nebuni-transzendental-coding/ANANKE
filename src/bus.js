// ANANKE - Der Kanal zwischen Ausfuehrungskontexten.
//
// Entscheidung C (DESIGN.md): Der Transport ist austauschbar. Der Claim haengt am
// Instruktionssatz, nicht am Kanal. v0 nutzt diesen In-Memory-Bus (headless testbar);
// eine TCP-Fassung kann dieselbe Schnittstelle bedienen: connect / send / poll.
//
// Nachrichten-Arten:
//   { type: 'offer',       from, offerId, n }  - ein Potential wird zur Bezeugung angeboten
//   { type: 'attestation', from, offerId }     - eine Bezeugung kehrt zurueck

class Bus {
    constructor() {
        this.inboxes = new Map();
        this.log = [];   // vollstaendige Zustellhistorie (fuer Demo/Nachvollzug)
    }

    connect(name) {
        if (!this.inboxes.has(name)) this.inboxes.set(name, []);
    }

    send(to, msg) {
        if (!this.inboxes.has(to)) {
            // Kein solcher Kontext: die Nachricht kommt nie an. Kein Fehler -
            // Zustellung an einen nicht existierenden Anderen ist schlicht kein Ereignis.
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
