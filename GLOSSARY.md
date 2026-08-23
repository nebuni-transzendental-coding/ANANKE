# ANANKE — Glossar

Stand: 2026-08-09

Dieses Dokument existiert, weil ein Review zu Recht Begriffs-Drift bemängelt hat:
„Ausführungskontext / Kontext / Peer / der Andere" und „Bezeugung / Zeuge / Attestierung"
wurden synonym gebraucht, jeweils mit anderer Konnotation. Genau dort schleicht sich
philosophisches Gewicht **ohne Argument** ein. Bei einem Projekt, dessen Wert die Präzision
seiner Behauptung ist, ist das ein Substanzproblem, keine Stilfrage.

**Regel:** In Code und technischen Abschnitten gilt die technische Spalte. Die
philosophische Lesart darf danebenstehen — aber nie als Begründung eines technischen
Sachverhalts.

---

## Maschine und Beteiligte

| Begriff | Technisch (verbindlich) | Philosophische Lesart (nie beweisführend) |
|---------|-------------------------|-------------------------------------------|
| **Substrat** | Ein berechenbares System mit festgelegtem Übergang und Beobachtungsschnittstelle. Für ANANKE: Instruktionssatz, Kontext-Zustand und Bus zusammen. Der Begriff darf beweisführend stehen. | „Das, worauf alles Weitere aufruht" — die Lesart, die den Projekttitel trägt. Sie trägt keine Behauptung. |
| **Ausführungskontext** / **Kontext** | Eine `Context`-Instanz: Stack, Programmzähler, Ein-/Ausgangs-Warteschlangen, Status. Der einzige technische Begriff für einen Beteiligten. | — |
| **Peer** | Der Name genau *eines* anderen Kontexts, an den Angebote gehen (`this.peer`). Streng paarig. | — |
| **der Andere** | **Kein technischer Begriff.** Umgangssprachlich für „der Peer". | Trägt die Ubuntu-Konnotation. Darf in Prosa stehen, nie in einer Beweisführung. |
| **Zeuge** | **Kein technischer Begriff.** Der Kontext, der gerade `ATTEST` ausführt. | Suggeriert Urteilsfähigkeit, die die Maschine nicht hat — `ATTEST` bezeugt blind. |

> ⚠️ **Pluralität vs. Dualität.** „Ubuntu" (*Ich bin, weil **wir** sind*) impliziert
> Mehrzahl. ANANKE modelliert genau **einen** Anderen (`peer` ist ein einzelnes Feld).
> Naming und Artefakt driften hier auseinander; mehr als zwei Kontexte sind nicht
> implementiert.

---

## Vorgänge

| Begriff | Technisch (verbindlich) | Anmerkung |
|---------|-------------------------|-----------|
| **Angebot** (`offer`) | Nachricht `{type:'offer', from, offerId, n}`, erzeugt von `OFFER`. | Wird **nicht** an die Peer-Identität gebunden — jedes fremde Angebot landet in der Queue. |
| **Attestierung** (`attestation`) | Nachricht `{type:'attestation', from, offerId}`, erzeugt von `ATTEST`. | Wird **an die Peer-Identität gebunden**; fremde Absender werden verworfen. |
| **Bezeugung** | Synonym für Attestierung. In Prosa bevorzugt, in Codekommentaren zulässig. | Kein eigener Mechanismus. |
| **Versiegeln** (`SEAL`) | Der einzige Übergang `Potential → Value`. Verlangt eine eingegangene, peer-gebundene Attestierung. | Die einzige *Genesis*. |

---

## Seinsarten und Stadien

Ein Review merkte an, die Doks sprächen von *zwei* Seinsarten, während der Code *vier*
Zustände führe. Beides stimmt — es sind verschiedene Kategorien:

**Seinsarten** (zwei, in `values.js`, sie sind das Ontologische):

| | |
|---|---|
| `Potential(n)` | Ein Vorschlag. Trägt eine Zahl, ist **kein Wert**. Nichts kann damit berechnet werden. |
| `Value(n)` | Ein bezeugter Wert. Existiert. |

**Stadien** (vier, im Lebenszyklus, sie sind das Prozedurale):

1. vorgeschlagen — `Potential`, `offerId === null`
2. angeboten — `Potential`, `offerId` gesetzt
3. bezeugt — Attestierung liegt vor, aber `SEAL` noch nicht ausgeführt
4. versiegelt — `Value`

Stadium 1–3 sind alle dieselbe Seinsart (`Potential`). Die Rede von „zwei Seinsarten" ist
korrekt; die Rede von „zwei Zuständen" wäre es nicht.

---

## Begriffe der Beweisführung

| Begriff | Bedeutung (verbindlich) | Anmerkung |
|---------|-------------------------|-----------|
| **Ehrlichkeits-Grenze** | Die vorab — nicht nachträglich — gezogene Linie zwischen dem, was am Artefakt ablesbar ist, und dem, was darüber hinaus behauptet würde. Für ANANKE: der ISA enthält keinen Pfad von Potential zu Value innerhalb eines Kontexts; über den Menschen am anderen Ende wird nichts behauptet. Siehe [CONCEPT.md](./CONCEPT.md). | **Dasselbe Konzept heißt im Schwesterprojekt PhiloScript auf Englisch *hard claim boundary*.** Zwei Sprachen, ein Begriff — wer beide Repositories liest, liest hier nicht zwei Ideen. |

---

## Begriffe, die *nicht* verwendet werden dürfen

| Verboten | Warum |
|----------|-------|
| „beweist" für das Erschöpfungsargument | Es ist Code-Inspektion, kein Beweis. Siehe [DESIGN.md](./DESIGN.md). |
| „ontologisch statt koordinativ" | Prosa ohne operative Deckung; gestrichen 2026-08-09. |
| „anderer Mensch", „anderer Geist" | Die Maschine kann das nicht unterscheiden — sie sieht einen zweiten Kontext. |
| „revolutionär" | Anti-Overclaim-Regel des Projekts. |
