# ANANKE — Instruction Set and Argument

As of: 2026-08-04 · Supplements [CONCEPT.md](./CONCEPT.md)

---

## The two modes of being

On ANANKE there are two ways in which something can sit on the stack:

| Kind | Meaning |
|-----|-----------|
| **Potential(n)** | A proposal. Carries a number, but is **not a value**. Nothing can be computed with it. |
| **Value(n)** | An attested value. It exists. Only with it is computation possible. |

A literal **always** produces a Potential, never a value. That is the load-bearing premise.

---

## The instruction set (v0)

In the table below, *Bezeugung* (witnessing, the prose register for attestation) names
what `ATTEST` produces and `SEAL` requires.

| Op | Effect | Produces a value? |
|----|---------|---------------|
| `PROPOSE n` | Puts `Potential(n)` on the stack. | no |
| `OFFER` | Makes the topmost Potential available to the peer for Bezeugung. | no |
| `ATTEST` | Attests a Potential offered **by the peer**; sends the Bezeugung back. | no (for the attesting side) |
| `SEAL` | If a Bezeugung **from another** has arrived for the topmost Potential → it becomes a `Value`. Otherwise: **blocks**. | **yes — the only transition** |
| `ADD` | Two `Value` → `Value(sum)`. On a `Potential` → runtime error. | yes (derived) |
| `SHOW` | Outputs the topmost element. `Potential` → runtime error. | no |
| `HALT` | Ends the context. | no |

---

## The exhaustion argument over the ISA

> **Preliminary note on the name.** Until 2026-08-09 this section was called "The
> structural proof". That was an overclaim. What is here is an **exhaustion argument
> by code inspection** over a small instruction set — not a proof. A proof would need
> small-step reduction rules, induction over the step relation and ideally a
> mechanization (Lean/TLA⁺) that no single-context trace reaches a `Value`. That is missing.

**Claim:** Within a single execution context there is no path from `Potential`
to `Value`.

**Argument by exhaustion** — exactly two instructions put a `Value` on the stack:

1. **`SEAL` — the only *genesis*.** It requires a Bezeugung. A Bezeugung arises
   exclusively through `ATTEST`. `ATTEST` operates exclusively on an offer from the
   peer that has *arrived*. A context without a peer has no arrived offer → cannot
   execute `ATTEST` → produces no Bezeugung → `SEAL` blocks indefinitely.
2. **`ADD` — *propagation*, not genesis.** It requires two already attested `Value` as
   input and produces no new origin. It moves the problem, it does not solve it.

The earlier formulation "SEAL, ADD, *(no third)*" obscured that there is exactly **one**
genesis. Precisely: one genesis, one propagation.

**The lone path, made precise.** The earlier version claimed that "the lone path
necessarily ends in standstill". That is **false**: `PROPOSE 42; HALT` halts cleanly, with a
`Potential` on the stack. What is correct is:

> A lone program that **sets out to constitute a value** blocks.
> A lone program that does not — `PROPOSE 42; HALT`, say — runs through normally; it is only that no value ever comes about.

**Reach of the argument.** It holds for the ISA. Until 2026-08-09 it did *not* hold for the
**configuration** — see the correction under Decision D.

---

## Decisions taken

**A — Derived values inherit attestedness.** ✅ *decided, with the price named (2026-08-09)*

`ADD` on two attested values yields a value without a fresh Bezeugung. The attested
arises from the attested.

**The objection:** alterity is thereby a **bootstrap condition, not a standing
condition**. After the first Bezeugung the context is autonomous in every derivation —
exactly the notary pattern: the Other is needed *once* as a notary, after which the
certified documents are usable alone. That weakens any reading which understands
Bezeugung as ongoing ("I am because we are" as a state, not as a baptism).

**Why A stands all the same — the weighing, laid open:**
The alternative (every constitution of a value needs a fresh Bezeugung) is
philosophically more coherent and would be the more honest expression of the premise.
But it costs expressive power — even trivial programs become unwritable — and
**buys nothing against the core criticism**: a per-step co-signature protocol is still a
co-signature protocol. The Other would remain a rubber stamp, only consulted more often.

**Status: decided — A stays, the price is named.**
This weighing does not refute the objection, it accepts it: in ANANKE alterity is a
bootstrap condition, and that is a real weakness of the philosophical reading. It stands
all the same, because reversing it costs writability and gains nothing against the
actual criticism (co-signature).

To leave "open" what one does not intend to change after weighing it would be indecision
as a pose. The decision is taken; the objection remains documented as a known consequence
and will be reassessed in any successor design.

**B — Block, do not fail.**
The lone context gets **no** error message. It blocks. An error would say
"you did something wrong"; blocking says "the condition has not come about".
That is the ontological, not the procedural tone.

**C — The transport is interchangeable.**
The channel between contexts is an interface (`send`/`receive`). v0 uses an
in-memory channel (testable, headless); the two-process demo over TCP comes afterwards.
The claim hangs on the ISA, not on the transport.

**D — Self-attestation is ruled out.** ⚠️ *corrected 2026-08-09*

`ATTEST` operates exclusively on the incoming queue, never on its own stack.
There is no instruction that puts a context's own offer into its own incoming queue.

**The original version of this decision was refuted.** It claimed that self-attestation
was thereby "not expressible in the ISA" — and concluded from that that it was ruled out.
The conclusion was false. A context with `peer === name` sends its offer to itself; its
outbox *is* its inbox. `ATTEST` then correctly reads the incoming queue —
and finds its own offer. Result: a single context ran through
`PROPOSE → OFFER → ATTEST → SEAL → SHOW` and constituted `Value(42)` entirely alone.

The ISA was unchanged and correct throughout. The gap sat in the **configuration** — a
level the exhaustion argument did not consider at all. The MUST-BLOCK suite never tested
it (it used only `peer: null` or a genuine second context), was 7/7 green, and the
main claim was false all the same.

**Repair (two bolts, both tested):**
1. The constructor refuses `peer === name` with `SELF_PEER`.
2. `drain()` discards a context's own messages and binds a Bezeugung to the identity of
   the peer — an attestation from just any foreign sender is no testimony of the Other.

**The lesson that goes beyond this bug:** a falsification test that checks only the
instruction set backs only the instruction set. The load-bearing condition hung on
assumptions about the *embedding* of the machine that were nowhere checked. New
MUST-BLOCK cases must check the configuration too, not only the program.

---

## The MUST-BLOCK suite (the evidence artifact)

Analogous to PhiloScript's MUST-REJECT suite. The evidence is not the feature but the
falsification test:

| Case | Expectation |
|------|-----------|
| Lone context: `PROPOSE 42; SEAL; SHOW` | blocks at `SEAL`, never `halted` |
| Lone context: `PROPOSE 42; OFFER; SEAL` | blocks at `SEAL` |
| Lone context attempts `ATTEST` without an offer | blocks |
| `ADD` on two Potentials | runtime error `NOT_A_VALUE` |
| `SHOW` on a Potential | runtime error `NOT_A_VALUE` |
| **Configuration: `peer === self`** | **construction refused (`SELF_PEER`)** |
| **Configuration: Bezeugung from a foreign sender** | **discarded, blocks at `SEAL`** |
| **Two contexts, mutual Bezeugung** | **both `halted`, values exist** |
| Two contexts, derived value via `ADD` | both `halted` |

The two **configuration** cases were added on 2026-08-09. Their absence was the actual
gap in the evidence artifact: the suite was 7/7 green while the main claim was
refutable.

The penultimate case is the green counter-example: it is not that the machine simply
fails to work at all.

**What this suite still does not check** (open, named honestly): out-of-order delivery,
message loss, more than two contexts, a refusing peer, concurrent offers.
The bus is lossless and delivers immediately. For a "substrate", the operational
robustness is therefore largely untested.

---

## The witness attests blindly (known weakness, unresolved)

`ATTEST` takes the first offer that arrived and attests it — without inspecting the
value, without relation to its own proposal, without any possibility of refusing. **The
Other is a rubber stamp.** The alterity is purely mechanical ("a second context"), never
a matter of content.

Worth noting: `drain()` binds a **Bezeugung** to the identity of the peer, but not an
**offer** — every foreign offer lands in the queue. For the operational claim this is
harmless (accepting a foreign offer constitutes no value for the one accepting it),
and it is right in principle: only the *value-producing* input is bound.

But it makes visible what the mechanical repairs of 2026-08-09 did **not** achieve: they
rescued the operational claim, they did not resolve the co-signature criticism. As long
as *who* attests changes nothing about *what* comes about, the witness is fungible — and
that is precisely where ANANKE fails the retelling test (see [CONCEPT.md](./CONCEPT.md)).

The obvious way out — the witness co-determines the content of the value — was examined
and **rejected**: the result would be `f(proposal, contribution)`, a two-place function,
that is, a *more familiar* category than the one being escaped.

---

## What is NOT claimed here

> A VM cannot prove that another **human** sits at the other end. One
> human can operate two contexts. What is claimed is exclusively this: **the
> instruction set contains no path from Potential to Value within a single
> execution context.** That can be checked against the ISA table.

Likewise: JavaScript as the host of the VM is the acknowledged grounding caveat — the same
limit that PhiloScript draws for its host.
