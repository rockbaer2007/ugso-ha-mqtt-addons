# Logic Studio Pro 0.1.139 – Beim Projektstart

## Sicherung und Bestand

Vor Änderungen Paket0.1.138 und vollständige Git-Historie unter
`M:/backups/Logic-Studio-Pro-before-project-start-20261201/` gesichert.
Git-Bundle geprüft. Ältere separate Arbeitskopie mit bestehenden Änderungen
bleibt unangetastet. Projekte und Einstellungen werden nicht migriert;
vorhandene Projekte erhalten keinen automatischen Init-Block.

## Lokale Prüfung

- 94 Node-Tests und17 Python-Server-Tests erfolgreich, ohne übersprungene Tests.
- Tatsächlich ausgelieferter Generator: aktueller Zustand `on`/`off`, bedingte
  Ausgabe0/33.25 und Debug erst nach bestätigter asynchroner Ausgabe.
- Echter QuickJS-Live-Runner mit isolierter Fake-HA-Verbindung: einmal Init33.25,
  danach drei echte simulierte Änderungsevents `on`, `off`, `on` ohne erneuten
  Init-Lauf; frische zweite Runtime initialisiert erneut einmal.
- Deaktivierter Init-Block erzeugt keine Ausgabe; bisherige Trigger und Projekte
  weiterhin geprüft.291 registrierte aktuelle Bausteine und52 Entitätsfelder geprüft.
- Blocks A exportiert einen nativen `homeassistant`/`start`-Auslöser und die
  angeschlossenen Sensoraktionen unverändert. Kein eigener Blocks-A-Play-Start.
- Neue Blöcke speichern/laden in DE/EN/FR, Verbindungstypen erhalten. Toolbox
  enthält den jeweiligen Startblock genau einmal.
- Lokale Chrome-Oberfläche: Trigger-Palette, Einsetzen, Speichern und Umschaltung
  DE/EN/FR mit übersetztem Init-Block bestätigt.

## HA-Prüfung

Frische Sicherung auf .193 (Port80) vor Update lokal abgeschlossen:
`30872e6f`,353.94MB, Typ partial, HA-Einstellungen/Verlauf und alle Apps inklusive
HA Logic Studio Pro0.1.138 sowie lokaler Apps-Ordner.
App-Optionen zusätzlich lokal auf .193 gesichert, Hash erfasst.
Das veröffentlichte Paket 0.1.139 wurde auf .193 installiert und gestartet.
Alle 61 bestehenden Projekte waren nach dem Update vorhanden. Blocks JS führte
INIT einmal aus und schrieb 33.25 vor der Debug-Ausgabe. Ein späterer Wechsel
auf 17 löste nur den Änderungsauslöser aus. Editor-Neuladen wiederholte INIT nicht.
Stop/Play und der gesondert aktivierte App-Autostart nach App-Neustart führten
INIT jeweils erneut einmal aus. Anschließend wurde der Beispiel-Autostart
ausgeschaltet, das Beispiel gestoppt und der ursprüngliche Sensorzustand samt
Attributen wiederhergestellt. Der Vergleich mit den gesicherten App-Optionen
bestätigte deren unveränderten Inhalt. Bestehende Projekte blieben erhalten.

Blocks A exportierte im Editor erfolgreich homeassistant/start und die
angeschlossene Log-Aktion. YAML-Entwurf gespeichert; kein HA-Neustart und keine
Installation einer nativen Startautomation für diesen Test.

Am 1. Dezember 2026 bestätigte der Nutzer zusätzlich den erfolgreichen
Praxistest im Projekt „teich fake“: Prüfung der Schalterwerte über wahr/falsch,
Pumpensensor 150/0 und Lampensensor 16/0. Dieser Nutzerbericht ist von den
automatisierten Tests und dem kontrollierten .193-Test getrennt zu bewerten.
„Wert von Entität“ wandelt on/off in true/false um; „Zustand von Entität“
liefert die ursprünglichen Texte on/off. Der zusätzliche Logikwert-Konverter
ist für diese Schalterwerte nicht erforderlich.

## Semantik und Grenzen

Blocks JS läuft einmal pro explizitem Projektstart oder gespeichertem App-Autostart,
nicht durch Editor-Neuladen, Änderungsevents oder Wiederverbindung. Bestehende
READ-/WRITE-Freigaben gelten weiterhin. Die normalen Ausgabe-Generatoren behalten
ihre Bestätigungen und Reihenfolge.

Blocks A exportiert native HA-Automationen: Der Startauslöser feuert bei
Home-Assistant-Start, nicht beim App-Neustart, Öffnen des Editors oder Neuladen
der Automationen. Die Automation muss in HA gespeichert und aktiviert sein.
