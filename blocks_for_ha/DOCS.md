# Blocks for HA installieren (Archiv / deprecated)

**DE:** Archiviert, keine Weiterentwicklung. Statuspaket **0.1.67**, Editor **0.1.66**. Die folgenden Installations- und Versionshinweise sind historisch. Bestehende Projekte, Einstellungen und Exporte bleiben nutzbar. **[HA Logic Studio Pro](../ha_logic_studio_pro/README.md) bleibt aktuell.**

**EN:** Archived / deprecated, no further development. Status package **0.1.67**, editor **0.1.66**. The installation and version notes below are historical. Existing projects, settings and exports remain usable. **HA Logic Studio Pro remains current.**

**FR :** Archivé / deprecated, développement arrêté. Paquet de statut **0.1.67**, éditeur **0.1.66**. Les instructions et mentions de version ci-dessous sont historiques. Les projets, réglages et exports existants restent utilisables. **HA Logic Studio Pro reste actuel.**

1. Das Repository `https://github.com/rockbaer2007/ugso-ha-mqtt-addons` im HA-App-Store hinzufügen beziehungsweise aktualisieren.
2. **Blocks for HA** auswählen und installieren. Beim ersten Installieren wird die Weboberfläche lokal gebaut.
3. App starten und **Weboberfläche öffnen** wählen. Optional in der Seitenleiste anzeigen.

Version 0.1.20 ist eine experimentelle HA-App für amd64 und aarch64. Sie stellt den Blocks-Editor über HA-Ingress bereit und lädt Entitäten lesend über den Supervisor. Auf eine Entitäts-ID im Block klicken, nach Name oder ID suchen und übernehmen. Licht-/Script-/Helferblocks filtern nach dem passenden Typ. Keine zusätzliche Token-Eingabe im Editor; ohne Verbindung bleiben manuelle IDs möglich. Nach dem Update die App neu starten. [Entitätsauswahl und lokale Entwicklung](https://opensource.ugso-software.de/projects/blocks-for-ha/entities).

Der Block-/Template-Editor erstellt und importiert seit 0.1.18 deklarative JSON-/ZIP-Pakete. Übernommene Blocks stehen unter Benutzerdefiniert. Projektformat 3 sichert verwendete Definitionen mit; bisherige Projekte bleiben lesbar. [Anleitung und Grenzen](https://opensource.ugso-software.de/projects/blocks-for-ha/custom-blocks).

YAML kopieren oder auf den Rechner herunterladen und im HA-Automationseditor übernehmen. Unterstützte YAML-Dateien können vom Rechner geöffnet werden. Der Editor schreibt keine HA-Systemdateien und führt keine Automation selbst aus. HA führt die übernommene Automation aus.

Projekte liegen in der lokalen Browsersicherung. Projektdateien regelmäßig als JSON herunterladen; die App hält keine serverseitige Projektablage vor.

[Vollständige Dokumentation](https://opensource.ugso-software.de/projects/blocks-for-ha/)

## Home-Assistant-Seitenleiste

Seit 0.1.20 zeigt der HA-Seitenleisteneintrag das einfarbige Baustein-Symbol `mdi:toy-brick-outline`. Nach dem App-Update und Neustart „In der Seitenleiste anzeigen“ einschalten; bei alter Anzeige die HA-Seite neu laden. Die native App-Konfiguration verwendet MDI-Icons statt einer eigenen farbigen SVG-Datei. Das farbige UGSo-Icon bleibt im App-Store und Editor. [HA-Konfiguration](https://developers.home-assistant.io/docs/apps/configuration/) · [Originalicon](https://pictogrammers.com/library/mdi/icon/toy-brick-outline/).
