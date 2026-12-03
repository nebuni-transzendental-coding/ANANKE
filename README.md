# ANANKE

**Type:** research artifact · not an application
**Status:** 12/12 green — 11 must-block cases, 1 boundary case · open world: 7/7, holds with more contexts, a lossy transport and forging tenants (`npm test`, `npm run open-world`, 2026-12-03)
**Runs:** `node demo/alone_and_together.js` — no dependencies; tested on Node.js 22 and 24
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

**What came out, in one line:** the premise can be enforced in a substrate, and the
mechanism it forces is one computer science already has a name for. The premise
generated the design; it did not produce a new kind of mechanism.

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
npm test    # 11 must-block cases + 1 boundary case
npm run demo
npm run open-world   # F4: more contexts, lossy transport, foreign tenants (OPEN_WORLD.md)
```

| | |
|---|---|
| Instruction set | 7 ops, fully implemented |
| MUST-BLOCK suite | 12/12 green: 11 must-block cases (incl. 2 configuration and 2 channel attacks), 1 boundary case that runs through by design |
| Open world (F4) | 7/7: 2000 random worlds each with 3–6 contexts, with a transport that delays, reorders and drops, and with forging tenants — no violation; two negative controls fire; the name boundary shown twice (W4, W5). See [OPEN_WORLD.md](./OPEN_WORLD.md) |
| Transport | in-memory bus (v0), lossless and delivering immediately; the bus, not the sender, writes the sender's name (Decision E); no TCP transport |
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

### The same lesson, a second time (2026-10-08)

The repair above bound a Bezeugung to the peer's name — but to the name **the sender wrote
into the message**. The bus delivered any `from`. One context, with no peer on the bus at
all, plus one message claiming to come from that peer: `Value(42)`. The suite was 9/9
green; its forgery case had used a made-up stranger, the one sender the binding was built
to reject.

Repaired: the bus writes the sender itself, and a name can be held by only one endpoint
(`NAME_TAKEN`). Two channel attacks are test cases now, and so is the place where the
claim stops — if the host itself holds the peer's name, it *is* the Other, and that case
runs through by design. Details in [DESIGN.md](./DESIGN.md), Decision E. The lesson, one
place further out: **a forgery test that tries only the forgery the guard was built for
backs only that forgery.**

---

## What ANANKE does **not** claim

> A VM cannot prove that another **human** sits at the other end. One human can
> operate two contexts. **We do not claim that either.** What is claimed is
> exclusively this: the instruction set contains no path from Potential to Value
> within a single execution context.

Nor does ANANKE claim that the Other *judges* anything. The peer attests whatever it is
offered: `ATTEST` takes the next offer in the queue and never looks at the number. A peer
whose whole program is `ATTEST; HALT` turns a proposed `-999999` into `Value(-999999)`
(run 2026-11-05). The alterity is mechanical — "a second context" — and the Other is, in
the end, a rubber stamp that can only withhold by not running. Recorded as an unresolved
weakness in [DESIGN.md](./DESIGN.md), "The witness attests blindly"; named here so that the
word *witnessing* is not read as more than that. *(Added 2026-11-05.)*

Likewise: JavaScript as the host is the acknowledged grounding caveat — what counts as
the public interface (in scope) and what as reaching around it (the trusted host) is
drawn in [DESIGN.md](./DESIGN.md), Decision E. And: no language for use, no alignment
contribution, no revolution in computer science.

Nor that the Other is a *particular* one. On a bus with other tenants, whoever connects
a name first is the Other for every context that names it as peer — and the context
meant to hold that name can no longer be built (`NAME_TAKEN`). A value then comes about
with no `ATTEST` executed anywhere. Run as W4 in [OPEN_WORLD.md](./OPEN_WORLD.md).
*(Added 2026-12-02.)* The holder of that name can even attest in advance: offer ids are
predictable (`alice#0`), so an attestation sent before `alice` has offered anything still
seals her value (W5, *added 2026-12-03*).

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

## Related work

ANANKE's mechanism has well-known relatives, and the retelling above names the closest:

- **Co-signature and dual control.** 2-of-2 multisignature schemes, the two-person rule,
  four-eyes approval: an action takes effect only with a second party's consent. ANANKE
  applies this to *being a value at all*, down to the literal — which is the part no
  engineer would choose, and the only part claimed.
- **Endorsement in information-flow control.** In integrity-tracking systems (for
  example Myers and Liskov's decentralized label model, as used in Jif) data can only
  gain trust through an explicit endorsement by an authority. ANANKE's `SEAL` is an
  endorsement that the endorsing context can never grant itself.
- **"Make illegal states unrepresentable"** — Yaron Minsky's maxim, which the sister
  project [PhiloScript](https://github.com/nebuni-transzendental-coding/PhiloScript)
  carries into grammar. ANANKE moves it from what can be written to what can be performed.
- **Mutation testing** — DeMillo, Lipton and Sayward, "Hints on Test Data Selection",
  *IEEE Computer* 11(4), 1978: a suite is only as strong as the faults it has been shown to
  catch. The two refutations above are that lesson learned the hard way — the forgery test
  had been shown to catch one forger, the made-up stranger, and no other. *(Added
  2026-11-05.)*

---

## A note on names

*Ananke* (Ἀνάγκη) is the Greek personification of necessity. The name is also used by
an unrelated research project, the provenance framework for stream processing by
Palyvos-Giannas et al. (PVLDB 14(3), 2021); there is no connection.

"Transcendental" is used by analogy with Kant — for him it names the conditions under
which knowledge of objects is possible at all; here, the conditions under which this
machine can compute. The analogy lies in the shape of the question and claims nothing
about Kant. The word also appears in Yusuke Endoh's *transcendental programming*
(programs written to self-imposed, impractical constraints) — a different sense, though
a related spirit.

---

## How this was made

This repository was built with AI assistance. Every commit carries a `Co-Authored-By`
line naming the Claude model (Anthropic) that worked on it. The questions, the criteria
and the decisions are Jonas Landeck's — what to test, which result to keep, which claim
to withdraw (the two refutations above among them), and what to publish. Code and prose
were drafted together with the models and kept only after they had been run and checked;
the status line at the top is a measured run, with its command and date.

`OPEN_WORLD.md` and `tests/open_world.js` came later (2026-12-02): a critique by another
model (Grok, xAI) demanded an open world, Claude Opus 5.5 drafted a fourth filter for it
in the sister project KARENZ, and ANANKE is the first artifact it was applied to without
having been written against it. Predictions first, then the script; the document says
what the run is worth.

---

## Refute this

The claim is narrow on purpose, so that it can fail. If you find a way to reach a
`Value` from a single context through the public interface — a program, a configuration,
a sequence of bus calls — please open an issue. Two such ways have been found so far;
both are documented above, and both are now test cases.

---

## Documents

| | |
|---|---|
| [CONCEPT.md](./CONCEPT.md) | Why this presupposition, the failure at the retelling test, the hard claim boundary |
| [DESIGN.md](./DESIGN.md) | Instruction set, exhaustion argument, decisions A–E, known weaknesses |
| [OPEN_WORLD.md](./OPEN_WORLD.md) | The fourth filter (draft) applied: more contexts, lossy transport, foreign tenants, and who the Other is in an open world |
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
