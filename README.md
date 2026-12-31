# UGSo HA Apps

Gemeinsames Repository für alle Home-Assistant-App-Veröffentlichungen von UGSo Software: MQTT-Apps, Grafik Visual Studio, Blocks for HA und zukünftige Apps. Jede App liegt in einem eigenen Unterverzeichnis mit eigener Version und Dokumentation. Die bestehende Repository-URL bleibt erhalten.

Dieses Repository kann in Home Assistant einmal als Add-on-Repository eingetragen werden. Danach erscheinen die installierbaren Apps einzeln in der Add-on-Übersicht. Lokale Prototypen erscheinen dort erst, wenn ihre HA-App-Paketierung fertig ist.

**Projektstatus / Project status / Statut des projets**

- **DE:** UGSo Logic Studio (ursprüngliche Ausgabe) und Blocks for HA sind **archiviert / deprecated**, ohne weitere Entwicklung. Bestehende Projekte, Einstellungen und Exporte bleiben nutzbar. **HA Logic Studio Pro bleibt aktuell.**
- **EN:** The original UGSo Logic Studio and Blocks for HA are **archived / deprecated**, with no further development. Existing projects, settings and exports remain usable. **HA Logic Studio Pro remains current.**
- **FR :** UGSo Logic Studio original et Blocks for HA sont **archivés / deprecated**, sans développement futur. Les projets, réglages et exports existants restent utilisables. **HA Logic Studio Pro reste actuel.**

<a id="enthaltene-add-ons"></a>

## Aktuelle Apps

- [UGSo MariaDB Hygiene Manager](ugso_mariadb_hygiene/README.md) **0.1.15**: **Grundlegende Konzeption und Entwicklung: Andreas Felsch / Raketenschnecke, [RS DB Hygiene Manager](https://github.com/Raketenschnecke/rs-db-hygiene-manager). UGSo hat erweitert und angepasst.** Paketweise MariaDB-Hauptanalyse mit automatischer Fortsetzung nach Entlastungspausen, korrekter Abschlussmeldung und DE/EN/FR; übersichtliche Originalansichten erhalten. SQLite-Verbindung, Hauptanalyse und Oberfläche auf HA geprüft, keine SQLite-Löschung. [Doku DE](https://opensource.ugso-software.de/projects/mariadb-hygiene-manager/) / [EN](https://opensource.ugso-software.de/en/projects/mariadb-hygiene-manager/) / [FR](https://opensource.ugso-software.de/fr/projects/mariadb-hygiene-manager/). Lokale App und Repo-App sind getrennte Installationen; keine automatische Einstellungsübernahme.

- [Festtags-Card-Editor](festtags_card_editor/README.md): Weihnachtssteuerung mit Region-/Länderauswahl, fünf Zeitplänen, Festtagssensoren und einer Anzeige-Card. Eigene Bilder je Land und Festtag zuordnen; keine Bilder im Paket. [English](festtags_card_editor/docs/README.en.md).
- [HA Logic Studio Pro](ha_logic_studio_pro/README.md): **aktuell / current / actuel**, `stage: stable`. Verbindet Funktionsplan, Rules, Blocks A, Blocks JS, JavaScript, TypeScript und HA-YAML mit einer serverseitigen Runtime für Home Assistant.

- [Dashboard-Benutzerverwaltung](dashboard_user_manager/README.md): **0.1.12**, Benutzer als Checkbox-Spalten für alle Ansichten oder einzeln zuordnen. Automatische DE/EN/FR-Oberfläche, Vorschau-freies Speichern mit Dashboard-Backup und Konflikterkennung. [DE](https://opensource.ugso-software.de/projects/dashboard-user-manager/) / [EN](https://opensource.ugso-software.de/en/projects/dashboard-user-manager/) / [FR](https://opensource.ugso-software.de/fr/projects/dashboard-user-manager/). Bestehende lokale Apps bleiben separate Installationen.

- [CallMeBot Signal](callmebot_signal/README.md): Signal-Textnachrichten mit Telefon-/UUID-Profilen, eigenem MQTT-Namensraum und dreisprachigem Blockly-Baustein. Oberfläche: DE/EN/FR.
- [CallMeBot Whatsapp](callmebot/README.md): WhatsApp-Textnachrichten mit Empfängerprofilen, MQTT und dreisprachigem Blockly-Baustein. Oberfläche: DE/EN/FR.

- FRITZ!Box to MQTT
- Heizoel to MQTT
- [Parcel to MQTT](parcel_to_mqtt/README.md): Entwicklung eingestellt, da [Parcel Tracker von SoerenKaiser99](https://github.com/SoerenKaiser99/parcel_tracker) bereits deutlich weiter entwickelt ist. / Development discontinued because Parcel Tracker is already much further along.
- [MQTT-Client](mqtt_client/README.md): ausgewählte HA-Zustände an einen externen Broker (z. B. ioBroker) senden, optional mit Ein/Aus-Befehlen zurück an HA.
- [HA Grafik Visual Studio](ha_grafik_visual_studio/README.md): Grafische HA-Visualisierung mit Widgets sowie getrenntem Editor- und Runtime-Modus.

<a id="weitere-projekte"></a>

## Archiv

**DE:** Diese Apps werden nicht weiterentwickelt. Sie bleiben im Repository und können weiterhin über dieselbe Repository-URL installiert werden. Bestehende Links, Projekte und Exporte bleiben erhalten.

**EN:** These apps are no longer developed. They remain in this repository and can still be installed through the same repository URL. Existing links, projects and exports are preserved.

**FR :** Ces applications ne sont plus développées. Elles restent dans ce dépôt et peuvent toujours être installées via la même URL. Les liens, projets et exports existants sont conservés.

- [Blocks for HA (Archiv)](blocks_for_ha/DOCS.md): **archiviert / archived / archivé · deprecated**. Statuspaket **0.1.67**, Editor **0.1.66**. Historische HA-App für native Automationen aus visuellen Blocks, mit YAML-Import/-Export und HA-Ingress. Keine Weiterentwicklung; bestehende Projekte und Exporte bleiben nutzbar.
- [UGSo Logic Studio (Archiv)](logic_studio/README.md): **archiviert / archived / archivé · deprecated**. Statuspaket **0.1.13**, Editor **0.1.12**, Oberfläche und Doku DE/EN/FR. Keine Weiterentwicklung; bestehende Projekte, Einstellungen und Exporte bleiben nutzbar. [Archivierte Dokumentation](https://opensource.ugso-software.de/projects/logic-studio/#ugso-logic-studio-archive). Nachfolger: **HA Logic Studio Pro**.

- [Blocks-Quellcode (Archiv / deprecated)](blocks_for_ha/README.md): Historische Anleitung für den lokalen Start mit `npm install` und `npm run dev` im Unterverzeichnis auf Port 4180. Keine Weiterentwicklung.

## Add-on-Installation

In Home Assistant:

```text
Einstellungen -> Add-ons -> Add-on Store -> Drei Punkte -> Repositorys
```

Dann diese Repository-URL eintragen:

```text
https://github.com/rockbaer2007/ugso-ha-mqtt-addons
```

Danach koennen die einzelnen Add-ons installiert und separat konfiguriert werden.

## Hinweise

- FRITZ!Box, Heizoel und Parcel to MQTT nutzen Home-Assistant-MQTT-Discovery und einen MQTT-Broker für Home Assistant.
- MQTT-Client verbindet sich zusätzlich mit einem externen Broker; der vorhandene HA-Broker bleibt bestehen. Die App verwendet keine MQTT-Discovery.
- Die einzelnen Projekt-Repositories bleiben weiterhin als Quell- und Entwicklungsrepos bestehen.
