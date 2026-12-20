# Tablet-Rückkehr / Tablet return / Retour tablette — 0.1.323

## Deutsch

Praxistest am 20.12.2026 auf Pi .179 mit HA 2026.12.3 und Studio 0.1.323. Vorher vollständige HA-Sicherung (233,76 MB) einschließlich aller Apps und Ordner abgeschlossen. Zehn eigene, ausschließlich lesende Widgets auf zwei Seiten: Sonnenzustand, Sonnenhöhe, Azimut, Backupstatus und Uhrzeit. Keine Geräteschaltung, keine HA-Zustands-/Statistikänderung und kein Core- oder Netzwerkneustart.

- Vier Browsergrößen geprüft: 1280×800, 800×1280, 1024×768 und 768×1024. Nach abgeschlossener Layoutberechnung passen alle fünf sichtbaren Widgets ins Fenster; Seitenwechsel funktioniert.
- Bei der Rückkehr zur offenen Runtime erscheinen aktualisierte Uhrzeit und Sonnenattribute. Beispiel: Sonnenhöhe von −40,75° auf −43,85°, Azimut von 282,37° auf 286,95°. Die gewählte Detailseite bleibt erhalten.
- Nur die Studio-App vorübergehend gestoppt: HA-Werte werden als unbekannt angezeigt. Nach App-Start zeigt dieselbe offene Runtime wieder Live-Werte, ohne manuelles Neuladen und weiterhin auf der Detailseite. Alle fünf projektweiten Dienste aktiv, keine isolierten Widgetfehler.
- Original „Mein Zuhause“, leere main-Seite mit 1920×1080, Optionen und acht installierte Paketversionen per Oberfläche geprüft und erhalten. Eigene Testkopie wiederherstellbar bereinigt; temporäre Bildschirmgrößen zurückgesetzt.
- 34 gezielte lokale Tests erfolgreich. Neue Regressionen prüfen gleichzeitige Aufweck-/pageshow-/online-Ereignisse, erneute Aktualisierung nach einem Fehler, eine simulierte Timerpause, deaktivierte Rückkehraktualisierung und das Entfernen der Ereignisbehandlung beim Beenden.

Kein reproduzierbarer Programmfehler gefunden; kein App-Code geändert und kein neues App-Update erforderlich. Die Tests simulieren Browser-/Timer-Rückkehr. Physisches Schlafen/Aufwecken unter Android/iPadOS, WLAN-Roaming, Betriebssystem-Energiesparen sowie eine abgelaufene HA-Anmeldung wurden nicht an echter Tablet-Hardware geprüft. Ein App-Stopp prüft den Serverausfall, nicht einen Ausfall des WLANs. Energie-/Tarifprüfungen bleiben mangels echter Quellen auf .179 offen.

## English

Verified on Pi .179, HA 2026.12.3 and Studio 0.1.323, on 20 December 2026 after a complete 233.76 MB HA backup. Ten own read-only widgets on two pages display sun state/attributes, backup status and a clock. No device commands, HA state/statistic writes, Core or network restart.

All five visible widgets fit after layout settles at 1280×800, 800×1280, 1024×768 and 768×1024. Page navigation works. Returning to the open runtime updates clock and sun attributes while retaining the details page. Temporarily stopping only Studio clears HA values to unknown; restarting it restores live values in the same open runtime without a manual reload. All five project services are active with no isolated widget failures. Original project/options and eight package versions are retained by UI comparison; own fixture removed recoverably and viewport overrides reset.

34 focused local tests pass, including concurrent wake/pageshow/online deduplication, retry after failure, simulated timer suspension, disabled return refresh and event cleanup. No reproducible application defect or application-code change; no new application version. Physical Android/iPadOS sleep, Wi-Fi roaming, OS power management and expired HA login remain unverified. A Studio stop tests server unavailability, not Wi-Fi failure. Energy/tariff checks remain deferred because .179 lacks real sources.

## Français

Vérification le 20 décembre 2026 sur Pi .179, HA 2026.12.3 et Studio 0.1.323, après sauvegarde HA complète de 233,76 Mo. Dix widgets de test en lecture seule sur deux pages : état/attributs solaires, sauvegarde et horloge. Aucune commande d’appareil, écriture d’état/statistique HA, ni redémarrage de Core ou du réseau.

Les cinq widgets visibles restent dans la fenêtre après stabilisation à 1280×800, 800×1280, 1024×768 et 768×1024. Navigation fonctionnelle. Au retour, l’horloge et les attributs solaires s’actualisent en conservant la page de détails. Arrêter uniquement Studio rend les valeurs HA inconnues ; le redémarrer rétablit les valeurs dans la même vue ouverte sans rechargement manuel. Les cinq services du projet sont actifs, sans erreur de widget isolée. Projet original, paramètres et huit versions de paquets conservés selon comparaison de l’interface ; test supprimé de façon récupérable et dimensions temporaires réinitialisées.

34 tests locaux ciblés réussis : événements simultanés de retour/connexion, reprise après erreur, pause simulée des minuteries, actualisation désactivée et nettoyage des événements. Aucun défaut reproductible ni modification du code applicatif ; aucune nouvelle version nécessaire. Veille physique Android/iPadOS, itinérance Wi-Fi, économie d’énergie et expiration de connexion HA non vérifiées sur tablette réelle. L’arrêt de Studio vérifie une indisponibilité du serveur, pas une panne Wi-Fi. Énergie/tarifs toujours en attente de sources réelles sur .179.
