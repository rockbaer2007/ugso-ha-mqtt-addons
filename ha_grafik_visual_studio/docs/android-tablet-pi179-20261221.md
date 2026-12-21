# Android-Tablet-Praxistest / Android tablet test / Test tablette Android

## Deutsch

Am 21.12.2026 mit Studio 0.1.323 und HA 2026.12.3 auf Pi .179 nach frischer vollständiger HA-Sicherung (233,96 MB) durchgeführt. Ein Nutzer bediente sein tatsächliches Android-Tablet im Browser. Zehn eigene, nur lesende Widgets auf zwei Seiten: Sonnenzustand/-höhe/Azimut, Backupstatus und Uhr. Die Auswertung trennt Nutzerrückmeldungen vom Tablet und zusätzliche PC-/Serverkontrollen.

| Physische Phase | Vom Nutzer bestätigtes Ergebnis |
| --- | --- |
| Bildschirm aus/an | „Tablet Details“ erhalten, Uhr aktuell, Sonnenwerte sichtbar |
| Tablet-WLAN aus/an | Seite erhalten, Werte automatisch wieder angezeigt |
| Energiesparen mit ausgeschaltetem Bildschirm | Seite erhalten, Uhr und Werte aktuell; Energiesparmodus danach wieder wie zuvor |

Bei allen drei Phasen meldete der Nutzer keine Fehlermeldung und kein nötiges manuelles Neuladen. Kein direkter Tablet-DOM-/Konsolenzugriff; Modell, Android-Version, Browsername/-version und Akku-Ausnahmen nicht dokumentiert. Vorgegebene Intervalle waren 5 Minuten, 30 Sekunden und 10 Minuten; tatsächlich nicht unabhängig gestoppt. Zwischen protokolliertem Energiespar-Ausgang und Rückmeldung lagen ungefähr acht Minuten: kein Nachweis eines exakt zehnminütigen Laufs. Genaue Wiederverbindungszeiten und numerische Tablet-Messwerte fehlen. Keine allgemeine Android-/iPadOS-, Langzeit-Doze-, Roaming- oder Anmeldungsablaufprüfung.

Server separat: HA bereit, Live-Werte aktuell, App-Stichproben 0–0,2 % CPU / 29,07–29,34 MB RAM, Abschluss 0 % / 29,19 MB. Keine Tablet- oder Gesamt-Pi-RAM-Messung. PC-Editor-Diagnose ohne isolierte Fehler. Eigene Testkopie wiederherstellbar bereinigt, Originalprojekt und Einstellungen erhalten. Keine Geräteschaltung, HA-Zustands-/Statistikänderung oder Neustarts. Kein reproduzierbarer Programmfehler, kein neues App-Update erforderlich.

## English

Performed on 21 December 2026 with Studio 0.1.323 and HA 2026.12.3 on Pi .179 after a fresh complete 233.96 MB HA backup. The user operated a physical Android tablet in a browser. Ten own read-only widgets on two pages displayed sun state/elevation/azimuth, backup status and a clock. Tablet observations were reported by the user; PC/server checks are separate evidence.

| Physical phase | Result confirmed by the user |
| --- | --- |
| Screen off/on | “Tablet Details” retained, current clock, visible sun values |
| Tablet Wi-Fi off/on | Page retained, values returned automatically |
| Power saving with screen off | Page retained, current clock/values; previous power-saving setting restored |

For all three phases the user reported no error or need for manual reload. No direct tablet DOM/console access; model, Android version, browser/version and battery exceptions were not recorded. Requested intervals were 5 minutes, 30 seconds and 10 minutes, without independent timing. Approximately eight minutes elapsed between the recorded power-saving baseline and feedback; an exact ten-minute run is not established. Exact reconnection times and numeric tablet values are unavailable. This is not general Android/iPadOS, long-term Doze, roaming or expired-login coverage.

Separate server evidence: HA ready and current live values; app samples 0–0.2% CPU / 29.07–29.34 MB RAM, final 0% / 29.19 MB. These are not tablet or total Pi RAM measurements. PC editor diagnosis showed no isolated errors. Own fixture removed recoverably; original project/settings retained. No device commands, HA state/statistic writes or restarts. No reproducible app defect or new application update required.

## Français

Test le 21 décembre 2026 avec Studio 0.1.323 et HA 2026.12.3 sur Pi .179 après sauvegarde HA complète récente de 233,96 Mo. L’utilisateur a manipulé une vraie tablette Android dans un navigateur. Dix widgets propres en lecture seule sur deux pages : état/élévation/azimut solaires, sauvegarde et horloge. Les observations de la tablette viennent de l’utilisateur ; les contrôles PC/serveur constituent des preuves distinctes.

| Phase physique | Résultat confirmé par l’utilisateur |
| --- | --- |
| Écran éteint/rallumé | « Tablet Details » conservée, horloge actuelle, valeurs solaires visibles |
| Wi-Fi de la tablette désactivé/réactivé | Page conservée, valeurs réapparues automatiquement |
| Économie d’énergie avec écran éteint | Page conservée, heure/valeurs actuelles ; réglage d’énergie précédent rétabli |

Pour les trois phases, aucune erreur ni nécessité de rechargement manuel signalée. Aucun accès direct au DOM/à la console de la tablette ; modèle, version Android, navigateur/version et exceptions de batterie non documentés. Intervalles demandés : 5 minutes, 30 secondes et 10 minutes, sans chronométrage indépendant. Environ huit minutes entre le relevé initial d’économie d’énergie et le retour : un test d’exactement dix minutes n’est pas établi. Durées précises de reconnexion et valeurs numériques de la tablette absentes. Aucune couverture générale Android/iPadOS, Doze prolongé, itinérance ou expiration de connexion.

Serveur vérifié séparément : HA prêt, valeurs actuelles ; échantillons de l’application CPU 0–0,2 % / RAM 29,07–29,34 Mo, fin 0 % / 29,19 Mo. Ce ne sont pas des mesures de la tablette ou du Pi entier. Diagnostic de l’éditeur PC sans erreur isolée. Test supprimé de façon récupérable ; projet initial/paramètres conservés. Aucune commande d’appareil, écriture d’état/statistique HA ni redémarrage. Aucun défaut reproductible ni nouvelle mise à jour applicative nécessaire.

Public documentation: [DE](https://opensource.ugso-software.de/projects/grafik-visual-studio/devices-tablet#android-tablet-323) · [EN](https://opensource.ugso-software.de/en/projects/grafik-visual-studio/devices-tablet#android-tablet-323) · [FR](https://opensource.ugso-software.de/fr/projects/grafik-visual-studio/devices-tablet#android-tablet-323).
