# Logic Studio Pro 0.1.141 – Projektdaten, Antworten und Kalender

## Sicherung und Erhalt

Vor Änderungen vollständiges Git-Bundle geprüft und unverändertes ZIP 0.1.140
gesichert: `M:/backups/Logic-Studio-Pro-before-data-notify-calendar-20261201/`.
Keine Migration vorhandener Projekte oder Optionen, keine Freigaben erweitert.

.193 vor Update: HA-Sicherung `25391ba8`,
„Vor Logic Studio Pro 0.1.141 – 2026-12-01“, 359.27 MB, lokal abgeschlossen.
HA-Einstellungen/Verlauf, Medien, Share, lokale Apps und alle Apps ausgewählt.
Kein Wiederherstellungstest. App-Optionen zusätzlich privat gesichert.
Vor Update 66 sichtbare Einträge gezählt, darunter ein eigener ungespeicherter
Leerentwurf aus 0.1.140. Alle 65 gespeicherten Projekte erhalten; nach dem Test
66 gespeicherte Projekte einschließlich des neuen eigenen Beispiels vorhanden.

## Lokale Prüfung

- 141 Node- und 18 Server-Tests erfolgreich.
- Numerische Werte 33.25/0.5 nach bestätigtem Schreiben und in einer neuen
  echten QuickJS-Runtime wiederhergestellt; Text/Boolean streng typisiert.
- Fremde HA-Sensoren, fehlende WRITE-Freigabe, ungültige Schlüssel/Typen,
  geänderte Speicherart und beschädigte Datei ohne Überschreiben abgefangen.
- Gleichzeitige Datenpunktaufträge und atomare Dateispeicherung geprüft.
  Host bestimmt Pfad/Namensraum, getrennt nach Benutzer und Projekt.
- Benachrichtigungen: Überwachung vor Senden, eindeutige Antwortzuordnung bei
  parallelen Anfragen, Antwort vor Sendeannahme, Timeout, Abbruch, Ablehnung,
  fehlende EVENT-Freigabe und ungültige/doppelte Schaltflächen geprüft.
- Kalender: ausschließlich freigegebener Leseendpunkt, Zeitzonenumrechnung,
  Unicode-Titelfilter, ganztägige Daten, leere Liste und ungültige Antworten.
- Acht Bausteine speichern/laden in DE/EN/FR. Zahnradanzahl 1–3 und Erhalt
  vorhandener Antwortfelder geprüft. JS-/TS-Typen und shipped Generator geprüft.
- Simulator verwendet ausdrücklich virtuelle Daten; keine echten Schreibvorgänge,
  keine Benachrichtigungszustellung und kein privater Kalenderzugriff.
- Lokale Chrome-Oberfläche: neue Bausteine in System, Sendto und Datum und Zeit.

## HA-Prüfung

Am 1. Dezember 2026 das veröffentlichte ZIP auf .193 geprüft, SHA-256 vor
Installation identisch. Installierte Version 0.1.141 in HA bestätigt.

- Alle acht neuen Bausteine im eigenen Blocks-JS-Beispiel verbunden und gespeichert.
- Neuer numerischer Punkt startet mit 0.5, Schreiben/Lesen bestätigt 33.25.
  Boolean true und Text „halb“ korrekt, drei neue eigene HA-Zustände vorhanden.
- Nach App-Neustart und erneutem manuellen Projektstart liefert die Definition
  bereits 33.25; ursprünglicher Startwert 0.5 wird nicht erneut geschrieben.
- Eigener lokaler Kalender: ganztägiger Feiertag und zeitgebundener Testtermin.
  Die Abfrage liefert zwei Ereignisse, Titelfilter MUELL genau einen Treffer.
- Nicht vorhandener Companion-Dienst liefert den Fehlerzweig mit Ergebnis
  error; danach wird DONE ausgeführt. Kein Companion-Dienst auf .193 eingerichtet,
  daher kein tatsächlicher Smartphone-Zustell-/Klicktest. Erfolgreiche Antworten,
  Timeout und Zuordnung sind lokal mit isoliertem HA-Transport geprüft.
- App-Optionen nach Neustart mit privater Sicherung identisch. Alle 64 bereits
  vor 0.1.140 vorhandenen Projekte sowie dessen gespeichertes Beispiel erhalten;
  kein vorhandenes Nutzerprojekt bearbeitet, gestartet oder gestoppt.
- Neues Beispiel gestoppt, Autostart ausgeschaltet. Eigener Testkalender mit
  zwei Terminen und drei Datenpunkte als nachvollziehbares Beispiel erhalten.
  Keine physischen Geräteaktionen oder Löschungen vorhandener Daten.

## Grenzen

Virtuelle Punkte sind appverwaltete Zustände, keine registrierten HA-Sensoren.
Gespeicherte Werte werden beim nächsten Definieren im Projekt wieder publiziert;
Definitionen vorzugsweise im Startbaustein und bei Bedarf mit Autostart verwenden.
Projekt-JSON enthält keine privaten Werte. App-Daten mitsichern.
Benachrichtigungen brauchen Companion und vorhandene Freigaben; wartende Antworten
sind nicht neustartfest. Kalenderabfragen verändern keine Termine.
Blocks A bleibt bei seinen nativen HA-Funktionen.
