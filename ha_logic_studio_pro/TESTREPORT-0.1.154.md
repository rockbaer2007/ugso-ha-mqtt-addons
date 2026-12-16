# Prüfbericht 0.1.154 · YAML-Symbole im Template-Baum

Stand: 16.12.2026. Reine Darstellungsänderung, lokal geprüft.

- Ausgangsquelle vor der Änderung als ZIP gesichert.
- YAML-Dateien nutzen die vier Buchstabenpolygone des vom Nutzer genannten
  YAML-Logos als lokale CSS-Maske. Hintergrund und feste Logo-Farben entfallen;
  Quelle und Anpassung sind in THIRD-PARTY.txt dokumentiert.
- Echte Ordner behalten das Ordnersymbol. Package-Dateien sind um 14 px
  eingerückt, die enthaltenen Templates ebenfalls eine Ebene darunter.
- YAML- und Template-Symbole teilen dieselbe Theme-Variable:
  dunkel #4cc9d7, hell #127583.
- Zwei gezielte Navigationstests erfolgreich; JavaScript-Syntaxprüfung und
  git diff --check erfolgreich.
- Lokale Browserprüfung: YAML-Logo sichtbar, Package-Datei tatsächlich 14 px
  eingerückt, Maske korrekt geladen, berechnete dunkle Farbe rgb(76,201,215).
  Die geladene CSS-Regel für das helle Browser-Theme wurde kontrolliert;
  ein Wechsel der systemweiten Darstellung wurde nicht vorgenommen.
- Kein Zugriff auf HA-Test- oder Produktivsysteme, keine Installation und
  keine Änderung an Projekten, Konfigurationsdateien oder Freigaben.

Die fachlichen Template- und Package-Speicherprüfungen stehen im Bericht zu
0.1.153. Sie wurden für diese reine Symbol-/Abstandsänderung nicht wiederholt.
