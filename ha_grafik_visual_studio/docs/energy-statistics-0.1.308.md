# Energy statistics / Energiestatistik / Statistiques d’énergie — 0.1.308

## Native Langzeitstatistik und getrennte Energietarife {#energy-statistics}

**Studio 0.1.308** ergänzt die vorhandenen Energy-Widgets **Energieverbrauch** und **Energiekosten** um native HA-Langzeitstatistiken. Das installierte Energy-Paket 0.1.1 kann weiterverwendet werden. Beide neuen Eigenschaftsgruppen sind zunächst ausgeschaltet; bestehende Recorder-Quellen, Preise, Projekte und CSS-Einstellungen bleiben erhalten.

### Native Statistik auswählen

1. Widget auswählen, **WIDGET → Statistik-IDs laden** anklicken. Die Vorschläge in den Statistikfeldern enthalten Energie-Summen mit `Wh`, `kWh` oder `MWh`. Externe IDs wie `provider:energy` funktionieren auch ohne Live-Entität.
2. **Native HA-Langzeitstatistik** aktivieren und für jede Verbrauchsreihe eine **Statistik-ID** auswählen. Beim Kostenwidget **consumption** für Bezug und optional **export** für Einspeisung zuordnen.
3. Zeitraum Tag/Woche/Monat/Jahr, Startdatum oder ein vorhandenes Intervallwidget verwenden. Speichern und die Runtime prüfen.

Studio liest ausschließlich `recorder/list_statistic_ids`, `recorder/get_statistics_metadata` und `recorder/statistics_during_period` über die gemeinsame HA-Verbindung. HA liefert stündliche `change`-Werte einschließlich seiner Zählerreset-Behandlung direkt in **kWh**. Gespeicherte Recorder-Faktoren und Quellattribute werden in diesem Modus nicht zusätzlich angewendet. Keine direkte Datenbankabfrage, kein Statistikimport, keine Statistikänderung oder Löschung.

Es werden nur vollständige Stunden verwendet; **Daten bis** zeigt die Abfragegrenze, nicht den Zeitpunkt des letzten empfangenen Messwerts. HA kann neue Statistikstunden verzögert bereitstellen. Fehlende/null-Stunden bleiben unbekannt und verhindern irreführende Teil-Gesamtsummen; sie werden nicht zu null Verbrauch. Noch keine vollständige Stunde bedeutet eine nicht verfügbare Auswertung. Maximal 366 Tage und acht Statistik-IDs pro Anfrage. Die Kalenderanzeige folgt der Browser-Zeitzone, einschließlich Sommerzeit. Nicht auf ganze UTC-Stunden ausgerichtete Teilintervalle werden nicht anteilig geschätzt.

### Tarife getrennt abrechnen

Im Kostenwidget **Getrennte Energietarife** aktivieren. Diese Gruppe verwendet eigene native Statistiken und hat Vorrang vor den bisherigen Einzelkosten-/Recorder-Einstellungen. **Ein bis vier Tarife** sind möglich, beispielsweise Haus/Zähler 500 und Garten/Zähler 512:

| Je Tarif | Bedeutung |
| --- | --- |
| Name | Eigene Beschriftung |
| Bezug · Statistik-ID | Eigene Energie-Bezugssumme, erforderlich |
| Einspeisung · Statistik-ID | Optionale Energie-Einspeisesumme |
| Bezugspreis / Vergütung je kWh | Eigene feste Preise; `0` ist gültig |
| Grundgebühr je Tag | Nicht negative Gebühr pro abgelaufenem Kalendertag, laufender Tag anteilig |
| Währung | ISO-Code, beispielsweise `EUR` oder `CHF` |

Berechnung je Tarif: **Bezug × Bezugspreis − Einspeisung × Vergütung + Grundgebühr × abgelaufene Tage**. Bei gleicher Währung wird eine Summe gebildet; verschiedene Währungen bleiben getrennt. Dieselbe Statistik-ID darf nicht mehreren Tarifrollen zugeordnet werden, damit keine Doppelzählung entsteht. Ohne Einspeisequelle beträgt die Gutschrift null; bei ausgewählter, aber fehlender Quelle bleibt die Berechnung unbekannt. Für Geldbeträge bei Bedarf die vorhandene Dezimalstellen-Einstellung auf 2 setzen.

**Feste Preise gelten für den gesamten ausgewählten Zeitraum.** Dies ist keine Rekonstruktion historischer Preisänderungen und keine Anbieterabrechnung. Das vorhandene Widget für dynamische Stundenpreise bleibt unabhängig davon erhalten. HA-Statistiken und Energiedashboard-Zuordnungen werden nicht verändert. Neue Projekteinstellungen bleiben in Export/Import und Projektversionen enthalten; keine automatische Migration bestehender Widgets.

Prüfstand: **469 Node- und 172 Python-Tests erfolgreich** (46/1 umgebungsbedingt übersprungen). Lokaler Browser: native Stunden, getrennte Preise/Währungen, Summen, Bearbeiten/Speichern/Neuladen und DE/EN/FR geprüft. Live 0.1.308 auf .193 / HA 2026.12.2: zwei archivierte kWh-Statistiken ohne aktuelle Entität erkannt; Metadatenfeld `statistics_unit_of_measurement` berücksichtigt und als Regression geprüft. Die Werte **0,019143 kWh** und **6 kWh** stimmen exakt mit einer unabhängigen nativen HA-Abfrage überein. Fünf eigene Testwidgets: Diagramm, Einzelkosten, getrennte Tarife, Doppelzuordnung und fehlende Quelle. DE/EN/FR in Editor und separater Runtime, gespeicherte Preise 0,31/0,29, Export und Versionsverlauf sowie vier abgewiesene Anfragen geprüft. Die Archive enthalten jeweils nur eine Stunde am 16.12.2026: Tageskosten bleiben wegen fehlender Stunden korrekt unbekannt; positive vollständige Tarif-/Währungssummen sind lokal simuliert geprüft. Keine Statistikänderung oder Geräteschaltung. Ursprüngliche Projekte bytegleich, Optionen/Startschalter erhalten; eigenes Testprojekt wiederherstellbar gelöscht und nur zum Test installiertes Energy-Paket wieder entfernt.

## Native long-term statistics and separate energy tariffs {#energy-statistics}

**Studio 0.1.308** adds native HA long-term statistics to the existing Energy **Consumption** and **Energy costs** widgets. The installed Energy package 0.1.1 remains supported. Both new property groups start disabled; existing Recorder sources, prices, projects and CSS settings are preserved.

### Select native statistics

1. Select the widget and click **WIDGET → Load statistic IDs**. Suggestions in statistic fields include energy sums in `Wh`, `kWh` or `MWh`. External IDs such as `provider:energy` work without a live state entity.
2. Enable **Native HA long-term statistics** and choose a **Statistic ID** for each consumption series. For costs, assign **consumption** to import and optionally **export** to export.
3. Use day/week/month/year, a start date or an existing interval widget. Save and check runtime.

Studio only reads `recorder/list_statistic_ids`, `recorder/get_statistics_metadata` and `recorder/statistics_during_period` through the shared HA connection. HA provides hourly `change` values with its own counter-reset handling directly in **kWh**. Saved Recorder factors and source attributes are not applied again in this mode. No direct database access, statistic import, modification or deletion.

Only complete hours are used; **Data through** shows the query boundary, not the timestamp of the last received measurement. HA can publish new statistic hours with a delay. Missing/null hours stay unknown and prevent misleading partial totals; they never become zero consumption. No complete hour means the evaluation is unavailable. Requests are bounded to 366 days and eight statistic IDs. Calendar display follows the browser timezone, including DST. Partial intervals not aligned with full UTC hours are not estimated proportionally.

### Bill tariffs separately

Enable **Separate energy tariffs** in a costs widget. This group uses its own native statistics and takes precedence over previous single-cost/Recorder settings. **One to four tariffs** are available, for example House/meter 500 and Garden/meter 512:

| Per tariff | Meaning |
| --- | --- |
| Name | Own display label |
| Import · statistic ID | Own energy import sum, required |
| Export · statistic ID | Optional energy export sum |
| Import price / export credit per kWh | Own fixed prices; `0` is valid |
| Base fee per day | Nonnegative fee per elapsed calendar day, current day proportional |
| Currency | ISO code, for example `EUR` or `CHF` |

Each tariff: **import × import price − export × export credit + base fee × elapsed days**. Matching currencies receive a total; different currencies remain separate. A statistic ID cannot be assigned to multiple tariff roles, preventing double counting. Without an export source the credit is zero; a selected but missing source leaves the calculation unknown. Set the existing decimal-places option to 2 for monetary amounts if needed.

**Fixed prices apply to the entire selected period.** This does not reconstruct historical price changes or replace supplier billing. The existing dynamic hourly-price widget remains independent. HA statistics and Energy dashboard assignments are never changed. New project settings travel with import/export and project versions; existing widgets are not migrated automatically.

Verification: **469 Node and 172 Python tests passed** (46/1 environment-dependent skips). Local browser verified native hours, independent prices/currencies, totals, editing/save/reload and DE/EN/FR. Live 0.1.308 on .193 / HA 2026.12.2 recognized two archived kWh statistics without current state entities; the native `statistics_unit_of_measurement` metadata field is supported and regression-tested. **0.019143 kWh** and **6 kWh** match an independent native HA query exactly. Five own test widgets covered chart, single costs, separate tariffs, duplicate assignment and a missing source. Editor/separate runtime DE/EN/FR, saved prices 0.31/0.29, export/history and four rejected requests were verified. Each archive contains only one hour on 16 December 2026: daily costs correctly stay unknown because hours are missing; positive complete tariff/currency totals were verified in local simulation. No statistics changed or devices switched. Original projects byte-identical, options/start flags preserved; own project recoverably deleted and the temporarily installed Energy package removed.

## Statistiques à long terme et tarifs d’énergie distincts {#energy-statistics}

**Studio 0.1.308** ajoute les statistiques HA natives à long terme aux widgets Energy **Consommation** et **Coûts énergétiques** existants. Le paquet Energy 0.1.1 installé reste compatible. Les deux nouveaux groupes sont désactivés par défaut ; sources Recorder, prix, projets et réglages CSS sont conservés.

### Choisir les statistiques natives

1. Sélectionnez le widget puis **WIDGET → Charger les ID de statistique**. Les suggestions proposent les sommes d’énergie en `Wh`, `kWh` ou `MWh`. Les ID externes comme `provider:energy` fonctionnent sans entité d’état en direct.
2. Activez **Statistiques HA à long terme** et choisissez un **ID de statistique** par série de consommation. Pour les coûts, affectez **consumption** à l’importation et facultativement **export** à l’injection.
3. Choisissez jour/semaine/mois/année, une date de début ou un widget d’intervalle existant. Enregistrez puis vérifiez l’exécution.

Studio lit uniquement `recorder/list_statistic_ids`, `recorder/get_statistics_metadata` et `recorder/statistics_during_period` via la connexion HA commune. HA fournit des valeurs horaires `change`, avec sa gestion des remises à zéro, directement en **kWh**. Les facteurs Recorder et attributs de source conservés ne sont pas appliqués une seconde fois. Aucun accès direct à la base, import, modification ou suppression de statistiques.

Seules les heures complètes sont utilisées ; **Données jusqu’au** indique la limite de requête, pas l’heure de la dernière mesure reçue. HA peut fournir les nouvelles heures avec un décalage. Les heures manquantes/nulles restent inconnues et empêchent les totaux partiels trompeurs ; elles ne deviennent jamais une consommation nulle. Sans heure complète, le calcul est indisponible. Requêtes limitées à 366 jours et huit ID. Le calendrier suit le fuseau du navigateur, y compris l’heure d’été. Les intervalles partiels non alignés sur des heures UTC complètes ne sont pas estimés au prorata.

### Facturer séparément les tarifs

Activez **Tarifs d’énergie distincts** dans le widget de coûts. Ce groupe utilise ses propres statistiques natives et remplace les réglages précédents de coût unique/Recorder. **Un à quatre tarifs** sont possibles, par exemple Maison/compteur 500 et Jardin/compteur 512 :

| Par tarif | Signification |
| --- | --- |
| Nom | Libellé propre |
| Importation · ID de statistique | Somme d’énergie importée propre, obligatoire |
| Injection · ID de statistique | Somme d’énergie injectée facultative |
| Prix d’achat / rémunération par kWh | Prix fixes propres ; `0` est valable |
| Frais fixes par jour | Montant non négatif par jour civil écoulé, jour courant au prorata |
| Devise | Code ISO, par exemple `EUR` ou `CHF` |

Par tarif : **importation × prix d’achat − injection × rémunération + frais fixes × jours écoulés**. Un total est calculé par devise ; les devises différentes restent séparées. Un ID ne peut pas être affecté à plusieurs rôles de tarif, pour éviter le double comptage. Sans source d’injection, le crédit est nul ; une source sélectionnée mais manquante rend le calcul inconnu. Pour les montants, réglez si nécessaire l’option existante de décimales sur 2.

**Les prix fixes s’appliquent à toute la période choisie.** Il ne s’agit pas d’une reconstitution des prix historiques ni d’une facture fournisseur. Le widget existant des prix horaires dynamiques reste indépendant. Les statistiques HA et affectations du tableau Énergie ne sont pas modifiées. Les nouveaux réglages sont conservés dans l’import/export et les versions du projet ; aucune migration automatique des widgets existants.

Vérification : **469 tests Node et 172 tests Python réussis** (46/1 ignorés selon l’environnement). Navigateur local : heures natives, prix/devises distincts, totaux, modification/enregistrement/rechargement et DE/EN/FR vérifiés. Test réel 0.1.308 sur .193 / HA 2026.12.2 : deux statistiques kWh archivées sans entité actuelle reconnues ; champ natif `statistics_unit_of_measurement` pris en charge et testé en régression. **0,019143 kWh** et **6 kWh** correspondent exactement à une requête HA native indépendante. Cinq widgets propres : graphique, coût unique, tarifs distincts, double affectation et source absente. DE/EN/FR dans l’éditeur et l’exécution séparée, prix enregistrés 0,31/0,29, export/historique et quatre requêtes rejetées vérifiés. Chaque archive contient une seule heure du 16 décembre 2026 : les coûts journaliers restent correctement inconnus faute d’heures ; les totaux complets positifs par tarif/devise sont vérifiés en simulation locale. Aucune statistique modifiée ni appareil actionné. Projets originaux identiques octet par octet, options/démarrage conservés ; projet propre supprimé de manière récupérable et paquet Energy temporaire retiré.

