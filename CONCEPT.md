# ANANKE — Transzendentales Substrat

**Eine virtuelle Maschine, deren Bedingungen der Möglichkeit philosophisch strukturiert sind.**

Stand: 2026-08-09 · Status: frühe Konzeptvalidierung — der Kern-Claim läuft, 9/9 MUST-BLOCK-Fälle grün
· Vorgänger: [PhiloScript](https://github.com/nebuni-transzendental-coding/PhiloScript)
· Nachfolger: [KARENZ](https://github.com/nebuni-transzendental-coding/KARENZ)

---

## Nordstern

PhiloScript hat gezeigt, dass eine philosophische Gegenthese **grammatikalisch**
unausdrückbar gemacht werden kann. Belegt ist das an zwei Instanzen: 59/59 Sprachfälle,
dazu 9/9 Falsifizierer gegen die Einbettung der Teilsprachen in ihren Wirt. Das Projekt
ist abgeschlossen.

ANANKE geht eine Ebene tiefer. Nicht: *was kann man in dieser Sprache sagen?*
Sondern: **was muss wahr sein, damit Berechnung überhaupt möglich ist?**

Das ist "transzendental" im wörtlichen, Kantischen Sinn — nicht "jenseits", sondern
*die Bedingungen der Möglichkeit*. Bei PhiloScript saß die Philosophie in der Grammatik.
Hier soll sie im **Substrat** sitzen: in dem, was die Maschine überhaupt tun kann,
bevor irgendein Programm geschrieben ist.

---

## Die fünf unsichtbaren Voraussetzungen

Gängige VMs — JVM, CPython, V8, WASM — setzen diese fünf Dinge voraus. Nicht als Feature,
sondern als unhinterfragte Bedingung:

| # | Voraussetzung | Was sie bedeutet |
|---|---------------|------------------|
| 1 | **Identität besteht fort** | Eine Speicheradresse bedeutet über die Zeit dasselbe. |
| 2 | **Ausführung ist erzwingbar** | Du rufst auf, es läuft. Jetzt. Forcieren ist der Default. |
| 3 | **Berechnung ist allein möglich** | Ein Prozess kann für sich rechnen, ohne jeden Anderen. |
| 4 | **Zustand ist einsehbar** | Jeder Wert kann gelesen werden. |
| 5 | **Zeit ist gleichförmig** | Jeder Schritt ist dieselbe Art von Schritt. |

Diese Annahmen sind metaphysische Setzungen. Sie sind unsichtbar, weil sie die
Bedingungen sind und nicht der Inhalt. **Eine davon strukturell zu verletzen — nicht
zu umgehen, sondern im Instruktionssatz unmöglich zu machen — ist das Projekt.**

> **Einschränkung (2026-08-09).** „Jede VM, die je gebaut wurde" stand hier ursprünglich und
> war zu stark. Gegenbeispiele existieren: #4 (Zustand einsehbar) gilt eingeschränkt für
> Capability-Systeme und Information-Flow-Sprachen; #5 (gleichförmige Zeit) passt schlecht
> auf BEAM-Reduktionen oder Timed Automata. Die fünf sind **verbreitete**, nicht universelle
> Voraussetzungen. Das schwächt die Rahmung — „wir negieren eine von fünf Universalien" wäre
> ein Overclaim — nicht aber die Arbeit an #3 selbst.

---

## Der stehende Test — und ANANKEs Scheitern daran

**Der Test:**

> Kann ein Informatiker das Gebaute ansehen und sagen *"ah, das ist im Grunde ein X"* —
> und dabei geht nichts verloren? Dann ist die Philosophie Dekoration.

> 📌 **Herkunft, korrigiert (2026-08-09).** Frühere Fassungen schrieben diesen Test
> „PhiloScripts METHOD.md" zu. **Falsch** — er steht dort nicht. Er wurde während ANANKEs
> Entwurf formuliert. Die Zuschreibung verlieh ihm eine Autorität, die er nicht hatte:
> er war nie an zwei Instanzen erprobt, sondern von Anfang an ein ungetesteter Neuentwurf.
> Das erklärt rückblickend, warum er zu scharf geriet.

### Das Urteil über ANANKE: ❌ nicht bestanden

Die erste Fassung dieses Dokuments behauptete, ANANKE bestehe den Test, weil die
Reduktionen auf Multi-Party-Computation und Two-Phase-Commit nicht greifen. Das war
**zu bequem geprüft** — es wurden nur die Reduktionen widerlegt, die ohnehin nicht passen.

Die Reduktion, die passt, lautet: **„2-of-2-Kosignatur auf einer absichtlich beschränkten
VM."** Sie sagt das Verhalten vollständig vorher — jeder Wert braucht zwei Unterschriften.
Nichts geht verloren. Nach dem Test wie formuliert ist ANANKE damit **Dekoration**.

Der naheliegende Rettungsversuch scheitert ebenfalls: Ließe man den Zeugen den Wert
*inhaltlich mitbestimmen*, wäre das Ergebnis `f(vorschlag, beitrag)` — eine zweistellige
Funktion, also eine *bekanntere* Kategorie als die, der man entkommen wollte. Bei Skalaren
gibt es keinen semantischen Rest: `Value(42)`, um `+5` mitbestimmt, ist `Value(47)`.

### Der Einwand gegen den Test selbst (offen, umstritten)

Der Test hat ein Problem, das größer ist als ANANKE: **er klassifiziert zu viel als
Dekoration.** Lineare Logik → „Ressourcen-Buchhaltung". Ownership-Typen → „affine Typen
plus Regioneninferenz". λ-Kalkül → „Substitution". Alle reduzierbar, keines dekorativ.

Der Grund ist Church-Turing: jedes berechenbare System *ist* Funktionen und Flags.
Reduzierbarkeit ist damit universell — und was universell gilt, unterscheidet nichts.
Der Test verwechselt **Reduzierbarkeit** mit **Dekoration**.

**Vorgeschlagener Ersatz — Generativität statt Irreduzibilität:**

> Hätte die nicht-philosophische Rahmung dieses Artefakt hervorgebracht?

Für ANANKE lautete die Antwort: nein. Niemand, der ein Kosignatur-Substrat aus
Zweckmäßigkeit baut, lässt **das Literal `42` kosignieren**. Das ist ingenieurmäßig pervers
und folgt nur aus der Prämisse. Die Umerzählung beschreibt das Ergebnis korrekt — sie hätte
es nie erzeugt.

> ⚠️ **Offene Entscheidung, nicht erledigt.** Ob dieser Ersatz trägt, ist strittig. Das
> Gegenargument: Generativität ist schwerer zu falsifizieren als Umerzählbarkeit und
> läuft Gefahr, zur Selbstbescheinigung zu werden. Der Wechsel würde außerdem auf
> PhiloScripts METHOD.md zurückwirken, wo derselbe Test die Beweisführung trägt —
> ein abgeschlossenes Projekt. **Bis das entschieden ist, gilt hier:** ANANKE besteht den
> geerbten Test nicht, und das steht hier statt einer Beschönigung.

---

## Die Entscheidung ✅ (2026-08-04)

**Kandidat B — Voraussetzung #3: „Berechnung ist allein möglich" wird aufgehoben.**

Auf ANANKE kann ein einzelner Kontext keinen Wert konstituieren. Nicht manche Werte —
**kein einziger**. Damit ist es eine Bedingung der Möglichkeit und kein Feature.

Verworfen: Kandidat A (#2, Wu Wei) — „Reife" kollabiert zu Dataflow-Programmierung
(existiert seit 1974), solange sie nichts anderes heißt als „Abhängigkeiten erfüllt";
das ist konzeptionell ungelöst. Kandidat C (#1, Anatta) — Risiko, bloßer
Speichermodell-Trick zu werden.

### Die tragende Konstruktion: ein Literal ist kein Wert

`42` ist auf ANANKE ein **unbezeugtes Potential**, kein Wert. Es wird zum Wert erst durch
die Bezeugung eines zweiten Ausführungskontexts. Es gibt **keine Instruktion**, die ein
Potential lokal in einen Wert überführt.

Das ist der Unterschied zu einer zweistelligen Funktion (`f(a,b) braucht a und b` — trivial,
jede Sprache): Hier ist nicht ein *Rechenschritt* zweistellig, sondern **Wert-Sein selbst**
ist an Bezeugung gebunden.

### Die Ehrlichkeits-Grenze (vorab, nicht nachträglich)

Eine VM kann **nicht** beweisen, dass am anderen Ende ein anderer Mensch sitzt. Ein Mensch
kann zwei Kontexte betreiben, zwei Schlüssel halten. **Das behaupten wir auch nicht.**

Was behauptet wird, ist am Instruktionssatz ablesbar und nachprüfbar:

> Der ISA enthält **keinen Pfad**, auf dem innerhalb eines einzigen Ausführungskontexts
> aus einem Potential ein Wert wird.

Das ist exakt die Disziplin von PhiloScript: dort war der JS-Wirt die eingestandene
Erdungs-Caveat, hier ist es die Kontext-Unabhängigkeit. Präzise behaupten, was gilt —
und nichts darüber hinaus.

---

## Was ANANKE NICHT ist

Ehrlichkeit vorab, nach dem Vorbild von PhiloScripts hard claim boundary:

- **Keine Gebrauchssprache.** Niemand wird darin produktiv programmieren.
- **Kein Alignment-Beitrag.** Löst nicht, wie KI an menschliche Werte gebunden wird.
- **Keine Behauptung über die Hardware.** Die VM läuft auf einem gewöhnlichen Rechner;
  das darunterliegende Silizium bleibt klassisch. Die eingestandene Erdungs-Caveat.
- **Keine Revolution der Informatik.** Der Anspruch ist präzise: *eine* metaphysische
  Voraussetzung von Berechnung wird strukturell aufgehoben, und das ist vorführbar.

---

## Abgrenzung zu PhiloScript

| | PhiloScript | ANANKE |
|---|---|---|
| Ebene | Grammatik (was sagbar ist) | Substrat (was vollziehbar ist) |
| Artefakt | Transpiler nach JavaScript | Eigener Bytecode + eigene VM |
| Claim | Gegenthese ist unausdrückbar | Voraussetzung ist aufgehoben |
| Status | ✅ abgeschlossen, 59/59 Sprachfälle + 9/9 Falsifizierer | frühe Konzeptvalidierung, 9/9 MUST-BLOCK-Fälle |

PhiloScript bleibt unangetastet. ANANKE ist der Nachfolger, nicht die Fortsetzung.

---

*Nächster Schritt: Entscheidung zwischen Kandidat A, B und C — inklusive Umerzähl-Test
gegen bestehende Systeme, bevor eine Zeile Code entsteht.*
