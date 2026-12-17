# HA Logic Studio Pro

HA Logic Studio Pro ist eine Home-Assistant-App zum Erstellen, Prüfen und Ausführen von Automationen und Logik. Projekte und Ordner werden pro Home-Assistant-Benutzer gespeichert. Die Oberfläche gibt es auf Deutsch, Englisch und Französisch.

**Version 0.1.162** · [GitHub-Release mit ZIP und Changelog](https://github.com/rockbaer2007/ugso-ha-mqtt-addons/releases/tag/ha-logic-studio-pro-v0.1.162) · [English](README.en.md)

## Neu in 0.1.162

**Rezeptbibliothek** und **Projektversionen** haben eigene Einträge neben den Projekten. Vier mitgelieferte HA-Rezepte bieten Geräte-/Entitätszuordnung und Code-Vorschau. Rezeptupdates zeigen alte Vorlage, lokalen Stand und neue Vorlage; eigene Änderungen werden nur nach ausdrücklicher Auswahl ersetzt. Bis zu 30 gespeicherte Stände je Projekt lassen sich einzeln vergleichen und wiederherstellen, auch nach dem Löschen eines Projekts. Wiederherstellung startet nichts, setzt den Autostart des gewählten Projekts aus und schreibt keine HA-Dateien. Der Verlauf beginnt mit dieser Version und ersetzt kein HA-Backup. [Anleitung DE/EN/FR](docs/recipes-versions.md).

**Praxistest 0.1.162 auf .193 / HA 2026.12.2:** Gerätezuordnung, tatsächliches Lesen nach HA-Bereitschaft, Vorlagenvergleich, Überschreibschutz und Einzelprojekt-Wiederherstellung einschließlich gelöschter Projekte erfolgreich. Laufende und ungespeicherte Projekte werden geschützt; neue IDs bleiben von gelöschten Historien getrennt. YAML nur geprüft, nicht ausgeführt. Alle 86 vorhandenen Projekte, fünf Ordner, ursprünglichen YAML-Dateien und App-Optionen erhalten; Schreibfreigabe bleibt aus. 316 Node- und 78 Python-Tests sowie Container-CI erfolgreich. [Prüfbericht](TESTREPORT-0.1.162.md).

## Neu in 0.1.161

Skriptstopp und Neustart sind gegen verspätete Ergebnisse und überlappende Projektprozesse abgesichert. Variable Timeouts und Intervalle lassen sich importieren; Pause und Timer prüfen gültige ganze Millisekunden in Simulation und Runtime. JSON-Datenpunkte werden als begrenzte Texthelfer erklärt und geprüft, nicht als eigener HA-Helfertyp. Projekte, IDs und Freigaben bleiben erhalten. [Anleitung DE/EN/FR](docs/lifecycle-import.md) · [Prüfbericht](TESTREPORT-0.1.161.md).

## Neu in 0.1.160

**Entitätsverwendung** neben der Projektsuche durchsucht Studio-Projekte einschließlich ungespeicherter Änderungen. Fundstellen öffnen das Projekt und markieren die JavaScript-/TypeScript-Zeile oder den Blockly-/Funktionsplan-Baustein. Für andere strukturierte Felder wird der Feldpfad angezeigt. Externe HA-Konfiguration und dynamisch zusammengesetzte IDs sind nicht vollständig erfasst; Textfundstellen können Kommentare sein.

**AVG und PLAUS** unter Arithmetik: 2–16 Messeingänge, Mittelwert bzw. Plausibilitätsprüfung mit DELTA und MIN/MAX/AVG/ERR. Simulation, Live-Funktionsplan, JavaScript- und HA-YAML-Export verwenden dieselbe Bedeutung. Keine automatische Projektänderung oder Geräteaktion durch die Suche. [Anleitung DE/EN/FR](docs/usage-math.md) · [Prüfbericht](TESTREPORT-0.1.160.md).

## Neu in 0.1.159

**Template-Optionen** im grafischen Editor: Attribute mit typisierten Werten, Ein-/Aus-Verzögerungen für Binärsensoren und `last_reset` für Sensoren mit `state_class: total`. Gemeinsame Trigger, Bedingungen, Aktionen, Variablen und Trigger-Variablen als strukturierte Felder und geordnete Listen bearbeiten. Komplexe Strukturen bleiben erhalten; vollständiges YAML bleibt zugänglich.

Der Dialog zeigt alle betroffenen Entitäten des gemeinsamen Blocks. Gemeinsame Änderungen benötigen eine Bestätigung; Block-Präfixe und vorhandene IDs bleiben erhalten. Aktionen laufen erst in HA nach dem freigegebenen Speichern/Neuladen, nicht beim Bearbeiten. Sicherung, genaue Dateivorschau, Konfliktprüfung und HA-Konfigurationsprüfung bleiben verpflichtend. [Anleitung DE/EN/FR](docs/template-options.md) · [Prüfbericht](TESTREPORT-0.1.159.md).

## Neu in 0.1.158

Native `sensor:`-Plattformen `integration`, `derivative`, `statistics`, `filter`, `min_max` und `history_stats` mit eigenen Symbolen und Formularen bearbeiten oder neu in Packages bzw. eingebundene Sensorlisten einfügen. HA-Quellenauswahl, Zeitangaben und bearbeitbare Filterketten ergänzen das vollständige YAML.

Bestehende Namen, IDs, Plattformen und statistikbestimmende Einheiten/Kennwerte bleiben geschützt. Unberührte Dateibereiche und Kommentare bleiben erhalten. Änderungsvorschau, Sicherung, Konfliktschutz und HA-Konfigurationsprüfung gelten weiterhin. Die passende Plattform wird nach Möglichkeit neu geladen; ein erforderlicher Core-Neustart erfolgt nicht automatisch. [Anleitung DE/EN/FR](docs/sensor-platforms.md) · [Prüfbericht](TESTREPORT-0.1.158.md).

## Neu in 0.1.157

Zusätzlich `input_select`, `input_button`, `counter`, `schedule` und klassische `group:`-Einträge mit eigenen Icons bearbeiten. Auswahloptionen und Gruppenmitglieder zeilenweise eingeben; Zähler mit Ganzzahlfeldern und Wochenpläne mit Zeitfenstern pro Tag. Zusatzdaten bleiben im YAML erhalten. Speichern prüft Optionen, Grenzen und Überschneidungen; bestehende IDs und Freigaben bleiben erhalten.

Unter **Entwürfe** entfernt ein Papierkorb nach Bestätigung nur das Studio-Projekt. Bereits gespeicherte HA-YAML bleibt erhalten. Der Editor betätigt keine Taster und schaltet keine Gruppenmitglieder. [Anleitung DE/EN/FR](docs/package-editor.md).

**Geprüft auf .193 / HA 2026.12.2:** Fünf Helfertypen bearbeiten/speichern, neue/bestehende Packages, Konflikte, Zeitfenster und Entwurfs-Papierkorb einschließlich Neuladen. 285 Node- und 49 Python-Tests erfolgreich. Alle 86 bisherigen Projekte und Optionen erhalten; Schreibfreigabe aus und Speichern gesperrt. Auswahl, Taster und Wochenplan als HA-Zustände bestätigt. Nach gesichertem Core-Neustart auch Zähler `7 → 10 → 13 → 10`, Reset auf `7` und klassische Gruppe mit „alle Mitglieder an“ geprüft. `group.reload` funktioniert; für Zähler bietet HA 2026.12.2 keine `counter.reload`-Aktion, YAML-Änderungen benötigen einen geplanten Core-Neustart. [Prüfbericht](TESTREPORT-0.1.157.md) · [Laufzeit-Nachtest](RUNTIME-TESTREPORT-0.1.157.md).

## Neu in 0.1.156

Importierte Symbolnamen sind auf die bekannten Helfer-Typen begrenzt. Dieses korrigierte Update ersetzt 0.1.155; Package-Funktionen und vorhandene Projekte bleiben erhalten. [Prüfbericht](TESTREPORT-0.1.156.md).

## Neu in 0.1.155

**Templates und Helfer** erweitert den Package-Baum um `input_datetime`, `input_number`, `input_boolean`, `input_text`, `timer`, `utility_meter` und MQTT-Entitäten. Jeder Bereich hat ein eigenes Symbol. Bestehende Definitionen öffnen oder über **Neue Logik → HA-Template** neue Helfer in ein vorhandenes/neues Package einfügen. Formularfelder und YAML bearbeiten dieselbe Definition; komplexe Optionen bleiben im YAML zugänglich.

Sicherung, genaue Änderungsvorschau, Konfliktprüfung und HA-Konfigurationsprüfung bleiben verpflichtend. IDs und andere Package-Inhalte bleiben erhalten. Helfer laden ihren eigenen Bereich neu; Utility Meter verlangt einen bewusst geplanten HA-Neustart. Die bestehende Freigabe **Templates bearbeiten** umfasst diese Bereiche und bleibt standardmäßig aus. Keine Runtime-Schreibrechte nötig. [Anleitung DE/EN/FR](docs/package-editor.md).

Lokal geprüft; .197 nur lesend untersucht. Dort wurden keine Dateien geändert, kein Update installiert und keine Helfer neu geladen.

## Neu in 0.1.154

YAML-Dateien im Template-Baum haben jetzt das YAML-Logo statt eines Ordnersymbols. Package-Dateien sind eingerückt, die enthaltenen Templates eine weitere Ebene. YAML- und Template-Symbole verwenden dieselbe zum hellen/dunklen Theme passende Farbe. Einstellungen und Dateiinhalte bleiben erhalten.

## Neu in 0.1.153

**HA-Template** ergänzt den grafischen Editor im Stil des Funktionsplans: dieselbe Zeichenfläche, Raster, Verbindungen und Bausteinfarben. Der Ordnerbaum zeigt eingebundene Template-Dateien und die einzelnen Package-Dateien im Stil der Projektliste. Die Höhe nutzt den verfügbaren Bildschirmplatz; Palette und Eigenschaften lassen sich einklappen.

Sensoren und Binärsensoren erstellen oder bestehende Vorlagen bearbeiten. Neue Einträge können an `template.yaml`, eine vorhandene Package-Datei ohne bisherigen Template-Abschnitt oder eine neue Datei im eingebundenen Package-Verzeichnis angehängt werden. Einfache Jinja-Ausdrücke werden zu Bausteinen; komplexe Vorlagen bleiben als Code erhalten. Auslöser, Aktionen und andere Package-Inhalte bleiben bestehen.

Schreiben ist separat über **Templates bearbeiten** freizugeben. Vor dem Lesen wird gesichert. Speichern erfordert Änderungsvorschau, Prüfung der Dateiversion, gültige HA-Konfiguration und anschließendes Template-Neuladen. Bei fehlgeschlagener Konfigurationsprüfung wird die Originaldatei wiederhergestellt. Vorhandene Unique-IDs bleiben erhalten; Runtime-Freigaben werden nicht erweitert. Die Berechnung läuft anschließend direkt in HA.

**Auf .193 mit HA 2026.12.2 geprüft (16.12.2026):** Anhängen an eine Template-Liste ohne `template:`-Wrapper; bestehendes Package ohne Template-Abschnitt ergänzen; vorhandenen Abschnitt ohne Duplikat erweitern; neue Package-Datei mit genau einem `template:`-Abschnitt. HA bestätigte 33.25, 41.25, 51.5 und 63.75 sowie automatische Aktualisierung von 6.25 auf 8.5. Konfliktschutz, erneutes Einlesen und DE/EN/FR geprüft. Alle 82 bisherigen Projekte, fünf Ordner und Optionen erhalten; vier eigene Beispiele ergänzt. Schreibfreigabe nach dem Test wieder aus.

[Anleitung DE/EN/FR](docs/templates.md) · [Prüfbericht](TESTREPORT-0.1.153.md).

**YAML-Code anzeigen** öffnet die vollständige geplante Zieldatei schreibgeschützt im Popup. Vorhandene Einträge und `template:`-Struktur sind vor dem Speichern sichtbar. **Code → Bausteine** und **Bausteine → Code** bezeichnen die jeweilige Übernahmerichtung im Editor; sie speichern nichts in HA.

## Neu in 0.1.152

Die App hält auch ohne laufende Projekte eine gemeinsame HA-WebSocket-Verbindung. JavaScript, TypeScript, Blocks JS, Funktionsplan und Sensorzustand-Brücke teilen Zustände und Bereitschaftsprüfung. Projekte verbinden sich erst nach HA `RUNNING` und dem vollständigen ersten Zustandsabbild. **Beim Projektstart** prüft benötigte Entitäten weiterhin zusätzlich; `unknown`, `unavailable` und fehlende Werte warten, `off` und `0` sind gültig.

Jedes Projekt bleibt getrennt. Projektstopp beendet die gemeinsame Verbindung nicht. Nach Trennung werden Zustände und Abonnements erneuert; unbestätigte Schaltbefehle werden nicht automatisch wiederholt. Ein erfolgreicher Projektstart wird nicht nochmals ausgeführt. Projekte, IDs, Ordner, Optionen, Freigaben und Autostart-Auswahl bleiben erhalten. Die linke Statusanzeige ist DE/EN/FR. Einzelne REST-Anfragen bleiben unverändert; native Blocks-A-Automationen laufen weiter in HA.

<!-- shared-ha-live-result -->
Im finalen Stand 0.1.153 auf .193 unter HA 2026.12.2 geprüft: zentrale HA-Bereitschaft auch ohne laufende Projekte und nach App-Neuaufbau. Lokale Mehrprozess-, Start-, Rechte- und Wiederverbindungstests erfolgreich; bestehende Autostart-Auswahl erhalten.

[DE/EN/FR](docs/shared-ha.md) · [TESTREPORT-0.1.152](TESTREPORT-0.1.152.md).

## Neu in 0.1.151

**STATE_OUT → Sensorzustand** schreibt Dezimalzahlen wie `0.5` und `33.25` direkt in vorhandene Sensoren und erhält ihre Attribute. Neue Funktionsplan-Bausteine **HA_READY** und **PROJECT_START**, optionaler **EN-Eingang**, bestätigte und geordnete Schreibaufträge. Blocks JS wartet vor der Initialisierung auf HA `RUNNING` und benötigte Zustände. Vorhandene Pläne und Freigaben bleiben erhalten.

**Auf .193 erfolgreich geprüft (04.12.2026):** echte Sensorwerte `0.5` und `33.25 W`, erhaltene Attribute, `HA_READY = true` und einmaliger Startimpuls. Nach App-Neustart automatisch von `-1` auf `33.25` initialisiert. Alle 81 bisherigen Projekte, Ordner und Optionen unverändert. DE/EN/FR geprüft; eigenes Beispiel gestoppt, Autostart aus. 262 Node- und 18 Server-Tests erfolgreich.

**Zusätzlich unter HA Core 2026.12.0 auf .193 geprüft:** nach neuer Vollsicherung aktualisiert; Core meldet RUNNING. STATE_OUT schreibt 33.25 W mit erhaltenen Attributen, HA_READY ist wahr, PROJECT_START initialisiert auch nach App-Neustart von -1 auf 33.25. Alle 81 bisherigen Projekte, Ordner und Optionen unverändert; Beispiel anschließend gestoppt, Autostart aus.

[DE/EN/FR](docs/fbd-sensor-start.md) · [TESTREPORT-0.1.151](TESTREPORT-0.1.151.md).

## Neu in 0.1.150

**Auf .193 erfolgreich geprüft (02.12.2026):** Helfer mit 33.25 angelegt, gemeinsame Zuordnung, HA-Auswahl und Rückgängig geprüft. Echte Runtime überspringt deaktivierte Blöcke; Zuordnungen nach Neuladen erhalten. Alle 80 bisherigen Projekte, Ordner und Optionen unverändert. 255 Node- und 18 Server-Tests erfolgreich.

**ioBroker-Import:** Einzelblöcke, Workspace-XML, eingebettete Blockly-Daten in JavaScript und Skriptobjekt-JSON mit Skriptauswahl. Deaktivierte Blöcke, Kommentare und Blockdaten erhalten. **Virtuelle Datenpunkte:** aufklappbarer Baum in der Importprüfung und Blocks JS, mit Suche, Typ, aktuellem HA-Wert und Zuordnung. Alle Referenzen gemeinsam über HA-Auswahl zuordnen oder einen passenden Helfer ausdrücklich anlegen. Bestehende Projekte und Freigaben bleiben erhalten. [Anleitung DE/EN/FR](docs/import-virtual-tree.md) · [Prüfbericht](TESTREPORT-0.1.150.md).

## Neu in 0.1.149

**Variablen:** Projektvariablen optional dauerhaft laden, speichern und lesen. Blocks JS speichert projektbezogen in der App, Blocks A nutzt einen ausgewählten `input_text`-Helfer. Normale Blockly-Variablen bleiben unverändert. **Funktionen:** native Definitionen mit benannten Eingängen und Rückgabewert, Zahnrad für Parameter, geordnete asynchrone Aufrufe und ergänzte Katalogeinträge. Damit sind die Vorschläge 1–16 umgesetzt. [Anleitung DE/EN/FR](docs/project-variables-functions.md).

**Auf .193 erfolgreich geprüft (02.12.2026):** 33.25 nach echtem App-Neustart wiederhergestellt, flüchtige Variable wieder 0, benannter Funktionsaufruf und native HA/Jinja-Ausdrücke korrekt. Alle 79 bisherigen Projekte, Ordner und Optionen unverändert; eigenes Beispiel gestoppt, ohne Autostart. 239 Node- und 18 Server-Tests erfolgreich. [Prüfbericht](TESTREPORT-0.1.149.md).

## Neu in 0.1.148

**Listen:** Entitäten eines Bereichs, Geräts oder Labels über die HA-Auswahl zusammenstellen, optional nach Domäne filtern. Die Zuordnung wird beim Ausführen neu abgefragt. **Farbe:** Kelvin ↔ Mired umrechnen und Kelvin auf einen Bereich begrenzen. Je fünf neue Bausteine in Blocks A und Blocks JS, außerdem JS-/TS-Funktionen. Projekte und Einstellungen bleiben erhalten. [Anleitung DE/EN/FR](docs/selection-colour.md).

**Auf .193 geprüft:** 222 Node- und 18 Server-Tests erfolgreich, außerdem echte JS-/Blocks-JS-Läufe, HA-Auswahldialoge und native Blocks-A-/Jinja-Ausgaben. Vollsicherung vorher; Optionen unverändert, vorhandene Projekte erhalten. Eigene Beispiele gestoppt, Autostart aus. Keine Geräteaktionen oder Sensor-Schreibaufträge. [Prüfbericht](TESTREPORT-0.1.148.md).

## Neu in 0.1.147

**Text → Textvorlage** in Blocks A und Blocks JS setzt Vorschlag 12 um: benannte Platzhalter wie `{leistung}`, weitere Eingänge über das Zahnrad und erhaltene Name-/Wertzuordnung beim Umsortieren. Zahlen wie 33.25, Text und Boolean; fehlende Namen bleiben sichtbar, null wird leer. Literale Klammern mit `{{`/`}}`; keine Ausführung der Vorlage als Code. JS/TS: `ha.templateText(text, values)`. Blocks A exportiert native HA/Jinja-Ausdrücke.

**209 Node- und 18 Server-Tests erfolgreich**; Bausteinübersicht DE/EN/FR mit 226 Blocks JS und 180 Blocks A. Bestehende Projekte und Optionen bleiben erhalten. [Anleitung DE/EN/FR](docs/text-templates.md) · [Prüfbericht](TESTREPORT-0.1.147.md).

**Auf .193 geprüft, 2. Dezember 2026:** Nach Voll- und App-/Optionssicherung aktualisiert. Tatsächliche JS- und Blocks-JS-Läufe bestätigen 33.25, on, false, null, wiederholte/fehlende Platzhalter und literale Klammern. Natives Zahnrad mit drei Eingängen geöffnet; Namen und Werte nach Speichern/Neuladen erhalten. Native Blocks-A-Ausgabe über HA/Jinja erfolgreich gerendert. Alle 73 bisherigen Projekte und Optionen erhalten; eigene Beispiele gestoppt, ohne Autostart. Keine Geräte geschaltet oder HA-Zustände geschrieben. 209 Node- und 18 Server-Tests sowie GitHub-Prüfung inklusive Docker-Build erfolgreich.

## Neu in 0.1.146

**Mathematik** setzt Vorschlag 11 um: **Gleitender Mittelwert** der letzten N gültigen Messwerte, **Zählerstandsdifferenz** mit wählbarer Behandlung eines Rückgangs und **Energie aus Leistung · kWh** mit tatsächlichem Zeitabstand, linker Methode oder Trapezregel und Lückenbegrenzung. **Berechnungsreihe zurücksetzen** startet die benannte Reihe neu. Jede Berechnung wird erst beim Erreichen des Bausteins ausgeführt; für laufende Messungen einen Trigger oder Timer verwenden.

Für Blocks JS und JS/TS: `ha.movingAverage`, `ha.counterDelta`, `ha.energyFromPower`, `ha.resetCalculation`. Ungültige Messwerte ergeben `null`; Energie überbrückt weder ungültige Werte noch große Zeitlücken oder HA-Verbindungsabbrüche. Reihen gelten nur im aktuellen Projektlauf, ohne dauerhafte Speicherung oder automatische Sensoranlage. Bestehende Projekte und Freigaben bleiben erhalten; native Blocks A unverändert. **198 Node- und 18 Server-Tests erfolgreich**; Bausteinübersicht DE/EN/FR mit 225 Blocks JS und 179 Blocks A. [Anleitung DE/EN/FR](docs/math-calculations.md) · [Prüfbericht](TESTREPORT-0.1.146.md).

**Auf .193 geprüft, 2. Dezember 2026:** Nach Voll- und App-/Optionssicherung aktualisiert. JS bestätigt Mittelwert 10/15/20/30, alle Zählerrückgänge, 1 kWh links und 1.5 kWh mit Trapezregel, ungültige Messung, Zurücksetzen und echte Runtime-Zeit. Vorhandene HA-Testwerte 1.25/2.25 ergeben 1.75, ohne Schreibzugriff. Tatsächlicher Blocks-JS-Lauf bestätigt alle vier Bausteine und Energie über eine Sekunde; Namen, Methoden, Vorzeichen und 12.125 s Lücke nach Neuladen erhalten. Alle 71 bisherigen Projekte und Optionen unverändert; zwei neue Beispiele gestoppt, ohne Autostart. GitHub-Prüfung inklusive Docker-Build erfolgreich.

## Neu in 0.1.145

**Schleifen → Entitäten nacheinander bearbeiten** setzt Vorschlag 10 um: 1–100 Entitäten über HA-Mehrfachauswahl, Aktionszweig je Eintrag, Pause zwischen den Einträgen und Fehlerzweig mit **abbrechen / fortsetzen**. **Aktuelle Listenentität** liefert die jeweilige ID; **Listenfehler · Text** den Fehler im Fehlerzweig. Unter **Aktionen → HA-Aktion mit Entitätswert** lässt sich diese ID als Ziel anschließen. Alle Schritte werden abgewartet. Standard ist Abbruch nach dem Fehlerzweig; keine automatischen Wiederholungen. Verbindungsabbruch beendet den Ablauf.

Für Blocks JS und JS/TS: `await ha.forEachEntity(ids, callback, options)` und `await ha.callEntityAction(action, id, data)`. READ/WRITE bleiben wirksam. Blocks A behält seine nativen Wiederholungen. **180 Node- und 18 Server-Tests erfolgreich**; Bausteinübersicht DE/EN/FR mit 221 Blocks JS und 179 Blocks A. [Anleitung DE/EN/FR](docs/entity-sequence.md) · [Prüfbericht](TESTREPORT-0.1.145.md).

**Auf .193 geprüft, 2. Dezember 2026:** Nach Voll- und App-/Optionssicherung aktualisiert. JS setzt eigene Sensoren auf 1.25/2.25 und bestätigt Pause, Fortsetzung und Standardabbruch. Blocks JS bestätigt HA-Mehrfachauswahl, beide Fehlerzweige und anschließenden Abschluss; Abbruchmodus erreicht das zweite Ziel nicht. Auswahl, Pause und Modus nach Neuladen erhalten. Alle 69 bisherigen Projekte und Optionen unverändert; zwei neue Beispiele gestoppt, ohne Autostart. Keine Geräteaktion ausgeführt. GitHub-Prüfung inklusive Docker-Build erfolgreich.

## Neu in 0.1.144

**Logik → Entitäten prüfen** setzt Vorschlag 9 um: Mehrere Entitäten über die HA-Suche auswählen, Zustandstext wie `on`, `off` oder `halb` eintragen und **alle / mindestens eine / keine** wählen. Liefert wahr/falsch. Fehlt eine Entität oder ist sie unknown/unavailable, liefern alle Modi falsch. READ für jedes Ziel erforderlich; keine Geräteaktionen und keine neuen Freigaben. Für Blocks JS und als `ha.entitiesMatch(ids, zustand, modus)` in JS/TS. Blocks A behält seine nativen Zustandsbedingungen.

166 Node- und 18 Server-Tests erfolgreich. Bausteinübersicht DE/EN/FR: 217 Blocks JS und 179 Blocks A. [Anleitung DE/EN/FR](docs/entity-state-group.md) · [Prüfbericht](TESTREPORT-0.1.144.md).

**Auf .193 geprüft, 2. Dezember 2026:** Nach Vollsicherung und separater App-/Optionssicherung aktualisiert. Tatsächlicher Blocks-JS-Lauf mit zwei eigenen virtuellen Sensoren: alle → falsch, mindestens eine → wahr, keine → falsch bei on/off. JavaScript bestätigt zusätzlich beide on, beide halb und unknown. Mehrfachauswahl und Modus nach Neuladen erhalten. Alle 67 vorherigen Projekte und Optionen unverändert; zwei eigene Beispiele gestoppt, ohne Autostart. Keine Geräteaktionen.

## Neu in 0.1.143

**Objekt → JSON-Pfad lesen** setzt Vorschlag 8 um: verschachtelte Werte wie `daten.solar.leistung` oder `geraete[0].wert` lesen, mit Ersatzwert bei fehlendem Pfad. Vorhandene Werte `0`, `false`, leerer Text und `null` bleiben erhalten. Nur eigene Schlüssel und nichtnegative Listenindizes; keine Wildcards, Funktionsaufrufe oder Codeauswertung. In JS/TS: `ha.jsonPath(daten, 'geraete[0].wert', 0)`. Für Blocks JS und JS/TS; Blocks A behält seine nativen Objekt-/Jinja-Bausteine.

Die App-Bausteinübersicht enthält jetzt **216 Blocks-JS- und 179 Blocks-A-Einträge** mit präzisierten Beschreibungen DE/EN/FR. Der eigene Doku-Menüpunkt **Bausteinübersicht** zeigt alle 395 Bausteine nach Kategorie mit Bild und Funktionsbeschreibung: [Domain 1](https://opensource.ugso-software.de/projects/logic-studio/block-catalog) · [Domain 2](https://ugso-opensource.net/projects/logic-studio/block-catalog). Bestehende Projekte und Freigaben bleiben erhalten. [Anleitung DE/EN/FR](docs/json-path.md) · [Prüfbericht](TESTREPORT-0.1.143.md).

**Geprüft:** 158 Node- und 18 Server-Tests erfolgreich, GitHub-Prüfung inklusive Docker-Build erfolgreich. Am 2. Dezember 2026 nach HA- und separater App-/Optionssicherung auf .193 aktualisiert: Simulation und tatsächliche Runtime liefern `[33.25,0.5,99,0,false,"",null]`. Neuer Baustein mit Bild/Erklärung im HA-Katalog vorhanden. Alle 66 bisherigen Projekte und App-Optionen unverändert; neues Beispiel gespeichert, gestoppt und ohne Autostart. Keine HA-Entitäten gelesen oder verändert.

## Neu in 0.1.142

Der eigene Eintrag **Bausteinübersicht** neben der Projektliste öffnet das Nachschlagewerk für **215 Blocks-JS- und 179 Blocks-A-Bausteine**. Nach Kategorie oder Name, Funktion und Baustein-ID suchen, zwischen den Editoren wechseln und aktuelle Bausteinbilder per Klick vergrößern. Beschreibungen, Ein-/Ausgangstyp und Zahnrad-Hinweis stehen direkt darunter; Import-/Kompatibilitätsblöcke sind gesondert gruppiert. Vollständig DE/EN/FR.

Die Bilder entstehen aus den mitgelieferten Blockly-Definitionen mit sicheren Beispieldaten. Die Übersicht führt keine Aktionen aus und liest keine HA-Entitäten. Der Editor bleibt beim Öffnen unverändert erhalten, einschließlich ungespeicherter Entwürfe. **Lokal geprüft:** 150 Node- und 18 Server-Tests; alle 394 Bilder im Browser erfolgreich geladen. [Anleitung DE/EN/FR](docs/block-catalog.md) · [Prüfbericht](TESTREPORT-0.1.142.md).

**Auf .193 geprüft:** Am 1. Dezember 2026 nach HA- und separater App-/Optionssicherung mit dem veröffentlichten 0.1.142-ZIP aktualisiert. Alle 394 Bilder auch im HA-Ingress geladen; Suche, Kategorien, DE/EN/FR und Vergrößerung erfolgreich. Ein ungespeicherter Testentwurf blieb beim Öffnen/Schließen erhalten und wurde danach verworfen. Alle 66 gespeicherten Projekte und App-Optionen unverändert; App läuft. GitHub-Prüfung inklusive Docker-Build erfolgreich.

## Neu in 0.1.141

Blocks JS und JS/TS: eigene virtuelle Datenpunkte mit Name, Typ, Einheit, Startwert und dauerhafter Speicherung; Companion-Benachrichtigungen mit ein bis drei Antwortzweigen über Zahnrad; lesende Kalenderabfragen mit Zeitraum und Titelfilter. Acht neue Bausteine in System, Sendto und Datum und Zeit. Bestehende Projekte und Freigaben bleiben erhalten; Blocks A nutzt seine nativen HA-Funktionen.

**Lokal geprüft:** 141 Node- und 18 Server-Tests erfolgreich, einschließlich echter QuickJS-Ausführung, Wiederherstellung gespeicherter Dezimalwerte, Antwortzuordnung, Zahnrad-Umordnung mit verbundenen Aktionen und Kalenderfilter. [Anleitung DE/EN/FR](docs/project-services.md) · [Prüfbericht](TESTREPORT-0.1.141.md).

**Auf .193 geprüft:** Am 1. Dezember 2026 nach Sicherung mit dem veröffentlichten Paket: Datenpunkte 33.25, true und „halb“, Wiederherstellung von 33.25 nach App-Neustart statt Startwert 0.5, zwei Kalendertermine und ein Titelfilter-Treffer. Benachrichtigungsfehler wird abgefangen, der Ablauf läuft weiter. Dort fehlt ein Companion-Dienst; Smartphone-Zustellung/Klicks sind nicht live geprüft. Einstellungen und alle gespeicherten Projekte erhalten. Neues Beispiel gestoppt, ohne Autostart.

Die Datenpunkte sind appverwaltete HA-Zustände, keine registrierten Integrationssensoren. Wiederherstellung beim nächsten Definieren im Projekt; App-Daten mitsichern. Benachrichtigungen benötigen einen eingerichteten Companion-Dienst und passende WRITE-/EVENT-Freigaben. Kalenderabfragen benötigen READ. Die Bausteinübersicht ist seit 0.1.142 verfügbar.

## Neu in 0.1.140

Blocks JS und JS/TS erhalten vier Ergänzungen:

- **Aktionen:** Aktion ausführen und auf den aktuellen HA-Zielzustand warten. Aktions- und Rückmelde-Entität getrennt auswählbar; Erfolgs- und Zeitlimit-/Fehlerzweig, Ergebniswert, kein automatischer Retry.
- **Konvertierung:** Ein/Aus-Prüfung mit on/off/unbekannt sowie Statuswert on/off/unknown. Nicht verfügbare Entitäten werden nicht als wahr behandelt. Die bisherigen Wert-/Zustandsbausteine bleiben unverändert.
- **Trigger:** Zustand bleibt für eine Haltezeit bestehen; Zahlenwert kreuzt eine Schwelle mit Hysterese. Kein Startimpuls; ungültige Zahlen lösen nicht aus. Haltezeiten starten nach einem Zustandswechsel und werden bei Unterbrechung zurückgesetzt.
- **Timeouts:** Entprellen führt den letzten Aufruf nach Ruhezeit aus, Drosseln den ersten ohne Nachlauf. Namen gelten pro Projekt; wartende Filter lassen sich stoppen. Äußere Folgeblöcke warten nicht auf diese Callbacks.

Vorhandene Projekte, Optionen und Freigaben bleiben erhalten. Keine zusätzliche Integration; Blocks A behält seine nativen HA-Funktionen. UI-Zeiten in Sekunden, JS/TS in Millisekunden. Wartende Filter und Haltezeiten werden bei Verbindungsverlust verworfen; keine Persistenz über App-Neustarts. Eine HA-Rückmeldung ist bei optimistischen Entitäten keine unabhängige physische Gerätebestätigung.

**Lokal geprüft:** 121 Node- und 17 Server-Tests erfolgreich, einschließlich echter QuickJS-Ausführung mit isolierter HA-Verbindung, Rechteprüfung, Timeout, Reconnect, verschachtelter Funktionen und Speichern/Laden DE/EN/FR. [Anleitung DE/EN/FR und JS-/TS-Beispiel](docs/state-tools.md) · [Prüfbericht](TESTREPORT-0.1.140.md).

**Auf .193 geprüft:** Am 1. Dezember 2026 mit 0.1.140 nach Sicherung erfolgreich getestet: Aktionsbestätigung, Timeout, Fehler ohne Projektstopp, Ein/Aus/Unbekannt, Haltezeit, Hysterese und Entprellen/Drosseln/Stoppen. Nur virtuelle Testentitäten verwendet; anschließend Zustände und Attribute wiederhergestellt. App-Optionen unverändert, alle 64 bestehenden Projekte erhalten. Eigene Beispiele bleiben gestoppt, ohne Autostart.

## Neu in 0.1.139

Unter **Trigger** steht **Beim Projektstart**. In Blocks JS läuft der Inhalt genau einmal, wenn das Projekt startet: aktuelle Entitätszustände lesen, mit Falls/Sonst prüfen und Sensorwerte setzen. Aktionen laufen von oben nach unten und warten auf ihre Schreibbestätigung. Danach übernehmen die normalen Änderungsauslöser. Editor-Neuladen, Zustandsänderungen und Wiederverbindungen wiederholen den Init-Teil nicht. Stoppen und erneut Play startet ihn wieder einmal; gespeicherter App-Autostart ebenso.

**Blocks A:** Den Baustein in **Wenn** der nativen Automation einsetzen, Aktionen wie gewohnt in **Dann**. Er erzeugt `homeassistant` / `start`, läuft also bei HA-Start. Blocks A hat keinen eigenen Studio-Play-Start. App-Neustart, Editor-Öffnen oder Automations-Neuladen lösen ihn nicht aus. Die Automation muss in HA gespeichert und aktiviert sein. Bestehende Projekte und Freigaben werden nicht verändert. [Prüfbericht](TESTREPORT-0.1.139.md).

### Praxistest und Entitätswerte · 1. Dezember 2026

Der Nutzer hat **Beim Projektstart** im Projekt „teich fake“ erfolgreich geprüft: Der aktuelle Schalterwert wird beim Start ausgewertet und die zugehörigen Sensoren erhalten die vorgesehenen Werte. Im gezeigten Aufbau setzt die Pumpenprüfung bei wahr `150`, bei falsch `0`; die Lampenprüfung setzt entsprechend `16` oder `0`. Der Nutzer bestätigte: „funktioniert sauber“. Dies ist ein Nutzer-Praxistest, kein zusätzlicher automatisierter Test.

Home Assistant liefert für Schalter die Zustände `on` und `off`. Die Blocks-JS-Bausteine unterscheiden sich:

| Baustein | Ergebnis bei eingeschaltetem Schalter | Ergebnis bei ausgeschaltetem Schalter | Passender Vergleich |
| --- | --- | --- | --- |
| **Wert von Entität** | `true` (wahr) | `false` (falsch) | wahr / falsch |
| **Zustand von Entität** | `"on"` | `"off"` | Text on / off |

Die Umwandlung erfolgt in Logic Studio, nicht in der Entität. „Nach Logikwert“ ist bei diesem Schalterwert nicht nötig, darf aber bleiben. Einen booleschen Wert nicht mit dem Text `on` oder `off` vergleichen. Diese Zuordnung gilt für die genannten Schalterzustände, nicht pauschal für alle Sensorwerte.

Für die Initialisierung die Prüfungen und Aktionen in **Beim Projektstart** einhängen. Nach Änderungen **Speichern → Stoppen → Play**. Die Option **Beim Start der App ausführen** aktiviert den gespeicherten App-Autostart. Spätere Schalteränderungen benötigen einen separaten Änderungsauslöser. Debug im Zweig läuft nur, wenn dessen Bedingung erfüllt ist; Debug unter dem gesamten Falls-/Sonst-Block liest nach der bestätigten Sensor-Ausgabe.

**Kontrollierter Test auf .193:** Am 1. Dezember 2026 nach Sicherung mit 0.1.139 geprüft: einmalige Initialisierung, Sensorwert `33.25` vor Debug, späterer Wertwechsel ohne erneute Initialisierung, Editor-Neuladen, Stop/Play und App-Neustart mit gespeichertem Autostart. Danach Testsensor samt Attributen wiederhergestellt, Beispiel gestoppt und dessen Autostart ausgeschaltet. Bestehende Projekte und App-Optionen erhalten. 94 Node- und 17 Server-Tests erfolgreich. Blocks A: YAML-Ausgabe geprüft; kein tatsächlicher HA-Start für diesen Test.

## Neu in 0.1.138

Auch **Blocks JS** bietet jetzt **Beim Start der App ausführen**. Im gewünschten Projekt einmal aktivieren und **Speichern**: Nach App-Neustart oder Update wird der gespeicherte Blockly-Arbeitsbereich ohne offenen Browser erneut übersetzt und mit den bisherigen Runtime-Freigaben gestartet. Play allein aktiviert den Autostart nicht. Bestehende Projekte ohne gesetzte Option bleiben ausgeschaltet; Funktionsplan-, JS- und TS-Autostart bleiben erhalten. Ungültige Blöcke erzeugen einen sichtbaren Startfehler. 88 Node- und 17 Server-Tests erfolgreich, einschließlich gespeichertem Autostart, erneutem Serverstart und Fehlerfall. Kein HA-Update für diese Version. [Prüfbericht](TESTREPORT-0.1.138.md).

## Neu in 0.1.137

Blocks A und Blocks JS zeigen ein feines Punkteraster. Mit dem Mausrad verschiebst du die Arbeitsfläche, mit Shift + Mausrad seitlich. Strg + Mausrad zoomt; zusätzlich stehen Zoomtasten und Pinch-Zoom bereit. Freies Verschieben bleibt möglich, ohne erzwungenes Einrasten. Gespeicherte Blockpositionen, Projekte und Freigaben bleiben erhalten. 87 Node- und 14 Server-Tests erfolgreich; Raster beider Editoren sowie Mausradverschiebung und Zoom lokal in Chrome geprüft. Kein HA-Livetest von 0.1.137; .193 wurde mit 0.1.136 geprüft. [Prüfbericht](TESTREPORT-0.1.137.md).

## Neu in 0.1.136

Die beiden JS-Sensorbausteine warten auf die HA-Schreibbestätigung. Folgende Lese-/Debug-Blöcke erhalten den bestätigten Wert. Normale HA-Ausgaben warten auf die Annahme ihres Auftrags; Timer und ausdrücklich asynchrone Callback-Blöcke bleiben eigene Fortsetzungen. In handgeschriebenem JS/TS für diese Reihenfolge `await ha.setSensorState(...)` beziehungsweise `await ha.callAction(...)` verwenden. Eine HA-Annahme ist keine Bestätigung einer physischen Bewegung.

Unter **Trigger** steht **Wenn Entität ihren Wert ändert**: Entität wählen, **Zustand** oder **Attribut** einstellen, on/off-Zweige bearbeiten. Über das Zahnrad **weiterer Zustand** und optional **sonst** hineinziehen. Pro Zweig **Text** (z. B. `halb`) oder **Zahl** (z. B. `50` für `current_position`) wählen. Bei einem Wechsel läuft genau der passende Zweig; doppelte Werte werden vor dem Start abgewiesen. Ein Anfangszustand beim Start löst noch keinen Zweig aus.

Die Vergleichsauswahl enthält neben wahr/falsch jetzt die Texte on/off. Eingabefelder übernehmen Werte beim Verlassen ohne Enter. Ein Hinweis markiert veralteten laufenden Code; zum Aktivieren **Speichern → Runtime neu starten**. **Protokoll leeren** entfernt Meldungen des aktuellen Projekts, ohne dessen Prozess zu stoppen; neue Meldungen bleiben erhalten.

**Geprüft:** 85 Node- und 14 Server-Tests erfolgreich (99 insgesamt), 289 registrierte Bausteine und 52 direkte Entitätsfelder geprüft. Zusätzlich am 28.11.2026 nach Vollsicherung auf Home Assistant 2026.11.3 (.193, Port 80) mit dem veröffentlichten 0.1.136-Paket live bestätigt: `on → 1.5`, `off → 0`, jeweils unmittelbar danach der richtige Debug-Wert. Das Zahlenfeld übernahm `33.25` ohne Enter und behielt den Wert nach Neuladen. Der Hinweis auf vorherigen Runtime-Code und das Protokoll-Leeren bei laufendem Skript funktionierten. Attributzweige für Zahl `50`, Text `halb` und Sonst wurden bestätigt. Testwerte und Attribute zurückgesetzt; bestehende Projekte, Optionen und Freigaben erhalten. Beide neuen Beispiele bleiben gespeichert und gestoppt. [Prüfbericht](TESTREPORT-0.1.136.md) · [Anleitung DE/EN/FR](docs/state-branches.md) · [ioBroker-Quellenvergleich](docs/iobroker-review-2026-11-28.md).

## Neu in 0.1.135

**„Falls Entitäten … wurde geändert“** hat jetzt eine HA-typische Mehrfachauswahl: nach Name oder ID suchen, Entitäten markieren oder abwählen und **Übernehmen**. Vorhandene Komma-/Leerraumlisten bleiben lesbar und behalten ihre gespeicherten IDs.

Einzel-, Mehrfach- und Attribut-Änderungsauslöser sind wie im ioBroker-Vorbild kompakt mehrzeilig angeordnet. Lange Anzeigen werden nur optisch gekürzt. Feldnamen, Bedingungen, Verbindungen und gespeicherte Zuordnungen bleiben erhalten. Die ioBroker-Option „Auslösung durch“ wird nicht angeboten, da HA-Zustandsereignisse nicht dem ioBroker-ack-Modell entsprechen.

**Geprüft:** 285 registrierte Bausteine und alle 51 direkten Entitätsfelder in Blocks A/JS; 68 Node- und 12 Server-Tests erfolgreich. Auswahl, Suche, Abwahl, Übernehmen, Abbrechen, Speichern/Laden und die Trigger-Anordnung in DE/EN/FR lokal geprüft. Keine Installation oder Liveprüfung auf HA für 0.1.135. [Prüfbericht](TESTREPORT-0.1.135.md).

Für eine automatische Reaktion die Logik und Debug-Ausgaben in den Änderungsauslöser setzen, speichern und **Play** starten. Frei stehende Blöcke laufen beim Start einmal. Die Auswahl erteilt keine Runtime-Freigaben; vorhandene READ-/WRITE-Optionen bleiben unverändert.

## Neu in 0.1.134

Zusätzlich gibt es unter **System** in Blocks A und Blocks JS den Baustein **Sensorzustand setzen · Dezimalzahl**. Neben der Sensorauswahl steht ein direktes Zahlenfeld, standardmäßig `0.5`. Gib dort beispielsweise `33.25` ein. Nachkommastellen bleiben erhalten, auch nach Speichern und erneutem Öffnen. Verwende einen Punkt als Dezimaltrennzeichen.

Der bisherige Baustein mit Werteingang bleibt erhalten. Beide Varianten verwenden dieselbe WRITE-Freigabe und behalten die Sensorattribute. Blocks A benötigt die laufende Studio-App. [Prüfbericht 0.1.134](TESTREPORT-0.1.134.md).

**Geprüft:** 60 Node- und 12 Server-Tests erfolgreich. Nach Sicherung auf Home Assistant 2026.11.3 schrieb Blocks JS exakt `0.5` und `33.25` W. Blocks A erzeugte beide Werte als Zahlen im YAML; dessen Ereignisdaten wurden über die Studio-Brücke ausgeführt und die HA-Zustände bestätigt. Beide Zahlenfelder behielten `33.25` nach Speichern und Neuladen. Sensorattribute, Projekte und Nutzerfreigaben blieben erhalten; der ursprüngliche Sensorwert wurde wiederhergestellt. Beide Beispiele bleiben gespeichert und gestoppt. Es wurde keine Start-Automation aktiviert.

## Neu in 0.1.133

**Sensorzustand setzen** steht unter System in Blocks A und Blocks JS bereit. Wähle einen vorhandenen `sensor.*` und verbinde einen Zahlen-, Text- oder Berechnungsbaustein. Einheit, Geräteklasse und andere Attribute bleiben erhalten. Der Sensor benötigt WRITE-Freigabe in den App-Einstellungen. Eine Integration kann den gesetzten Wert wieder überschreiben; es wird kein Gerät geschaltet und kein dauerhafter Sensor angelegt.

Blocks JS verwendet `ha.setSensorState("sensor.beispiel", 42)`. Blocks A erzeugt das native Ereignis `logic_studio_set_sensor_state`; die laufende Studio-App verarbeitet es mit denselben WRITE-Freigaben. Ohne laufende App wird dieses Ereignis nicht verarbeitet. YAML-Vorschau und JS-Testlauf führen keine echten Schreibzugriffe aus. Fehler der Blocks-A-Brücke stehen im App-Protokoll.

**Neuer Funktionsplan** öffnet jetzt immer die Namens- und Ordnerauswahl. Jeder Plan startet leer und wird unabhängig gespeichert. Vorhandene Funktionspläne und ihre Zuordnung bleiben erhalten. Angehaltene Pläne lassen sich wie andere Projekte löschen.

**Geprüft:** 50 Node- und 12 Server-Tests sowie ein Live-Test nach Sicherung auf Home Assistant 2026.11.3: Blocks JS schrieb die Berechnung 40 + 2 als 42 W. Die aus Blocks A erzeugten Ereignisdaten setzten 43 W. Sensorattribute blieben erhalten. Nach Entziehen der WRITE-Freigabe wurde ein weiterer Schreibversuch abgelehnt. Zwei neue Funktionspläne blieben nach dem Neuladen getrennt erhalten.

[Anleitung DE/EN/FR](docs/sensor-state.md) · [Prüfbericht](TESTREPORT-0.1.133.md)

## Installation und Update

1. In Home Assistant **Einstellungen → Apps → App-Store → ⋮ → Repositorys** öffnen und `https://github.com/rockbaer2007/ugso-ha-mqtt-addons` hinzufügen.
2. **HA Logic Studio Pro** auswählen, **Installieren** und anschließend **Starten** wählen. Die App unterstützt `amd64` und `aarch64`.
3. **Benutzeroberfläche öffnen** wählen. Über **+** ein Projekt und den gewünschten Editor auswählen.

Für eine bestehende Installation aus dem Sammelrepo in der App-Übersicht **Nach Updates suchen** und bei HA Logic Studio Pro **Aktualisieren** wählen.

## Welcher Editor passt?

| Editor | Wofür er gedacht ist |
| --- | --- |
| **Funktionsplan** | Logik mit verbundenen Bausteinen wie Timern, Zählern und Merkern aufbauen, simulieren und im Betrieb Ein- und Ausgänge beobachten. |
| **Rules** | Automationen aus Auslösern, Bedingungen und Aktionen mit DANN- und SONST-Zweigen erstellen und als HA-YAML exportieren. |
| **Blocks A** | Native Home-Assistant-Automationen mit visuellen Blöcken aufbauen und als YAML ausgeben. |
| **Blocks JS** | JavaScript-Logik mit Blöcken erstellen, testen und auf dem HA-Server ausführen. Beim ioBroker-Blockly-Import lassen sich Entitäten zuordnen und nötige Anpassungen am Block nachlesen. |
| **JavaScript** | Skripte mit Autovervollständigung und Funktionssignaturen für die HA-Skript-API schreiben und testen. |
| **TypeScript** | Skripte mit Typprüfung schreiben. Fehler werden an der betroffenen Codezeile angezeigt. |
| **HA-YAML** | Automationen und Skripte als YAML bearbeiten, prüfen und exportieren. Die grafische Vorschau zeigt den Ablauf der Automation. |

## ioBroker-Import in Blocks JS

Blockly-XML lässt sich in den Expertenwerkzeugen importieren. Die Importprüfung zeigt, welche Entitäten du zuordnen und welche Blöcke du anpassen musst. Seit 0.1.129 kann `state_exists_var` auch berechnete ioBroker-IDs prüfen. Eine vorhandene zugeordnete HA-Entität liefert `true`, eine fehlende `false`. Ohne Zuordnung nennt das Protokoll die berechnete ID. [Anleitung für Blocks JS](https://opensource.ugso-software.de/projects/logic-studio/user-guide/blocks-js#berechnete-iobroker-id-auf-existenz-prufen)

Beim Import von `control_instance` bleiben Adapterinstanz und Aktion sichtbar. Im Blockly-Importtest auf dem Testsystem PC (64) zeigte der Block `admin.0 · Neustart` und nannte die passenden HA-Aktionen für Apps und Integrationen. Play blockierte den Platzhalter. Der Test löste keinen Neustart aus.

## Testlauf und Live-Ausführung

### Entitäten auswählen

Funktionsplan, Rules, Blocks A, Blocks JS, HA-YAML, JavaScript und TypeScript verwenden dieselbe durchsuchbare Entitätenauswahl. Auch die Zuordnung beim ioBroker-Import nutzt sie. Tippe einen Namen oder eine Entitäts-ID ein; verfügbare Bereiche und Gerätenamen lassen sich ebenfalls suchen. Treffer zeigen Symbol, Anzeigename, Bereich/Gerät, Entitäts-ID und Zustand. Weitere Treffer können nachgeladen werden. Pfeiltasten und Eingabe wählen einen Treffer, Escape klappt die Liste ein. Gespeicherte IDs bleiben auch dann erhalten, wenn eine Entität gerade nicht verfügbar ist.

Attribut-, Ausgangsmodus-, Mehrfachauswahl- und manuelle ID-Eingaben bleiben erhalten. Die Auswahl liest nur den Katalog: Sie erteilt **keine** Runtime-Berechtigungen. Für einen HA-Eingang die genaue ID unter `runtime_read_entities` freigeben; schreibende Ziele gehören nach gesonderter Prüfung unter `runtime_write_entities`. Vorhandene Freigaben nicht ersetzen.

**Testlauf** verwendet simulierte Werte und Ereignisse. **Play** startet gespeicherte Projekte aus Funktionsplan, Blocks JS, JavaScript und TypeScript in der App auf dem HA-Server. Für die Live-Ausführung werden die benötigten Entitäten, Ereignisse und MQTT-Themen in der App-Konfiguration freigegeben. YAML-Exporte aus Rules, Blocks A und HA-YAML lassen sich in Home Assistant übernehmen.

### Vier getrennte „Alle“-Freigaben

Unter **App → Konfiguration** stehen ab 0.1.132 vier separate Schalter:

| Schalter | Zugehörige Liste | Wirkung bei Ein |
| --- | --- | --- |
| READ – alle Entitäten lesen (`runtime_read_all`) | `runtime_read_entities` | Alle gültigen HA-Entitäts-IDs lesbar, einschließlich neuer Entitäten. |
| WRITE – alle Ziele freigeben (`runtime_write_all`) | `runtime_write_entities` | Alle Ziel-IDs für die bereits unterstützten Runtime-Aktionen erlaubt. |
| EVENT – alle Ereignistypen freigeben (`runtime_events_all`) | `runtime_events` | Alle unterstützten Ereignistypen erlaubt; abonnierte Ereignisse werden empfangen. |
| TOPICS – alle MQTT-Topics freigeben (`runtime_mqtt_all`) | `runtime_mqtt_topics` | Publizieren auf allen konkreten MQTT-Topics erlaubt. |

Alle Schalter sind standardmäßig **aus**. Bei **Ein** wird nur die zugehörige Liste ignoriert, nicht gelöscht. Bei **Aus** gelten ihre gespeicherten Einträge wieder. Die HA-Standardmaske lässt die Liste weiterhin bearbeiten; sie wird dort nicht automatisch grau geschaltet. Die Namen und Beschreibungen sind in DE/EN/FR verfügbar.

Für den Solarleistungssensor genügt **READ**. WRITE, EVENT und TOPICS müssen dafür nicht aktiviert werden. Laufende Projekte nach einer Änderung neu starten; bei Bedarf die App neu starten. ID-/Aktionsprüfung, konkrete MQTT-Topics ohne `+`/`#` und die bestehende Begrenzung gesendeter Ereignisse auf `logic_studio_*` bleiben bestehen. Es werden keine Rechte an HA-Benutzern oder anderen Apps geändert.

## Bedienungsanleitung und Entwicklung

- **Bedienungsanleitung mit Beispielen und Screenshots** · [Deutsch](https://opensource.ugso-software.de/projects/logic-studio/user-guide) · [English](https://opensource.ugso-software.de/en/projects/logic-studio/user-guide) · [Français](https://opensource.ugso-software.de/fr/projects/logic-studio/user-guide)
- [Changelog](CHANGELOG.md)
- [Roadmap](ROADMAP.md)
