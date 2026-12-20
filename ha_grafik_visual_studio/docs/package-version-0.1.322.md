# Grafik Visual Studio 0.1.322

**Geprüft / Verified / Vérifié:** 551 Node- und 226 Python-Tests sowie ein gesonderter Chrome-Test in DE/EN/FR für beide Kataloge, zukünftige Mindestversionen, Ausfall und Wiederholung. Live-Update 0.1.321 → 0.1.322 auf Pi .179 / HA 2026.12.3 nach Vollsicherung 960747fc (233,69 MB). Beide Kataloge und erneutes Laden erfolgreich, neue `GET /health`-Abfragen im App-Protokoll bestätigt. Originalprojekt und Optionen per Oberfläche verglichen; acht installierte Pakete und deren Versionen erhalten. Keine Geräteschaltung. App-Stichprobe: 0 % CPU, 32,31 MB RAM. English: native update, catalog refresh and preservation verified without device commands. Français : mise à jour, actualisation et conservation vérifiées sans commander d’appareil.

## DE – Mindestversionen im Paketkatalog

Widget- und Tool-Katalog lesen die Version der laufenden App beim Öffnen und bei **Katalog aktualisieren** aus dem vorhandenen `health`-Endpunkt. Der alte feste Vergleichswert 0.1.260 entfällt. Dadurch werden etwa Kalender, Drucker und Solar bei ausreichend neuer Studio-Version wieder korrekt behandelt. Bereits installierte Pakete behalten ihren Status; Pakete für neuere Studio-Versionen bleiben gesperrt.

Kann die Version nicht zuverlässig gelesen werden, zeigt der Katalog einen Hinweis und bietet keine ungeprüfte Installation an. **Katalog aktualisieren** wiederholt die Prüfung. Keine neue Verbindung zu HA und keine automatische Installation. Projekte, Einstellungen, Paketdefinitionen, IDs, Statistiken und Industrial-Gehäuse werden nicht verändert.

## EN – Minimum versions in the package catalog

The widget and tool catalogs read the running app version from the existing `health` endpoint when opened or refreshed. The obsolete fixed comparison version 0.1.260 is removed. Calendar, Printer and Solar are therefore handled correctly on sufficiently recent Studio versions. Installed packages retain their status; packages requiring a newer Studio remain disabled.

If the version cannot be read reliably, the catalog shows an error without offering unchecked installations. Refresh the catalog to retry. No new HA connection or automatic installation. Projects, settings, package definitions, IDs, statistics and Industrial housings remain unchanged.

## FR – Versions minimales dans le catalogue

Les catalogues de widgets et d’outils lisent la version de l’application en cours depuis le point d’accès `health` existant, à l’ouverture et à l’actualisation. L’ancienne valeur fixe 0.1.260 est supprimée. Calendrier, Imprimante et Solar sont ainsi traités correctement lorsque Studio est assez récent. Les paquets installés conservent leur état ; ceux nécessitant une version plus récente restent désactivés.

Si la version ne peut pas être déterminée de façon fiable, le catalogue affiche une erreur sans proposer d’installation non vérifiée. Actualiser le catalogue relance le contrôle. Aucune nouvelle connexion HA ni installation automatique. Projets, réglages, définitions de paquets, ID, statistiques et boîtiers Industrial restent inchangés.
