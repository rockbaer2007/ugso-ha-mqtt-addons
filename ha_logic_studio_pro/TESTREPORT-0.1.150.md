# Logic Studio Pro 0.1.150 · Prüfstand

2. Dezember 2026. Verbesserter ioBroker-Import und Baumdialog für virtuelle Datenpunkte.

## Sicherungen

- App- und Doku-Git-Bundles unter `M:/backups/Logic-Studio-Pro-import-tree-20261202/`.
- HA-Vollsicherung „Vor Logic Studio Pro 0.1.150 – 2026-12-02“, 378,96 MB, abgeschlossen. App-Quellen und private Optionen zusätzlich in `/share/ugso-before-import150/` gesichert.

## Lokal

- 255 Node-Tests und 18 Python-Server-Tests erfolgreich. Echte ausgelieferte Blockly-Generatoren und QuickJS-Ausführung: Einzelblock, XML, kodierter JavaScript-Anhang, Skriptobjekt-JSON, Auswahl mehrerer Skripte und Unicode.
- Beide Schreibweisen für deaktivierte Blöcke erhalten. Deaktivierte Ausgabe wird nicht ausgeführt; ein aktiver nächster Block läuft weiter. Kommentare, eingeklappte Blöcke und Blockdaten bleiben erhalten.
- Virtuelle Datenpunkte: Referenzen zusammenführen, Typgrenzen, aktuelle falsy-Werte, Startwert getrennt, widersprüchliche Zuordnungen, Rollback bei zurückgewiesener Feldänderung und ein Undo-Schritt. Baum und Suche DE/EN/FR geprüft.
- Das bestehende npm-Buildskript verweist weiterhin auf das fehlende `tools/build-web.mjs`. Das ausgelieferte Bundle wird über das AST-geprüfte Werkzeug `tools/extend-import-tree.mjs` erweitert und mit tatsächlichen Generatoren getestet.

## Live-Test und Veröffentlichung

- Auf .193 regulär von 0.1.149 auf 0.1.150 aktualisiert. Supervisor bestätigt `started` und exakt unveränderte Optionen. Kein HA-Core-Neustart, keine Geräte geschaltet, keine Runtime-Freigaben erweitert.
- Mehrfach-Skriptobjekt-JSON mit tatsächlichem ioBroker-Blockly-Anhang eingefügt und Skriptauswahl geprüft. Baum über `0_userdata.0.garten` aufgeklappt. Zahlenhelfer `input_number.ugso150_importbaum_beispiel` ausdrücklich im Baum angelegt und einmal auf 33.25 initialisiert. Aktueller HA-Wert und separater Startwert korrekt angezeigt.
- Native HA-Entitätenauswahl zeigt kompatible Zahlenhelfer. Zuordnung eines anderen bestehenden Helfers ändert alle Referenzen gemeinsam, ohne einen Zustands-Schreibauftrag. Ein Rückgängig-Schritt stellt den eigenen Helfer wieder her. Suche und Filter geprüft.
- Tatsächlicher Runtime-Lauf um 17:48:01 bestätigt ausschließlich `IMPORTED150`; deaktivierte `create`-/Debug-Blöcke und `DO_NOT_RUN150` werden nicht ausgeführt. Beispiel danach gestoppt, Autostart aus. Nach Speichern und Neuladen bleiben beide deaktivierten Blöcke und alle Helferzuordnungen erhalten.
- Projektbaum vorher/nachher exportiert und strukturell verglichen: alle 80 bisherigen Projekte und sämtliche Ordner exakt unverändert, ein eigenes Beispiel ergänzt (81 Projekte). Leeren eigenen Importentwurf verworfen. Helfer bleibt als Beispiel erhalten.
