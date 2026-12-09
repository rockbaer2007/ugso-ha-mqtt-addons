# Festtags-Card-Editor 0.1.14

## Speicherprüfung nach einem Update

Die App kopiert beim Start neue Integrationsdateien, aber HA lädt die neue
Integration erst nach einem **HA-Neustart**. Eine noch geladene alte Integration
kann Einzelaktionen verwerfen, obwohl sie „Gespeichert“ meldet; dann bleibt auch
die Card leer. **0.1.14** erkennt diese fehlende Unterstützung und zeigt einen
Neustarthinweis, statt einen solchen Speicherversuch zuzulassen. Der Entwurf bleibt
erhalten. Nach erfolgreichem Speichern werden die Einzelaktionen erneut aus HA
gelesen und abgeglichen. Erst dann erscheint „Gespeichert und rückgelesen“.
Bei fehlender Bestätigung, fehlenden Einzelaktionen oder einer gestörten Verbindung
bleiben die Eingaben und der Status „Ungespeicherte Änderungen“ erhalten.
Kompatible Integrationen ab 0.1.13 werden unterstützt. 54 Python- und 23
JavaScript-Tests sowie Browserprüfungen mit alter/neuer Integration bestehen.

## Neu: Steuerung 6–9 mit Einzelaktionen

Steuerung **1–5** behalten ihre Zeitpläne, Entitäts-IDs und Pauseneinstellungen.
Steuerung **6–9** ergänzen jeweils **zwei unabhängige tägliche Einzelaktionen**:
Entität, Uhrzeit und Aktion **Ein** (`turn_on`) oder **Aus** (`turn_off`).
Leere Entitäten bleiben unbenutzt. Jede Aktion braucht nur ihre eigene Uhrzeit,
keine Anfangs-/Endzeit. Einzelaktionen gelten täglich, unabhängig von der Saison.
Sie sind auch unter Integration → Konfigurieren erreichbar. Die Card zeigt beide
Aktionen und die nächste Schaltung; jede Steuerung hat ihren eigenen Pausenschalter.

**IR-Beispiel mit [HAIR](https://github.com/DAB-LABS/HAIR):** Steuerung 6,
Einzelaktion 2, Entität `switch.kerzen_aus`, Uhrzeit **22:00**, Aktion **Ein**,
wenn `turn_on` an dieser Entität den gelernten Ausschaltcode sendet. Einzelaktion 1
kann leer bleiben. HAIR muss dem gewählten Dienst einen **diskreten Code** zuordnen.
Ein Toggle-Code eignet sich nicht für wiederholtes gezieltes Ein-/Ausschalten.
Die Zeitsteuerung ruft den Dienst täglich auch bei bereits gleichem virtuellem
Zustand auf. Sie schaltet das Ziel niemals vorher aus/ein, um einen Reset zu erzwingen.

Ausführungsmerker werden vor dem Senden separat gespeichert. Sie verhindern eine
erneute Sendung bei Neuladen/Neustart in derselben Minute und in der doppelten
Winterzeit-Stunde. Nicht vorhandene Sommerzeit-Uhrzeiten werden in die erste
gültige Minute verschoben. Verpasste Uhrzeiten werden nicht nachgeholt. Bei Fehlern
oder unklarem Abbruch gibt es keine automatische Wiederholung; Fehler sind in der
Card sichtbar. Sendebefehle sind keine Empfangsbestätigung des IR-Geräts.

Vor einem Update HA sichern, App aktualisieren und die Integration über die App
aktualisieren. Danach HA neu starten und **Card-Ressource einrichten** ausführen.
Eigene Bilder, die fünf Zeitpläne und bestehende IDs bleiben erhalten.
Lokale Tests prüfen alle acht Aktionen, Bestandserhalt, Neuladen, Pausieren,
Fehlerfälle und Zeitumstellungen. Kein IR-Hardwaretest dieser Veröffentlichung.

Home-Assistant-App mit eigenem Editor, lokaler Weihnachtssteuerung und kompakter
Dashboard-Card. Keine Cloud und keine eigenen Zugangsdaten. Bilder werden nicht
mitgeliefert. [English documentation](docs/README.en.md) · [Documentation française](docs/README.fr.md).

**Chrome-Test am 25.11.2026 bestätigt:** Card 0.1.12 zeigt ein geladenes GIF und
30 gleichzeitig bewegte Schneeflocken. Zuvor war in Chrome noch die Ressource
0.1.8 geladen. **Card-Ressource einrichten** und anschließendes vollständiges
Neuladen des Dashboards behoben den alten Dateiverweis. Bei Bewegung reduzieren
muss zusätzlich **Schneefall trotzdem animieren** gespeichert sein.
[Prüfbericht DE/EN/FR](docs/TEST-197.md) · [Web-Doku DE/EN/FR](https://opensource.ugso-software.de/projects/festtags-card-editor/).

## Optionale Hintergründe und Dekoration

Im Editor unter **Hintergrund und Dekoration** zwischen Aus, Bild/GIF,
Schneefall und Bild mit Schneefall wählen. Eigene Dateien werden standardmäßig
unter `/local/weihnachtssteuerung/background` gespeichert, also in
`/config/www/weihnachtssteuerung/background` neben `bilder`.
Bei einem eigenen Bilderordner wird dessen Nachbarordner `background` vorgeschlagen.
Der Ordner wird beim ersten Upload erstellt. Keine Bilder werden mitgeliefert.

**Hintergrundordner einlesen**, Datei auswählen und speichern. Die Auswahllisten
für Hintergrund und Dekoration zeigen auch nach einer Auswahl alle eingelesenen
Dateien. **Keine Datei** leert die Zuordnung, ohne eine Datei zu löschen.
Für eine zusätzliche GIF-Dekoration **Dekoration anzeigen** aktivieren und eine
separate Datei wählen. Transparenz 0 % = sichtbar, 100 % = unsichtbar.
Hintergrundgröße 50–200 %, Dekorationsbreite 5–100 % der Card. X/Y reichen von
0 (links/oben) bis 100 (rechts/unten). Hintergründe füllen die Card durch Zuschnitt,
Dekorationen behalten ihre Proportionen. Abdunklung hilft bei der Lesbarkeit.
Texte und Buttons liegen über den Effekten; Effekte selbst sind nicht anklickbar.

6–40 Schneeflocken, standardmäßig 12. Die CSS-Animation pausiert bei unsichtbarer
Seite oder Card und bleibt bei reduzierter Bewegung statisch. GIF-Dateien bleiben
unverändert und werden bei normalen HA-Statusänderungen nicht neu erzeugt.
Die Effekte sind optional und zunächst aus; normale Festtagsbilder bleiben separat.

Wenn die System-/Browsereinstellung **Bewegung reduzieren** aktiv ist, bleiben
Schneeflocken normalerweise statisch. **Schneefall trotzdem animieren** erlaubt
die Animation ausdrücklich für diese Card. Die Option ist standardmäßig aus,
setzt einen Schneefallmodus voraus und ändert keine globale Browser-Einstellung.
Unsichtbare Card oder ausgeblendete Seite pausieren den Schneefall weiterhin.

**Schneeflocken-Durchmesser (px)** stellt den tatsächlichen Durchmesser der
kreisförmigen Flocken von 1 bis 20 CSS-Pixeln ein, Standard 4 px. Es handelt sich
nicht um eine Schriftgröße. Flockenzahl und Abdunklung bleiben unabhängig davon.


## HA-App

**1. Weihnachtstag** (25. Dezember) und **2. Weihnachtstag** (26. Dezember)
sind eindeutig benannt. Auch **Stephanstag**, **Sinterklaas**, **Pakjesavond**,
**Heilige Drei Könige** und **Epiphanias** haben jeweils eigene Einträge.
Mehrere Bezeichnungen können denselben Kalendertag betreffen und lassen sich
getrennt auswählen oder bebildern. Bisherige Auswahlen und Bilder bleiben an
ihren bisherigen Einträgen; neue Einträge erhalten kein automatisch kopiertes Bild.

Die App erscheint im Sammelrepo **UGSo HA Apps** als **Festtags-Card-Editor**.
Nach Installation starten und vor Änderungen ein vollständiges HA-Backup anlegen.
Die App kopiert ausschließlich ihre eigene Integration und Frontend-Dateien nach
HA. Bei Updates sichert sie vorhandene eigene Dateien vorher nach `/data/backups`.
Vorhandene Einstellungen, andere Integrationen und Nutzerbilder bleiben erhalten.
Nach der ersten Installation oder einem Update HA neu starten.

Die App über **Weboberfläche öffnen** aufrufen. Auf einem frischen System einmal
**Integration einrichten** wählen; bestehende Einträge werden dabei nicht verändert.
Region, Land, Saison und bis zu
fünf Entitäten einstellen und **Speichern**. **Card-Ressource einrichten** trägt
nur die eigene Card in HA ein beziehungsweise aktualisiert deren Versions-URL.
Die YAML-Vorlage aus dem Editor in ein Dashboard übernehmen.

Bei jeder Steuerung das Feld **Entität** öffnen und unter **Durchsuchen** einen
Teil des Namens oder der Entitäts-ID eingeben, etwa `weihnacht`. Die Treffer
zeigen Symbol, Name, Bereich/Gerät (sofern vorhanden) und Entitäts-ID.
Die aktuelle Auswahl ist markiert; × entfernt sie. Escape schließt die Liste,
Pfeiltasten bewegen den Fokus. Einen Treffer auswählen und anschließend speichern.
Die Suche allein ändert die bisherige Auswahl nicht; ein leeres Suchfeld zeigt alle Ziele.

Je Steuerung **Statussymbol anzeigen** einschalten und speichern. Die Card zeigt
neben dem Namen bei tatsächlichem HA-Zustand Ein eine gelbe `mdi:lightbulb`, bei
Aus eine graue `mdi:lightbulb-outline`. Unbekannte, nicht verfügbare oder fehlende
Entitäten erhalten ein Warnsymbol. Die Anzeige folgt dem Ziel auch bei pausierter
Steuerung und ist nicht anklickbar. Standardmäßig bleibt diese Option aus.

Speicherfehler erscheinen direkt in der oberen Buttonleiste. Bei einem Fehler
bleiben die Eingaben im offenen Editor erhalten; nicht neu laden, sondern die
Meldung prüfen. Einen veralteten Sitzungsschlüssel nach App-Neustart erneuert
der Editor automatisch nach erneuter Administratorprüfung.

Die Steuerung läuft im HA-Core und bleibt aktiv, wenn die Editor-App gestoppt
wird. Der Editor ist nur für aktive HA-Administratoren über Ingress erreichbar.
Ein Supervisor-Zugang wird ausschließlich serverseitig verwendet; er wird nicht
an Browser, Card oder Nutzerbilder weitergegeben.

## Eigene Festtagsbilder

Im Editor einen Ordner unter `/local/` wählen, beispielsweise
`/local/weihnachtssteuerung/bilder`. Eigene PNG-, JPG-, WebP- oder GIF-Dateien
hochladen, dann **Region → Land → Festtag → Datei** auswählen, **Bild zuordnen**
und **Speichern**. Pro Land lassen sich andere Motive hinterlegen. Vorhandene
Dateinamen werden bei erneutem Upload mit einem Zähler ergänzt, nicht überschrieben.
**Lösen** entfernt ausschließlich die Zuordnung und löscht keine Datei.

Die Anzeige in der Card ist abschaltbar und standardmäßig aus. Fallen zwei
Festtage zusammen, kann die Card beide zugeordneten Bilder anzeigen. An Tagen
ohne zugeordnetes Festtagsbild kann das zugeordnete Bild der aktuellen Adventswoche
erscheinen. Fehlende Bilder lassen die Textanzeige bestehen. GIF-Daten werden
unverändert gespeichert; fremde HA-Aktualisierungen laden die Bilder nicht neu.

Upload: maximal 5 MiB und 16 Megapixel, tatsächlicher Bildinhalt wird geprüft.
Bereits selbst im Ordner abgelegte SVG-Dateien können ebenfalls zugeordnet werden;
SVG wird nicht über den Upload angenommen. Nutzer müssen die erforderlichen
Rechte an ihren eigenen Bildern haben. Das Repository und die Pakete enthalten
keine Motive, Beispielbilder oder fremde Grafiken.

## Funktionen

- Auswahl zuerst nach **Region**, dann **Land**: 47 Länder und eigene Termine.
- Westliche, julianische oder beide Weihnachtstraditionen wählbar.
- Jährlich berechnete Adventssonntage, feste Festtage, regionale Bräuche und
  US-Thanksgiving. Dies ist kein vollständiger gesetzlicher Feiertagskalender.
- Bis zu fünf unabhängig konfigurierte `light`, `switch` oder `input_boolean`.
- Je Steuerung **täglich im Zeitraum** oder **nur ausgewählte Festtage**,
  eigene Ein-/Ausschaltzeit und optional eigener Anfang/Ende.
  Im Festtagsmodus zählt die Festtagauswahl unabhängig vom Saisonzeitraum;
  die Datumsfelder gelten für den täglichen Zeitraummodus.
- Vorgabe **1. Advent bis einschließlich 10. Januar**. Andere Datumsregeln und
  eigene Daten im Format `TT.MM.` sind möglich. Alle Jahre werden automatisch
  neu berechnet; keine jährliche Anpassung nötig.
- Über Mitternacht: z. B. 20:00 bis 02:00. Maßgeblich ist der Tag des
  Einschaltens; auch die letzte Nacht darf bis zur Ausschaltzeit weiterlaufen.
- Sensoren: aktueller Festtag (mehrere Namen gleichzeitig), nächster Festtag,
  nächstes Festdatum, nächste Schaltung; zusätzlich Weihnachtszeit aktiv und
  fünf dauerhaft gespeicherte Aktiv-/Pause-Schalter.
- Card mit Region/Land, Festtagen, Saison, Entitätszuständen, fünf Zeitplänen,
  nächsten Schaltungen und Pause-/Aktivieren-Buttons. Editor DE/EN.

## Alternative: Integration ohne App installieren

Vor Änderungen ein vollständiges HA-Backup erstellen.

1. Aus der ZIP den Ordner `custom_components/weihnachtssteuerung` nach
   `/config/custom_components/weihnachtssteuerung` kopieren.
2. `www/weihnachtssteuerung-card.js` nach
   `/config/www/weihnachtssteuerung/weihnachtssteuerung-card.js` kopieren.
3. HA neu starten. Unter **Einstellungen → Geräte & Dienste → Integration
   hinzufügen → Weihnachtssteuerung** Region, Land und Tradition auswählen.
4. Über **Konfigurieren** zuerst den Saisonzeitraum und dann Steuerung 1–5
   einrichten. Die Entitätsauswahl leer lassen, wenn ein Platz unbenutzt bleibt.
5. Unter **Dashboards → Ressourcen** als JavaScript-Modul hinzufügen:
   `/local/weihnachtssteuerung/weihnachtssteuerung-card.js?v=0.1.14`.
6. Die Card hinzufügen; der passende Sensor wird automatisch gefunden:

```yaml
type: custom:weihnachtssteuerung-card
title: Weihnachtssteuerung
```

Bei mehreren Installationen den gewünschten Festtagssensor im Card-Editor
auswählen oder dessen `entity_id` unter `entity:` eintragen.

## Verhalten

HA-Zeitzone und lokale Uhrzeit gelten. Schaltzeiten haben Minutengenauigkeit;
Sekunden müssen null sein. Bei einer Zeitlücke durch Sommerzeit beginnt ein
Zeitfenster zur ersten gültigen Minute. Bei einer doppelt vorkommenden Stunde
gilt der erste Einschalt- und letzte Ausschaltzeitpunkt.

Nach Neustart, geänderter Konfiguration, Wiederverfügbarkeit eines Ziels oder
Aktivieren einer Steuerung wird der aktuell vorgesehene Zustand hergestellt.
Ansonsten werden Dienste nur bei einem Wechsel des Sollzustands aufgerufen.
Manuelle Änderungen bleiben bis zur nächsten geplanten Änderung bestehen.
Pausieren lässt das Ziel unverändert; wieder Aktivieren stellt den Zeitplan her.
Entitäten außerhalb des Zeitraums werden beim Wiederanlauf ausgeschaltet.

Jede Entität darf nur einmal innerhalb derselben Installation verwendet werden.
Andere Automationen für dasselbe Ziel können weiterhin gegeneinander arbeiten.
Eine reine Offline-Integration kann Schaltungen bei ausgeschaltetem HA nicht
ausführen. Änderungen von Region/Tradition beeinflussen die verfügbaren Festtage;
vorhandene Auswahlen danach prüfen. Landesvorgaben sind bewusst anpassbare
Vorschläge, keine Aussage über die Religion aller Einwohner oder Rechtslage.

## Lokale Prüfung und Paket

```text
python -m unittest discover -s tests -v
node --check www/weihnachtssteuerung-card.js
python tools/build.py
```

Der Build erzeugt vollständige DE-/EN-Formulare und
`dist/Weihnachtssteuerung-0.1.14.zip` (Integration/Card) und
`dist/Festtags-Card-Editor-0.1.14.zip` (HA-App). Details zum früheren Test auf .193 stehen in
`docs/TEST-193.md`. Die Entwicklungsquelle bleibt in einem eigenen lokalen Repo;
die HA-App wird über das gemeinsame App-Repository verteilt.
