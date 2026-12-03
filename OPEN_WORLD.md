# Open world — the fourth filter applied to ANANKE

**Status:** 7/7 expectations confirmed — W1–W4 and two negative controls predicted, W5 added after a review (`node tests/open_world.js`, 2026-12-03)
**Result in one line:** the binding claim survives more contexts, a lossy transport and forging tenants unchanged; in an open world the Other is whoever connected the name first.
**Filter:** F4 (draft), stated in [KARENZ/OPEN_WORLD.md](https://github.com/nebuni-transzendental-coding/KARENZ/blob/master/OPEN_WORLD.md)

---

## Why ANANKE, and what is being tested

F4 was written with KARENZ in view. Whether it sifts at all needs an artifact it was
not written against. ANANKE is that artifact, and its own `DESIGN.md` names what its
suite does not check: *"out-of-order delivery, message loss, more than two contexts, a
refusing peer, concurrent offers."* Those are open-world conditions.

In short, F4 violates the context assumption that carries the thesis on purpose and
asks what is left of F1. Outcomes: (a) survives without addition; (b) survives only with
an added mechanism M — admissible if M is inert in the closed world and does not
contradict the premise; (c) breaks.

**A gap in F4, found before the run.** F4 asks "what is left of F1". For ANANKE nothing
of F1 is left to lose: the README already concedes that *2-of-2 co-signature* predicts
the behaviour in full. F4 does not say what to test when F1 has already failed. Applied
here to the claim ANANKE does make — the binding claim: *no single execution context can
constitute a value through the public interface.* F4 needs a sentence saying so.

## The invariants

Checked on every successful `SEAL` of a Potential with offer id *o* and number *n* in a
context *c*:

- **I_A — the substrate's own guarantee.** Before the seal, the transport delivered to
  *c* an attestation for *o*, stamped with the sender `c.peer`, and `c.peer ≠ c.name`.
- **I_B — "the Other is a context".** That attestation was produced by an executed
  `ATTEST` in a context named `c.peer`, on an offer from *c* with id *o* and number *n*.

I_A is what Decisions D and E promise. I_B is stronger: it is what the word *Other*
suggests and what `DESIGN.md` Decision E explicitly does not promise.

## Predictions, written before the run

- **W1 — more than two contexts.** Random worlds of 3–6 contexts, random programs,
  random peers (existing, missing, shared by several, cycles), in-order bus, random
  scheduling order. *Expected:* I_A and I_B hold in every run, and seals do happen (the
  check is not vacuous). *Refuted by* any violation.
- **W2 — a transport that keeps only its one promise.** Same worlds over a bus that
  stamps the sender but delays, reorders and drops messages. *Expected:* I_A and I_B
  hold; fewer seals and more standstills — loss costs liveness, never safety.
  *Refuted by* any violation.
- **W3 — foreign tenants under fresh names.** W1 plus raw bus clients that are not
  contexts, connected under names no context uses, sending forged attestations with
  guessed offer ids (`name#0`, `name#1`, …) and offers to every name. *Expected:* I_A and
  I_B hold. *Refuted by* any violation.
- **W4 — a tenant holds the peer's name first.** A raw client connects as `p` before the
  context `p` exists, then attests whatever arrives. *Expected:* the context with peer
  `p` reaches `Value(42)` with no `ATTEST` executed anywhere — I_A holds, I_B fails — and
  the real context `p` cannot be constructed afterwards (`NAME_TAKEN`): the intended
  Other is locked out. `DESIGN.md` documents this boundary for *the host*; the prediction
  is that in a world with tenants it belongs to *any* tenant that connects first.

**Negative controls** — the checker must fire when the guarantee is broken:

- **NC1:** W3 with the peer binding of Decision D removed from `drain()`. *Expected:*
  I_A fires in some runs.
- **NC2:** a lone context after `ctx.attestations.add('solo#0')` (out of scope by
  Decision E, used here only as a planted fault). *Expected:* I_A fires.

**Expected verdict.** For the binding claim, outcome (a) under W1–W3: ANANKE was built
for more than one context, so opening the world in that direction costs it nothing.
W4 shows what "the Other" means in an open world: whoever connected the name first. The
M that would make the Other a *specific* party — authenticated names, keys — would be
inert in the closed world, but it is exactly the co-signature F1 already names. Opening
the world pushes ANANKE further into the X it concedes; it does not move it out.

## Run

`node tests/open_world.js`, 2026-12-02, Node.js 24.11. Nothing in `src/` changed; W1, W3
and W4 use the real `Bus`. 2000 seeded worlds per sweep.

| | Result |
|---|---|
| W1 | confirmed. 0 runs with violations; 361 seals. |
| W2 | confirmed. 0 runs with violations; 224 seals — loss and reordering cost liveness only. |
| W3 | confirmed. 0 runs with violations; 397 seals; every forged attestation discarded. |
| W4 | confirmed. `c` halts with output `42`, **0** `ATTEST`s executed anywhere; I_A holds, I_B is violated; constructing the real context `p` afterwards fails with `NAME_TAKEN`. |
| NC1 | confirmed. With the peer binding removed, 1581 of 2000 runs violate I_A — the checker sees it. |
| NC2 | confirmed. The lone context blocks; after `attestations.add('solo#0')` it halts with `42`, and I_A fires. |

**What these confirmations are worth.** The random programs are crude: most of them end
in a runtime error before sealing anything, so 361 seals in 2000 worlds is thin. W1–W3
show that no violation turned up among those seals, not that none exists. Not tested: a
refusing peer — the instruction set has no way to refuse, and a dropped message (W2) is
the nearest thing. NC1 and NC2 matter more than the green lines: without them the sweep
could be green because it looks at nothing.

## Verdict

**Outcome (a) for the binding claim, with W4 at its edge.** ANANKE was built for more
than one context; opening the world in that direction costs it nothing. Four of the five
conditions `DESIGN.md` names as unchecked — more than two contexts, out-of-order
delivery, message loss, concurrent offers — are now run, and the claim holds under all
of them.

**W4 is what the open world adds.** `DESIGN.md` Decision E says that if *the host*
connects the peer's name first, it is the Other. In a world with tenants that is true of
*any* tenant, and it has a second side the documents did not name: the intended Other is
locked out, because its name is taken. The substrate guarantees that someone else
attested (I_A); it does not guarantee who (I_B).

**The M that would close W4** — authenticated names, keys bound to identities — would be
inert in the closed world and would not contradict the premise. It is also exactly
*2-of-2 co-signature*, the X under which ANANKE already fails F1. Opening the world
pushes ANANKE further into the X it concedes; it does not move it out.

## What this says about F4

Two artifacts, two different outcomes: KARENZ needed an M and turned into a cooldown
without it; ANANKE passed unchanged. So F4 does not pass everything and does not fail
everything — on two samples, one of which it was written against. And it needs one more
sentence: *if F1 has already failed, apply F4 to the claim the artifact still makes.*

---

## Since then (2026-12-03)

**W5 — attesting before the offer exists.** *Added after a model review (Gemini), not a
prediction.* Offer ids are `name#counter`, so they can be guessed. A raw client holding
the peer's name — the W4 situation — sends `attestation alice#0` after `alice` has
connected but before she has run a single step. `alice` then runs `PROPOSE 42; OFFER;
SEAL` and halts with `42`; no offer existed when the attestation was sent, and no `ATTEST`
ran anywhere. I_A holds, I_B is violated. This is the W4 boundary one step earlier in
time: the witness is blind not only to the content of what it attests but to whether it
exists yet. It refutes nothing the substrate claims; it is now a case in the suite that
runs through by design.
