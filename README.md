# ANANKE

**Typ:** Forschungsartefakt · keine Anwendung
**Status:** 9/9 MUST-BLOCK-Tests grün (`npm test`, 05.09.2026)
**Läuft:** `node demo/alone_and_together.js` — keine Abhängigkeiten, Node.js ≥14
**Nicht enthalten:** Gebrauchssprache, Alignment-Beitrag, Beweis (nur Erschöpfungsargument), TCP-Transport

Präzise behaupten, was gilt, und nichts darüber hinaus — das ist die Regel hinter
diesen vier Zeilen, nicht nur hinter dem Instruktionssatz.

[![test](https://github.com/nebuni-transzendental-coding/ANANKE/actions/workflows/test.yml/badge.svg)](https://github.com/nebuni-transzendental-coding/ANANKE/actions/workflows/test.yml)

**Eine virtuelle Maschine, auf der kein einzelner Ausführungskontext einen Wert konstituieren kann.**

Auszug aus der echten Programmausgabe (`node demo/alone_and_together.js`), gekürzt —
Auslassungen sind mit `[ ... ]` markiert:

```
================================================================
  I. EIN KONTEXT, ALLEIN
================================================================
  [ ... ]
  Status      : BLOCKED
  Steht bei   : ATTEST (Zeile 3)
  Grund       : Kein Angebot eines Anderen vorhanden.
  Stack       : Potential(42)
  Ausgabe     : (nichts)
  [ ... ]
================================================================
  II. DASSELBE PROGRAMM, ZWEI KONTEXTE
================================================================
  [alice]
    Status    : HALTED
    Stack     : Value(42)
    Ausgabe   : 42
  [ ... ]
```

Dasselbe Programm. Einmal blockiert es, einmal läuft es durch. Der Unterschied ist
nicht eine Instruktion — es ist der Andere.

---

## Die Setzung

Auf ANANKE ist ein Literal **kein Wert**. `42` ist ein *unbezeugtes Potential*. Es wird
zum Wert erst durch die Bezeugung eines zweiten Ausführungskontexts.

Nicht manche Werte — **kein einziger**. Damit ist Bezeugung keine Funktion der Maschine,
sondern eine **Bedingung ihrer Möglichkeit**.

| Seinsart | Bedeutung |
|----------|-----------|
| `Potential(n)` | Ein Vorschlag. Trägt eine Zahl, ist aber kein Wert. Nichts kann damit berechnet werden. |
| `Value(n)` | Ein bezeugter Wert. Existiert. |

---

## Das Erschöpfungsargument

Genau zwei Instruktionen können einen `Value` auf den Stack legen:

1. **`SEAL` — die einzige *Genesis*.** Verlangt eine Bezeugung. Bezeugungen entstehen
   ausschließlich durch `ATTEST`. `ATTEST` liest ausschließlich die *Eingangs*-Warteschlange,
   nie den eigenen Stack. Ein Kontext ohne Anderen hat keine eingehenden Angebote → keine
   Bezeugung → `SEAL` blockiert unbegrenzt.
2. **`ADD` — *Propagation*, keine Genesis.** Verlangt zwei bereits bezeugte Werte.

Präzise formuliert: **ein einsames Programm, das einen Wert konstituieren will, blockiert.**
(Ein einsames Programm, das das nicht will — etwa `PROPOSE 42; HALT` — läuft normal durch;
es entsteht nur nie ein Wert.)

Das ist ein **Erschöpfungsargument per Code-Inspektion**, kein Beweis. Ein Beweis bräuchte
Reduktionsregeln und Induktion über die Schrittrelation, idealerweise mechanisiert. Das
fehlt und wird nicht behauptet.

---

## Status

```bash
npm test    # MUST-BLOCK-Suite: 9/9
npm run demo
```

| | |
|---|---|
| Instruktionssatz | 7 Ops, vollständig implementiert |
| MUST-BLOCK-Suite | 9/9 grün (inkl. 2 Konfigurations-Angriffe) |
| Transport | In-Memory-Bus (v0), verlustfrei & sofort zustellend; TCP-Fassung offen |
| Reifegrad | **Frühe Konzeptvalidierung.** Der Kern-Claim läuft; alles andere fehlt. |

### Ein widerlegter Claim, dokumentiert (2026-08-09)

Die erste Fassung behauptete, kein einzelner Kontext könne einen Wert konstituieren — bei
7/7 grüner Suite. **Das war falsch.** Ein Kontext mit `peer === name` schickt sein Angebot
an sich selbst, bezeugt es und versiegelt es: `Value(42)`, ganz allein. Der Instruktionssatz
war dabei unverändert korrekt; die Lücke saß in der **Konfiguration**, die der
Widerspruchstest nie prüfte.

Repariert (Konstruktor-Guard `SELF_PEER` + Bindung der Bezeugung an die Peer-Identität),
beide Angriffe sind jetzt Testfälle. Die Episode steht hier, weil sie die wichtigste Lehre
des Projekts trägt: **ein Widerspruchstest, der nur den Instruktionssatz prüft, belegt nur
den Instruktionssatz.** Details in [DESIGN.md](./DESIGN.md), Entscheidung D.

---

## Was ANANKE **nicht** behauptet

> Eine VM kann nicht beweisen, dass am anderen Ende ein anderer **Mensch** sitzt. Ein
> Mensch kann zwei Kontexte betreiben. **Das behaupten wir auch nicht.** Behauptet wird
> ausschließlich: der Instruktionssatz enthält keinen Pfad von Potential zu Value
> innerhalb eines Ausführungskontexts.

Ebenso: JavaScript als Wirt ist die eingestandene Erdungs-Caveat. Und: keine
Gebrauchssprache, kein Alignment-Beitrag, keine Revolution der Informatik.

Diese Grenzen stehen hier, weil die Glaubwürdigkeit daran hängt, dass sie genauso klar
benannt sind wie der Erfolg.

---

## Der stehende Test — und warum ANANKE ihn nicht besteht

> Kann ein Informatiker das Gebaute ansehen und sagen *"ah, das ist im Grunde ein X"* —
> und dabei geht nichts verloren? Dann ist die Philosophie Dekoration.

**ANANKE besteht diesen Test nicht.** Die passende Reduktion lautet *„2-of-2-Kosignatur auf
einer absichtlich beschränkten VM"*, und sie sagt das Verhalten vollständig vorher. Frühere
Fassungen dieses README behaupteten das Gegenteil („ontologisch, nicht koordinativ") —
das war Prosa ohne operative Deckung und ist gestrichen.

Was stattdessen behauptet wird, ist schwächer und prüfbar: **der Zwang war generativ.**
Niemand, der aus Zweckmäßigkeit ein Kosignatur-Substrat baut, lässt das Literal `42`
kosignieren. Die Umerzählung beschreibt das Ergebnis korrekt — sie hätte es nie erzeugt.

Ob Generativität den Umerzählungs-Test als Maßstab ablösen sollte, ist eine **offene,
strittige Frage** (Details und Gegenargument in [CONCEPT.md](./CONCEPT.md)). Sie ist hier
nicht zugunsten des Projekts entschieden.

---

## Dokumente

| | |
|---|---|
| [CONCEPT.md](./CONCEPT.md) | Warum diese Voraussetzung, das Scheitern am Umerzählungs-Test, die Ehrlichkeits-Grenze |
| [DESIGN.md](./DESIGN.md) | Instruktionssatz, Erschöpfungsargument, Entscheidungen A–D, bekannte Schwächen |
| [GLOSSARY.md](./GLOSSARY.md) | Verbindliche Begriffe — welche technisch sind und welche nie beweisführend sein dürfen |

Vorgänger: [PhiloScript](https://github.com/nebuni-transzendental-coding/PhiloScript) — dort saß
die Philosophie in der Grammatik (*was sagbar ist*), hier im Substrat (*was vollziehbar ist*).

Nachfolger: [KARENZ](https://github.com/nebuni-transzendental-coding/KARENZ) — ebenfalls ein
Substrat, und es baut auf der oben dokumentierten Lehre auf: KARENZ zitiert ANANKEs
`peer === self`-Bruch (7/7 grün, Hauptclaim trotzdem falsch) und führt daraufhin eine
Negativkontrolle in die eigene Beweisführung ein — eine absichtlich verletzte Invariante,
die der Prüfer sehen *muss*, damit die grüne Suite überhaupt etwas belegt.

---

## Lizenz

MIT — siehe [LICENSE](LICENSE). Jonas Landeck, 2026.

---

*Ἀνάγκη — Notwendigkeit. Die Macht, der auch die Götter unterliegen.*
