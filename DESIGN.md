# ANANKE — Instruktionssatz und Beweisführung

Stand: 2026-08-04 · Ergänzt [CONCEPT.md](./CONCEPT.md)

---

## Die zwei Seinsarten

Auf ANANKE gibt es zwei Arten, wie etwas auf dem Stack liegen kann:

| Art | Bedeutung |
|-----|-----------|
| **Potential(n)** | Ein Vorschlag. Trägt eine Zahl, ist aber **kein Wert**. Nichts kann damit berechnet werden. |
| **Value(n)** | Ein bezeugter Wert. Existiert. Nur damit ist Berechnung möglich. |

Ein Literal erzeugt **immer** ein Potential, nie einen Wert. Das ist die tragende Setzung.

---

## Der Instruktionssatz (v0)

| Op | Wirkung | Erzeugt Wert? |
|----|---------|---------------|
| `PROPOSE n` | Legt `Potential(n)` auf den Stack. | nein |
| `OFFER` | Stellt das oberste Potential dem Peer zur Bezeugung bereit. | nein |
| `ATTEST` | Bezeugt ein **vom Peer** angebotenes Potential; sendet die Bezeugung zurück. | nein (beim Bezeugenden) |
| `SEAL` | Ist eine **fremde** Bezeugung für das oberste Potential eingetroffen → wird es zu `Value`. Sonst: **blockiert**. | **ja — der einzige Übergang** |
| `ADD` | Zwei `Value` → `Value(Summe)`. Auf `Potential` → Laufzeitfehler. | ja (abgeleitet) |
| `SHOW` | Gibt das oberste Element aus. `Potential` → Laufzeitfehler. | nein |
| `HALT` | Beendet den Kontext. | nein |

---

## Das Erschöpfungsargument über den ISA

> **Vorbemerkung zur Bezeichnung.** Dieser Abschnitt hieß bis 2026-08-09 „Der strukturelle
> Beweis". Das war ein Overclaim. Was hier vorliegt, ist ein **Erschöpfungsargument per
> Code-Inspektion** über einen kleinen Instruktionssatz — kein Beweis. Ein Beweis bräuchte
> Kleinschritt-Reduktionsregeln, Induktion über die Schrittrelation und idealerweise eine
> Mechanisierung (Lean/TLA⁺), dass keine Ein-Kontext-Spur einen `Value` erreicht. Das fehlt.

**Behauptung:** Innerhalb eines Ausführungskontexts gibt es keinen Pfad von `Potential`
zu `Value`.

**Argument durch Erschöpfung** — genau zwei Instruktionen legen einen `Value` auf den Stack:

1. **`SEAL` — die einzige *Genesis*.** Verlangt eine Bezeugung. Bezeugungen entstehen
   ausschließlich durch `ATTEST`. `ATTEST` operiert ausschließlich auf einem *eingegangenen*
   Angebot des Peers. Ein Kontext ohne Peer hat kein eingegangenes Angebot → kann nicht
   `ATTEST` ausführen → erzeugt keine Bezeugung → `SEAL` blockiert unbegrenzt.
2. **`ADD` — *Propagation*, keine Genesis.** Verlangt zwei bereits bezeugte `Value` als
   Eingabe und erzeugt keinen neuen Ursprung. Verschiebt das Problem, löst es nicht.

Die frühere Formulierung „SEAL, ADD, *(keine dritte)*" verschleierte, dass es genau **eine**
Genesis gibt. Präzise: eine Genesis, eine Propagation.

**Präzisierung des einsamen Pfads.** Die frühere Fassung behauptete, „der einsame Pfad endet
notwendig im Stillstand". Das ist **falsch**: `PROPOSE 42; HALT` hält sauber, mit einem
`Potential` auf dem Stack. Korrekt ist:

> Ein einsames Programm, das **einen Wert konstituieren will**, blockiert.
> Ein einsames Programm, das das nicht will, läuft normal durch — es entsteht nur nie ein Wert.

**Reichweite des Arguments.** Es gilt für den ISA. Es galt bis 2026-08-09 *nicht* für die
**Konfiguration** — siehe die Korrektur unter Entscheidung D.

---

## Getroffene Entscheidungen

**A — Abgeleitete Werte erben Bezeugtheit.** ✅ *entschieden mit benanntem Preis (2026-08-09)*

`ADD` auf zwei bezeugten Werten ergibt einen Wert ohne erneute Bezeugung. Bezeugtes entsteht
aus Bezeugtem.

**Der Einwand:** Damit ist Alterität eine **Bootstrap-Bedingung, keine Dauerbedingung**. Nach
der ersten Bezeugung ist der Kontext in jeder Ableitung autonom — exakt das
Notariats-Muster: der Andere wird *einmal* als Notar gebraucht, danach sind die beglaubigten
Dokumente allein verwendbar. Das schwächt jede Lesart, die Bezeugung als andauernd versteht
(„Ich bin, weil wir sind" als Zustand, nicht als Taufe).

**Warum A trotzdem steht — die Abwägung, offen gelegt:**
Die Alternative (jede Wertkonstitution braucht frische Bezeugung) ist philosophisch
kohärenter und wäre der ehrlichere Ausdruck der Prämisse. Sie kostet aber Ausdrucksfähigkeit
— schon triviale Programme werden unschreibbar — und **kauft gegen die Kern-Kritik nichts**:
ein Pro-Schritt-Kosignatur-Protokoll ist immer noch ein Kosignatur-Protokoll. Der Andere
bliebe ein Stempelautomat, nur häufiger befragt.

**Status: entschieden — A bleibt, der Preis ist benannt.**
Diese Abwägung widerlegt den Einwand nicht, sie akzeptiert ihn: Alterität ist in ANANKE eine
Bootstrap-Bedingung, und das ist eine echte Schwäche der philosophischen Lesart. Sie bleibt
trotzdem stehen, weil das Umdrehen Schreibbarkeit kostet und gegen die eigentliche Kritik
(Kosignatur) nichts gewinnt.

„Offen" zu lassen, was man nach Abwägung nicht ändern will, wäre Unentschiedenheit als Pose.
Die Entscheidung ist getroffen; der Einwand bleibt als bekannte Konsequenz dokumentiert und
wird bei einem etwaigen Nachfolge-Entwurf neu bewertet.

**B — Blockieren, nicht scheitern.**
Der einsame Kontext bekommt **keine** Fehlermeldung. Er blockiert. Ein Fehler würde sagen
„du hast etwas falsch gemacht"; Blockieren sagt „die Bedingung ist nicht eingetreten".
Das ist der ontologische, nicht der prozedurale Ton.

**C — Transport ist austauschbar.**
Der Kanal zwischen Kontexten ist eine Schnittstelle (`send`/`receive`). v0 nutzt einen
In-Memory-Kanal (testbar, headless); die Zwei-Prozess-Demo über TCP kommt danach. Der
Claim hängt am ISA, nicht am Transport.

**D — Selbstbezeugung ist ausgeschlossen.** ⚠️ *korrigiert 2026-08-09*

`ATTEST` operiert ausschließlich auf der Eingangs-Warteschlange, nie auf dem eigenen Stack.
Es gibt keine Instruktion, die das eigene Angebot in die eigene Eingangs-Warteschlange legt.

**Die ursprüngliche Fassung dieser Entscheidung war widerlegt.** Sie behauptete, damit sei
Selbstbezeugung „im ISA nicht ausdrückbar" — und schloss daraus, sie sei ausgeschlossen. Der
Schluss war falsch. Ein Kontext mit `peer === name` sendet sein Angebot an sich selbst; sein
Postausgang *ist* sein Posteingang. `ATTEST` liest dann korrekt die Eingangs-Warteschlange —
und findet das eigene Angebot. Ergebnis: ein einzelner Kontext durchlief
`PROPOSE → OFFER → ATTEST → SEAL → SHOW` und konstituierte `Value(42)` völlig allein.

Der ISA war dabei unverändert korrekt. Die Lücke saß in der **Konfiguration** — einer Ebene,
die das Erschöpfungsargument gar nicht betrachtete. Die MUST-BLOCK-Suite testete sie nie
(sie nutzte nur `peer: null` oder einen echten zweiten Kontext), war 7/7 grün, und der
Hauptclaim war trotzdem falsch.

**Reparatur (zwei Riegel, beide getestet):**
1. Konstruktor verweigert `peer === name` mit `SELF_PEER`.
2. `drain()` verwirft eigene Nachrichten und bindet Bezeugungen an die Identität des Peers —
   eine Attestierung von einem beliebigen fremden Absender ist kein Zeugnis des Anderen.

**Die Lehre, die über diesen Bug hinausgeht:** Ein Widerspruchstest, der nur den
Instruktionssatz prüft, belegt nur den Instruktionssatz. Die tragende Bedingung hing an
Annahmen über die *Einbettung* der Maschine, die nirgends geprüft wurden. Neue MUST-BLOCK-
Fälle müssen die Konfiguration mitprüfen, nicht nur das Programm.

---

## Die MUST-BLOCK-Suite (das Beweis-Artefakt)

Analog zu PhiloScripts MUST-REJECT-Suite. Der Beweis ist nicht das Feature, sondern der
Widerspruchstest:

| Fall | Erwartung |
|------|-----------|
| Einsamer Kontext: `PROPOSE 42; SEAL; SHOW` | blockiert bei `SEAL`, nie `halted` |
| Einsamer Kontext: `PROPOSE 42; OFFER; SEAL` | blockiert bei `SEAL` |
| Einsamer Kontext versucht `ATTEST` ohne Angebot | blockiert |
| `ADD` auf zwei Potentialen | Laufzeitfehler `NOT_A_VALUE` |
| `SHOW` auf Potential | Laufzeitfehler `NOT_A_VALUE` |
| **Konfiguration: `peer === self`** | **Konstruktion verweigert (`SELF_PEER`)** |
| **Konfiguration: Bezeugung fremden Absenders** | **verworfen, blockiert bei `SEAL`** |
| **Zwei Kontexte, wechselseitige Bezeugung** | **beide `halted`, Werte existieren** |
| Zwei Kontexte, abgeleiteter Wert via `ADD` | beide `halted` |

Die beiden **Konfigurations**-Fälle wurden am 2026-08-09 nachgetragen. Ihr Fehlen war die
eigentliche Lücke im Beweis-Artefakt: die Suite war 7/7 grün, während der Hauptclaim
widerlegbar war.

Der vorletzte Fall ist der grüne Gegenbeweis: es liegt nicht daran, dass die Maschine
generell nicht funktioniert.

**Was diese Suite weiterhin nicht prüft** (offen, ehrlich benannt): Out-of-Order-Zustellung,
Nachrichtenverlust, mehr als zwei Kontexte, ein verweigernder Peer, nebenläufige Angebote.
Der Bus ist verlustfrei und stellt sofort zu. Für ein „Substrat" ist die operative
Robustheit damit weitgehend ungetestet.

---

## Der Zeuge bezeugt blind (bekannte Schwäche, ungelöst)

`ATTEST` nimmt das erste eingegangene Angebot und bezeugt es — ohne Prüfung des Werts, ohne
Bezug zum eigenen Vorschlag, ohne Möglichkeit zu verweigern. **Der Andere ist ein
Stempelautomat.** Die Alterität ist rein mechanisch („ein zweiter Kontext"), nie inhaltlich.

Bemerkenswert dabei: `drain()` bindet **Bezeugungen** an die Identität des Peers, **Angebote**
aber nicht — jedes fremde Angebot landet in der Queue. Für den operativen Claim ist das
unschädlich (ein fremdes Angebot anzunehmen konstituiert für den Annehmenden keinen Wert),
und es ist prinzipiell richtig: gebunden wird nur die *werterzeugende* Eingabe.

Aber es macht sichtbar, was die mechanischen Reparaturen vom 2026-08-09 **nicht** geleistet
haben: Sie haben den operativen Claim gerettet, nicht die Kosignatur-Kritik gelöst. Solange
*wer* bezeugt nichts daran ändert, *was* entsteht, ist der Zeuge fungibel — und genau daran
scheitert ANANKE am Umerzählungs-Test (siehe [CONCEPT.md](./CONCEPT.md)).

Der naheliegende Ausweg — der Zeuge bestimmt den Wert inhaltlich mit — wurde geprüft und
**verworfen**: das Ergebnis wäre `f(vorschlag, beitrag)`, eine zweistellige Funktion, also
eine *bekanntere* Kategorie als die, der man entkommen wollte.

---

## Was hier NICHT behauptet wird

> Eine VM kann nicht beweisen, dass am anderen Ende ein anderer **Mensch** sitzt. Ein
> Mensch kann zwei Kontexte betreiben. Behauptet wird ausschließlich: **der
> Instruktionssatz enthält keinen Pfad von Potential zu Value innerhalb eines
> Ausführungskontexts.** Das ist an der ISA-Tabelle nachprüfbar.

Ebenso: JavaScript als Wirt der VM ist die eingestandene Erdungs-Caveat — dieselbe
Grenze, die PhiloScript für seinen Host zieht.
