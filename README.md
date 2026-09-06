# ANANKE

**Type:** research artifact · not an application
**Status:** 9/9 MUST-BLOCK tests green (`npm test`, 2026-09-05)
**Runs:** `node demo/alone_and_together.js` — no dependencies, Node.js ≥14
**Not included:** a language for use, an alignment contribution, a proof (only an exhaustion argument), TCP transport

Claim precisely what holds and nothing beyond it — that is the rule behind these
four lines, not only behind the instruction set.

[![test](https://github.com/nebuni-transzendental-coding/ANANKE/actions/workflows/test.yml/badge.svg)](https://github.com/nebuni-transzendental-coding/ANANKE/actions/workflows/test.yml)

**A virtual machine on which no single execution context can constitute a value.**

An excerpt from the actual program output (`node demo/alone_and_together.js`), abridged —
omissions are marked with `[ ... ]`:

```
================================================================
  I. ONE CONTEXT, ALONE
================================================================
  [ ... ]
  Status      : BLOCKED
  Blocked at  : ATTEST (line 3)
  Reason      : No offer from an Other present.
  Stack       : Potential(42)
  Output      : (nothing)
  [ ... ]
================================================================
  II. THE SAME PROGRAM, TWO CONTEXTS
================================================================
  [alice]
    Status    : HALTED
    Stack     : Value(42)
    Output    : 42
  [ ... ]
```

The same program. In one case it blocks, in the other it runs to completion. The difference is not an
instruction — it is the Other.

---

## Why this exists

ANANKE is not a tool and solves no problem. It is one of three artifacts testing a
single methodological question:

> Can a philosophical premise **generate** a mechanism that an engineer would never
> have built out of expediency — or does the name of the premise merely get pinned
> afterwards onto a mechanism that was obvious anyway?

The enemy is not reducibility — every computable system can be reduced to something
— but **decoration**: a mechanism that would be identical without the premise.

ANANKE asks the question one level below grammar, in the **substrate**: not what can
be said, but what can be performed. Its predecessor PhiloScript made a counter-thesis
unwritable; here the counter-thesis is writable and simply never happens, because the
instruction set contains no path to it.

The answer this repository gets is not flattering to itself, and the section *"The
standing test — and why ANANKE does not pass it"* below says so: the reduction *"2-of-2
co-signature on a deliberately restricted VM"* predicts the behavior in full. What
survives is weaker and checkable — that the constraint was **generative**. Nobody
building a co-signature substrate out of expediency would have the literal `42` co-signed.

Three artifacts, one investigation, each at its own level:

| | Where the premise sits |
|---|---|
| [**PhiloScript**](https://github.com/nebuni-transzendental-coding/PhiloScript) | in the **grammar** — what can be said. The methodological precursor. |
| **ANANKE** (this repository) | in the **substrate** — what can be carried out. The substrate case study. |
| [**KARENZ**](https://github.com/nebuni-transzendental-coding/KARENZ) | in the **substrate** — what becomes readable, and by what. |

---

## The premise

On ANANKE a literal is **not a value**. `42` is an *unattested Potential*. It becomes a
value only through the Bezeugung (witnessing, the prose register for attestation) of a
second execution context.

Not some values — **not a single one**. Bezeugung is therefore not a function of the
machine but a **condition of its possibility**.

| Mode of being | Meaning |
|----------|-----------|
| `Potential(n)` | A proposal. Carries a number, but is not a value. Nothing can be computed with it. |
| `Value(n)` | An attested value. It exists. |

---

## The exhaustion argument

Exactly two instructions can put a `Value` on the stack:

1. **`SEAL` — the only *genesis*.** It requires a Bezeugung. A Bezeugung arises
   exclusively through `ATTEST`. `ATTEST` reads exclusively the *incoming* queue,
   never its own stack. A context without an Other has no incoming offers → no
   Bezeugung → `SEAL` blocks indefinitely.
2. **`ADD` — *propagation*, not genesis.** It requires two already attested values.

Put precisely: **a lone program that sets out to constitute a value blocks.**
(A lone program that does not — `PROPOSE 42; HALT`, say — runs through normally;
it is only that no value ever comes about.)

This is an **exhaustion argument by code inspection**, not a proof. A proof would need
reduction rules and induction over the step relation, ideally mechanized. That is
missing, and it is not claimed.

---

## Status

```bash
npm test    # MUST-BLOCK suite: 9/9
npm run demo
```

| | |
|---|---|
| Instruction set | 7 ops, fully implemented |
| MUST-BLOCK suite | 9/9 green (incl. 2 configuration attacks) |
| Transport | in-memory bus (v0), lossless and delivering immediately; a TCP version is open |
| Maturity | **Early concept validation.** The core claim runs; everything else is missing. |

### A refuted claim, documented (2026-08-09)

The first version claimed that no single context could constitute a value — with the
suite 7/7 green. **That was false.** A context with `peer === name` sends its offer to
itself, attests it and seals it: `Value(42)`, entirely alone. The instruction set was
unchanged and correct throughout; the gap sat in the **configuration**, which the
falsification test never checked.

Repaired (a constructor guard `SELF_PEER` plus binding the Bezeugung to the peer
identity); both attacks are test cases now. The episode is recorded here because it
carries the most important lesson of the project: **a falsification test that checks only
the instruction set backs only the instruction set.** Details in
[DESIGN.md](./DESIGN.md), Decision D.

---

## What ANANKE does **not** claim

> A VM cannot prove that another **human** sits at the other end. One human can
> operate two contexts. **We do not claim that either.** What is claimed is
> exclusively this: the instruction set contains no path from Potential to Value
> within a single execution context.

Likewise: JavaScript as the host is the acknowledged grounding caveat. And: no language
for use, no alignment contribution, no revolution in computer science.

These limits are stated here because the credibility of the work depends on their being
named as clearly as the success.

---

## The standing test — and why ANANKE does not pass it

> Can a computer scientist look at what was built and say *"ah, that is basically an X"* —
> and nothing is lost in the saying? Then the philosophy is decoration.

**ANANKE does not pass this test.** The reduction that fits is *"2-of-2 co-signature on a
deliberately restricted VM"*, and it predicts the behavior in full. Earlier versions of
this README claimed the opposite ("ontological, not coordinative") — that was prose
without operational backing and has been struck.

What is claimed instead is weaker and checkable: **the constraint was generative.**
Nobody who builds a co-signature substrate out of expediency would have the literal `42`
co-signed. The retelling describes the result correctly — it would never have produced it.

Whether generativity should replace the retelling test as the criterion is an **open,
contested question** (details and the counter-argument in [CONCEPT.md](./CONCEPT.md)). It
is not decided here in the project's favor.

---

## Documents

| | |
|---|---|
| [CONCEPT.md](./CONCEPT.md) | Why this presupposition, the failure at the retelling test, the hard claim boundary |
| [DESIGN.md](./DESIGN.md) | Instruction set, exhaustion argument, decisions A–D, known weaknesses |
| [GLOSSARY.md](./GLOSSARY.md) | Binding terms — which of them are technical and which may never be load-bearing |

Predecessor: [PhiloScript](https://github.com/nebuni-transzendental-coding/PhiloScript) — there
the philosophy sat in the grammar (*what is sayable*), here in the substrate (*what is enactable*).

Successor: [KARENZ](https://github.com/nebuni-transzendental-coding/KARENZ) — likewise a
substrate, and it builds on the lesson documented above: KARENZ cites ANANKE's
`peer === self` break (7/7 green, main claim false all the same) and introduces on that
basis a negative control into its own argument — a deliberately violated invariant that
the reviewer *must* see if the green suite is to back anything at all.

---

## License

MIT — see [LICENSE](LICENSE). Jonas Landeck, 2026.

---

*Ἀνάγκη — necessity. The power to which even the gods are subject.*
