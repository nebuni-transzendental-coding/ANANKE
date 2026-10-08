# ANANKE — Glossary

As of: 2026-10-08

This document exists because a review rightly objected to terminological drift:
"execution context / context / peer / the Other" and "Bezeugung (witnessing, the prose
register for attestation) / witness / attestation" were used as synonyms, each with a
different connotation. That is exactly where philosophical weight creeps in **without an
argument**. In a project whose value is the precision of its claim, that is a problem of
substance, not a question of style.

**Rule:** in code and in technical sections the technical column governs. The
philosophical reading may stand alongside it — but never as the justification of a
technical fact.

---

## Machine and participants

| Term | Technical (binding) | Philosophical reading (never load-bearing) |
|---------|-------------------------|-------------------------------------------|
| **Substrate** | A computable system with a fixed transition and an observation interface. For ANANKE: instruction set, context state and bus together. The term may be used as load-bearing. | "That on which everything else rests" — the reading that carries the project title. It carries no claim. |
| **Execution context** / **Context** | A `Context` instance: stack, program counter, incoming/outgoing queues, status. The only technical term for a participant. | — |
| **Peer** | The name of exactly *one* other context to which offers go (`this.peer`). Strictly pairwise. | — |
| **Endpoint** | What `Bus#connect(name)` returns: the only handle that can send in that name. It writes `from` itself. A name has at most one endpoint (`NAME_TAKEN`); a context keeps its own out of reach. | — |
| **the Other** | **Not a technical term.** Colloquial for "the peer". | Carries the Ubuntu connotation. May stand in prose, never in an argument. |
| **witness** | **Not a technical term.** The context that is currently executing `ATTEST`. | Suggests a capacity for judgment that the machine does not have — `ATTEST` attests blindly. |

> ⚠️ **Plurality vs. duality.** "Ubuntu" (*I am because **we** are*) implies a
> plural. ANANKE models exactly **one** Other (`peer` is a single field).
> Naming and artifact drift apart here; more than two contexts are not
> implemented.

---

## Operations

| Term | Technical (binding) | Note |
|---------|-------------------------|-----------|
| **Offer** (`offer`) | Message `{type:'offer', from, offerId, n}`, produced by `OFFER`. `from` is written by the bus. | Is **not** bound to the peer identity — every foreign offer lands in the queue. |
| **Attestation** (`attestation`) | Message `{type:'attestation', from, offerId}`, produced by `ATTEST`. `from` is written by the bus. | Is **bound to the peer identity**; foreign senders are discarded. Until 2026-10-08 the identity was whatever the sender wrote — see [DESIGN.md](./DESIGN.md), Decision E. |
| **Bezeugung** | Synonym for attestation. Preferred in prose, permitted in code comments. | Not a mechanism of its own. |
| **Sealing** (`SEAL`) | The only transition `Potential → Value`. Requires an attestation that has arrived and is peer-bound. | The only *genesis*. |

---

## Modes of being and stages

A review noted that the docs speak of *two* modes of being while the code carries *four*
states. Both are right — they are different categories:

**Modes of being** (two, in `values.js`; they are the ontological part):

| | |
|---|---|
| `Potential(n)` | A proposal. Carries a number, is **not a value**. Nothing can be computed with it. |
| `Value(n)` | An attested value. It exists. |

**Stages** (four, in the life cycle; they are the procedural part):

1. proposed — `Potential`, `offerId === null`
2. offered — `Potential`, `offerId` set
3. attested — an attestation has arrived, but `SEAL` has not yet been executed
4. sealed — `Value`

Stages 1–3 are all the same mode of being (`Potential`). Speaking of "two modes of being"
is correct; speaking of "two states" would not be.

---

## Terms of the argument

| Term | Meaning (binding) | Note |
|---------|-------------------------|-----------|
| **hard claim boundary** | The line, drawn in advance and not after the fact, between what can be read off the artifact and what would be claimed beyond it. For ANANKE: the ISA contains no path from Potential to Value within a single context; nothing is claimed about the human at the other end. See [CONCEPT.md](./CONCEPT.md). | **The term is taken over verbatim from the sister project PhiloScript.** One term, not two — whoever reads both repositories does not read two ideas here. |

---

## Terms that may *not* be used

| Forbidden | Why |
|----------|-------|
| "proves" for the exhaustion argument | It is code inspection, not a proof. See [DESIGN.md](./DESIGN.md). |
| "ontological rather than coordinative" | Prose without operational backing; struck 2026-08-09. |
| "another human", "another mind" | The machine cannot tell the difference — it sees a second context. |
| "revolutionary" | The project's anti-overclaim rule. |
