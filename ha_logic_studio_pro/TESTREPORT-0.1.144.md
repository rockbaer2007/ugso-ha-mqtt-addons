# Logic Studio Pro 0.1.144 · Prüfbericht

Stand: 2. Dezember 2026. Vor Änderungen vollständige Git-Bundles von App und Doku geprüft. Auf .193 frische vollständige HA-Sicherung „Vor Logic Studio Pro 0.1.144 – 2026-12-02“ (367,86 MB) abgeschlossen; App-Quellen und Optionen separat unter /share/ugso-before-group144 gesichert.

166 Node- und 18 Python-Server-Tests erfolgreich. Enthalten: all/any/none, benutzerdefinierte und exakte Zustandstexte, aktuelle Werte, fehlende/unknown/unavailable Entitäten, Verbindungsabbruch, READ-Prüfung aller Ziele ohne Kurzschluss, Eingabegrenzen und Duplikate. Tatsächlicher Blockly-Generator und QuickJS-Simulation, JavaScript/TypeScript sowie Speichern/Laden DE/EN/FR geprüft. Kein Schreibaufruf im Gruppenvergleich.

Katalog: 217 Blocks JS und 179 Blocks A pro Sprache. Vor dem Update 67 gespeicherte Projekte im UI erfasst.

## Live-Test .193 erfolgreich

- Vollbackup 367,86 MB, `fe4d4ccb`; separate geprüfte Quellen-/Optionssicherung unter /share/ugso-before-group144. Der Supervisor bestätigt Version 0.1.144, started und exakt unveränderte Optionen.
- Funktionsstand `0c1ce77e1ba776e654dc45a24edaebc0118a087a`: Dateien aus dem festgelegten Git-Stand gegen Git-Blob-Prüfsummen geprüft und nur unter /addons/ha_logic_studio_pro bereitgestellt. Normales App-Update, nach Korrektur des Auswahlfeldtyps gezielter App-Neubau. Kein HA-Core-Neustart und keine zusätzlichen Freigaben.
- JavaScript-Beispiel mit zwei eigenen virtuellen Text-Datenpunkten bestätigt in Modusreihenfolge all/any/none: gemischt on/off `[false,true,false]`; beide on `[true,true,false]`; beide halb `[true,true,false]`; keine on `true`; ein unknown `[false,false,false]`. Am Ende wieder on/off.
- Neuer Baustein im tatsächlichen Blocks-JS-Editor per Drag-and-drop mit Debug verbunden. HA-Suche nach „UGSO 144 Gruppe“, beide Treffer einzeln markiert und gemeinsam übernommen. Tatsächliche Runtime liefert für on/off: all false, any true, none false. Simulation false bestätigt; Simulation kennt diese echten eigenen IDs nicht und behandelt sie als fehlend.
- Auswahl der beiden IDs und Modus none nach Speichern/Neuladen unverändert. Alle 67 vorherigen Projektnamen erhalten; zwei neue Beispiele gespeichert, gestoppt, Autostart aus. Keine vorhandene Entität verändert und keine Geräteaktion ausgeführt; nur eigene virtuelle Datenpunkte angelegt.
- Nach der Auswahlkorrektur alle 166 Node-Tests erneut erfolgreich. 18 Server-Tests erfolgreich. GitHub-Prüfung inklusive Produktions-Docker-Build für Funktionsstand und nachfolgenden Prüfbericht erfolgreich (Läufe 46866448558 und 46867141401).

## Lokale Doku-Prüfung

Doku-Build und sämtliche Prüfskripte für Navigation, Sprachinventar, technischen/semantischen Inhaltsabgleich samt gebauten Verweisen, Übersetzungen, Doku-Inventar und UIX erfolgreich. 1188 SVG-Dateien auf XML-Gültigkeit und SHA256 geprüft. Katalog enthält je Sprache 396 Zeilen; neue Gruppenzeile mit Bild und vollständiger Erklärung in DE/EN/FR im Browser geprüft. Veröffentlichung auf beiden Domains wird separat nach tatsächlicher Bereitstellung bestätigt.

## Veröffentlichung abgeschlossen

- Doku-Commit `3c453c87376eb3df4ae60f118ca26649b3eae7a1`: Bereitstellung auf opensource.ugso-software.de und ugso-opensource.net erfolgreich. Zweite Domain bestätigt exakt diesen Stand in deployment.json. Auf jeder Domain alle 1188 SVG-Prüfsummen und neun aktualisierten Seiten in DE/EN/FR geprüft; Anleitung mit Gruppenvergleich öffentlich sichtbar.
- Release-ZIP: 230 Dateien, CRC und korrigierter HA-Auswahlfeldtyp geprüft. SHA256 `c2a975670e36da919abe3b23ed71e9619572825729c321fdc3c4de45c48ea417`. ZIP und Prüfsumme unverändert; Abschlussbericht separat als Release-Asset.
- Auf .193 liegen nach der frischen Sicherung vier vollständige Backups. Die konkrete Bestätigung zum Entfernen der ältesten Sicherung vor 0.1.141 ist noch offen; deshalb keine weitere Sicherung gelöscht.
