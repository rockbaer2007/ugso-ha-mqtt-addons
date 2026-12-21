# Changelog

## 0.1.323

- Dokumentationsnachtrag: echter Android-Tablet-Praxistest auf .179 mit Bildschirm aus/an, WLAN-Rückkehr und Energiesparen laut Nutzerrückmeldungen erfolgreich. Projekte/Einstellungen erhalten, eigene Testkopie bereinigt, nichts geschaltet. Testgrenzen und Server-Stichproben in `docs/android-tablet-pi179-20261221.md`; kein neuer App-Code oder Versionssprung. Android tablet verification / vérification tablette Android, DE/EN/FR.
- Material-Anzeigen fordern das ausgewählte HA-Attribut jetzt gezielt bei der gemeinsamen Live-Abfrage an. Beispielsweise werden Sonnenhöhe und Azimut statt eines Platzhalters angezeigt. Änderungen am Attributfeld aktualisieren die Editor-Vorschau sofort.
- Keine pauschale Übertragung aller Attribute, keine Migration von Projekten und keine Geräteschaltung. Einstellungen und Paketversionen bleiben erhalten.
- Material displays now request the selected HA attribute during shared live reads and refresh after attribute edits. Les affichages Material demandent désormais l’attribut HA sélectionné et actualisent l’aperçu après sa modification.

## 0.1.322

- Widget- und Tool-Katalog vergleichen Mindestversionen mit der laufenden App statt mit dem alten festen Wert 0.1.260. Die Version wird bei jedem Katalogladen frisch aus dem vorhandenen Health-Endpunkt gelesen.
- Pakete für neuere Studio-Versionen bleiben gesperrt. Fehlende, ungültige oder nicht erreichbare Versionsantworten zeigen einen Hinweis in DE/EN/FR; erneutes Laden kann den Fehler beheben.
- Projekte, Optionen, Paketdefinitionen und Industrial-Gehäuse bleiben unverändert. Keine automatische Paketinstallation oder Geräteschaltung.
- 551 Node-/226 Python-Tests und gesonderter Chrome-Test DE/EN/FR erfolgreich; auf Pi .179 / HA 2026.12.3 aktualisiert und beide Kataloge geprüft. Frische Vollsicherung, Originalprojekt, Optionen und acht Pakete erhalten.

## 0.1.321

- Französische App-Oberfläche: Menüs, Dialoge, Palette, Eigenschaften, Hilfen und CSS-Werkzeugleisten; regionale HA-Spracherkennung mit EN-Fallback.
- Getrennte App-/Widget-Sprache, wörtliche eigene Namen und Daten, stabile Auswahlwerte; alte Grundgerüst-/Object-ID-/Overflow-Texte bereinigt.
- 551 Node-/225 Python-Tests, Chrome DE/EN/FR und .193 mit vier eigenen Widgets; frische Sicherungen, Projekte und Optionen erhalten, Browserpräferenz wiederhergestellt.
- Doku DE/EN/FR auf aktuellem Stand; keine Geräteschaltung oder neue Berechtigungen.

## 0.1.320

- Optionale Zellbedingungen im Interaktiv-Tabellenwidget: bis zu 20 Regeln, gleiche/andere Prüfspalte, Farben und Verläufe; spätere Farbeigenschaften vor früheren und Zellfarben vor Zeilenfarben.
- Roh-/Formelwerte statt formatierter Anzeige; nicht verfügbare Zustände erfüllen keine numerische Schwelle. Legacy-Zeilenregeln und Tabellen erhalten.
- 546 Node-/225 Python-Tests, Chrome DE/EN/FR und .193 mit fünf eigenen Tabellen erfolgreich. Frische Sicherung, Originale erhalten, eigene Tests exportiert/bereinigt; keine Geräteschaltung.
- Doku DE/EN/FR und aktueller Originalvergleich ergänzt.

## 0.1.319

- HA Input für native Text-/Zahlen-/Datum-/Uhrzeit-Helfer, ausdrückliche Übernahme, Schreibschutz, Schritt-/Grenzprüfung und serverseitige Rechte.
- Segment-Uhr mit eigenem Renderer und gemeinsamem Takt; bestehende Digital-/Flip-/Industrial-Widgets erhalten.
- Originalstand Inventwo 3.4.2 geprüft; 540 Node-/225 Python-Tests, Chrome DE/EN/FR und .193 mit zwölf eigenen Widgets erfolgreich. HA-Schreibaufrufe lokal simuliert; nativ keine Geräteschaltungen.
- Sicherung, Originale erhalten, eigene Tests exportiert/bereinigt. Doku DE/EN/FR.

## 0.1.318

- HA-Bereichsauswahl an Wetter-/Heizungs-Entitätsfeldern, Entitätsbereich vor Gerätebereich, ausdrückliche Auswahl ohne automatische Runtime-Neuzuordnung.
- DE/EN/FR, Suche, Ohne Bereich, Ladefehler/Neu lesen und fehlende Bereiche. Vorhandene Bindungen und Industrial erhalten.
- 535 Node-/220 Python-Tests, separater Chrome-Test und .193-Test erfolgreich; Sicherung, Originale erhalten, eigene Tests bereinigt, keine Geräteschaltungen.


## 0.1.317

- Zwei zunächst ausgeschaltete Mediaplayer-Gruppen: Shuffle/Repeat, optionaler Stopp und Titel/Interpret/Album sowie begrenzte Schrift-/Bediengrößen. Alte Widgets und Industrial bleiben erhalten.
- Native HA-Dienste mit echten Boolean-/Enum-Werten und erneuter Fähigkeits-/Verfügbarkeitsprüfung auf dem Server. Kein automatischer Wiederholversuch oder optimistischer HA-Zustand.
- Attributänderungen bei gleichem Wiedergabestatus anzeigen; Grundrissinformationen im Popup, kleine Ansichten mit erreichbarem Inhalt und lesbaren Theme-Bedienelementen.
- 531 Node-/220 Python-Tests und separater Chrome-Test DE/EN/FR erfolgreich. Frische Vollsicherung .193 733,96 MB; Live auf .193 / HA 2026.12.2 mit zehn eigenen Widgets und vier temporären Mediaplayer-Zuständen geprüft: Speichern/Neuladen, optionale Größen, unveränderte Altansicht, Grundriss-Popup sowie automatische Attributaktualisierung und Ausfall/Wiederverbindung erfolgreich. Alle Testwidgets nur lesend; ungültige Befehle serverseitig abgewiesen. Originalprojekt bytegenau, Optionen und Paketbestand erhalten; eigener Projekt-/Versionsverlauf exportiert und Testobjekte bereinigt. Keine Geräteschaltungen, kein Core-Neustart; .197 unverändert.


## 0.1.316

- Material: drei eigene Darstellungsprofile mit schematischer Vorschau in DE/EN/FR, Änderungstabelle und expliziter Ersetzungsbestätigung.
- Nur aktive Gruppen und numerische Felder des installierten Pakets; Farben, Inhalte, Entitäten, Aktionen, Geometrie, Stilzuweisungen und Industrial bleiben erhalten.
- Auswahlbezogene Entwurfsänderung, ein Undo-Schritt, Schutz vor zwischenzeitlichen Änderungen. Keine Runtime-/HA-Zugriffe durch die Vorschau.
- Lokal: 523 Node-/216 Python-Tests und ein separater Chrome-Test einschließlich DE/EN/FR, Mobilansicht, Speichern/Neuladen und 49 Paketdefinitionen. Live .193 / HA 2026.12.2 mit 58 eigenen Widgets erfolgreich; Vollsicherung 733,52 MB. Originalprojekt bytegenau, Optionen/Pakete erhalten; eigene Tests exportiert und bereinigt, keine Geräteschaltungen.


## 0.1.315

- Geprüft: 517 Node-/216 Python-Tests, zwei Chrome-Tests mit 72 Größenfällen und Live .193 / HA 2026.12.2 mit 39 eigenen Widgets, automatischen Werten, Einheiten und Recorder-Attributquelle. Vollsicherung 733,23 MB; Originalbestand erhalten, eigene Tests bereinigt, keine Geräteschaltungen.

- Energy: getrennte positive Einspeisung nicht doppelt abziehen; unbekannte Quellen bleiben unbekannt.
- Attribut-/Einheitenquellen ohne browserinterne Ersatz-IDs auswerten; originale Recorder-IDs erhalten.
- Zweitwerte in Verteilungsknoten berücksichtigen Quellenoptionen; schmale Wertzeilen und Bedienelemente bleiben innerhalb der Karte.
- 72 lokale Größenfälle für zehn Gauges und acht Energy-Typen; keine Änderung von IDs, Statistiken oder Industrial-Gehäusen.


## 0.1.314

- Geprüft: 513 Node-/216 Python-Tests, drei Chrome-Tests und Live .193 / HA 2026.12.2. Vollsicherung 733,11 MB; 16 eigene Testwidgets, Effektentität, gemeinsame Uhren, Theme-Kopien, DE/EN/FR, Export/Verlauf und erhaltener Originalbestand. Keine Geräteschaltungen.

- Interaktiv: acht begrenzte Effekte, Digital-/Flip-Uhren und optionale animierte Rahmen.
- Fünf Theme-Vorlagen als eigene Kopien in den projektweiten Stilvorlagen.
- Zentraler Uhrtakt, reduzierte Bewegung, ausgeblendete Tabs und unveränderte Bestandswerte berücksichtigt.


## 0.1.313 — Technic, Material und Gauges

- Technic 1.6.2: Textzeilen mit Präfix/Suffix und ON/OFF ohne Unterscheidung der Großschreibung. Additive Paketaktualisierung mit unveränderten bisherigen Feldern und Standardwerten.
- Material: Textziele behalten Ziffernfolgen und Exponentialschreibweise als Text, auch bei Zahlentastatur; Zahlenziele akzeptieren Dezimalzahlen, leere Werte werden nicht zu Null. Browservalidierung und serverseitige Textlängengrenzen.
- Optionale, zunächst deaktivierte Gauge-Beschriftungsdetails: Farben, Zeilenumbrüche und unabhängige Skalenpräzision. Bestehende Darstellung und Industrial-Gehäuse bleiben erhalten.
- Lokal: 508 Node-/216 Python-Tests und ein separater echter Chrome-Test erfolgreich. Live .193 / HA2026.12.2: 732.94 MB full backup, real helper writes 00123/1e3, automatic Technic updates, ON, optional gauge colours/line breaks/scale precision and disabled fallback, editor save and unchanged original project/options verified. Own project exported/soft-deleted and package inventory restored; no device switching/Core restart.

## 0.1.312 — Widget-Fehlerisolierung und projektweite Dienste

- Fehlergrenzen für Initialisierung, Bindungen, Darstellung und Host-Uhren; kompakte Fehlerkachel, manuelle Wiederholung und begrenzte Diagnose ohne Rohfehler. Fehlende Widget-Pakete blockieren Auswahl und Speichern nicht; gespeicherte Daten bleiben erhalten.
- Gemeinsamer Dienstlebenszyklus je Projekt/Browser-Tab für HA-Live-Verbindung, Wiederherstellungs-Takt, Uhren und Tablet-Lebenszyklus. Seitenwechsel starten Dienste nicht neu; Fehler und verspätete Rückmeldungen bleiben getrennt, Ressourcen werden freigegeben.
- 500 Node / 216 Python passed (46/1 skips). Live .193 / HA2026.12.2: production update/start, 192 types/14 sets with safe defaults, unknown/corrupt widget isolation, retry, page changes, shared HA connection=1, automatic21.5→42.7 updates, editor selection/save, DEENFR diagnostics and repaired-project reload verified without JS console errors. Original project bytes/options/start flags preserved, eight own test packages removed, own project exported/history retained and soft-deleted, artificial test state removed. No device switching or Core restart; .197 untouched. Async service failures/disposal locally simulated; no exhaustive options/hardware or physical tablet-sleep test. Pinned upstream comparison recorded separately.

## 0.1.311 — Runtime-/Tablet-Fernsteuerung

- Vier native HA-Fernbefehle: show_page, refresh, reload und Textmeldung. Separate App-/Browser-Freigaben standardmäßig aus, eindeutige Installation/Projekt/Tab-Ziele, DE/EN/FR und aktive Browser-/Ergebnisliste.
- Optionale HA-Integration mit Admin-Aktion runtime_command, UI-Einrichtung und bestehender YAML-/Panel-Kompatibilität. Gemeinsame HA-Verbindung, zehn Sekunden Gültigkeit, keine automatische Wiederholung oder dauerhafte Warteschlange; Rechteprüfung und Bedienungsschutz.
- 490 Node / 216 Python passed (46/1 skips). Live .193 / HA2026.12.2: production update, optional integration/UI setup/Core restarts, native HA service, four commands/acknowledgements, current-page reload, literal message, busy guard, DEENFR, six direct/spoofed denials, export/history and recoverable fixture cleanup verified. Original project bytes/options/start switches/packages preserved; app/browser permission restored to off. Final runtime/panel had no JS console errors; non-admin/offline/expiry/revocation locally simulated. No hardware switching or statistics changes. Native panel app-detail lookup, versioned assets/elements and duplicate import guard fixed. See docs/runtime-remote-0.1.311.md.

## 0.1.310 — Serverseitige Zugriffsrechte

- Opt-in-Rechteverwaltung DE/EN/FR für HA-Benutzer/Gruppen, Projekte und Seiten. Anzeigen/Bedienen/Bearbeiten, explizite Bedienziele, persönliche Regeln und einschränkende Seitenvererbung. Rechte außerhalb der Projekte; HA-Admin-Verwaltung und gesicherte atomare Änderungen.
- Alle API-Verben zentral geprüft. Gefilterte Projektinhalte und Quellen, geschützte Teilseiten-Speicherung, Historien-/Exportprüfung sowie unveränderte gespeicherte Widget-Aktionen. Direkte gefälschte Identitäten, neue APIs und fremde Ziele werden bei aktivem Schutz verweigert.
- Bestehende Projekte, Optionen, IDs, Statistiken und Industrial-Gehäuse erhalten. Keine Absicherung öffentlicher HA-Medien oder externer/browserseitiger HTTP-Ziele; Standalone erhält keine neue Benutzeranmeldung.
- 482 Node / 197 Python passed (46/1 skips). Live .193 HA2026.12.2: production update/start, genuine Ingress admin, two own project/page rules, target persistence, save/reload, DEENFR, six direct/spoofed API denials, admin recovery and restoration to disabled/no rules verified. Original project bytes/options/start flags/package inventory preserved; own fixture recoverably removed; export/history and shared HA readiness passed, no JS console errors. Positive non-admin roles/partial saves/target tampering locally simulated; no real non-admin login or device switching. See docs/access-rights-0.1.310.md.

## 0.1.309 — Projektweite Stilvorlagen

- Benannte Vorlagen, Projektstandard und ausdrücklich wählbare Zuweisung; lokale Ausnahmen einschließlich 0 und ursprünglichem Einzelwert. Gemeinsame typisierte Farben, Schrift, Rahmen, Abstand und Schatten in DE/EN/FR.
- Originalwerte und CSS-Gruppen bleiben gespeichert. Dynamische Bindungen folgen zuletzt; Industrial-Gehäuse und unsichtbare Datenflusselemente ausgeschlossen. Keine Änderungen an HA-Entitäten, Aktionen oder Statistiken.
- 479 Node / 173 Python passed (46/1 skips). Live .193 HA2026.12.2: eight widgets, defaults/inheritance/selected templates, zero/original overrides, selected/all assignments, missing/disabled fallback, undo/redo, save/reload, DEENFR editor/runtime, export/history verified. Industrial housing unchanged and excluded from bulk assignment. Dynamic positive binding precedence locally simulated; live source states absent. Original projects byte-identical, options/package inventory preserved; own fixture recoverably cleaned. No device switching or statistics changes. See docs/project-styles-0.1.309.md.

## 0.1.308 — Langzeitstatistik und Energietarife

- Optionale native HA-Energie-Langzeitstatistik für Verbrauch und Kosten: stündliche change-Werte, HA-Resetbehandlung, explizite kWh, begrenzte Abfragen und Statistikkatalog einschließlich externer IDs.
- Ein bis vier getrennte Tarife mit eigenen Bezugs-/Einspeisequellen, festen Preisen, Tagesgrundgebühren und Währung; Schutz vor Doppelzuordnung, unbekannte Stunden bleiben Datenlücken und Währungen werden getrennt summiert.
- Neue Gruppen zunächst aus; Energy0.1.1, bisheriger Recorder, Projekte, Optionen, IDs und CSS erhalten. Keine Statistikänderung und keine Geräteaktionen.
- 469 Node / 172 Python passed (46/1 skips). Live .193 HA2026.12.2: native archived metadata compatibility fixed/tested; two real archived hour changes match native HA exactly (0.019143/6kWh). Five widgets, DEENFR editor/runtime, tariff persistence, gaps/duplicates/missing IDs, export/history and four rejected requests verified. Complete positive tariff/currency totals locally simulated; archived daily totals intentionally unknown due to missing hours. Original projects/options/package inventory preserved; own project recoverably removed. No statistics changed or devices switched. See docs/energy-statistics-0.1.308.md.

## 0.1.307 — Gemeinsamer Aktionseditor

- Additiver Editor für Icon Toggle Button und Universal Element: Szene, Skript starten/stoppen und HA-/Helfer-Taster. Einzel-/Doppelklick, 800-ms-Halten, Bestätigung und native Vorschau in DE/EN/FR.
- Serverseitige Ziel-/Dienstprüfung, begrenzte Szenenübergänge und typisierte Skriptvariablen; keine freien Dienste, keine automatischen Wiederholungen.
- Bestehende Bedienungen bleiben bis zur Aktivierung erhalten. Projekte, IDs und CSS-Gruppen bleiben erhalten.
- 460 Node / 164 Python passed (46/1 skips). Local simulated native calls/gestures/confirmation/errors; live .193 HA2026.12.2 passed with seven widgets/four state-only fixtures: DEENFR, typed save/reload, readonly/unavailable/recovery, cancelled confirmation, negative server guards, export/history, unchanged original project bytes/options and fixture cleanup. No device switching or positive live service calls. See docs/action-editor-0.1.307.md.

## 0.1.306

- Add cover, fan, media player, lock, vacuum and binary contact to the native device set in tile/floorplan presentations (22 entries total), including previews and DE/EN/FR.
- Add bounded, capability-checked native actions; unknown/unavailable and unsupported states stay blocked, unlock requires confirmation, PIN locks/latch opening remain in native HA. No automatic retries.
- Extend page generator mappings; generated widgets remain read-only, existing projects and controls preserved.
- Local: 451 Node / 159 Python passed (46/1 skips), isolated browser actions and popups checked. Live .193 / HA 2026.12.2 passed using six artificial state-only entities, twelve tile/floorplan widgets, DE/EN/FR, readonly runtime/popups, unavailable/recovery, save/reload, export/history and negative capability/unlock guards. No device switching. Original projects byte-identical, options unchanged; own project/states cleaned up.

## 0.1.305

- Add a DE/EN/FR assistant under Pages to generate additive draft pages from HA areas, floors, labels or devices.
- Read bounded, curated registry metadata through the shared HA session; respect entity-area overrides, device/effective-area label inheritance and disabled entries.
- Preview/filter sources and entities, opt in to hidden/diagnostic rows, exclude selected matches, avoid name collisions and split at 20 read-only tiles per page.
- Use existing device tiles and responsive sections; preserve base projects, settings, IDs, undo/export/history and HA assignments. No HA action during generation.
- Verification: 444 Node and 155 Python tests passed (46/1 skips), isolated DE/EN/FR browser and narrow dialog. Live .193 / HA 2026.12.2 passed: actual label/device generation, 41 entities split 20/20/1, filtering, undo/redo, save/reload, read-only runtime, export/history and unchanged original projects/options. Empty area/floor selections checked; all four source kinds covered by local fixtures. Own test project soft-deleted after verification.

## 0.1.304

- Add opt-in graphical presentation bindings: HA states/attributes, direct values, numeric scaling and conditional outputs.
- Add nested all/any/none condition groups, hide/disable fallback and an explicit live preview in DE/EN/FR.
- Validate targets, numbers, inert colors and bounded condition trees; preserve base values, control targets and Industrial housing.
- Include enabled sources in shared HA updates and resolve docked geometry without mutating saved widget values.
- Local checks: 435 Node and 151 Python tests passed, 46/1 skips; isolated browser verified locales, zero attributes, nested save/reload, push changes and local control state. Live .193 verification passed on HA 2026.12.2: entity selection, zero attribute, nested conditions, push updates, docked endpoints, base fallback, hide/disable, undo/redo, persistence, history/export. Original projects/options unchanged; own test project recoverably deleted and temporary states removed.

## 0.1.303

- Add opt-in responsive runtime sections with stable connected widget/line/group geometry; preserve free editor coordinates and unassigned widgets.
- Add editable phone/tablet/desktop profiles, automatic width selection, spacing, alignment and shrink/contain modes.
- Add DE/EN/FR page layout dialog, optional runtime app bar/navigation and explicit runtime home page.
- Preserve existing layouts, settings, IDs, exports, undo and project history; no project migration or HA device actions.
- Fix runtime navigation visibility overriding the hidden attribute; record the current Studio version in project packages.
- Verify on .193 with HA 2026.12.2: phone/tablet/desktop and profile boundaries, connected line geometry, custom profiles/spacing, fit, home page, navigation, inline runtime, DE/EN/FR, persistence, history and export. Original projects and options unchanged; own test project moved to recoverable history.

## 0.1.302

- Remove the experimental package status and outdated early-development labels; retain documented feature limits.
- Share one server-owned HA WebSocket across editors/runtime surfaces; cache the initial snapshot and apply state_changed events.
- Require HA running, authenticated subscription and initial state snapshot before readiness; clear stale states on disconnect and reconnect with bounded backoff.
- Multiplex existing bounded HA actions over the shared session. Never queue offline actions or retry an uncertain service request.
- Notify each visible browser of selected state changes through bounded long polling; preserve attribute filtering, forecasts and existing controls.
- Add read-only saved-project entity-usage search, including owned nested tabs, field paths and direct widget selection in a new editor tab.
- Add DE/EN/FR readiness/search UI, limits and documentation. No automatic entity replacement or project migration.
- Verify on .193 with HA 2026.12.2: shared connection, live state changes, separate runtime, cross-project and nested-widget links, DE/EN/FR, readiness after app restart; preserve original project bytes and app switches.

## 0.1.301

- Add complete project ZIP export/import with resource checksums, isolated media copies, validated widget dependencies and entity mapping preview.
- Preserve existing projects/packages; require explicit installation of missing included data packages and acknowledgement of missing media.
- Add automatic per-project history (30 versions), field comparison, revision-checked restore and deleted-project recovery.
- Detect concurrent editor saves and preserve local drafts; export active drafts without saving them.
- Add DE/EN/FR project-library dialogs and documentation. No automatic runtime start or HA actions during import/restore.

## 0.1.300

- Export and import individual pages beside the page tabs, including pages from Studio project files.
- Preserve internal widget references when importing or duplicating a page.
- Verified on .177 and .193 after full backups.

## 0.1.299

- Add Recently used below the palette search: up to twelve unique widget types, newest insertion first, independent collapse state and browser-local persistence.
- Reuse palette miniatures, descriptions and UGSo name-only tiles; respect search and installed packages without writing recent history to project files.
- Include the previously local 0.1.298 palette and isolated inline-runtime improvements.

## 0.1.298 (local test)

- Three-column palette tiles with miniatures, larger hover/focus previews and descriptions; retain supplied package artwork. UGSo/SVG line entries remain name-only.
- Start/stop beside project page tabs runs an isolated runtime over the canvas. Save first; lock editor controls and shortcuts; preserve selection, history and scroll when stopping.
- Keep the separate runtime-window link; remove the old menu mode links. Preview page changes do not change the editor page; validate iframe page messages by origin, source and project pages.
- Verify local save failure/concurrency, real HA update/start/stop/page switching and separate runtime on .177/.193; preserve projects/settings and take fresh backups.

## 0.1.297

- Eigenes Geräte-Set: Schalter, Dimmer, farbiges Licht, Thermostat und Messwert jeweils als Kachel oder Grundriss-Marker mit Popup. HA-Fähigkeiten bestimmen die angebotenen Steuerelemente.
- Tablet-Rückkehr aktualisiert Zustände ohne Seiten-Neuladen; optionale Inaktivitäts-Startseite erhält vorhandene Projekte und Einstellungen.
- Optionale Live-Zustände und Attribute in Rahmen-/Geräteüberschriften, Zahlenformat und Einheiten.
- Geräte, Wetter, Heizräume, Fensterübersicht, Vermieterbenachrichtigung, Technic-Statusliste und Material-Farbschemata laden ihre Renderer erst bei Bedarf.
- Paketänderungen werden ohne Neustart erkannt und transaktional übernommen. Optionale Fähigkeiten sind deklarative Hinweise; unbekannte Fähigkeiten erhalten keine Berechtigungen.
- Keine Übernahme von VIS-2-Quellcode oder -Grafiken; Web Components bleiben ein eigenes Folgevorhaben.

## 0.1.296

- Add project/per-widget DE/EN/FR language choices for Special, gauges, data flow and the seven remaining bundled packages; translate properties, options and runtime messages while retaining user text and technical IDs.
- Add optional Technic Climate controls for temperature ranges, HVAC/presets, fan, vertical/horizontal swing, target humidity and power; validate every command against current device capabilities and native limits.
- Add optional read-source attributes, attribute discovery, source preview and compatible unit conversion. Retain legacy factors until conversion is explicitly enabled, and preserve native write targets.
- Read selected attributes in Energy Recorder history, preserve missing-value gaps and reject ambiguous attributes of the same entity. New groups start disabled; existing package versions and saved project data remain valid.
- Verify all 62 remaining types in light/dark and DE/EN/FR, plus Climate controls and project persistence. Real HA hardware/Companion testing remains installation dependent.

## 0.1.295

- Fill Material Design sidebar/selector preview frames with the existing SVG icons; retain package graphics and IDs.
- Extend Universal with opt-in fixed and hold buttons, bounded increase/decrease, Studio page navigation with an optional UI PIN, browser HTTP GET/new/current tab and configurable page dialogs.
- Add embedded Studio views with recursion protection and optional scaling, color box/wheel with HSV/RGB/alpha/Kelvin controls, HEX/HEX8/RGB/HSL/HSV/CIE output and a local analog clock as Universal content.
- Validate HA light RGB/Kelvin commands against current entity capabilities; other color formats use input_text helpers. Queue hold writes so a quick release restores the captured previous value.
- Support CSS linear gradients for radial track/active track/thumb including color functions, explicit stops and inherited styles.
- Add DE/EN/FR Universal/radial options and documentation. Preserve legacy cycle buttons, existing group keys, defaults and saved settings; fix nested Universal property controls.

## 0.1.294

- Review all eleven Interactive widgets against Inventwo VIS-2 1.10.0 and document remaining differences, especially Universal actions/content and radial gradients.
- Replace tiny Interactive sidebar glyphs with original SVG previews filling the existing frame, also in the widget selector and light/dark themes.
- Preserve widget IDs, settings, defaults and runtime behavior; previews are inert and do not execute Home Assistant actions.

## 0.1.293

- Extend Basic with thousands/automatic decimals, optional reference number/boolean modes, quality classes, explicit acknowledgment entity/attribute, link targets, sanitized note formatting and additional HA action targets.
- Add modern/native control choices, classic/modern table styles, fullscreen icons tied to browser state with editor clicks disabled, project/page resolution details and subview navigation without changing the main page.
- Add Speech to Text (browser-supported, single/start-stop/continuous, keywords and status icons) and HTML logout as a Studio runtime exit; it does not sign out the HA account.
- Localize Basic properties, guidance and runtime messages in DE/EN/FR independently of the overall DE/EN Studio shell. Add localized/custom date formats, explicit timestamp units and updating relative time.
- Apply group visibility using trusted HA Ingress viewer identity; unknown viewers have no groups. This is presentation logic, not API authorization.
- Preserve old IDs, group keys, fields, CSS, formatting and raw HTML behavior. New widgets use modern presentation and inert HTML formatting; existing widgets change only when new options are selected. Grouping retains the existing Studio model.
- No ioBroker assets/code or executable ioBroker bindings are imported; HA-specific semantics remain documented.

## 0.1.292

- Expand the 49 Material Design renderers towards the ioBroker reference: actual switches, state/press colors, slider geometry, round controls, input shapes, masked input and icons, data layouts, chart axes/stacks/tooltips and navigation drawers.
- Add explicit multiple-target actions, index/name view selection, persistent child views, responsive columns, sanitized list text, image refresh, value effects and history aggregation.
- Keep old defaults and project data intact. Package updates may add fields/groups and append choices, but cannot redefine saved defaults or existing controls. Legacy multi-state cycles and mapped views remain available.
- Support Material labels, controls and calendar in DE/EN/FR; per-widget language can follow Studio or select a complete Material locale separately.
- Use explicit, validated HA actions for supported switches, helpers, numbers/texts, selects, buttons, light brightness, fan percentage and cover position. Keep sensors and attributes read-only.
- Material Design package 1.1.0 requires Studio 0.1.292. Health/version response now matches the app package.

## 0.1.291

- Strg+C, Strg+X und Strg+V kopieren, schneiden aus und fügen ausgewählte Widgets ein, auch bei Mehrfachauswahl. Dieselbe interne Widget-Zwischenablage wie bei Toolbar und Kontextmenü; Rückgängig bleibt verfügbar.
- Ctrl/Cmd+C, X and V use the shared widget clipboard, including multiple selection. Text editing, open dialogs, runtime and held keys do not trigger widget clipboard actions.

## 0.1.290

- Entf löscht ausgewählte Widgets über denselben Löschdialog wie der Papierkorb, einschließlich Mehrfachauswahl und Rückgängig. Die bestehende freiwillige Unterdrückung der Abfrage gilt auch hier.
- Delete uses the existing confirmation dialog for selected widgets, including multiple selection and undo. Text editing, open dialogs, held keys and runtime do not trigger widget deletion.

## 0.1.289

- Der Speichern-Button zeigt laufendes Speichern orange, erfolgreiche Speicherung kurz grün und Fehler kurz rot. Danach gilt wieder die normale Farbe, auch bei Autospeichern.
- Save button feedback shows pending requests in amber and briefly shows success in green or failure in red; the original colour returns after 1.4 seconds.

## 0.1.288

- Widgetpakete heißen Industrie, Technic, Energy, Solar, Printer und Calendar +, ohne UGSo-Präfix. Bereits installierte Pakete und Katalogeinträge zeigen die neuen Namen; IDs und Widgetdefinitionen bleiben kompatibel.
- Widget package display names omit the UGSo prefix. Existing installations, package updates and catalogue entries retain their technical IDs and widget contracts.

## 0.1.287

- Alle Widgets erhalten direkt unter der Überschrift im WIDGET-Reiter die Checkbox „In Runtime verstecken“. Die Einstellung wird im Projekt gespeichert; Editor und Datenfluss bleiben aktiv.
- Every widget exposes a saved “Hide in runtime” checkbox at the top of its WIDGET properties. Editor visibility and data flow remain active.

## 0.1.286

- Expliziter Z-Index −100 oder kleiner blendet jetzt alle Widgettypen in der Runtime aus. Im Editor bleiben sie bearbeitbar. Berechnungen und Datenfluss werden dadurch nicht deaktiviert.
- Explicit z-index −100 or below now hides every widget type in runtime while retaining editor visibility, calculations and data flow.

## 0.1.285

- Linienpunkte: 6 px Bewegungsschwelle gegen versehentliches Ziehen, Zwischenpunkte ohne Sprung zur Mausposition und eigener Abbruchbehandlung. Punkt-Griffe lösen keinen Gruppen-Drag aus. Angedockte Linien lassen sich nur mit Alt als Ganzes ziehen; einzelne Anschlüsse weiterhin gezielt mit Strg lösen.
- SVG-Linien mit explizitem Z-Index −100 oder kleiner werden nur in der Runtime ausgeblendet. Ihr Datenfluss bleibt erhalten, etwa von Number zu Math. Im Editor bleiben sie bearbeitbar.
- Line point drags use a 6 px threshold and retain the pointer offset. Handles do not trigger group movement. Moving a docked line as a whole requires Alt. Runtime hides SVG lines at explicit z-index −100 or below while retaining their data flow and editor visibility.

## 0.1.284

- Vertikale SVG-Line/Wert-Verbindung: Rechtwinklige Linien laufen zuerst senkrecht vom Start und biegen erst auf Zielhöhe nach rechts oder links ab. Die Checkbox ist auch bei angedockten Linien verfügbar, ohne deren Anschlüsse zu verändern. Manuelle Zwischenpunkte bleiben erhalten.
- Vertical orthogonal SVG/value connections leave the start vertically and turn left or right at the target height. The checkbox remains available for docked lines without changing their bindings. Manual route points are preserved.

## 0.1.283

- SVG-Line und Wert-Verbindung: Unter Linie schaltet die Checkbox „Vertikale Startposition“ eine freie Linie senkrecht; ohne Haken waagerecht. Linienpunkte werden mitgedreht, bestehende Andockverbindungen bleiben erhalten. Die Option ist bei angedockten Linien deaktiviert.
- SVG lines and value connections gain a vertical starting position checkbox in Line settings. Unchecked means horizontal. Free line points rotate together; docked connections are preserved and disable the option.

## 0.1.282

- SVG-Line übernimmt Tempo und Richtung direkt vom aktiven Gauge/Poti- oder Linear-Ausgang, ohne zusätzliche Home-Assistant-Entität. Null und fehlende Werte stoppen die Animation. Der gemeinsame Poti-/LineBox-Teiler steuert die Geschwindigkeit; automatische Teiler halten bewusst eine konstante Zielgeschwindigkeit. Wert-Verbindungen bleiben reine Datenleitungen.
- SVG lines use active industrial rotary/linear output values for animation speed and direction without a separate Home Assistant entity. Zero/unavailable values stop animation. The shared rotary/LineBox divisor controls speed; automatic divisors deliberately maintain a constant target speed.

## 0.1.281

- SVG Linie: Wert-Koppelpunkte lassen sich ausschließlich auf dem sichtbaren Linienverlauf verschieben. Auch Kurven und gerundete Pfade werden berücksichtigt; die Linie wird dabei nicht geknickt. Bestehende oder manuell versetzte Wertpunkte werden auf den Pfad gesetzt. Anzeigeverbindungen folgen dem Punkt.
- SVG line value output points are constrained to the actual rendered path without bending it, including curves and rounded routes. Existing off-path points are projected back onto the line.

## 0.1.280

- UGSo Solar 0.1.3: Solo-Wechselrichter mit sieben getrennt konfigurierbaren Linienpunkten an der Unterkante, einschließlich Mitte und beiden Ecken. Je zwei weitere Punkte links/rechts der Mitte. Pro Punkt Aus/Eingang/Ausgang und Wertzuordnung; neue Punkte zunächst aus. Bestehende Anschlüsse bleiben erhalten.
- Standalone inverter adds six bottom line ports for seven bottom positions in total. Each supports independent input/output roles and value assignment; new ports start disabled.

## 0.1.279

- UGSo Solar 0.1.2: Batterie-Linienpunkte wahlweise an der Widgetkante oder an der unteren Gehäusenaht, links/rechts getrennt einstellbar. Eigene Schriftfarben für Leistung, Temperatur und SoC. Kopfteil mit vier optischen Solarpanel-Eingängen (je zwei links/rechts); oberer Linienpunkt sowie Wertanzeigen und deren Eigenschaftsgruppen entfallen. Solo-Wechselrichter unverändert.
- Solar battery line ports can move to the enclosure seam; each reading has its own color. The stack head adds four dedicated PV inputs instead of the top line port.

## 0.1.278

- UGSo Solar 0.1.1: Solarpanel als eigene SVG-Grafik mit Standrohr und Fuß, wie Vorlage oder gespiegelt. Eingangsentität für Leistung mit Entitätsauswahl; optionaler Textwert ohne Rahmen. Ein Ausgang für SVG-Linien, wahlweise am Standrohr knapp über dem Fuß oder an der linken/rechten Widgetkante. Bestehende Verbindungen folgen der umgestellten Position.
- UGSo Solar adds a solar panel with pole and base, a power entity and an output selectable at the pole or either widget edge. Connected SVG lines follow position changes. Includes standard CSS settings.

## 0.1.277

- SVG Linie: Wert-Koppelpunkte bleiben frei verschiebbar, beeinflussen aber weder Pfadart noch Linienverlauf. Nur Zwischen- und Sammelpunkte bilden Knicke. Verbundene Anzeigeleitungen folgen der neuen Punktposition nach dem Verschieben.
- SVG Line value output points can move freely without changing the main line path or routing mode. Connected display branches follow the moved point.

## 0.1.276

- UGSo Solar 0.1.0: eigenständiges Set mit Stapel-Kopfteil, einzeln wiederverwendbarem Akkupack und kleinerem Solo-Wechselrichter. Originale neutrale SVGs ohne Logos. Mittige Gehäusekoppelpunkte erlauben bündige Stapel aus 1–6 Akkus; Kopfteilgrafik unten bündig, Batterie oben/unten bündig.
- Drei Entitätswerte (W, °C, SoC %) mit einzeln ausblendbaren Textanzeigen ohne Rahmen ab der ersten Drittellinie. Optionale einstellbare Richtungssymbole für Leistung. Pro Linienpunkt frei wählbar: Aus/Eingang/Ausgang und Wertzuordnung. Datenfluss bleibt bei ausgeblendeter Anzeige aktiv. Alle Standard-CSS-Gruppen vorhanden.
- UGSo Solar adds stack inverter head, reusable battery and a smaller standalone inverter, center housing snap points, three independently hidden plain-text readings, configurable power direction symbols and selectable line input/output roles. Includes all standard CSS groups.

## 0.1.275

- SVG Linie: dritter Punkttyp Wert-Koppelpunkt, im Editor als Oktagon mit eigener Einstellungsfarbe. Gibt den Linienwert an Number/String weiter; Punkt und abgehende Verbindung bleiben in der Runtime unsichtbar. Reiner Ausgang, unabhängig von normalen Sammelpunkten.
- SVG Line: value output points forward line values through runtime-hidden connections. Editor-only octagonal markers have a separate configurable color.

## 0.1.274

- Basic Number und String: eigenständiger Eingangspunkt unter Datenfluss mit Aktivierung und Oben/Unten/Rechts/Links wie beim Ausgang. Standard links, unabhängig von allgemeinen Andockpunkten. Beim Versetzen folgen eingehende Verbindungen dem Punkt; Werteübernahme und Weitergabe funktionieren in Editor und Runtime.
- Basic Number and String add independent input points with the same four side choices as outputs. Incoming connections follow input position changes; data reception and forwarding remain active in editor and runtime.

## 0.1.273

- Printer: Auswahl „Stil → Patronen / Balken“ ersetzt Tintenpatrone/Toner. Balken zeigt je Patrone Beschriftung, horizontalen farbigen Füllstand und Prozentwert. Unbekannte Werte und Warnschwelle bleiben erhalten; frühere Toner-Auswahl wird als Balken übernommen. Printer-Paket 0.1.1.
- Printer: Style now selects Cartridges or Bars. Horizontal bars retain per-supply colors, unknown states and low-level warnings. Legacy toner selection maps to bars. Printer package 0.1.1.
## 0.1.272

- Überflüssige Widgets-Schaltfläche aus der oberen Leiste entfernt. Die Widget-Palette bleibt direkt erreichbar.
- Removed the redundant Widgets toolbar button. The widget palette remains directly accessible.

## 0.1.271

- Alle Widgets erhalten zentral die vollständigen CSS-Gruppen. Industrial bleibt bei seinen eigenen Gehäuse-Einstellungen. Fehlende optionale Gruppen werden deaktiviert ergänzt; vorhandene Gruppen und deren Einstellungen bleiben erhalten.
- All widgets now expose complete standard CSS groups, except Industrial, which retains its housing controls. Missing optional groups start disabled; existing groups and settings are preserved.

## 0.1.270

- Calendar +: gemeinsamer Kachel-Eckenradius (0 = eckig, Standard 10 px). Kalender und Drucker erhalten die fehlenden CSS-Gruppen für Font/Text, Hintergrund, Ränder sowie Schatten/Abstand. Optionale Gruppen sind zunächst deaktiviert; aktivierte CSS-Werte gestalten die sichtbare Karte statt einer verdeckten Fläche dahinter. Kachelradius und äußerer CSS-Radius bleiben getrennt.
- Calendar + adds a tile corner radius. Calendar and Printer expose optional shared CSS font/text, background, border, shadow/spacing groups, applied to the actual card surface. Existing appearance stays unchanged until a group is enabled.

## 0.1.269

- Calendar +: getrennte Schriftgrößen oben/unten in den Kacheleinstellungen (0 = automatische Vorgabe je Kachelgröße). Der farbige Kopf passt sich mit Innenabstand an, bleibt höchstens ein Drittel der Kachelhöhe hoch; Schrift wird bei Platzmangel begrenzt. Gleiches Verhalten in Liste und Detail-Popup, ohne Paket-Neuinstallation.
- Calendar + adds independent top/bottom date-tile font sizes. The colored header adapts up to one third of the tile height; rendered fonts are constrained to available space. Zero preserves automatic size defaults.

## 0.1.268

- Calendar +: „Farben“ heißt „Kacheleinstellungen“. Vierte Kachelgröße „Sehr klein“ mit 36 × 44 px und weiterhin mindestens 12/24 px Text. Automatische Aktualisierung (60 s) abschaltbar; beim Runtime-Seitenaufruf werden Kalender und Termine frisch geladen. Andere Live-Widgets bauen den unveränderten Kalender nicht mehr neu auf; Popup und Scrollposition bleiben erhalten.
- Calendar + adds extra-small tiles and optional automatic refresh. Runtime page entry fetches fresh data; unrelated live updates preserve the calendar DOM, popup and scroll position.

## 0.1.267

- Kalender ohne Datenfluss- und Anschluss-Einstellungen. / Calendar properties omit data-flow and connection settings.

- UGSo Calendar +: Kalender-Sichtbarkeit als Checkbox rechts oben; Kalendernamen bleiben lesbar. Drei feste Kachelgrößen: 44 × 52, 58 × 64 (Standard), 76 × 82 px. Auch kleine Kacheln verwenden mindestens 12 px Kopftext und 24 px Tagesziffern. Gilt ebenfalls für vorhandene Pakete 0.1.0; Paket 0.1.1 enthält die aktualisierte Anleitung bei unverändertem Paketvertrag.
- Calendar visibility uses a top-right checkbox. Date tiles offer small/medium/large sizes with readable minimum text sizes, in both list and popup. Existing 0.1.0 installations receive the setting through the updated host.

## 0.1.266

- Neues externes Widgetset UGSo Calendar +, inspiriert von xBourner/calendar-card-plus (MIT): automatische Erkennung aller Home-Assistant-Kalender, standardmäßig alle eingeblendet, individuelle Farben und Hintergründe, Tages-/Kalendergruppen, kompakte oder ausgeklappte Terminliste und Detail-Popup. Automatische DE/EN-Sprache; Termine werden ausschließlich gelesen.
- New external UGSo Calendar + set: automatic discovery of all Home Assistant calendars, enabled by default, per-calendar colors/backgrounds, day/calendar grouping, compact/expanded event list and details popup. Automatic DE/EN language; read-only calendar access. Original project attribution is included.

## 0.1.265

- Autosave erholt sich nach Speicherfehlern: Wiederholung nach fünf Sekunden statt dauerhaftem Anhalten bis zur nächsten Änderung. Speicheranfragen werden nach 15 Sekunden abgebrochen und geben die Speichersperre frei. Änderungen während einer laufenden Anfrage bleiben für die nächste Speicherung erhalten; manuelles Speichern wartet bei Bedarf auf die laufende Anfrage. Zwei-Sekunden-Autosave mit Verschieben und Verbindungsfehlern im Browser geprüft.
- Autosave retries failed saves after five seconds and releases stuck requests after a 15-second timeout. Changes during pending requests remain eligible for saving; manual save waits for an ongoing request. Browser coverage includes two-second drag autosave, transient failure and hung requests.

## 0.1.264

- Runtime und Neuer Tab speichern vor dem Öffnen das aktuelle Projekt, einschließlich zuletzt verschobener Widgets. Laufende Speichervorgänge werden abgewartet; bei Speicherfehler bleibt der Editor geöffnet. Allgemeiner Fix für alle Widgetsets.
- Runtime navigation and new-tab preview save the current project before loading, including recent widget positions. Pending saves are awaited; failed saves keep the editor open. Applies to every widget set.

## 0.1.263

- Automatische DE/EN-Sprache gemäß Studio für Status, Hinweise und Drucker-Eigenschaften; keine eigene Widget-Sprachauswahl. Benutzertexte und Entitätsmeldungen bleiben unverändert.
- UGSo Printer: Eigenschaften zeigen nur die gewählte Anzahl Patronen (1–6). Ausgeblendete Einstellungen bleiben gespeichert und erscheinen beim Erhöhen wieder.
- UGSo Printer properties now show only the selected cartridge count (1–6), preserving hidden cartridge settings for later reuse.

## 0.1.262

- Optionale Weboberfläche als Web-Link im Widget; URL manuell oder auto aus URL-Attributen der Statusentität, leer blendet den Link aus.
- Patronen- und Tonergrafiken wahlweise in voller oder halber Größe (Standard); Beschriftungen und Prozentwerte bleiben lesbar.
- UGSo Printer: Modellbezeichnung und Auswahl Standardgrafik/eigenes Bild. Bilddateien bis 2 MB werden im Projekt gespeichert; alternativ Bildpfad. Proportionale Darstellung und Rückfall auf Standardgrafik bei Ladefehler. Auch für bereits installierte Printer-Pakete.
- UGSo Printer: model label and standard/custom image selection with embedded uploads up to 2 MB or image URL. Aspect ratio preserved, standard artwork fallback on load failure. Existing packages receive these settings without reinstallation.

## 0.1.261

- Neues eigenständiges externes Set UGSo Printer 0.1.0: Status mit Druckanimation und 1–6 Patronen-/Tonergrafiken, automatisch gleichmäßig über die Breite verteilt. Entitätenauswahl, Name und Farbe je Patrone, Warnschwelle und optionale Statusmeldung, Leistung und Seitenzähler. Eigene SVG-Zeichnung; Verweis auf HA Printer Card von ADNPolymerase (MIT).
- Independent UGSo Printer 0.1.0 set: printing animation, 1–6 evenly spaced ink/toner cartridges, explicit entity selection, names/colors, low-supply warning and optional message/power/page sensors. Inspired by ADNPolymerase/ha-printer-card; original rendering, read-only integration.

## 0.1.260

- Heizungswidget verwendet die neue transparente Grafik mit höherem roten Anschluss und orangefarbenem Rücklauf mit Knick. Rücklauftemperatur mit Home-Assistant-Entitätsauswahl, Textfarbe und ausblendbarer Anzeige unter dem Rohr; separater Pfeil links im Rohr zeigt zum Kessel. Standard-Tankfüllstand rosa; individuelle Farben bleiben erhalten. Auch bestehende Widgets erhalten die Eigenschaften. Industrial 0.11.6 bewahrt die Paketverträge und ergänzt die Anleitung.
- Heating now uses the revised artwork and return temperature properties, including entity selection, optional display, text color and independent right-facing arrow. Pink default tank level, existing bindings and custom colors preserved. Available on existing widgets; Industrial 0.11.6 updates instructions without redefining contracts.

## 0.1.259

- Industrial 0.11.5 ersetzt das nicht aktualisierbare 0.11.4 und bewahrt die veröffentlichten Widgetverträge. Die Anzeige „Vorlauftemperatur“ wird im Studio dargestellt, ohne gespeicherte Gruppenschlüssel zu ändern. Lokales Paket 0.11.5 statt 0.11.4 installieren; Entitätsbindungen bleiben erhalten.
- Industrial 0.11.5 replaces the non-upgradeable 0.11.4 while preserving published widget contracts. Studio displays the supply temperature heading without changing persisted group keys. Install local package 0.11.5 instead; entity bindings are preserved.

## 0.1.258

- Heizungswidget: Beschriftung „Vorlauf“ statt „Heizkreis“, auch für Temperatur- und Pfeileinstellungen im Industrial-Paket 0.11.4. Bestehende Entitätsbindungen bleiben erhalten.
- Heating widget: supply temperature label and settings renamed from heating circuit to supply; existing entity bindings are preserved. Industrial 0.11.4.

## 0.1.257

- Löschen, Kopieren und Ausschneiden in der Toolbar aktualisieren ihren Aktivierungszustand direkt bei der Widgetauswahl, unabhängig vom Neuaufbau der Auswahlliste und Eigenschaften. Browserprüfung für einzelne und mehrere Widgets sowie alle Industrial-/Energy-Widgets.
- Toolbar delete, copy and cut states update immediately when widget selection changes, independently of rebuilding properties and the selection list. Browser coverage includes deletion, cancellation, undo and all Industrial/Energy widgets.

## 0.1.256

- Projektseiten als kompakte Tabs direkt über der Editorfläche. Aktive Seite hervorgehoben, in der Runtime ausgeblendete Seiten im Editor gestrichelt; viele Seiten scrollen horizontal. Pfeil links/rechts sowie Pos1/Ende wechseln die Seite. Seitenmenü und Tabs verwenden denselben Wechsel; Auswahl und offene Widget-Aktionen werden dabei zurückgesetzt, ungespeicherte Widgetänderungen bleiben im Projekt.
- Compact project-page tabs above the editor canvas, with keyboard navigation and horizontal scrolling. Runtime navigation stays in the existing page menu.

## 0.1.255

- Separates externes Paket **UGSo Energy 0.1.0** mit acht Widgets: Energiefluss, Verbrauch, Vergleich, lokale Zeitraumwahl, Autarkie, Batterie, Kosten und dynamische Strompreise. Eigenständige HA-Anpassung nach ioBroker.vis-2-widgets-energy; Originalquelle und MIT-Hinweis im Paket und in der Doku.
- Deklarativer Energy-Renderer, Entitätenauswahl und Attributabruf in Editor und Runtime. Begrenzter, ausschließlich lesender Recorder-Zugriff mit unbekannten Zuständen, Zähler-Resets und expliziten Einheiten/Multiplikatoren.
- Independent eight-widget Energy package with Home Assistant Recorder integration and upstream attribution. History retention limits availability; no automatic power integration or long-term statistics.

## 0.1.254

- Zirkulationspfeil am Heizungswidget zeigt nach unten zum Kessel. Die Abschaltoption bleibt erhalten.
- Heating circulation arrow points down toward the boiler; it can still be hidden.

## 0.1.253

- Heizungswidget verwendet die detaillierte transparente Vorlage statt der vereinfachten Zeichnung. Dynamische SVG-Anzeigen, Tankfüllstand und Pfeile werden im selben Bildkoordinatensystem skaliert und sitzen am zugehörigen Bauteil. Rasterformat 7:4, Standard 908×518 px bei 1 px Gehäuseabstand; bestehende 4:6/6:4-Widgets behalten Zellgröße und Bindungen. Industrial 0.11.3 ergänzt die Anleitung; das Studio-Update genügt für vorhandene Pakete.
- Heating uses the detailed reference artwork with live SVG overlays sharing its coordinate system, maintaining alignment on resize. The 7:4 layout preserves bindings and grid cell size when upgrading existing widgets.

## 0.1.252

- Heizungswidget im Querformat **6:4**: Kessel und Tank nebeneinander, freie Wasserleitungen, längere Tankskala und neu positionierte Anzeigen. Bestehende Hochformat-Widgets behalten Rasterzellengröße und Entitätsbindungen beim Wechsel. Mindestgröße 394×262 px, Standard 778×518 px bei 1 px Gehäuseabstand. Industrial 0.11.2 aktualisiert die Anleitung; das Host-Update genügt für vorhandene Pakete.
- Heating switches to a 6:4 landscape layout with side-by-side boiler and tank, clear water pipes and repositioned readings. Existing portrait projects retain their cell size and bindings.

## 0.1.251

- Industrial 0.11.1 ergänzt „Heizung – Kessel und Öltank“ mit vier Temperaturen, zwei Pumpen- und Brennerstatus, Störung, numerischem Tankfüllstand und einzeln abschaltbaren Wasser-/Öl-Flusspfeilen. Alle neun Entitäten besitzen eine Auswahl. SVG-Anzeigen sind dynamisch, unbekannte Werte bleiben sichtbar unbekannt. Rasterformat 4:6 mit additiven Gehäuseabständen. Die Paketdatei enthält die aktualisierte deutsche und englische Anleitung.
- Industrial 0.11.1 adds a read-only heating system with dynamic temperatures, Boolean statuses, fault indicator, tank level and independent water/oil arrows in a 4:6 grid layout, with updated instructions embedded in the package.

## 0.1.250

- Kipp- und Wippschalter öffnen jetzt über die drei Punkte an jeder Eingangs- und Ausgangsentität die Home-Assistant-Entitätenauswahl. Die Auswahl wird in das richtige Kanalfeld übernommen.
- Toggle and rocker switches now offer the Home Assistant entity picker for every channel's input and output entity field.

## 0.1.249

- Kipp- und Wippschalter bieten je Schalter die Schildbeschriftung „Benutzerdefiniert“ mit „Text bei AUS“ und „Text bei EIN“, etwa Kalt/Warm oder 1/2. Die Zustände und Signale bleiben boolesch. Lange Texte werden am Schild gekürzt; der Tooltip zeigt den vollständigen aktuellen Zustandstext.
- Toggle and rocker switches support independent custom OFF/ON legends per channel, while retaining Boolean states and outputs. Industrial package 0.10.3 updates the instructions.

## 0.1.248

- Alle Industrie-Widgets bieten unter „Gehäuse und Farben“ die Checkbox „Hintergrund anpassen“ und eine Gehäuse-Hintergrundfarbe. Ohne Haken bleibt der bisherige Standardverlauf erhalten; mit Haken ersetzt eine eigene Farbe den Gehäusehintergrund. Bildschirm-, Segment- und LED-Farben bleiben unabhängig.
- All Industrial widgets support an optional custom housing background color in editor and runtime. Disabled by default; the existing standard gradient and independent display colors remain intact. Industrial package 0.10.2 updates the instructions.

## 0.1.247

- Blindelement: „Abschnitte“ und „Abschnitte senkrecht“ erlauben jetzt je 1 bis 12, maximal 12:12 Rasterfelder. Zellgröße, Abstände und Skalierung bleiben erhalten. Industriepaket 0.10.1 aktualisiert die Anleitung; bestehende Widget-Definitionen bleiben unverändert.
- Blank panel supports one to twelve horizontal/vertical sections, up to 12:12 grid cells. Industrial 0.10.1 updates the instructions without changing published widget definitions.

## 0.1.246

- Industriepaket 0.10.0 ergänzt „Blindelement“ als leeres Hintergrundgehäuse. „Abschnitte“ und „Abschnitte senkrecht“ bieten je 1 bis 4 Rastereinheiten, maximal 4:4, mit den üblichen Zwischenabständen. Gehäuseandockpunkte, Schrauben, Rahmen und CSS sind einstellbar; andere Widgets können darüberliegen.
- Industrial 0.10.0 adds a blank housing panel with one to four horizontal/vertical sections (up to 4:4), grid-aware spacing, housing snap points and shared housing/CSS options. Its default background layer allows other widgets to sit above it.

## 0.1.245

- Industriepaket 0.9.0 ergänzt ein Wetterdisplay mit LCD-/LED-Optik, Pixelsymbolen, großer Temperatur sowie Luftfeuchtigkeit und Wind. Optionale Regenwahrscheinlichkeit und Tagesminimum/-maximum kommen aus der täglichen HA-Vorhersage. Einzelne Sensoren können jeden Messwert überschreiben; Einheiten bleiben erhalten, fehlende Werte erscheinen als Striche.
- Raster 2:4 mit 262×130 px bei 1 px Abstand, proportionale Größenänderung einschließlich Zwischenräumen. Ein/Aus-Entität oder oberer Eingang, Gehäuse, Schrauben, Rahmen und vier Gehäuse-Ecken. Beispieldaten sind ausdrücklich zuschaltbar und als DEMO markiert. Alle dreizehn bestehenden Definitionen bleiben unverändert.
- Industrial 0.9.0 adds a read-only LCD/LED weather panel with original pixel icons, weather entity data, optional daily forecast details and sensor overrides. Grid-aware sizing, units, missing values, power control and housing options are supported.

## 0.1.244

- Industriepaket 0.8.0 ergänzt eine Uhr mit Nixieröhren-, LED- oder LCD-Ansicht, HH:MM/HH:MM:SS, optional blinkenden Doppelpunkten und Browser-Ortszeit/UTC/Europe-Berlin. LED-/LCD-Farben sind einstellbar. Nixie nutzt eigene Glas-, Gitter- und Drahtgrafiken; keine fremde Vorlage wird verteilt.
- Größen passen zum Raster einschließlich Abständen; Nixie startet doppelt so hoch wie LED/LCD, Eingabe und Ziehen bleiben proportional. Moduswechsel erhält die relative Vergrößerung. Ein/Aus über Entität oder Eingang, Gehäuse, Schrauben und Rahmen. Der gemeinsame Sekundentakt aktualisiert nur die Uhranzeige und erhält den Eingabefokus.
- Industrial package 0.8.0 adds a Nixie/LED/LCD clock with selectable seconds, blinking colons, local/UTC/Berlin time, configurable LED/LCD colors, power binding and grid-aware proportional sizing. Original Nixie artwork; twelve published widget contracts are preserved.

## 0.1.243

- Industriepaket 0.7.0 ergänzt 7-Segment-LED sowie 16-Segment-LED/LCD mit 1–10 Stellen, Entität und optionalem Wert-/Ein/Aus-Eingang. Einheiten W/A/V untereinander, exklusiv wählbar oder aus; gemeinsame Farbe. Rasterbreiten 3/4 einschließlich Abständen, Gehäuse, Schrauben und Rahmen. Eigene SVG-Segmente statt einer nur privat nutzbaren Schrift.
- Industrial 0.7.0 adds seven-segment LED and sixteen-segment LED/LCD displays with 1–10 positions, entity/value inputs and separate power control. Exclusive W/A/V indicators share the segment color. Grid-aligned widths include gaps. Original SVG geometry requires no external font.

## 0.1.242

- Lesbare LCD-Größen: 16×2 mindestens 192×64 px, 20×4 mindestens 384×128 px. Bestehende kleinere Displays werden beim Laden angehoben. Blau und Gelb sind dunkler, die weißen Bildpunkte kräftiger. Paket 0.6.0 bleibt unverändert.
- LCDs use readable minimum dimensions: 16×2 at 192×64 px, 20×4 at 384×128 px. Smaller saved displays normalize on load. Darker blue/yellow backgrounds and stronger white dots improve contrast; package 0.6.0 is unchanged.

## 0.1.241

- Linear-Gauge aktualisiert nach Auswahl einer Eingangsentität sofort die Skalen-Einstellungen: Farbbalken und Farbbereiche sind verfügbar. Ohne Eingang bleibt der Schieberegler bei Strichskala. / Linear gauges immediately expose color-bar settings after choosing an input entity; unbound sliders retain ticks only.

## 0.1.240

- Industriepaket 0.6.0 ergänzt ein rein lesendes Zählwerk in den Rasterformaten 1:3/1:4 und 0,5:3/0,5:4. Feste Ganzzahl-/Nachkommastellen, rollende Ziffern, Komma oder Punkt, optionale führende Nullen und Minusplatz. Entität oder ein Eingangs-Koppelpunkt; Rasterabstände, Gehäuse, Schrauben und Rahmen bleiben einstellbar.
- Industrial package 0.6.0 adds normal/slim odometers with fixed digit counts, mechanical rolling animation, decimal separator, optional leading zeros and reserved sign. Slim digit height is half the normal height. Entity or input port; unavailable/overflow readings are explicit and no output is provided.

## 0.1.239

- Industriepaket 0.5.0 ergänzt Linear-Gauge / Schieberegler: normal H/B 1:2 bis 1:4, schmal 0,5:2 bis 0,5:4. Mit Eingang Dreieck und Strichskala oder Farbbalken; ohne Eingang rechteckiger Griff und ausschließlich Strichskala. Negative Skalen, Teilung, Farbbereiche, Einheiten, Wertanzeige, Gehäuse, Rahmen, Schrauben, Entitäten und Wert-Verbindungen wie beim Gauge/Poti.
- Industrial package 0.5.0 adds normal and slim linear gauges/sliders. Bound input uses a triangle with ticks or colored ranges; local sliders always use ticks and a rectangular handle. Typed dimensions and resizing retain the selected 2–4 grid-unit span. Existing housing, routing, value formatting and numeric output controls apply.
- Rasterbreiten berücksichtigen den Abstand zwischen Einzelwidgets wie bei Schalterblöcken: 130/196/262 px bei 64 px Raster und 1 px Abstand rundherum, auch für die schmale Ausführung. / Widths include individual-widget gaps: 130/196/262 px with 64 px cells and 1 px all-side spacing, including slim widgets.

## 0.1.238

- Industriepaket 0.4.0 ergänzt LCD 20×4 (192×64 px) und 16×2 (192×32 px): eigene 5×8-Punktmatrix-Schrift, Gelb/Weiß und Blau/Weiß, eine Entität je Zeile, Präfix, Einheiten und Nachkommastellen. Ein einzelner Ein/Aus-Eingang oder eine Entität steuert das Display; Gehäuse, Schrauben, Rahmen und Snappunkte bleiben einstellbar.
- Industrial package 0.4.0 adds 20×4 and 16×2 LCDs with an original 5×8 bitmap alphabet, yellow/white and blue/white modes, one entity per row, prefixes, units and decimal formatting. One power input or entity controls the read-only display; housing, screws, frame and snap points remain configurable.

## 0.1.237

- Wippschalter verwenden dieselbe Abstandsberechnung wie Kippschalter: 64/130/196/262 px bei 64 px Grundhöhe und 1 px Abstand rundherum. Mehrfachblöcke, Schaltermitten und E/A-Anschlüsse fluchten mit einzelnen Widgets. Eingabe und Ziehen berücksichtigen den eingestellten Abstand.
- Rocker switches use the same spacing calculation as toggle switches: 64/130/196/262 px for 64 px channels with 1 px all-side spacing. Banks, channel centers and E/A ports align with individual widgets. Width input and resizing include configured spacing.

## 0.1.236

- Kippschalter-Blöcke berücksichtigen den Gehäuseabstand zwischen Kanälen: bei 64 px und 1 px Abstand rundherum sind die Breiten 64/130/196/262 px. Schaltermitten und E/A-Anschlüsse fluchten mit einzelnen Widgets darunter. Eingabe und Ziehen berücksichtigen den Zuschlag. Wippschalter bleiben unverändert.
- Toggle banks include housing spacing between channels: 64 px channels with 1 px all-side spacing yield widths of 64/130/196/262 px. Channel centers and ports align with individual widgets below. Width input and resizing include the extra spacing. Rocker switches are unchanged.

## 0.1.235

- Industriepaket 0.3.0 ergänzt Wippschalter mit Farbauswahl je Kanal: Weiß/Grau, Rot, Schwarz und Grün mit den bereitgestellten transparenten PNGs. Alle Eigenschaften, 1–4 Kanäle, Entitäten, E/A-Koppelpunkte und Gehäuse-Snappunkte des Kippschalters bleiben verfügbar. Bestehende Paketdefinitionen bleiben erhalten.
- Industrial package 0.3.0 adds rocker switches with independent white/gray, red, black and green artwork per channel using the supplied transparent PNGs. All toggle switch settings, 1–4 channels, entities, signal ports and housing snap points remain available. Existing package definitions are preserved.

## 0.1.234

- Kippschalter zeigt im Editor E1–E4 oberhalb und A1–A4 unterhalb des jeweiligen Schalters. Sechs getrennte Gehäuse-Snappunkte (vier Ecken und links/rechts mittig) ergeben zusammen mit den Signalpunkten 8/10/12/14 mögliche Punkte für 1–4 Schalter. Alle Punkte bleiben einzeln aktivierbar; bestehende Verbindungs-IDs bleiben erhalten.
- Toggle switches show E1–E4 above and A1–A4 below each channel in the editor. Six separate housing snap points (four corners and left/right centers) provide 8/10/12/14 available points including signal ports for 1–4 switches. Points remain individually enabled; existing connection IDs are preserved.

## 0.1.233

- Industrie-Kippschalter verwendet die bereitgestellte transparente PNG-Grafik für Ein und Aus statt des CSS-Hebels. Die Zustände werden aus getrennten Bildbereichen dargestellt; LED, Schilder und Anschlüsse bleiben unverändert.
- Industrial toggle switches use the supplied transparent PNG for on/off states instead of the CSS lever. Separate image regions provide both states; LEDs, legends and ports retain their behavior.

## 0.1.232

- Industriepaket 0.2.0 ergänzt einen Kippschalter mit 1–4 unabhängigen Kanälen, metallischem Hebel, kleiner LED, Beschriftung und festen Schildern ON/OFF, 1/0 oder EIN/AUS. Je Kanal eigene Eingangs-/Ausgangsentitäten und separat aktivierbare Koppelpunkte; Ausgabe als Schaltbefehl oder boolescher Line-Wert. Größe 1:1 bis 4:1, mindestens 64 px je Schalter.
- Industrial package 0.2.0 adds 1–4 independent toggle switches with metallic levers, small LEDs, captions and fixed ON/OFF, 1/0 or EIN/AUS legends. Each channel supports separate input/output entities and signal ports. Aspect ratio follows channel count, with at least 64 px per switch.

## 0.1.231

- Schrauben aktivieren steht direkt unter Industriestyle. Schrauben sind standardmäßig aktiv und können separat abgeschaltet werden; erneutes Einschalten von Industriestyle aktiviert sie wieder.
- Enable screws appears directly below Industrial styling. Screws are enabled by default and can be disabled independently; turning Industrial styling back on enables them again.

## 0.1.230

- Checkbox korrigiert zu „Rahmenbreite anpassen“: ohne Haken gilt die bestehende 2-px-Breite, mit Haken die eigene Breite. Der eigene Wert bleibt beim Abschalten gespeichert; der Rahmen bleibt sichtbar.
- Corrects the checkbox to Customize frame width: unchecked uses the existing 2 px width; checked uses the custom width. The custom value is retained when disabled, and the frame remains visible.

## 0.1.229

- Gehäuse und Farben ergänzt Rahmen anzeigen, Rahmenfarbe und Rahmenstärke (1–16 px). Standard bleibt 2 px. Der Rahmen lässt sich unabhängig von Gehäuse und Schrauben ausschalten.
- Housing and colors adds Show frame, frame color and thickness (1–16 px), defaulting to 2 px. The frame can be hidden independently of the housing and screws.

## 0.1.228

- Gauge/Poti erhält den eigenen Eigenschaftenbereich Wertanzeige: Mitte oder tiefere untere Position, Schriftgröße in Pixeln und Schriftfarbe. Standard ist unten mit 12 px; die Schriftgröße bleibt beim Vergrößern des Widgets konstant.
- Gauge/Poti adds a dedicated Value display group: center or lower bottom position, font size in pixels and font color. The default is bottom with 12 px; font size stays constant when the widget is resized.

## 0.1.227

- Gauge/Poti zeigt Messwert und Einheit auch bei fehlerhaften Farbgrenzen oder Skalen an. Eine leere Einheit übernimmt die Home-Assistant-Einheit der Eingangsentity; Skalenwarnungen bleiben im Tooltip sichtbar.
- Gauge/Poti keeps readings and units visible when color thresholds or scales are invalid. An empty unit uses the input entity's Home Assistant unit; scale warnings remain in the tooltip.

## 0.1.226

- Gauge/Poti exposes a checked-by-default 1:1 aspect ratio option under Size. Typed and dragged dimensions stay equal while enabled, including the displayed property values. Disable it for independent width and height; minimum dimensions remain 64 px.
- Gauge/Poti bietet unter Größe die Checkbox „Verhältnis 1:1“. Eingabe und Ziehen koppeln beide Maße bei aktiviertem Haken; ohne Haken sind Breite und Höhe unabhängig.

## 0.1.225

- Output dock colors now also apply to Value Converter, LineBox and LineBox Math outputs, including occupied Math points. Input colors and port behavior remain unchanged.
- Die eingestellte Ausgangspunktfarbe gilt jetzt auch für Wert-Konverter, LineBox und LineBox Math; feste Math-Farben überdecken die Ausgangsfarbe nicht mehr.

## 0.1.224

- Industrial housing now respects the shared CSS corner radius.
- Settings adds a separate housing snap color. Industrial widgets expose four independently enabled corner snap points and one shared spacing value; dragging a single widget snaps adjacent housings with additive spacing.
- Industriegehäuse übernimmt CSS-Eckenradius. Neue Gehäuse-Snappunktfarbe und einzeln schaltbare Eckpunkte mit gemeinsamem Abstand; Signalpunkte bleiben getrennt. Automatische Verlegung von Signalanschlüssen folgt separat.

## 0.1.223

- New optional external Industrial set 0.1.0 with Gauge/Poti – 270°, negative ranges, tick scales or bounded color bands, triangular pointer, industrial housing, and runtime mouse/touch/keyboard control.
- Explicit entity or dataflow inputs select read-only gauge mode; missing live inputs never enable the rotary control. Numeric output entities and existing visible/invisible signal lines are supported.
- Neuer optionaler externer Industrie-Satz 0.1.0 mit Gauge/Poti, Strichskala oder Farbring und 2-px-Gehäuserand mit Schrauben. Neue Gehäuse-Andockregeln folgen separat.

## 0.1.222

- Use a gray editor canvas with anthracite grid lines in the light browser theme. Preserve the existing canvas background in the dark theme and brighten its grid lines slightly.
- Keep the canvas theme confined to the editor; saved page backgrounds, widget colors and runtime rendering remain unchanged.

## 0.1.221

- Follow the browser's light/dark preference automatically, including changes while Studio is open. Theme the toolbar, sidebars, dialogs, fields, menus and package notices with matching contrast and native controls.
- Preserve explicitly configured page and widget colors; the theme does not change saved project settings.

## 0.1.220

- Fix view field rendering and editing for page settings without a widget type, which previously caused the panel to abort before showing its sections.
- New pages open their view settings directly. Page settings have collapsible sections without group activation checkboxes; all page values are preserved on save, including values with disabled legacy group flags. Widget group switches remain available.

## 0.1.219

- Clicking a blocked basic switch now shows its entity and the reason in runtime: missing HA state, unavailable/non-switchable state or unsupported entity. Pending requests remain protected against duplicate clicks.

## 0.1.218

- Show failed Home Assistant switch requests as a visible runtime alert including the affected entity and API error, instead of only updating the hidden editor status. The next switch attempt clears the previous alert.

## 0.1.217

- Search the entity picker by friendly name, custom/original entity names, entity ID and device names. Multiple words can match across entity and device metadata (for example Licht Tv1); matching device groups expand while searching.

## 0.1.216

- Allow external package updates to replace widget preview icons while preserving defaults, property groups and renderer contracts. Supports the original MDI preview symbols in MaterialDesign 1.0.1.

## 0.1.215

- Support the external MaterialDesign 1.0.0 package with 49 widget entries: inputs and autocomplete, button variants, toggles, sliders/progress, value/card/icon, lists/tables/alerts, charts/calendar and local page layouts. Add compact/advanced properties, HA metadata fill and read-only Recorder history. Extend bounded declarations to 64 widgets, 40 groups and a 500 KB manifest; existing installed definitions remain unchanged.

## 0.1.214

- Add the external Material Design iFrame dialog renderer with validated HTTP/HTTPS sources, default sandbox, optional sandbox opt-out, scrolling and seamless frame options. Reuse compact/advanced dialog controls and boolean triggers without changing local page dialogs.

## 0.1.213

- Mark available widget/tool package updates with a green card border. Highlight only the Install button in blue for new compatible packages; installed packages return to the regular appearance after catalog refresh.

## 0.1.212

- Show a red mdi:alert icon before GitHub and its installation risk notice in both widget and tool package settings.

## 0.1.211

- Add the external Material Design page dialog renderer with compact/advanced property groups, button or boolean trigger, responsive fullscreen, local page embedding, header/footer styling, keyboard and outside-click close, and optional vibration/click feedback. Keep advanced settings when hiding their groups. Closing a switch/input_boolean-triggered dialog resets that entity; other state entities are read-only.

## 0.1.210

- Add the fixed, read-only material-color-schemes renderer for external Material Design packages. Preview 26 attributed palettes with Classic, Material 3 and project styles, page light/dark theme and scrolling. Add a saved project-wide Material Design style setting. Packages remain data-only; no ioBroker objects or code are executed.

## 0.1.209

- Remove duplicate Copy and Delete buttons from the widget selection popup. Existing toolbar actions and selection controls remain available.

## 0.1.208

- Highlight missing installation risk confirmation in red and scroll/focus it into view when Install is clicked. Clear the highlight when the checkbox is checked or the source changes, for both widget and tool catalog/GitHub installations.

## 0.1.207

- Reload the catalog and installed versions whenever widget or tool settings are opened. After uninstalling, show the refreshed catalog so removed packages can be installed again regardless of their original installation source. New approved packages appear on the next tab opening.
- Update the catalog compatibility check to the current Studio version.

## 0.1.206

- Keep compact Local / Catalog / GitHub source buttons visible while scrolling widget and tool settings. Use one scroll area per tab instead of nested scrolling package lists.

## 0.1.205

- Display catalog and locally installed widget/tool packages as two-column cards with a package icon, wrapped metadata and aligned actions. Use the installed package icon where available and a widget/tool icon otherwise.

## 0.1.204

- Add Local / Catalog / GitHub sources to widget and tool package settings, using the UGSo catalog with descriptions, licenses, minimum Studio versions, installed status and test-package notices.
- Require an explicit risk confirmation before external installation. Catalog downloads check SHA-256 and selected manifest ID/version; GitHub supports direct public package-file links. All files use the existing ZIP and manifest validators.
- Refresh widget definitions, palette and tool actions without closing settings or reloading the page. Allow explicit tool updates to a newer version; keep project data and Colorpicker favorites.
- Link standalone helper tools such as the Windows/Linux Packer to the catalog instead of importing executables into Studio.

## 0.1.203

- Complete Technic 1.6.0 with Status – List: up to ten HA status rows, numeric formatting, Boolean AND/OR inputs, ON/OFF colors/text, configurable value-column offset and left padding.
- Inherit CSS typography, preserve labels and exports, keep unknown values explicit and scroll overflowing rows. Published widget definitions remain unchanged.

## 0.1.202

- Add Thermostat – Temperature to Technic 1.5.0: target/actual temperature, humidity, actuator and cooling bindings, configurable 300-degree dial, bounds, step and colors. Fixed HA actions validate live capabilities and limits; dragging commits once and captions remain visible.
- Add read-only HA Recorder history for 24 hours or seven days with separate temperature/activity axes and configurable colors. Preserve prior package definitions and exported settings; batch attribute reads within the existing API limit.

## 0.1.201

- Add Clock – Date to Technic 1.4.0 with local browser time, 12/24-hour display, optional seconds, six date languages and configurable date ordering, separators, month/year formats and weekday.
- Support row/column layout, alignment, spacing, optional background, radius, padding and separate typography. A single host ticker updates text without redrawing other widgets; existing package definitions are preserved.

## 0.1.200

- Add Room – Overlay to external Technic 1.3.0: room name, alignment, padding and up to ten live numeric/Boolean status rows with AND/OR inputs.
- Open local Studio pages in persistent runtime popups or navigate to the target page; support size, fixed position, colors, borders, closing controls and timers. Guard recursive embedding; preserve captions and exports.

## 0.1.199

- Add Dimmer – Light to external Technic 1.2.0 with radial pointer control, keyboard range, center power button, caption placement, size and three colors.
- Bind HA light brightness (0–255 converted to percent) or a 0–100 input_number; support separate power bindings and optional power/brightness linking. Same-light linked actions use one fixed HA command.
- Validate availability and dimming capability before any action, suppress duplicate pending requests, preserve caption/error feedback across live updates and defer redraws during dragging.
- Preserve both prior widget definitions during package updates; extend DE/EN documentation.

## 0.1.198

- Extend the optional Technic set to 1.1.0 with Switch – Boolean: persistent caption, top/bottom placement, 16 original geometric icons, scale and ON/OFF colors.
- Support HA switch/light/input_boolean and numeric input_number 0/1 values. Unknown, unbound, read-only and editor controls never write; pending clicks are deduplicated and failures allow retry.
- Preserve Window – Wall during additive package updates. Update DE/EN installation and control documentation.

## 0.1.197

- Add optional UGSo Technic 1.0.0 with Window – Wall, inspired by Sefina-DS ioBroker Technic Widgets: configurable caption, handle side, SVG color/scale, contact/cover/mode bindings and individual inversions.
- Add a runtime control dialog with position slider, quick positions and mode toggle. Cover writes use a fixed set_cover_position command and verify availability and SET_POSITION capability; the optional mode uses an input_boolean/switch helper.
- Keep unknown/unbound live values unknown, provide editor-only previews and a read-only option, and preserve settings in widget/project exports.
- Allow bounded inert LICENSE.txt and README.md package files; include MIT licenses and attribution. Document installation and HA mapping in German and English.

## 0.1.196

- Show ten compact entries in the widget selector before scrolling; keep selection and editing actions outside the scrolling list.
- Limit the menu to the available viewport on smaller screens.

## 0.1.195

- Keep Universal Element captions across clicks: empty state texts inherit the default text or configured title, including separate buttons.
- Keep Checkbox and Switch captions when one state text is empty; use the other configured text or title. Explicit nonempty state texts still change normally; entirely empty captions stay hidden.
- Audit widget caption paths and run the complete frontend regression suite; update the stale Universal Element name assertion.

## 0.1.194

- Add General Heating Parameters to optional Weather and Heating package 1.7.0 with eight independent HA bindings, optional chosen-room display, preview states, read-only and no-card options.
- Control available input_boolean/switch entities in runtime through the existing bounded switch API; sensors remain read-only and unknown/unbound states never become false preview values.
- Preserve all seven existing package definitions and export every configured binding and display option.

## 0.1.193

- Add Inform My Landlord to optional Weather and Heating package 1.6.0 with message type, explicit HA notify action/entity, message heading, priority and runtime message form.
- Submit only on deliberate runtime send; preserve drafts across state redraws, reject empty messages and duplicate pending submissions, and distinguish HA acceptance from delivery.
- Keep message drafts out of project exports and logs; preserve all six existing package widgets and provide no-card display.

## 0.1.192

- Add Window Status Overview to optional Weather and Heating package 1.5.0 with JSON room list and optional open-room count state/attribute bindings.
- Support headline/status colors, distinct open/closed room-name and change colors, room backgrounds, no-card display and legacy icon-state inference without loading ioBroker assets.
- Preserve unknown states/counts and all existing widget definitions; assign open/closed colors according to their labels.

## 0.1.191

- Add METEORED Weather Widget to optional Weather and Heating package 1.4.0 with widget ID, no-card display and optional hourly reload.
- Load the fixed Meteored provider loader in a sandboxed runtime iframe; keep the editor as a configuration preview and retain frames/timers across runtime redraws.
- Preserve all four existing widget definitions and export settings through the declarative package contract.

## 0.1.190

- Add Heating Rooms Overview to optional Weather and Heating package 1.3.0, preserving all three existing widget definitions.
- Display a read-only HTML room table from an HA state or attribute, with unbound preview, headline color and no-card option.
- Extend declarative API 0.2 with the host-rendered room-table kind; rebuild passive table elements and selected styles without scripts, handlers or external resources.

## 0.1.189

- Add Weather Widget to optional Weather and Heating package 1.2.0: daily/hourly HA forecasts, JSON state/attribute sources and up to 24 individually bound samples.
- Support temperature min/max, rain, cloud/sun fraction and rain probability with independent visibility, colors, axes and separate panels; preserve units and missing readings.
- Read weather.get_forecasts through a bounded host endpoint; cache browser results for five minutes and retain existing package definitions during additive updates.

## 0.1.188

- Extend the optional Weather and Heating package to 1.1.0 with Two Weeks Bar Chart: fourteen daily HA state bindings, explicit preview/live selection, weekday pairs, units, decimals, colors and left/right Y axis.
- Permit higher-version additive widget-package updates only when existing widget definitions and package identity remain unchanged; save validated updates atomically without modifying projects.

## 0.1.187

- Automatically assign unused, separated palette colors to external widget sets; preserve assignments in this browser across reloads, removal and reinstallation. Keep Basic and built-in set colors unchanged.
- Add the optional Weather and Heating widget package, initially containing General Chart with up to ten JSON series, line/bar plots, independent left/right axes, units, difference calculation and configurable time/category labels.
- Extend declarative widget-package API 0.2 with the trusted host chart renderer; retain API 0.1 text packages and reject executable package code.
- Include a reproducible package builder and validated ugso.weather-heating.wg installer. This set is available only after installation; other upstream weather/heating widgets are not included yet.

## 0.1.186

- Add an independent Gauges palette set with Color, Water, Battery, Arc, Compass, Linear, Radial, Rings, Tank and Thermometer instruments inspired by ioBroker.vis-2-widgets-gauges.
- Support read-only Home Assistant states, previews, numeric ranges, threshold colors, scales, targets, battery charging, compass speed, up to eight separately bound rings and optional liquid waves respecting reduced motion.
- Preserve instrument settings in existing JSON project and widget exports; no ioBroker installation or external rendering library is required.

## 0.1.185

- Make palette selection boxes flatter: 34 px minimum height instead of 42 px, with 32 x 26 px previews and proportionally smaller icons.
- Preserve set colors and readable labels while fitting more entries in every widget set.
- Use the standard mdi:view-dashboard icon for Dashboard in widget in the palette.

## 0.1.184

- Color Interactive palette entries olive green, Special blue and Data Flow violet while preserving the Basic palette.
- Assign additional installed widget sets their own palette color and retain readable white labels, hover and keyboard focus states.

## 0.1.183

- Remove docking points and data-flow controls from Horizontal line and Vertical line; ignore and clear legacy connector settings.
- Make separator snapping explicitly opt-in for new lines. Preserve enabled snapping in existing projects and connect at any position along perpendicular separators without fixed docking points.

## 0.1.182

- Add Dropdown with HA select/input_select options, custom value/text pairs, read-only display and ordered background conditions.
- Add neutral CSS Dropdown styling with title padding, independent menu/widget shadows and cycle-safe inheritance. Preserve all fields and references in exports and copies.
- Validate HA select writes against current options; keep unsupported or unavailable entities and editor previews non-writing. Include keyboard operation and illustrated DE/EN documentation.

## 0.1.181

- Add Radial Slider with configurable domain, steps, clockwise start/end angles, pointer and keyboard controls, centered value/label and read-only display.
- Provide three neutral CSS groups; inherit track/thumb styling independently and retain references when cloning. Keep active pointer gestures stable during HA refreshes.
- Reuse numeric helper writes, support cancelled drags without writes and include all settings in exports and illustrated DE/EN documentation.

## 0.1.180

- Add Interactive Switch with configurable false/true pairs, state labels and four label positions; reuse compatible HA switch/helper writes.
- Provide neutral track/thumb CSS groups with independent inheritance, state colors, sizing, rounding and state-specific shadows; remap references when cloning widgets.
- Keep editor and unsupported/unavailable HA sources non-writing; include complete exported settings and bilingual illustrated documentation.

## 0.1.179

- Add Interactive Value List with manual or HA state text, literal separators including newline/tab escapes, optional trimming and empty entries.
- Provide eight bullet types, custom characters, bullet colors, spacing and padding; keep text plain and wrap long entries inside a scrollable list.
- Save/export every setting and add illustrated German and English documentation. Existing Basic ValueList widgets remain available.

## 0.1.178

- Add Marquee with static text or HA state, left/right direction, constant pixel speed, copies, spacing and hover pause.
- Keep animation progress during state refreshes, fill short-text loops automatically, and respect reduced motion. Editor previews remain static.
- Include all settings in project/package exports and document the widget in German and English.

## 0.1.177

- Add Interactive Table with JSON state/attribute sources, column formats and arithmetic formulas, sorting, filters, pagination, sticky headers and row color conditions.
- Provide four neutral CSS Table groups with independent inheritance, borders, corner radii and shadows; retain the Basic Table.
- Return only explicitly requested HA attributes and keep all table interaction read only. Add bilingual illustrated documentation.

## 0.1.176

- Add a separate Interactive Slider with horizontal/vertical orientation, title/unit, value labels, interval/custom marks and read-only display.
- Provide neutral track/thumb CSS groups with independent inheritance, colors, sizing, rounding and shadows; zero thumb size hides the thumb.
- Reuse numeric helper writes, keep editor and sensor displays non-writing, and document the widget in German and English.

## 0.1.175

- Add Checkbox under Interactive with custom value pairs, state labels, four label positions and neutral CSS styling with inheritance.
- Reuse existing HA switch and helper writes; keep unsupported/unavailable entities read only and editor previews non-writing.
- Record the planned Calendar JSON integration: event count as state and complete event list in an events attribute.

## 0.1.174

- Add Event Calendar under Interactive with month, week, day, year and list views, multiple calendar sources, a legend and ordered title color rules.
- Read full date ranges from Home Assistant calendars and accept JSON event lists; no event writes. Bundle FullCalendar locally under its MIT license.
- Provide six neutral CSS Event Calendar groups, HEX colors and per-group inheritance. Keep CSS General required.

## 0.1.173

- Add Calendar under Interactive: ISO dates or millisecond timestamps, read-only mode, today highlighting, past/future restrictions, month/year navigation, Monday/Sunday and ISO/simple week numbers.
- Provide six neutral CSS Calendar groups with HEX colors, selected-day shadows and per-group inheritance from another calendar. Keep CSS General required.
- Write only to available matching input_text/input_number helpers; editor previews never write and unbound runtime selections stay local. Add optional migration hints and bilingual illustrated documentation.

## 0.1.172

- Add Horizontal line and Vertical line separator widgets with CSS thickness, HEX fill/border colors, border width and square, round or pointed ends.
- Snap perpendicular endpoints and T junctions within 8 page pixels when moving, resizing or editing geometry. Store the resulting coordinates in normal project/widget exports.
- Keep CSS General required and document both widgets and snapping limits in German and English.

## 0.1.171

- Remove the planned HTML Logout adaptation from the VIS widget special cases. The existing catalog remains at 52 widgets.
- Document its exclusion in German and English and clarify that Note can write to input_text helpers.

## 0.1.170

- Align Note fields, test-text precedence, 100 × 70 defaults, HEX background and the optional corner with the VIS2 reference.
- Support HA attributes for read-only notes and a runtime dialog that writes note text to available input_text helpers, respecting their length limit.
- Display Note strings literally, including the HTML editor fields, as in the reference. Keep CSS General required and document helper requirements in optional migration hints and bilingual docs.

## 0.1.169

- Align Border with the standard 100 × 70 frame, gray 1px border, visible overflow and title offsets -10/20; remove the extra vertical title translation.
- Render sanitized title HTML, with theme-aware title/header backgrounds and the six standard fields. Keep existing title colors compatible.
- Keep CSS General required and add optional migration hints plus bilingual documentation with Studio screenshots.

## 0.1.168

- Image 8 follows the standard indexed-image settings, with the highest index limited to 200 (Image [0] through Image [200]). Empty, disabled and invalid entries display no image.
- Read the selected HA index in the editor and runtime, with index 0 as the unbound default. Reuse Image sizing, native interactions and persistent refresh timers.
- Keep CSS General required, add optional migration hints and document the widget in German and English.

## 0.1.167

- Image exposes the standard source, stretch, refresh and native-interaction settings with 200 × 130 defaults. Only CSS General starts enabled.
- Unstretched images keep their aspect ratio at full width and clip excess height; stretched images fill the widget. Native interactions are opt-in in runtime and disabled while editing.
- Runtime retains unchanged images across redraws and keeps their refresh timers running during unrelated state changes. Wake-up and view-change refresh options remain explicit triggers.
- Add optional migration hints for Studio file paths, browser caching and image interactions, plus bilingual documentation with an original screenshot.

## 0.1.166

- Rename State Element to Universal Element, retaining the stored type and old search terms.
- Add default-state fallback, up to 20 conditional states with alternate HA entities, state copy/delete/reorder, separate buttons and custom false/true write values.
- Add click feedback and pass-through, text/content styling, live style inheritance, independent opacity and spacing, per-corner round/chamfer shapes, borders, shadows and custom polygons. Legacy styling remains compatible.
- Keep CSS General required; document the neutral sections in German and English with original Studio screenshots and optional HA migration hints.

## 0.1.165

- iFrame 8 follows the 600 × 320 reference defaults, with per-index URL and sandbox options and an inclusive highest index up to 20 (21 entries).
- Editor uses live entity indexes; runtime retains an unchanged frame across redraws and replaces it when the selected URL or sandbox changes. Disabled indexed groups take effect immediately in the editor.
- Only CSS General starts enabled. Bilingual documentation and optional migration hints explain indexing and refresh behavior.

## 0.1.164

- iFrame exposes the standard options under General with 600 × 320 defaults; only CSS General starts enabled.
- Runtime redraws retain unchanged iFrames instead of reloading their pages. Refresh timers, wake-up and view changes remain explicit reload triggers.
- Editor iFrames no longer intercept widget selection. Migration hints and bilingual documentation explain sandbox, refresh URLs and browser-dependent scrolling.

## 0.1.163

- SVG shape uses 100 × 100 defaults, localized shape choices, stroke widths 0–100 and separate width/height scales in 0.05 steps.
- Geometry follows the VIS2 reference, including the crossing star, upward arrow and unscaled line stroke. Invalid or oversized polygon strokes cannot produce negative radii.
- CSS General remains mandatory; other CSS groups start disabled. German and English documentation includes a new screenshot.

## 0.1.162

- Red Number follows VIS2 geometry (52 × 30), circle/pin rendering, three editable HTML fields and numeric singular/plural selection.
- Runtime hides zero or missing numeric values; the editor reads bound entities and retains an editable placeholder. Circle borders use 3px, color controls use HEX, optional CSS starts disabled.

## 0.1.161

- Bool SVG follows VIS2 defaults: 85 × 85 pixels, two editable star snippets, native SVG coordinates, read-only mode and opacity with a 20% visibility floor in the editor.
- Numeric SVG states and 0/1 switching support suitable Home Assistant helpers. Optional CSS groups start disabled; CSS General remains mandatory.

## 0.1.160

- View in widget 8 uses the HA entity as a read-only Studio page index in editor and runtime. Highest index 0..50 includes index zero; 1 creates two page slots. Empty, unavailable, fractional and out-of-range states show no selected page.
- New widgets start at 300x200 with only CSS General enabled. Optional migration hints explain index mapping and Studio page dependencies for future project exports.
- Stateful embedded pages remain mounted while their target is unchanged; target changes replace the frame. Missing pages and recursive embedding are rejected.

## 0.1.159

- Dashboard in widget always displays its HA dependency and external-runtime export limitation in the widget settings, independently of optional migration hints.
- Exporting widgets containing a dashboard, including dashboards in their own tab surfaces, shows the affected widgets and offers Export anyway or Cancel. Dashboard contents and browser authentication are not included in the JSON export.

## 0.1.158

- New Dashboard in widget under Special embeds HA dashboards at 32..800 by 32..640px. Dashboard selection reads Lovelace panel titles/paths; optional view and HA base URL support ingress and direct access.
- Runtime embeds use the normal HA browser session without storing tokens. Frames remain mounted during state refreshes; editor previews avoid loading interactive dashboards.
- View in widget remains a separate Studio page container with 300x200 defaults. Both widgets start with only CSS General enabled and optional migration hints.

## 0.1.157

- Input val supports numeric min/max, configurable auto-set delay (1000ms default), Enter submission and an optional confirmation button. Auto-set also works with withEnter; leaving the field alone no longer writes.
- Styled inputs use prefix as label and suffix as helper text; No style uses sanitized surrounding HTML. Numeric mode applies to read-only sensors too. New widgets use 150x70 and only CSS General enabled.
- Optional migration hints explain confirmation and display behavior; numeric writes reject empty, non-finite and out-of-range values.

## 0.1.156

- String supports HTML editors for prefix/suffix/test text, plain-text source values, editor-only test override and fixed 5..200px icon size (24px default). Size controls appear only with an icon.
- HA attribute selection maps VIS2 attribute datapoints such as friendly_name to the selected entity's attributes, including the output dock value. Missing sources show --.
- New String widgets start with empty fields, 100x30 size and only CSS General enabled. Optional migration hints explain attribute selection and preview semantics.

## 0.1.155

- Filter dropdown now offers separate dropdown/button variants, small dropdowns, optional title/autofocus, page-local runtime filters and multi-value entries. Editor widgets remain visible.
- Entry editing supports ordering, icons/images, HEX text and active text colors, optional alpha, clearing colors and a single default for single selection. Legacy RGB(A) colors remain compatible.
- Active button colors affect text instead of backgrounds. Dropdown options support icons and keyboard navigation. New widgets use 200x50, empty entries and CSS General enabled; other CSS groups start disabled.

## 0.1.154

- CSS General is required and always enabled for every registered widget, including future packages and projects with previously disabled groups. Geometry is retained during export.
- HTML navigation starts with empty markup, page selection, 200x130 size and other CSS groups disabled. Untargeted markup remains visible; legacy URLs and labels still render.
- Migration hints explain sanitized navigation markup and the unsupported VIS2 special-purpose subview field.

## 0.1.153

- New HTML widgets start with empty HTML, refresh disabled, 200x130 size and disabled CSS groups. HTML is displayed literally and refreshed consistently without a custom value placeholder.
- Optional migration hints explain sanitized markup, disabled embedded scripts/event handlers and the HTML rebuild interval versus HA state polling.

## 0.1.152

- Bar reversal changes its origin instead of complementing the numeric fill percentage. Vertical bars start at the top normally and at the bottom when reversed.
- Bar borders and VIS2's misleading transparency/shadow field now apply CSS border and box-shadow to the fill. Existing stored opacity is preserved.
- New bars default to blue, 0..100, 200x130 and disabled CSS groups. Optional migration hints explain read-only sensors, borders, shadows and reverse direction.

## 0.1.151

- HTML State now writes its configured fixed value on runtime click or keyboard activation, using compatible HA switch entities or number/text helpers. It does not toggle based on the current state.
- Optional click URLs are requested via browser GET instead of navigating away. Migration hints explain HA targets and browser/network constraints.
- New HTML State widgets have empty fields and disabled CSS groups. Previous state values are retained as the fixed-value fallback; HTML is displayed literally with sanitization.

## 0.1.150

- Added project-wide Show migration hints setting, enabled by default. Editor fields explain the required HA helper/switch target, JSON/index sources and unavailable extra write targets.
- Hints use compact 10px regular text, light red on dark backgrounds and dark red on light backgrounds. Display-only controls get read-only guidance; runtime contains no migration hints.

## 0.1.149

- Bool Select uses configurable true/false labels and 0/1 option values. It supports HA number/text helpers as well as switchable entities and reads numeric states correctly.
- New Bool Select widgets start with empty labels/HTML, autofocus disabled and all CSS groups disabled. Existing labels remain unchanged.

## 0.1.148

- Table hides underscore metadata, supports explicit column titles, widths and attributes, and renders sanitized HTML cells.
- Runtime event rows are deduplicated and replaced by `_id`; new-on-top applies to event rows instead of reversing the static table.
- Row selection and acknowledgment write to compatible HA helpers. `_detail` displays in the configured detail widget. New tables start with CSS disabled and no print button caption.

## 0.1.147

- New Bool Checkbox widgets start with all CSS groups disabled, empty HTML additions and autofocus disabled. Existing configurations remain unchanged.
- Documented prepended/appended HTML, runtime autofocus and Home Assistant checkbox controls in German and English.

## 0.1.146

- Bool HTML adds prepended/appended HTML and HTML-editor controls for false/true content. Existing contents remain compatible.
- New Bool HTML widgets start with empty HTML content and all CSS groups disabled. The widget remains read-only.

## 0.1.145

- ValueList HTML Style uses individual HTML/style entries from index zero through the configured count, including count zero. Preserves legacy list fallback values and supports Boolean indices.
- Shares editor-only test-index selection with ValueList HTML without changing runtime state; new widgets start with all CSS groups disabled.
- Adds CSS declaration guidance and safe per-entry font sizing, family, line height, text decoration and letter spacing. Plain `bold` is not a CSS declaration; use `font-weight: bold;`.

## 0.1.144

- ValueList HTML now offers a list-derived editor-only test-index dropdown and an explicit live/preview-state option. Runtime continues using the bound entity; selecting a test index does not modify its stored state.
- Preserves comma text, supports semicolon/newline entry separators and escaped semicolons (`§§`), and renders no entry for unavailable or out-of-range values.
- New ValueList HTML widgets start with all CSS groups disabled; existing group settings remain intact.

## 0.1.143

- New Data flow widgets start with CSS groups disabled; Value calculation also starts with its Display group disabled. Calculation and conversion controls remain enabled, and existing widgets retain their saved choices.
- New Value connections start without arrowheads at either end.

## 0.1.142

- Adds an independently switchable value output for ordinary widgets with top/bottom/right/left radio buttons. Output points are editor-only and use the separate Output point color in Studio settings.
- Keeps existing docking configurations and supports the new output in snapping, hidden value connections and numeric calculations; disabled outputs stop forwarding values.

## 0.1.141

- Adds the Data flow palette with Value converter, Value connection and Value calculation. Connections and calculations reuse SVG-Line/LineBox Math internally and start hidden in runtime; converters are always runtime-invisible.
- Adds a radio-button converter editor with live typed previews, numeric/text/switch conversions, on/off/true/false/1/0 normalization, unit recognition, explicit unit output, threshold, scaling and opt-in text fallback.
- Adds directed widget value output/input with active dock selection, one-source validation and cycle detection. Widgets with an entity or preview value can supply typed values, including unit metadata, without additional HA entities.

## 0.1.140

- Exposes all five shared CSS property groups for SVG LineBox Math, including general layout, font/text, background, borders and shadow/spacing.
- Honors configured corner radius, padding, result font size and text alignment instead of overriding them in the Math renderer.

## 0.1.139

- Allows independent SVG LineBox Math width and height from 32 px, including rectangular resizing and size-adaptive editor dock markers.
- Adds an optional icon with size/color controls, background/border/text colors, restricted inline CSS styling and optional result display. Calculations continue when results are hidden.

## 0.1.138

- Extends SVG LineBox Math to four independent calculations with per-calculation output lists (e.g. E,F;H), previews and optional internal result handoff to one input, disabled by default.
- Adds role, duplicate assignment and feedback validation. Internal handoff replaces external values at its target input; arithmetic errors affect the corresponding calculation and dependent results.
- Enlarges the calculation dialog with responsive layouts and preserves existing single-calculation projects as calculation 1 with their previous outputs.

## 0.1.137

- Adds SVG LineBox Math under Special: visible square, 16 clockwise ports A–P, green occupied/orange free markers in the editor, and perpendicular connection entry in editor and runtime.
- Adds a calculation dialog with port roles, size, arithmetic expressions, occupied-port averages and previews. Multiple lines sum per input; results flow to numeric widgets and downstream boxes without additional HA entities.
- Invalid inputs, division by zero and feedback cycles stop output and expose an error; formulas are parsed without executing JavaScript.

## 0.1.136

- Adds independent automatic animation divisors for numeric entities and LineBox outputs. Each has a target speed (default 1 cycle/s, adjustable 0.05–5); zero stops motion and negative values reverse it. Manual divisors remain stored.

## 0.1.135

- Separates editor names from visible captions for all registered widget types, including future packages. New captions start empty; old stock captions are removed once while custom captions remain editable.
- LineBox displays only its explicit caption instead of its technical editor name.

## 0.1.134

- Uses the supplied folder-up SVG for parent-folder navigation in the Files window.

## 0.1.133

- Adds case-insensitive file search across all studio subfolders with image previews and relative paths. File-type filters, selection and image insertion also work with search results.

## 0.1.132

- Moves all selected widgets together when dragging a selected widget, including pasted selections and selected connection lines with intermediate points. Relative spacing and existing attachments are retained; locked members block the move.
- Keeps multi-selection when clicking an already selected widget and records a shared drag as one undo operation.

## 0.1.131

- Keeps editor widgets, including selected widgets and high layers, behind the widget selection menu by isolating the stage stacking context.
- Adds Copy and Delete buttons directly to the selection menu. They act on the checked selection; deletion opens the existing confirmation dialog.

## 0.1.130

- Adds a widget deletion confirmation dialog listing the selected IDs, with Delete, Cancel and an optional five-minute suppression period. Escape cancels; cutting widgets retains its existing behavior and deletion remains undoable.

## 0.1.129

- Uses /local/studio/ paths for widget image selection and copied file paths.
- Disables signal images and extra controls for new widgets, alongside docking points. Previously configured optional behavior remains available; heading switches now control rendering and extra URL actions.
- Synchronizes individual and all-widget checkbox selections immediately with the editor selection.

## 0.1.128

- Restricts the Files browser to Home Assistant's /config/www/studio directory, creates it automatically when opened and explains how to create it manually if permissions prevent creation.

## 0.1.127

- Fixes left, center and right text alignment for Number and Red Number by aligning their flex content, including HTML additions, in editor and runtime views.

## 0.1.126

- Fixes LineBox inputs ignoring numeric widgets connected through lines without their own numeric animation entity. Explicit numeric line entities retain priority; otherwise connected numeric widgets provide values, including Number scaling.
- Supports internal LineBox chains with cycle guards and keeps zero as a valid value. Output helper protection also checks numeric source widgets for direct feedback.
- Adds entity/preview/docking-point value sources for Number, Red Number, Gauge and Bar. Enable the selected docking point to display the signed sum of valid connected line values without another HA helper; missing input displays --.

## 0.1.125

- Fixes Number HTML prefix and singular/plural suffix rendering for bound entities, including immediate local state updates. Formatting, factor and missing-value placeholders remain intact.
- Fixes Gauge singular/plural suffixes. Audits all 19 widget types exposing HTML additions in bound and unbound browser cases.

## 0.1.124

- Renders active Tabs contents directly from the open project instead of loading a separate iframe document. Switching tabs and editor previews no longer wait for project/network reloads.
- Clicking a tab's content area opens its editing surface; returning immediately shows unsaved edits. Existing project pages remain shared references with cycle guards.
- Runtime state polling includes active tab contents and their LineBox helper outputs; switching tabs requests their entity states immediately.

## 0.1.123

- Prevents the editor shell from flashing while embedded tab surfaces load. A tab frame stays hidden until its same-origin surface signals that project loading and initial rendering are complete.

## 0.1.122

- Adds a 0-90% inactive-tab dimming control in the main Tabs settings. It dims header backgrounds, text and icons while keeping the active header and tab content unchanged; existing widgets default to 0%.

## 0.1.121

- Adds separate active/inactive tab text colors in the main Tabs settings. Empty values preserve the existing Tab color; per-tab icon colors remain independent.

## 0.1.120

- Expands per-tab overflow X/Y choices to none, visible, hidden, scroll, auto, initial and inherit. None clears the explicit CSS override; existing tabs retain auto as their default.

## 0.1.119

- Adds an independent background color for each tab header, available in horizontal and vertical layouts. Existing tabs retain their transparent background and active marker.

## 0.1.118

- Shows the toolbar brand in three compact lines beside its logo, leaving more horizontal space for editor controls and Save.

## 0.1.117

- Highlights the return-to-Tabs editor button in turquoise with a compact three-line German/English label that stays within its toolbar tile.

## 0.1.116

- Adds an original Tabs widget with 1-20 horizontal/vertical tabs, standard/centered/full-width variants, per-tab titles, icons/images, icon colors/sizes and overflow settings.
- Each tab embeds an existing project page or an owned widget surface edited through Edit tab surface; owner dimensions define the common content size.
- Runtime renders only the active tab, remembers selection locally, and blocks cyclic page embedding. Tabs support grouping and independent copies including owned contents.
- Own surfaces do not support nested Tabs widgets yet. Existing pages are referenced and edited as shared pages.

## 0.1.115

- Editor context menus offer selection, grouping, ungrouping, group editing, clipboard actions and delete, with duplication, ordering, locking, history and import/export under More.
- Flat widget groups persist in project data, move together without changing relative offsets and can be edited individually. SVG connections cannot be grouped.
- Copies receive independent group identities; grouping and movement use the existing undo/redo history. Runtime does not show editor context menus or group outlines.

## 0.1.114

- Slider track and thumb have separate colors, sizes, rounding and configurable shadows (offset, blur, spread and CSS/RGBA color).
- Track fill supports normal, inverted and no active fill; it follows pointer input and incoming Home Assistant state updates in Chromium and Firefox.
- Existing slider scale and entity write behavior remain available; styling applies in editor and runtime.

## 0.1.113

- Colorpicker tabs share one measured content area so switching to Favorites preserves the dialog size.
- Favorites use two columns on larger screens and one column on narrow screens, with scrolling for longer lists.

## 0.1.112

- Colorpicker 1.2.0 stores a shared list of up to 15 favorites in add-on data, guarded by trusted Ingress identity and Home Assistant administrator membership.
- Add and delete operations are atomic; local browser favorites can be explicitly merged without replacing the shared list.
- Each favorite has matching SVG buttons for copying its HEX value and deleting it.

## 0.1.111

- Colorpicker 1.1.0 adds a separate Favorites tab with 15 locally persisted colors, individual removal and automatic compaction.
- Save favorite is separate from Copy, prevents duplicates and disables at capacity with a highlighted full-list message.

## 0.1.110

- Copy Colorpicker HEX values and names through a modal-local clipboard fallback when the browser Clipboard API is missing or denied, including HTTP/Ingress contexts.

## 0.1.109

- Add the installable UGSo Colorpicker tool: keyboard-accessible color wheel, brightness, HEX input, local color names, and copy output.
- Add the data-only color-picker action without project or Home Assistant capabilities; existing background tools retain their contract.

## 0.1.108

- Compact the page size toolbar: use Seite, B: and H:, five-character numeric fields, and a shorter Save button.

## 0.1.107

- Immediately synchronize sliders sharing a helper with another input widget or local helper update.
- Keep incoming Home Assistant values authoritative for bound sliders; unavailable values no longer fall back to a saved preview.
- Capture slider pointer release outside the control so dragging cannot block subsequent runtime updates.

## 0.1.106

- Place slider minimum/maximum labels above or below the track ends.
- Add evenly spaced intermediate scale marks (0 disables them), with optional numeric labels independent of the input step.

## 0.1.105

- Open the new-tab action through an explicit runtime URL under the Studio base path, preserving the project and page.
- Replace the new-tab arrow with a yellow play icon.

## 0.1.104

- Use the supplied SVG icons for Files, Settings, Projects, Entities, Pages, and Tools, including the runtime page menu.

## 0.1.103

- Use the supplied trash, duplicate, and clipboard SVG icons for widget Delete, Duplicate, and Paste, matching the toolbar color and size.

## 0.1.102

- Use the supplied diskette icon for Save.
- Add a new-tab runtime link for the current project and page, opening the Studio directly outside the Home Assistant panel frame.

## 0.1.101

- Rename the visible Linebox widget to SVG LineBox to clarify its relationship with SVG-Line. Existing saved `linebox` widget types and project data remain compatible; the former name remains searchable in the palette.

## 0.1.100

- Linebox can optionally show its signed output value above or below the junction circle. The label updates immediately with bound slider changes and can also be shown when the circle is hidden.

## 0.1.99

- Linebox now draws a configurable circle over joined SVG-Line ends at runtime, hiding the angular junction. Diameter, fill, border color, border width, and visibility can be set in Linebox properties.
- Linebox can optionally write its signed input sum to an `input_number` helper when the sum changes, while continuing its internal handoff to outgoing lines. Direct helper feedback to the same Linebox is rejected.

## 0.1.98

- Slider can optionally show its minimum and maximum. Bound slider changes immediately update Number and SVG-Line, including Linebox-driven flow, while the Home Assistant write completes.
- Runtime widgets with entity bindings now use live states consistently. Boolean controls and State Element write only to supported switch-like entities or helpers; unsupported bindings remain read-only. Date, indexed, image URL, and JSON table displays also use live states where configured.

## 0.1.97

- Slider writes its selected value to a bound Home Assistant `input_number` helper on release and reads the current helper state. Input val renders as a bordered input box and writes numeric or text entries to `input_number` or `input_text`, with its existing Auto-set and Enter options. Both remain local when unbound.

## 0.1.96

- The editor now refreshes Home Assistant states used by SVG-Line direction sources and Linebox inputs, so a numeric helper can drive and preview its connected lines before switching to runtime.

## 0.1.95

- Runtime pages now center only when they fit the viewport. Larger pages begin at the reachable top-left edge and scroll in both directions, so widgets no longer disappear beyond the left or top side.

## 0.1.94

- A Number widget bound to a Home Assistant entity now shows only the formatted current value, without its title, entity ID, unit or configured prefix/suffix. The editor refreshes bound Number states as well as the runtime; an unavailable value displays `--`. Unbound Number widgets retain their preview layout.

## 0.1.93

- At runtime, SVG-Lines docked to enabled Linebox input and output ports now meet at one invisible junction in the center of the Linebox. Editor docking positions and port roles remain unchanged; neutral or disabled ports do not join.

## 0.1.92

- Added Linebox to HA Grafik – Spezial: enabled docking points can be inputs, neutral, or outputs. Numeric SVG-Line inputs are summed with their direction sign, and selected outputs can drive another line's animation while preserving its colors and style. Linebox is visible only in the editor.
- Standardized the remaining German palette widget names to English: SVG-Line, Icon Toggle Button, Gauge and State Element. Stored widget types remain unchanged, and former German labels remain searchable.

## 0.1.91

- The docking-point properties now start with an "All points" checkbox that toggles all twelve anchors and shows a mixed state when only some are enabled. New widgets start with every anchor off, while previously active anchors in saved projects remain enabled.

## 0.1.90

- SVG connection animation can use one exclusive direction source: manual, numeric Home Assistant entity, or boolean Home Assistant entity. Numeric magnitude divided by a configurable divisor controls cycles per second; its sign controls direction, and zero or unavailable values stop the flow. Boolean states choose direction, with optional inversion. Arrowheads follow the resolved direction. Existing lines remain in manual mode.

## 0.1.89

- Local widget and tool package import accepts ZIP archives named `.wg` and `.tp` while retaining `.wg.zip` and `.tp.zip` compatibility. The first Packer core validates source folders and exports both new formats.

## 0.1.88

- Narrowed page-width and page-height inputs and the Save button in the editor toolbar.

## 0.1.87

- Editor and Runtime share one compact two-row toolbar column; Runtime is green. Widget packages continue to accept 1–30 widgets, while tool packages now require exactly one tool.

## 0.1.86

- Installed tools now appear as two-row icon actions in the editor toolbar and open their existing preview directly. The page-size preset and width/height controls are stacked in two compact rows to make room.

## 0.1.85

- Docking points start disabled on widgets. Their handles and snap targets appear only after the widget's docking-point group is explicitly enabled.

## 0.1.84

- The Settings dialog keeps the same size when switching between General, Widget packages and Tools; each tab scrolls within the fixed dialog area.

## 0.1.83

- Widget, tool and package images in local extension ZIPs may use validated SVG or PNG files. PNG framing, checksums, size and dimensions are checked before embedding. Studio action buttons retain SVG icons.

## 0.1.82

- Added data-only tool package API 0.1 and local `.tp.zip` installation in Settings → Tools. The first tool action previews and changes the current page background after confirmation; it uses the editor's undo history. Packages contain no executable code or Home Assistant access.

## 0.1.81

- Widget packages may include referenced SVG palette icons. Only restricted SVG geometry is accepted; other icon formats and active SVG content are rejected. Packages without icons use the built-in SVG text icon.

## 0.1.80

- Added widget package API 0.1: install local manifest-only `.wg.zip` files in Settings → Widget packages. Validated text widgets appear in the palette, editor properties and runtime. The package list shows version and license; removal is blocked while any project uses a package widget. GitHub installs, updates and executable extensions are not part of this initial contract.

## 0.1.79

- The settings dialog now has General, Widget packages and Tools tabs. Existing settings stay under General; the other tabs show compact empty package lists until package installation is implemented.

## 0.1.78

- The SVG connection line dialog calls its default option "Zwischenpunkt" (intermediate point) instead of "Klick". Newly created points receive a matching name in the selected UI language; existing saved point names remain unchanged.

## 0.1.77

- VIS2-inspired widget names in the palette now use the original English labels, including Bool SVG, Input val, Bool Checkbox, Bulb on/off, Border and Image. The interface language does not translate palette widget names; former labels remain searchable.
- New widgets use their palette label as the initial editor name. Existing saved widget names and content are unchanged.

## 0.1.76

- The existing numeric-value widget is listed as "Number" in the palette, separately from "Red Number", and can now be found by searching for "number" or the former name "Zahlenwert". Existing saved numeric widgets keep their type and settings.

## 0.1.75

- The widget palette now has a search field that filters widgets by name or type. Matching groups expand temporarily, while the previous accordion state returns when the search is cleared.

## 0.1.74

- The switch-control endpoint accepts only JSON requests, preventing cross-origin browser forms from submitting service actions.

## 0.1.73

- A Switch widget bound to a `switch`, `light` or `input_boolean` entity now sends `turn_on`/`turn_off` through the authenticated Home Assistant WebSocket service API. Its displayed state follows HA confirmation instead of changing only a local test value.
- Missing, unavailable or unsupported bound states disable the Switch control. Service errors are reported in the runtime; arbitrary service calls are not exposed through the app endpoint.

## 0.1.72

- The runtime reads only the Home Assistant states needed by the current page every five seconds, and refreshes on returning to the tab. Sensor, String, Red Number, Bar, Gauge and Bool HTML display widgets use these values without changing saved preview data.
- Visibility rules now fail closed while a bound state is missing. A state-read failure is shown in the runtime. Home Assistant write actions and the remaining widget types follow in separate increments.

## 0.1.71

- The editor and settings now use German when Home Assistant is set to German and English otherwise. Settings offer an Auto / German / English override stored in the local browser, independently of the shared project.
- Toolbar, dialogs, widget palette and property labels receive English translations; widget content and user-defined project names are preserved.

## 0.1.70

- Dragged line endpoints now snap to enabled collector points on other SVG lines; inactive points do not couple.
- A line coupled to a non-animated main line stops animating and displays that line's base color, including its arrowheads. Its own settings remain stored for when the coupling is removed.

## 0.1.69

- SVG connection lines now show a compact name tab near their start point in the editor. Selecting the tab opens the line properties; its edit button renames the line directly.

## 0.1.68

- Selecting an SVG connection now shows its editable properties on the first click; clicking the selected line again opens the point dialog.
- Connected lines can inherit the animation rhythm from their main line or an enabled collector while keeping their own colors and line styling.

## 0.1.67

- Keeps newly inserted palette widgets in the visible editor area and confirms the insertion in the status line.
- Removes the grab cursor from the full-page SVG connection container while retaining it on the draggable line.

## 0.1.66

- Fixes SVG connection lines with active non-pulse animations so selecting or dragging them no longer interrupts rendering before the properties panel updates.

## 0.1.65

- Replaces the single-widget finder with a VIS-2-style multi-widget dropdown supporting all, apply and clear actions with widget previews.
- Adds editor filtering from the selected widgets' enabled filter words, plus multi-widget cut, copy, paste, duplicate and delete actions.
- Adds a 50-step widget undo/redo history with toolbar counters and keyboard shortcuts.
- Gives every widget common Generell and Sichtbarkeit sections which are disabled by default; entity conditions work in runtime once Home Assistant states are available, while locked widgets cannot be moved or resized.

## 0.1.64

- Adds dedicated SVG icons for widget import and export based on the supplied artwork.
- Arranges layer, import/export and duplicate/delete actions as three paired columns with two rows.
- Moves all ten alignment actions into the top toolbar as two rows of five and frees the corresponding space above the editor canvas.

## 0.1.63

- Replaces the layer arrow glyphs with matching stacked-layer SVG icons.
- Uses a plus badge for moving the selected widget forward and a minus badge for moving it backward.
- Keeps disabled layer actions visually subdued while retaining their accessible labels and tooltips.

## 0.1.62

- Rebuilds the editor header as one VIS-2-inspired toolbar with icons or controls above their labels.
- Separates pages, widget operations, modes and project controls into compact visual groups without wrapping the toolbar into multiple rows.
- Preserves the corrected remaining-height workspace and its permanently accessible horizontal and vertical scrollbars.

## 0.1.61

- Reorganizes the editor toolbar into two compact, stable rows instead of squeezing every control into one line.
- Makes the workspace consume the actual remaining viewport height so its lower edge is no longer clipped by the toolbar.
- Keeps horizontal and vertical editor scrollbars permanently available and reserves their layout space on both axes.

## 0.1.60

- Changes the widget palette to an accordion so opening one widget group closes the other groups.
- Keeps every other widget-group heading visible in collapsed form below or above the open group.
- Opens the first widget group initially and preserves the active group while the editor rerenders.

## 0.1.59

- Adds an editable, persistent widget name to every widget type while keeping the technical widget ID unchanged.
- Uses widget names in the finder, property heading, alignment feedback and widget, connection and collector selectors.
- Migrates existing widgets to useful names, assigns unique names to new, duplicated and imported widgets and warns when a manually entered name is already used.

## 0.1.58

- Moves an entire SVG connection by holding the primary mouse button on the line and dragging it.
- Translates both endpoints, every intermediate point and every collector together while preserving the line geometry.
- Detaches endpoint bindings only after an actual line movement and keeps a short click available for the point-type dialog.

## 0.1.57

- Changes ordered widget multi-selection to Ctrl + Shift + click so an ordinary Shift-click no longer modifies the selection.
- Keeps normal clicks as single selection and uses the combined shortcut to add or remove individual widgets.

## 0.1.56

- Uses Shift-click to add or remove widgets from the ordered multi-selection while keeping the first selected widget as the reference.
- Requires Ctrl plus mouse drag to detach an attached SVG connection endpoint from a widget anchor or collector, preventing accidental disconnects.
- Keeps free endpoints directly draggable and provides the equivalent Ctrl plus arrow-key action with visible usage hints.

## 0.1.55

- Wraps the editor page in a horizontally and vertically scrollable workspace with usable space on every side of the page.
- Expands the surrounding workspace automatically for widgets, connection endpoints and intermediate points outside the configured page bounds.
- Keeps the page visually stable when the surrounding workspace grows and clips out-of-page content again in runtime mode.

## 0.1.54

- Adds ordered multi-selection with Ctrl, Cmd or Shift so the first selected widget remains the alignment reference and property target.
- Adds the compact ten-button alignment toolbar for left, right, top, bottom, horizontal/vertical center, horizontal/vertical distribution and matching width/height.
- Supports a long press on the width or height buttons to enter an explicit pixel size for every selected widget.

## 0.1.53

- Opens a centered point-type dialog when an SVG connection line is clicked in the editor, with `Klick` selected by default and `Sammelpunkt` as the explicit coupling option.
- Inserts the new point on the clicked path segment and switches the connection to the manual multi-point path while preserving the connection as one widget with one name.
- Keeps normal widgets selectable below the selected connection line and keeps explicitly opened property sections open across editor updates until the user closes them.

## 0.1.52

- Snaps dragged SVG connection start and end handles to enabled widget anchors within a visible 24-pixel capture radius.
- Highlights the current anchor target while dragging and writes the widget/anchor binding when the handle is released.
- Respects disabled anchors, single-connection anchors and configured connection limits while snapping.
- Renders the selected connection's endpoint controls above normal widgets while its line hit area remains click-through, keeping both the handles and other widgets accessible.

## 0.1.51

- Turns the `Andockpunkte` section checkbox into a master switch that disables every anchor and marker on the widget.
- Preserves the current visual endpoint positions while anchors are disabled and restores attachment behavior when they are enabled again.

## 0.1.50

- Adds draggable start and end handles to the selected SVG connection widget.
- Dragging an attached endpoint deliberately detaches it from its widget or collector and converts it into a free endpoint at the new position.
- Supports precise endpoint movement with the arrow keys and ten-pixel steps with Shift.
- Keeps light-point animation paths synchronized while endpoints or intermediate points are dragged.

## 0.1.49

- Selects widgets during the capture phase so nested links, buttons, selectors and other interactive content cannot suppress the editor selection or its property panel.

## 0.1.48

- Opens project settings reliably in HTTP Home Assistant ingress by providing a UUID fallback when `crypto.randomUUID()` is unavailable.
- Keeps every normal widget above SVG connection interaction layers in the editor regardless of its configured z-index; runtime z-index output remains unchanged.

## 0.1.47

- Keeps normal widgets selectable after inserting another widget by preserving click events through the drag lifecycle and placing them above SVG connection editing layers.
- Keeps anchor markers visible after another widget is inserted while connections exist on the page.

## 0.1.46

- Repairs and structures the project settings dialog with an explicit Auto-Save section.
- Adds a project-wide anchor-point color setting with yellow as the default.

## 0.1.45

- Added the `HA Grafik – Spezial` widget group with the new `SVG-Verbindungslinie` widget.
- Added widget-relative anchor points, multiple connection lanes, free endpoints, intermediate points and opt-in collector points.
- Added straight, orthogonal, curved and multipoint routes with line, arrow, animation, flow inheritance, crossing and z-index controls.
- Added safe connector cleanup on widget deletion and stable point IDs when duplicating connections.

## 0.1.44

- Behält eingeklappte Widget-Bereiche der Palette beim Einfügen oder Wechseln eines Widgets geschlossen.

## 0.1.43

- Zeigt in der Widget-Palette rechts eine kompakte, typbezogene Vorschau für Werte, HTML, Listen, Tabellen, Bilder und Bedienelemente.
- Verwendet dafür eigene CSS-Miniaturen und Schriftzeichen statt lizenzbeschränkter VIS-2-Grafiken.

## 0.1.42

- Ergänzt HTML voranstellen/anhängen für sämtliche Zeit- und ValueList-Widgets.
- Ergänzt einzelne HTML-/Stilfelder, Werteanzahl und Testwert-Auswahl für ValueList HTML Style; bestehende Listen bleiben lesbar.

## 0.1.41

- Macht Slider im Attributbereich kompakter: 3 px Schiene, 12 px Griff und 20 px Bedienhöhe; Tastaturbedienung und Zahlenfelder bleiben verfügbar.

## 0.1.40

- Ergänzt an HTML-Feldern einen Code-Editor mit Zeilennummern, Speichern und Abbrechen; mehrzeiliger Code bleibt erhalten.
- Stellt HTML-Elemente und Formatierungen ohne die bisherige Element-/Attribut-Whitelist dar, auch in vorangestellten und angehängten Inhalten.
- Vereinheitlicht Auswahlknöpfe als drei Punkte für Entitäten, Icons, Bilder und die multi-views-Seitenauswahl.
- Ergänzt Slider mit Zahlenanzeige und die Border-Grenzen für Titel oben (-20 bis 20), Titel links (-20 bis 30) und Kopfhöhe (0 bis 100).
- Hält den Attributbereich bei vielen aufgeklappten Gruppen scrollbar.

## 0.1.39

- Speichert Editoränderungen standardmäßig fünf Sekunden nach der letzten Änderung automatisch.
- Ergänzt in den Projekteinstellungen einen Auto-Save-Schalter und eine Wartezeit von 1 bis 300 Sekunden.
- Zeigt Speicherfehler an und verhindert parallele Speicheranfragen; die Runtime speichert nicht automatisch.

## 0.1.38

- Benennt die gemeinsame Widget-Einstellung „Ebene“ in allen Widget-Sets und der Statusanzeige in „z-index“ um.

## 0.1.37

- Zeigt die Entitätenauswahl konsequent als Gerätebaum mit Ordnersymbolen; ein Klick auf ein Gerät klappt dessen Entitäten auf.
- Ordnet Entitäten anhand ihrer Geräte-ID auch dann einem Geräteordner zu, wenn der Geräte-Registry-Eintrag fehlt.

## 0.1.36

- Lädt Entitäten, Geräte und Zustände direkt im Add-on über den Home-Assistant-WebSocket-Proxy; der Abruf hängt nicht mehr vom optionalen Sidebar-Panel ab.
- Aktiviert dafür den Home-Assistant-API-Zugriff des Add-ons und liefert verständliche API-Fehler im Entitäten-Dialog.

## 0.1.35

- Erklärt bei fehlender Entity-Bridge, dass der separate Sidebar-Eintrag „HA Grafik Editor“ geöffnet und die optionale Integration installiert sein muss.
- Ergänzt die Anleitung, die Sidebar-Integration nach Add-on-Updates erneut zu kopieren und Home Assistant neu zu starten.

## 0.1.34

- Ergänzt den Home-Assistant-Entitäten-Dialog mit Gerätebaum, Suche, Zustandsanzeige, Aktualisieren, Kopieren und Einfügen in Widget-Felder.
- Lädt Entitäten, Geräte und Zustände beim Öffnen oder manuellen Aktualisieren über die Home-Assistant-Oberfläche.
- Benennt den Menüpunkt „Objekte“ in „Entitäten“ um.

## 0.1.33

- Ergänzt einen SVG-Ansichtsbutton zum Umschalten zwischen Listen- und Kachelansicht im Dateien-Dialog.

## 0.1.32

- Zentriert die SVG-Icons in den Aktionsbuttons des Dateien-Dialogs.
- Stellt die Typauswahlliste auf dunkle Schrift und weißen Hintergrund.

## 0.1.31

- Ersetzt Zeichen und Emojis im Dateien-Dialog durch einheitliche, lokal gespeicherte SVG-Symbole.

## 0.1.30

- Ersetzt das App-Icon und Logo durch neu gestaltete SVG-Dateien.
- Rendert passende `icon.png` und `logo.png` aus den SVG-Quellen für den Home-Assistant-App-Store.

## 0.1.29

- Fügt ein eigenes App-Icon und ein passendes Logo für HA Grafik Visual Studio hinzu.

## 0.1.28

- Ergänzt Upload- und Dateifilter für Bilder, Code/JSON, Text, Audio und Video.
- Stellt Dateiaktionen als kompakte Icon-Schaltflächen dar und ergänzt Ordner erstellen sowie neu laden.
- Vergrößert den Dateien-Dialog auf 90 vw × 75 vh.

## 0.1.27

- Stellt den Dateien-Dialog auf eine Dateiliste mit Miniaturansichten und Dateigrößen um.
- Ergänzt je Bilddatei beschriftete Download- und Löschaktionen; Löschen erfordert eine Bestätigung.

## 0.1.26

- Ergänzt Mehrfachauswahl und Upload von PNG-, JPG-, SVG- und WebP-Dateien in den geöffneten www-Ordner.
- Ergänzt Pfadkopie in die Zwischenablage, Einzelübernahme ins aktive Feld und Abbrechen im Dateien-Dialog.
- Verhindert das Überschreiben gleichnamiger Dateien; Uploads sind auf www-Dateien bis 20 MB begrenzt.

## 0.1.25

- Ergänzt die Dateiauswahl auch für den Ansichts-Hintergrund und das Runtime-Favicon.
- Ermöglicht die Dateiauswahl direkt aus einem Dialogfeld, ohne vorher den Icon-Katalog zu öffnen.

## 0.1.24

- Erkennt den Home-Assistant-www-Ordner über die üblichen Add-on-Mountpfade und zeigt die geprüften Pfade bei fehlender Einbindung an.

## 0.1.23

- Verschiebt den Grafikbrowser in den eigenen Menüpunkt „Dateien“.
- Reserviert „Objekte“ für die geplante Home-Assistant-Geräte- und Entitätenansicht.

## 0.1.22

- Ergänzt Werkzeuge, um das ausgewählte Widget um eine Ebene nach vorn oder hinten zu verschieben.
- Ergänzt den JSON-Import mehrerer Widgets und den JSON-Export des ausgewählten Widgets.

## 0.1.21

- Ergänzt die Bereiche Widgets, Projekteinstellungen, Objekte und Projekte in der Editor-Leiste.
- Ermöglicht mehrere getrennte Visualisierungsprojekte mit eigenem Editor- und Runtime-Link sowie Umbenennen, Duplizieren und Löschen.
- Ergänzt einen Bildbrowser für PNG, JPG, SVG und WebP unter `/config/www`, inklusive Ordnernavigation, Miniaturen und Übernahme als `/local/...`-Pfad.
- Ergänzt projektspezifische Laufzeit- und Browseroptionen und bindet den HA-Konfigurationsordner ausschließlich schreibgeschützt ein.

## 0.1.20

- Ergänzt neben dem Seitenmenü eine Widget-Auswahl mit Widgetname, Typ und ID.
- Springt bei Auswahl zum Widget, markiert es und öffnet seine Eigenschaften.

## 0.1.19

- Benennt das Widget-Set „HA Grafik – Basic 2“ in „HA Grafik – Interaktiv“ und das Universal-Widget in „Zustands-Element“ um.

## 0.1.18

- Ergänzt das getrennte Widget-Set „HA Grafik – Interaktiv“ mit einem Zustands-Element für bis zu fünf zustandsabhängige Inhalte.
- Unterstützt pro Zustand MDI-/Iconset-Icons, Grafiken, Text oder bereinigtes HTML sowie Größe, Farbe, Layout und Bildanpassung.
- Fügt lokale Runtime-Testbedienung für Schalter, Buttons und Navigation hinzu; echte Entity-Bindung folgt später.

## 0.1.17

- Ergänzt eine durchsuchbare MDI-Auswahl für Icon- und Bildfelder.
- Akzeptiert Home-Assistant-Iconset-Namen wie `mdi:home`, `atlas:home` und `custom:home` sowie Grafikpfade wie `/local/icons/home.png`.
- Zeigt MDI-Symbole und erreichbare Grafikdateien direkt neben dem Eingabefeld sowie MDI-Symbole in Schaltern und Lampen an.
- Ergänzt Lizenzhinweise zum eingebetteten Material Design Icons-Katalog.

## 0.1.16

- Zeigt für Bild- und Icon-Pfade eine kleine Vorschau direkt neben dem Eingabefeld.
- Aktualisiert die Vorschau sofort beim Ändern und unterstützt lokale HA-Pfade sowie normale Bild-URLs.

## 0.1.15

- Ergänzt im Reiter Ansicht die gezeigten Gruppen für allgemeine CSS-Werte, Hintergrund, Schrift und Text, Optionen, Navigation, Anwendungsleiste und responsive Einstellungen.
- Ergänzt für Ansichtsgruppen die Checkbox zum Ein- oder Ausschließen der Werte im gespeicherten Projekt.
- Wendet Hintergrund-, Schrift- und Anzeigeoptionen in der Visualisierungsfläche an.

## 0.1.14

- Ergänzt pro Eigenschaftsabschnitt eine Checkbox, mit der die Abschnittswerte beim Speichern aus dem Projektcode ausgeschlossen werden.
- Klappt Eigenschaftsabschnitte standardmäßig zu; Überschrift und Auswahl bleiben sichtbar.
- Ergänzt ein eigenes Leinwand-und-Stift-Icon für die App und den Editor-Sidebar-Eintrag.

## 0.1.13

- Ergänzt Mehrseiten-Projekte mit separaten Widgets, Seitengrößen und Hintergründen.
- Fügt ein Seitenmenü mit Hamburger-Schaltfläche, neuer Seite, Umbenennen, Duplizieren, Sichtbarkeit und Löschen hinzu.
- Ermöglicht den Seitenwechsel in Editor und Runtime und migriert gespeicherte Einseiten-Projekte automatisch.

## 0.1.12

- Ergänzt bei zustandsgebundenen Widgets bis zu neun bedingte Signalbild-Overlays mit Bild, kleinem Symbol, Text, CSS-Klassen, Blinken und Position.
- Erweitert die Widget-CSS-Eigenschaften um Layout, Schrift, Hintergrundbild, Rahmen sowie einzelne Abstände und Schattenwerte.

## 0.1.11

- Macht den Widget-Namen ausdrücklich optional; leere Namen erzeugen keine sichtbare Ersatzbeschriftung.
- Ergänzt im Eigenschaftenbereich den Hinweis, dass ein separates Text-Widget als Beschriftung dienen kann.

## 0.1.10

- Ändert die Schaltfläche zu einem zustandsabhängigen Icon-Feld mit separaten Bild-URLs für Ein und Aus.
- Das ganze Feld schaltet den lokalen Vorschauzustand in der Runtime um; optional kann es auf Nur-Lesen gesetzt werden.

## 0.1.9

- Ergänzt VIS-inspirierte Basic-Widgets für Strings, bereinigtes HTML, Zeitwerte, Wertelisten, boolesche Ausgaben und Steuerungen, Tabellen, Vollbild, Balken, Navigation und Widget-Filter.
- Zeigt Zahlenwerte mit Singular-/Plural-Nachsilben an und unterstützt Bild-URLs aus dem Wert eines Widgets.
- Begrenzt HTML-Ausgaben und URLs auf sichere Elemente, Attribute und Protokolle.
- Hält fest, dass Entity-Livebindung und mehrseitige Navigation noch folgen und ioBroker-Ack-Metadaten keine direkte Home-Assistant-Entsprechung haben.

## 0.1.8

- Trennt projektweites CSS für alle Widgets von den CSS-Eigenschaften eines ausgewählten Widgets.
- Der Reiter CSS bietet einen live angewendeten Projekt-CSS-Editor; individuelle CSS-Gruppen liegen im Reiter Widget.

## 0.1.7

- Behebt 404-Antworten beim Öffnen im Add-on-Docker-Image, indem der Server den tatsächlichen Web-Ordner im Container findet.

## 0.1.6

- Korrigiert die Ingress-URL der zusätzlichen Editor- und Runtime-Panels. Sie verwenden jetzt die vom Supervisor gelieferte `ingress_url` statt der Add-on-ID.

## 0.1.5

- Kennzeichnet das Add-on im Home-Assistant-Store ausdrücklich als experimentell.
- Ergänzt eine optionale Home-Assistant-Integration mit getrennten Sidebar-Panels für Editor und Runtime.
- Die Panels öffnen den Add-on-Ingress mit einer aktuellen Supervisor-Ingress-Sitzung.

## 0.1.4

- Fügt ein eigenes Rahmen-Widget mit Titel- und Kopfzeilenoptionen hinzu.
- Ergänzt Ebenen ab 0 für jedes Widget; höhere Ebenen liegen im Editor und in der Runtime weiter vorn.
- Ergänzt Seitenhintergründe mit Farbe und Bild sowie den Modi Kacheln, Zentriert und Stretch.
- Schalter besitzen einen direkten Ein-/Aus-Zustand und lassen sich in der Runtime lokal umschalten.

## 0.1.3

- Ergänzt grafische Basic-Widgets für Switch, Checkbox, Lampe ein/aus und Slider.
- Rendert Schalter, Checkboxen und Slider als passende Bedienelemente statt als generische Widget-Karten.
- Die Lampe nutzt ein eigenes SVG-Symbol oder wählbare Ein-/Aus-Bilddateien.

## 0.1.2

- Stellt Widgets als frei platzierte HTML-Elemente statt als einheitliche Kartenboxen dar.
- Zeigt beim Auswählen die Widget-ID als Fahne und einen blauen Resize-Rahmen mit Ziehgriff.
- Auswahlrahmen, ID-Fahne und Resize-Griff sind in der Runtime ausgeblendet.

## 0.1.1

- Kennzeichnet HA Grafik Visual Studio als experimentelles Projekt.
- Text-Widget ohne Entitätsbindung; Eigenschaftenleiste mit Reitern und gruppierten CSS-Einstellungen.
- Korrigiert den Pfad, über den der Server die Weboberfläche ausliefert.

## 0.1.0

- Initiales App-Grundgerüst mit getrennten Editor- und Runtime-Modi.
- Erste eigenständige HA-orientierte Widget-Palette und gemeinsame Projektspeicherung.
