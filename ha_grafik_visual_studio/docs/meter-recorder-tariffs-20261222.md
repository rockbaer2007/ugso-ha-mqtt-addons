# Real meter Recorder/statistics and separate tariffs — 22 December 2026

## Deutsch

Studio 0.1.323 / HA 2026.12.3 auf einer Raspberry-Pi-Testinstanz nach frischer vollständiger HA-Sicherung geprüft. Zwei echte Zähler liefern über einen getrennten Nur-Lese-MQTT-Zugang jeweils Leistung, Bezug und Einspeisung. Zwei eigene lokale Preis-Helfer sind vorhanden. Keine Gerätebefehle, Neustarts, Statistikänderungen oder Änderungen am Hauptsystem.

Die acht reinen Live-Anzeigen bleiben nach Speichern und Neuladen erhalten. Eine zusätzliche eigene Testkopie vergleicht Recorder-Verbrauch, native HA-Langzeitstatistik und getrennte feste Tarife. Beide Recorder-Verbrauchsreihen steigen automatisch weiter. Die native Statistik zeigt die vorhandene abgeschlossene Stunde; ihr Zuwachs stimmt mit dem unabhängig über die HA-Verlaufoberfläche exportierten Zählerunterschied überein. Alle sechs Zählersensoren haben in HA den Statistikstatus „Kein Problem“. Die Runtime-Diagnose meldet keine isolierten Fehler. Speichern und Runtime-Neuladen erhalten die Quellen und Anzeigen.

Beide Tarife verwenden unterschiedliche Bezugs- und Einspeise-Statistik-IDs, eigene feste Bezugspreise und keine Einspeisevergütung. Der Editor bestätigt die gespeicherten Zuordnungen. Feste Widget-Tarifpreise sind eigenständige Einstellungen: Die Preis-Helfer werden dadurch nicht automatisch als historische Preisreihe eingebunden.

**Grenze:** Die MQTT-Sensoren wurden erst mittags angelegt. Die erste stündliche Statistik enthält deshalb nur die tatsächlich erfasste Teilstunde. Für den gewählten Kalendertag fehlen die Morgenstunden. Tagesverbrauch und Tageskosten bleiben korrekt unbekannt; fehlende Stunden werden nicht als null gerechnet. Eine positive Gesamtkostenanzeige im echten System ist damit noch nicht nachgewiesen. Nächster Schritt: nach Mitternacht mindestens eine abgeschlossene Statistikstunde des neuen Tages abwarten und dann beide Kosten sowie deren Summe prüfen. Keine historischen Werte ergänzen oder die Abdeckung künstlich vollständig machen. Längerfristige Aufbewahrung, Zählerreset und wechselnde Einspeisung wurden in diesem kurzen Lauf nicht erneut geprüft.

Kein reproduzierbarer Programmfehler festgestellt; kein neuer App-Build oder ZIP erforderlich. Die vorhandene Live-Ansicht und Originalprojekte bleiben erhalten. Private Rohmesswerte und Zugangsdetails sind nicht Bestandteil dieses öffentlichen Berichts.

## English

Studio 0.1.323 / HA 2026.12.3 tested on a Raspberry Pi test instance after a fresh complete HA backup. Two real meters supply power, import and export through a separate read-only MQTT connection; two local price helpers exist. No device commands, restarts, statistic writes or main-system changes.

The eight read-only live displays survive saving/reloading. A separate owned fixture compares Recorder consumption, native HA long-term statistics and separate fixed tariffs. Both Recorder consumption series advance automatically. Native statistics show the available completed hour; its increase matches the counter difference independently exported through HA history. All six meter sensors report “No problem” in HA statistics. Runtime diagnosis reports no isolated errors; sources/displays survive saving and runtime reload.

The two tariffs have distinct import/export statistic IDs, individual fixed import prices and zero export credit. Saved assignments were checked in the editor. Fixed widget tariff prices remain independent settings; this does not automatically connect price helpers as historical price series.

**Limit:** MQTT sensors were created at midday. Their first hourly statistic therefore covers only the observed part of that hour; morning hours are missing for the selected calendar day. Daily consumption/costs correctly remain unknown, without replacing missing hours with zero. A positive real-system total-cost display is still unverified. Next: after midnight, wait for at least one completed statistics hour of the new day and check both tariff costs and their sum. Do not backfill or fabricate coverage. Long-term retention, counter resets and changing export were not re-tested in this short run.

No reproducible application defect or new app build/ZIP required. Existing live view and original projects retained. Private raw readings and access details are excluded from this public report.

## Français

Studio 0.1.323 / HA 2026.12.3 testé sur une instance Raspberry Pi après sauvegarde HA complète récente. Deux vrais compteurs transmettent puissance, importation et injection via une connexion MQTT distincte en lecture seule ; deux aides de prix locales existent. Aucune commande d’appareil, écriture de statistiques, modification du système principal ni redémarrage.

Les huit affichages en lecture seule sont conservés après enregistrement/rechargement. Un projet de test distinct compare consommation Recorder, statistiques HA natives et tarifs fixes séparés. Les deux séries Recorder progressent automatiquement. Les statistiques natives affichent l’heure terminée disponible ; sa variation correspond à la différence des compteurs exportée indépendamment depuis l’historique HA. Les six capteurs indiquent « Aucun problème » dans les statistiques HA. Diagnostic sans erreur isolée ; sources et affichages conservés après enregistrement et rechargement de l’exécution.

Les tarifs ont des ID de statistiques d’importation/injection distincts, leurs propres prix fixes d’achat et une rémunération d’injection nulle. Affectations enregistrées vérifiées dans l’éditeur. Les prix fixes du widget restent indépendants : les aides de prix ne sont pas automatiquement reliées comme séries de prix historiques.

**Limite :** capteurs MQTT créés à midi. La première statistique horaire ne couvre donc que la partie observée ; les heures du matin manquent pour le jour civil sélectionné. Consommation et coûts journaliers restent correctement inconnus, sans remplacer les heures manquantes par zéro. Un affichage positif des coûts totaux réels reste à vérifier. Prochaine étape : après minuit, attendre au moins une heure de statistiques terminée du nouveau jour, puis contrôler les deux coûts et leur somme. Ne pas compléter artificiellement l’historique. Conservation prolongée, remise à zéro et injection variable non retestées pendant ce court essai.

Aucun défaut applicatif reproductible ; nouvelle version/ZIP inutile. Vue directe et projets d’origine conservés. Relevés privés et accès exclus du rapport public.
