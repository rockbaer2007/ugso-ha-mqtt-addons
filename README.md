# UGSo HA Apps

Gemeinsames Repository für alle Home-Assistant-App-Veröffentlichungen von UGSo Software: MQTT-Apps, Grafik Visual Studio, Blocks for HA und zukünftige Apps. Jede App liegt in einem eigenen Unterverzeichnis mit eigener Version und Dokumentation. Die bestehende Repository-URL bleibt erhalten.

Dieses Repository kann in Home Assistant einmal als Add-on-Repository eingetragen werden. Danach erscheinen die installierbaren Apps einzeln in der Add-on-Übersicht. Lokale Prototypen erscheinen dort erst, wenn ihre HA-App-Paketierung fertig ist.

## Enthaltene Add-ons

- [UGSo MariaDB Hygiene Manager](ugso_mariadb_hygiene/README.md) **0.1.15**: **Grundlegende Konzeption und Entwicklung: Andreas Felsch / Raketenschnecke, [RS DB Hygiene Manager](https://github.com/Raketenschnecke/rs-db-hygiene-manager). UGSo hat erweitert und angepasst.** Paketweise MariaDB-Hauptanalyse mit automatischer Fortsetzung nach Entlastungspausen, korrekter Abschlussmeldung und DE/EN/FR; übersichtliche Originalansichten erhalten. SQLite-Verbindung, Hauptanalyse und Oberfläche auf HA geprüft, keine SQLite-Löschung. [Doku DE](https://opensource.ugso-software.de/projects/mariadb-hygiene-manager/) / [EN](https://opensource.ugso-software.de/en/projects/mariadb-hygiene-manager/) / [FR](https://opensource.ugso-software.de/fr/projects/mariadb-hygiene-manager/). Lokale App und Repo-App sind getrennte Installationen; keine automatische Einstellungsübernahme.

- [Festtags-Card-Editor](festtags_card_editor/README.md): Weihnachtssteuerung mit Region-/Länderauswahl, fünf Zeitplänen, Festtagssensoren und einer Anzeige-Card. Eigene Bilder je Land und Festtag zuordnen; keine Bilder im Paket. [English](festtags_card_editor/docs/README.en.md).
- [HA Logic Studio Pro](ha_logic_studio_pro/README.md) verbindet Funktionsplan, Rules, Blocks A, Blocks JS, JavaScript, TypeScript und HA-YAML mit einer serverseitigen Runtime für Home Assistant.

- [Dashboard-Benutzerverwaltung](dashboard_user_manager/README.md): **0.1.12**, Benutzer als Checkbox-Spalten für alle Ansichten oder einzeln zuordnen. Automatische DE/EN/FR-Oberfläche, Vorschau-freies Speichern mit Dashboard-Backup und Konflikterkennung. [DE](https://opensource.ugso-software.de/projects/dashboard-user-manager/) / [EN](https://opensource.ugso-software.de/en/projects/dashboard-user-manager/) / [FR](https://opensource.ugso-software.de/fr/projects/dashboard-user-manager/). Bestehende lokale Apps bleiben separate Installationen.

- [CallMeBot Signal](callmebot_signal/README.md): Signal-Textnachrichten mit Telefon-/UUID-Profilen, eigenem MQTT-Namensraum und dreisprachigem Blockly-Baustein. Oberfläche: DE/EN/FR.
- [CallMeBot Whatsapp](callmebot/README.md): WhatsApp-Textnachrichten mit Empfängerprofilen, MQTT und dreisprachigem Blockly-Baustein. Oberfläche: DE/EN/FR.

- FRITZ!Box to MQTT
- Heizoel to MQTT
- [Parcel to MQTT](parcel_to_mqtt/README.md): Entwicklung eingestellt, da [Parcel Tracker von SoerenKaiser99](https://github.com/SoerenKaiser99/parcel_tracker) bereits deutlich weiter entwickelt ist. / Development discontinued because Parcel Tracker is already much further along.
- [MQTT-Client](mqtt_client/README.md): ausgewählte HA-Zustände an einen externen Broker (z. B. ioBroker) senden, optional mit Ein/Aus-Befehlen zurück an HA.
- [HA Grafik Visual Studio](ha_grafik_visual_studio/README.md): **experimentelles** Grundgerüst für eine grafische HA-Visualisierung mit getrenntem Editor- und Runtime-Modus.
- [Blocks for HA](blocks_for_ha/DOCS.md): **experimentelle** HA-App für native Automationen aus visuellen Blocks, mit YAML-Import/-Export und HA-Ingress.
- [UGSo Logic Studio](logic_studio/README.md): **0.1.12 – öffentliches Testupdate mit Oberfläche und Doku DE/EN/FR.** Gespeicherte Sprachwahl, Dokumentation mit Tastenkürzeln und Bausteinhilfe, Entitätsauswahl per Icon und geordnete Werkzeugleiste. React Flow mit typgeprüften Verbindungen und MiniMap; HA-Import sowie YAML-/JavaScript-Ausgabe. Auf .193 mit App-Neustart geprüft: Plan, Werte und Verknüpfungen erhalten, Export sprachunabhängig identisch. [Dokumentation](https://opensource.ugso-software.de/projects/logic-studio/).

## Weitere Projekte

- [Blocks-Entwicklung](blocks_for_ha/README.md): alternativ lokal mit `npm install` und `npm run dev` im Unterverzeichnis auf Port 4180 starten.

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
