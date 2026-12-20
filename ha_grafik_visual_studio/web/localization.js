import { materialText } from './material-locales.js';
import { FRENCH_UI } from './french-catalog.js';
import {restText} from './rest-locales.js';
import {deviceText} from './device-locales.js';
import {UI_EXTRA} from './ui-extra-locales.js';
const LANGUAGE_KEY = "ha_grafik_visual_studio_language";

// German is the source language of the editor. Keep saved widget data and user text untouched.
const ENGLISH = {
"Speicherkonflikt: Entwurf erhalten. Projektpaket exportieren oder Datei neu laden.":"Save conflict: draft preserved. Export a project package or reload the project.",
"Runtime starten":"Start runtime","Runtime stoppen":"Stop runtime","Runtime konnte nicht gestartet werden":"Could not start runtime",
"Geräte":"Devices","Schalter · Kachel":"Switch · Tile","Schalter · Grundriss":"Switch · Floor plan","Dimmer · Kachel":"Dimmer · Tile","Dimmer · Grundriss":"Dimmer · Floor plan","Farbiges Licht · Kachel":"Color light · Tile","Farbiges Licht · Grundriss":"Color light · Floor plan","Thermostat · Kachel":"Thermostat · Tile","Thermostat · Grundriss":"Thermostat · Floor plan","Messwert · Kachel":"Measurement · Tile","Messwert · Grundriss":"Measurement · Floor plan",
"Zustände bei Tablet-Rückkehr aktualisieren":"Refresh states when returning to the tablet","Startseite nach Inaktivität (Sekunden, 0 = aus)":"Home page after inactivity (seconds, 0 = off)","Inaktivitäts-Startseite":"Inactivity home page","Status in Überschrift":"Status in heading","Renderer konnte nicht geladen werden":"Could not load renderer","verfügbar":"available","nicht unterstützt":"not supported",
"CSS-Stil aktivieren/deaktivieren":"Enable/disable CSS styling",
"Stil":"Style",
"Eingangspunkt aktivieren":"Enable input point",
"Eingangspunkt":"Input point",
"Kachel-Eckenradius (px)":"Tile corner radius (px)",
"Schriftgröße oben (px, 0 = automatisch)":"Top font size (px, 0 = automatic)", "Schriftgröße unten (px, 0 = automatisch)":"Bottom font size (px, 0 = automatic)",
"Kacheleinstellungen":"Tile settings", "Sehr klein (36 × 44 px)":"Extra small (36 × 44 px)", "Automatisch aktualisieren (60 s)":"Refresh automatically (60 s)",
"Kalender anzeigen":"Show calendar", "Kalenderkachelgröße":"Calendar tile size", "Klein (44 × 52 px)":"Small (44 × 52 px)", "Mittel (58 × 64 px)":"Medium (58 × 64 px)", "Groß (76 × 82 px)":"Large (76 × 82 px)",
"Kalender +": "Calendar +", "Konfiguration": "Configuration", "Meine Kalender": "My calendars",
"Vorschau (Tage)": "Lookahead (days)", "Maximale Termine": "Maximum events", "Ereignisse ausklappen": "Expand events",
"Detail-Popup aktivieren": "Enable details popup", "Nach Tag gruppieren": "Group by day", "Nach Tag und Kalender gruppieren": "Group by day and calendar",
"Zeige bevorstehende Ereignisse": "Show upcoming events", "Zeige leere Tage": "Show empty days", "Text & Sichtbarkeit": "Text & visibility",
"Einblenden Kalender Name": "Show calendar name", "Einblenden Datum": "Show date", "Zeige Ort": "Show location", "Zeige Dauer": "Show duration",
"Zeige Zeit": "Show time", "Zeige Wochentag": "Show weekday", "Monat und Wochentag tauschen": "Swap month and weekday",
"Wochentag ausschreiben": "Full weekday name", "Zeige Trenner": "Show dividers", "Einblenden": "Show", "Ausblenden": "Hide",
"Alle Kalender werden automatisch erkannt und sind zunächst eingeblendet.": "All calendars are discovered automatically and enabled by default.",
"Speichern fehlgeschlagen – Zeitüberschreitung": "Save failed – request timed out",
"Runtime-Tab konnte nicht geöffnet werden. Bitte Pop-ups erlauben.": "Could not open runtime tab. Please allow pop-ups.",
"Drucker": "Printer", "Druckermodell": "Printer model", "Multifunktionsdrucker": "Multifunction printer", "Tintenstrahldrucker": "Inkjet printer", "Bürodrucker": "Office printer",
"Status: Entität": "Status entity", "Statusmeldung anzeigen": "Show status message", "Statusmeldung: Entität (optional)": "Status message entity (optional)", "Leistung: Entität (optional)": "Power entity (optional)", "Seitenzähler: Entität (optional)": "Page counter entity (optional)",
"Patronen": "Cartridges", "Anzahl der Patronen": "Number of cartridges", "Tintenpatrone": "Ink cartridge", "Warnschwelle (%)": "Warning threshold (%)", "Füllstand: Entität (%)": "Supply level entity (%)", "Druckstatus: Farbe": "Printing status color",
"Patrone 1": "Cartridge 1", "Patrone 2": "Cartridge 2", "Patrone 3": "Cartridge 3", "Patrone 4": "Cartridge 4", "Patrone 5": "Cartridge 5", "Patrone 6": "Cartridge 6",
"Druckermodell und Bild": "Printer model and image", "Modellbezeichnung": "Model name", "Druckerbild": "Printer image", "Standardgrafik": "Standard graphic", "Eigenes Bild": "Custom image",
"Foto Ihres Druckers (URL oder /local/... Pfad)": "Photo of your printer (URL or /local/... path)", "Bild hochladen": "Upload image", "Bitte eine Bilddatei bis 2 MB auswählen.": "Please select an image file up to 2 MB.", "Bild konnte nicht gelesen werden.": "Could not read image file.",
"Patronengröße": "Cartridge size", "Volle Größe": "Full size", "Halbe Größe": "Half size", "URL der Weboberfläche (auto = vom Drucker)": "Web interface URL (auto = from printer)",
"Vorlauf": "Supply", "Vorlauftemperatur": "Supply temperature", "Rücklauf": "Return", "Flusspfeil anzeigen": "Show flow arrow",
"Projektseiten": "Project pages",
"Heizung – Kessel und Öltank": "Heating – boiler and oil tank", "Heizung": "Heating system",
"Beispieldaten ohne Entitäten": "Example data without entities", "Statusbeschriftung": "Status labels", "Statusfarbe Ein": "ON status color", "Statusfarbe Aus": "OFF status color",
"Heizkreistemperatur": "Heating circuit temperature", "Kesseltemperatur": "Boiler temperature", "Warmwassertemperatur": "Hot water temperature", "Kaltwassertemperatur": "Cold water temperature",
"Anzeige sichtbar": "Show display", "Textfarbe": "Text color", "Heizkreispumpenstatus": "Heating pump status", "Zirkulationspumpenstatus": "Circulation pump status", "Brennerstatus": "Burner status", "Störungsanzeige": "Fault indicator", "Boolean-Entität": "Boolean entity",
"Tankfüllstand": "Tank level", "Numerische Entität (0–100 %)": "Numeric entity (0–100 %)", "Füllstandsfarbe": "Level color", "Flusspfeile": "Flow arrows", "Heizkreis": "Heating circuit", "Zirkulation": "Circulation", "Warmwasser": "Hot water", "Kaltwasser": "Cold water", "Öl zum Brenner": "Oil to burner", "Störungsfarbe": "Fault color",
"Text bei AUS": "Text when OFF", "Text bei EIN": "Text when ON",
"Hintergrund anpassen": "Customize background", "Gehäuse-Hintergrundfarbe": "Housing background color",
"Blindelement": "Blank panel", "Abschnitte": "Sections", "Abschnitte senkrecht": "Vertical sections",
"Industrie-Wetter – LCD / LED": "Industrial weather – LCD / LED", "Wetterdisplay": "Weather display", "Wetterentität": "Weather entity",
"Regenwahrscheinlichkeit anzeigen": "Show rain probability", "Tagesminimum/-maximum anzeigen": "Show daily low/high", "Beispieldaten ohne Wetterentität": "Example data without a weather entity",
"Zusätzliche Sensoren": "Additional sensors", "Temperatur: Sensor": "Temperature sensor", "Luftfeuchtigkeit: Sensor": "Humidity sensor", "Windgeschwindigkeit: Sensor": "Wind speed sensor",
"Regenwahrscheinlichkeit: Sensor": "Rain probability sensor", "Tagesminimum: Sensor": "Daily low sensor", "Tagesmaximum: Sensor": "Daily high sensor",
"Industrie-Uhr – Nixie / LED / LCD": "Industrial clock – Nixie / LED / LCD", "Uhr": "Clock", "Anzeigeart": "Display type", "Nixieröhre": "Nixie tube",
"Sekunden anzeigen": "Show seconds", "Doppelpunkte blinken": "Blink colons", "Zeitzone": "Time zone", "Browser-Ortszeit": "Browser local time",
"LED-Leuchtfarbe": "LED glow color", "LCD-Segmentfarbe": "LCD segment color", "LCD-Hintergrundfarbe": "LCD background color",
"7-Segment – LED": "7-segment LED", "16-Segment – LED": "16-segment LED", "16-Segment – LCD": "16-segment LCD",
"Segmentanzeige": "Segment display", "Inhalt: Entität": "Content: entity", "Vorschauwert / Text": "Preview value / text",
"Wert-Eingangs-Koppelpunkt aktivieren": "Enable value input port", "Stellen (einschließlich Minuszeichen)": "Positions (including minus sign)",
"Einheiten-LED": "Unit indicator", "Segment- und Einheitenfarbe": "Segment and unit color", "Bildschirm-Hintergrund": "Screen background", "Display Ein/Aus": "Display power",
"Zählwerk": "Odometer", "Zählwerk – Schmal": "Odometer – Slim", "Ganzzahlstellen": "Integer digits", "Führende Nullen": "Leading zeros", "Platz für Minuszeichen": "Reserve minus sign", "Dezimaltrennzeichen": "Decimal separator", "Einheiten-Schriftgröße (px)": "Unit font size (px)", "Komma": "Comma", "Punkt": "Dot",
"Linear-Gauge / Schieberegler": "Linear gauge / slider", "Linear-Gauge / Schieberegler – Schmal": "Linear gauge / slider – Slim", "Breite in Rastereinheiten": "Width in grid units", "Eingang: Entität (leer = Schieberegler)": "Input entity (empty = slider)", "Strichskala": "Tick scale", "Farbbalken": "Color bar", "Skalenwerte anzeigen": "Show scale values",
"Gelb/Weiß": "Yellow/White", "Blau/Weiß": "Blue/White", "Farbmodus": "Color mode", "Ohne Eingang eingeschaltet": "On without an input", "Display Ein/Aus: Entität": "Display power entity", "Ein/Aus-Koppelpunkt aktivieren": "Enable power input port", "Text / Präfix": "Text / prefix", "Einheit aus Entität": "Unit from entity", "Nachkommastellen": "Decimal places", "Zeile 1": "Row 1", "Zeile 2": "Row 2", "Zeile 3": "Row 3", "Zeile 4": "Row 4",
"Wippschalter – 1 bis 4": "Rocker switches – 1 to 4", "Schalterfarbe": "Switch color", "Weiß/Grau": "White/Gray", "Rot": "Red", "Schwarz": "Black", "Grün": "Green",
"Verhältnis 1:1": "1:1 aspect ratio",
"Wertanzeige": "Value display", "Position des Wertes": "Value position", "Mitte": "Center", "Schriftfarbe": "Font color",
"Rahmenbreite anpassen": "Customize frame width", "Rahmenbreite (px)": "Frame width (px)",
"Schrauben aktivieren": "Enable screws",
"Kippschalter – 1 bis 4": "Toggle switches – 1 to 4", "Anzahl Schalter": "Number of switches", "Koppelpunkte immer anzeigen": "Always show signal ports", "Schildbeschriftung": "Plate legend", "Startzustand": "Initial state", "Eingangs-Koppelpunkt aktivieren": "Enable input port", "Ausgangs-Koppelpunkt aktivieren": "Enable output port", "LED-Farbe Ein": "LED on color", "LED-Farbe Aus": "LED off color", "Schalter 1": "Switch 1", "Schalter 2": "Switch 2", "Schalter 3": "Switch 3", "Schalter 4": "Switch 4",
"Gehäuse-Snappunkte": "Housing snap points", "Gehäuse-Snapping aktivieren": "Enable housing snapping",
"Abstand rundherum (px)": "Spacing on all sides (px)", "Snappunkte dauerhaft anzeigen": "Always show snap points",
"Farbe der Gehäuse-Snappunkte": "Housing snap point color",
"Industrie": "Industrial",
"Daten und Bedienung": "Data and control",
"Eingang: Entität (leer = Poti)": "Input entity (empty = rotary control)",
"Ausgang: number/input_number-Entität": "Output number/input_number entity",
"Startwert / Vorschauwert": "Initial / preview value",
"Ausgabe (release = Loslassen, continuous = beim Ziehen)": "Output (release = on release, continuous = while dragging)",
"Skalenminimum": "Scale minimum", "Skalenmaximum": "Scale maximum",
"Bedien-Schrittweite": "Control step", "Skalenteilung": "Tick division",
"Darstellung (ticks = Striche, ring = Farbring)": "Display (ticks = tick scale, ring = color ring)",
"Anzahl Farbbereiche": "Color band count", "Gehäuse und Farben": "Housing and colors",
"Industriestyle": "Industrial style", "Farbbereich 1": "Color band 1", "Farbbereich 2": "Color band 2",
"Farbbereich 3": "Color band 3", "Farbbereich 4": "Color band 4", "Farbbereich 5": "Color band 5",
"Farbbereich 6": "Color band 6", "Farbbereich 7": "Color band 7", "Farbbereich 8": "Color band 8",
"Bis Wert (letzter Bereich endet am Maximum)": "Upper limit (last band ends at maximum)",
"Ungültige Skala": "Invalid scale", "Farbbereiche prüfen": "Check color bands",
"Teilung zu klein": "Tick division too small", "Kein Eingangswert": "No input value",
"Erweiterte Optionen anzeigen": "Show advanced options",
"Methode zum Anzeigen des Dialogs": "Dialog opening method",
"Boolesche Entität": "Boolean entity",
"Boolesche Entität zum Anzeigen des Dialogs": "Boolean entity to open the dialog",
"Vollbild bei Bildschirmbreite bis (px)": "Fullscreen at screen widths up to (px)",
"Auf mobilen Geräten vibrieren (ms)": "Vibrate on mobile devices (ms)",
"Klicksound abspielen": "Play click sound",
"Klicksound-Lautstärke": "Click sound volume",
"Ansicht": "View",
"Button Layout": "Button layout",
"Layout Dialog": "Dialog layout",
"Layout Kopfzeile": "Header layout",
"Layout der Schaltflächen in der Dialogfußzeile": "Dialog footer button layout",
"Schaltflächenstil": "Button style",
"Erhöht": "Raised",
"Umrandet": "Outlined",
"Sekundäre Farbe": "Secondary color",
"Farbe gedrückt": "Pressed color",
"Symbol (Text oder Unicode)": "Symbol (text or Unicode)",
"Symbolfarbe": "Symbol color",
"Symbolposition": "Symbol position",
"Symbolhöhe": "Symbol height",
"Textbreite (%)": "Text width (%)",
"Maximale Breite (px)": "Maximum width (px)",
"Schließen beim Klicken außerhalb": "Close on outside click",
"Abstand zum Rand (px)": "Distance from edge (px)",
"Höhe der Kopfzeile": "Header height",
"Hintergrundfarbe der Kopfzeile": "Header background color",
"Höhe der Fußzeile": "Footer height",
"Hintergrundfarbe der Fußzeile": "Footer background color",
"Trennlinie anzeigen": "Show divider",
"Farbe der Trennlinie": "Divider color",
"Überlagerungsfarbe des Hintergrunds": "Backdrop color",
"Deckkraft der Hintergrundüberlagerung": "Backdrop opacity",
"Überschrift anzeigen": "Show title",
"Schaltflächenposition": "Button position",
"Schaltflächengröße": "Button size",
"Schaltfläche in voller Breite": "Full-width button",
"Text des Schließen-Buttons": "Close button text",
"Vollbild-Symbol zum Schließen": "Fullscreen close symbol",
"Farbe des Vollbildsymbols": "Fullscreen close symbol color",
"Farbe des Vollbildsymbols gedrückt": "Fullscreen close symbol pressed color",
  "Material Design: Projektstandard": "Material Design: project default", "Gestaltungsstil": "Design style", "Klassisch": "Classic", "Projektstandard": "Project default", "Farbschema": "Color theme", "Hell": "Light", "Dunkel": "Dark",
  "Lokal": "Local", "Katalog": "Catalog", "Installieren": "Install", "Installiert": "Installed", "Nicht installiert": "Not installed", "Aktualisieren": "Update", "Studio ab": "Studio from",
  "Externe Pakete installierst du auf eigenes Risiko. Prüfe Quelle, Lizenz und Inhalt. Sichere dein Projekt vor der Installation.": "You install external packages at your own risk. Check the source, license and contents. Back up your project before installation.",
  "Ich habe den Hinweis gelesen und akzeptiere das Installationsrisiko.": "I have read the notice and accept the installation risk.",
  "Direkter GitHub-Dateilink (.wg / .tp)": "Direct GitHub file link (.wg / .tp)",
  "Katalog aktualisieren": "Refresh catalog", "Katalog wird geladen …": "Loading catalog …",
  "Keine passenden Pakete im Katalog.": "No matching packages in the catalog.",
  "Katalog und Zusatztools im Browser öffnen": "Open catalog and helper tools in browser",
  "Bitte zuerst das Installationsrisiko bestätigen.": "Please confirm the installation risk first.",
  "Paket wird heruntergeladen und geprüft …": "Downloading and checking package …",
  "Paket installiert. Einstellungen wurden aktualisiert.": "Package installed. Settings refreshed.",
  "Installation abgebrochen.": "Installation cancelled.",
  "Paket konnte nicht installiert werden.": "Package could not be installed.",
  "Katalog oder Download ist derzeit nicht erreichbar.": "Catalog or download is currently unavailable.",
  "Die installierte Studio-Version konnte nicht ermittelt werden.": "The installed Studio version could not be determined.",
  "Dies sind reine Testpakete, um die Funktionen kennenzulernen.": "These are test packages only, for learning how the features work.",
  "Werte-Spalten-Versatz (px)": "Value column offset (px)", "Container-Abstand links (px)": "Container left padding (px)",
  "Soll-Temperatur: Entität": "Target temperature: entity", "Ist-Temperatur: Entität": "Actual temperature: entity", "Feuchtigkeit: Entität (%)": "Humidity: entity (%)", "Stellmotor: Entität": "Actuator: entity", "Kühlmodus: Entität": "Cooling mode: entity", "Regler": "Dial", "Min.-Temperatur": "Minimum temperature", "Max.-Temperatur": "Maximum temperature", "Farbe Kühlen": "Cooling color", "Verlauf (HA-Recorder)": "History (HA Recorder)", "Verlaufslinie Farbe (Soll)": "Target history color", "Verlaufslinie Farbe (Ist)": "Actual history color", "Verlauf Stellmotor-Farbe": "Actuator history color",
  "Nebeneinander": "Side by side", "Untereinander": "Stacked", "24 Stunden": "24 hours", "12 Stunden": "12 hours", "Uhrzeit": "Time", "Uhrzeit anzeigen": "Show time", "Sekunden anzeigen": "Show seconds", "Uhrzeitfarbe": "Time color", "Uhrzeit-Schriftgröße": "Time font size", "Uhrzeit fett": "Bold time", "Datum anzeigen": "Show date", "Datumssprache": "Date language", "Reihenfolge": "Order", "Tag-Monat-Jahr": "Day-Month-Year", "Monat-Tag-Jahr": "Month-Day-Year", "Jahr-Monat-Tag": "Year-Month-Day", "Punkt (.)": "Dot (.)", "Bindestrich (-)": "Hyphen (-)", "Schrägstrich (/)": "Slash (/)", "Monatsformat": "Month format", "Jahresformat": "Year format", "Numerisch": "Numeric", "4-stellig": "4 digits", "2-stellig": "2 digits", "Führende Null beim Tag": "Leading zero for day", "Wochentag": "Weekday", "Datumsfarbe": "Date color", "Datums-Schriftgröße": "Date font size", "Datum fett": "Bold date", "Eckenradius (px)": "Corner radius (px)", "Innenabstand (px)": "Padding (px)", "Abstand (px)": "Gap (px)",
  "Raumname": "Room name", "Namensfarbe": "Name color", "Namens-Schriftgröße": "Name font size", "Name fett": "Bold name", "Name horizontale Ausrichtung": "Name horizontal alignment", "Name vertikale Ausrichtung": "Name vertical alignment", "Innenabstand oben": "Top padding", "Innenabstand rechts": "Right padding", "Innenabstand unten": "Bottom padding", "Innenabstand links": "Left padding",
  "Statuszeilen": "Status rows", "Anzahl Zeilen": "Row count", "Zeilen-Schriftgröße": "Row font size", "Farbe Zeilenbezeichnung": "Row label color", "Zeilen waagerecht anordnen": "Arrange rows horizontally", "Abstand zwischen Zeilen": "Row gap", "Zeilenbezeichnung": "Row label", "Zahlenfarbe": "Number color", "Weitere Entitäten (kommagetrennt)": "Additional entities (comma-separated)", "Verknüpfung": "Combination", "UND": "AND", "ODER": "OR", "Zahl": "Number",
  "Klickverhalten / Popup": "Click behavior / Popup", "Klickmodus": "Click mode", "Zielseite": "Target page", "Seite wechseln": "Switch page", "Popup-Breite": "Popup width", "Popup-Höhe": "Popup height", "Feste Position verwenden": "Use fixed position", "Popup-Position X": "Popup X position", "Popup-Position Y": "Popup Y position", "Bei Klick außerhalb schließen": "Close on outside click", "Schließen-Button anzeigen": "Show close button", "Automatisch schließen (Sekunden, 0 = aus)": "Auto-close (seconds, 0 = off)", "Popup-Hintergrundfarbe": "Popup background color", "Popup-Rahmenfarbe": "Popup border color", "Popup-Rahmenbreite": "Popup border width", "Popup-Eckenradius": "Popup corner radius",
  ...Object.fromEntries(Array.from({ length: 10 }, (_, i) => [`Statuszeile [${i + 1}]`, `Status row [${i + 1}]`])),
  "Ein/Aus: Entität": "On/Off: entity", "Helligkeit: Entität (0–100)": "Brightness: entity (0–100)", "Ein/Aus mit Helligkeit verknüpfen": "Link power and brightness", "Regler-Hintergrund": "Dimmer background", "Helligkeit (Vorschau)": "Brightness (preview)",
  "Datenpunkt (EIN/AUS)": "Entity (ON/OFF)", "Wahr / Falsch": "True / False", "EIN (Vorschau)": "ON (preview)", "Farbe EIN": "ON color", "Farbe AUS": "OFF color", "Bettlampe": "Bed lamp", "Hängelampe": "Hanging lamp", "Hängelampe rund": "Round hanging lamp", "Schreibtischlampe": "Desk lamp", "Spots": "Spot lights", "LED-Streifen RGB": "RGB LED strip", "Tischlampe": "Table lamp", "Lüfter": "Fan", "Schlüssel": "Key", "Steckdose": "Socket",
  "Allgemeine Heizparameter": "General heating parameters", "Heizparameter-Entitäten": "Heating parameter entities", "Gewählter Raum: Entität (optional)": "Chosen room: entity (optional)",
  "Position der Bezeichnung": "Caption position", "Icon-Größe (%)": "Icon size (%)", "Griff": "Handle", "Icon-Farbe": "Icon color", "Datenpunkte": "Data points", "Öffnungskontakt: Entität": "Opening contact: entity", "Kontakt invertieren": "Invert contact", "Rollo: cover-Entität": "Blind: cover entity", "Rollo invertieren": "Invert blind", "Modus: Entität (aus = Auto, ein = Manuell)": "Mode: entity (off = automatic, on = manual)", "Modus invertieren": "Invert mode", "Fenster offen (Vorschau)": "Open window (preview)", "Rolloposition (Vorschau)": "Blind position (preview)", "Manuell (Vorschau)": "Manual (preview)",
  ...Object.fromEntries(Object.entries({"Heizperiode aktiv": "Heating period active", "Heute Feiertag": "Public holiday today", "Anwesend": "Present", "Jetzt feiern": "Party now", "Gäste anwesend": "Guests present", "Urlaub zu Hause": "Holiday at home", "Urlaub abwesend": "Vacation away", "Kaminmodus": "Fireplace mode"}).flatMap(([de, en]) => [[`${de}: Entität`, `${en}: Entity`], [`${de}: Vorschau`, `${en}: Preview`]])),
  "Meinen Vermieter informieren": "Inform my landlord", "Nachrichtentyp": "Message type", "HA-Benachrichtigungsaktion": "HA notification action", "Benachrichtigungs-Entität (notify.send_message)": "Notification entity (notify.send_message)", "Betreff / Nachrichtenüberschrift": "Subject / message heading",
  "Fensterstatus-Übersicht": "Window Status Overview", "Fensterliste": "Window list", "Fensterlisten-Entität": "Window list entity", "Fensterlistenattribut (optional)": "Window list attribute (optional)", "Offene Räume: Entität (optional)": "Open rooms: entity (optional)", "Offene Räume: Attribut (optional)": "Open rooms: attribute (optional)", "Vorschau-Fensterliste (JSON)": "Preview window list (JSON)", "Farbe der Statuszeile": "Status line color", "Raumname: Fenster geschlossen": "Room name: window closed", "Raumname: Fenster offen": "Room name: window open", "Letzte Änderung: Fenster geschlossen": "Last change: window closed", "Letzte Änderung: Fenster offen": "Last change: window open", "Raumhintergrundfarbe": "Room background color",
  "METEORED-Wetter-Widget": "METEORED Weather Widget", "Meteored-Widget-ID": "Meteored widget ID", "Neuladen aktivieren": "Enable reload", "Meteored-Widget-ID eintragen": "Enter a Meteored widget ID", "Anzeige in der Runtime": "Display in runtime",
  "Übersicht über Heizräume": "Heating Rooms Overview", "Raumtabellen-Entität": "Room table entity", "Tabellenattribut (optional)": "Table attribute (optional)", "Vorschau-Raumtabelle (HTML)": "Preview room table (HTML)", "Raumtabelle": "Room table", "Keine Raumtabelle verfügbar": "No room table available",
  "Wetter-Widget": "Weather Widget", "Wetter-/JSON-Entität": "Weather/JSON entity", "Standort-Entität (optional)": "Location entity (optional)", "Vorhersageattribut (JSON)": "Forecast attribute (JSON)", "Datenstruktur": "Data structure", "Temperatur anzeigen": "Show temperature", "Max. Temperaturfarbe": "Maximum temperature color", "Min. Temperaturfarbe": "Minimum temperature color", "Temperatureinheit": "Temperature unit", "Regeneinheit": "Rain unit", "Regen": "Rain", "Regen anzeigen": "Show rain", "Regenfarbe": "Rain color", "Wolken": "Clouds", "Wolken anzeigen": "Show clouds", "Wolkenfarbe": "Cloud color", "Sonne oder Wolken": "Sun or clouds", "Regenwahrscheinlichkeit": "Rain probability", "Regenwahrscheinlichkeit anzeigen": "Show rain probability", "Regenwahrscheinlichkeitfarbe": "Rain probability color", "Im zweiten Diagramm anzeigen": "Show in separate chart", "Tagesdatum": "Daily dates", "Zeitpunkte": "Timestamps", "Regenwerte": "Rain values", "Temperatur-Maximalwerte": "Maximum temperature values", "Temperatur-Minimalwerte": "Minimum temperature values", "Wolkenwerte": "Cloud values", "Regenwahrscheinlichkeitswerte": "Rain probability values", "Entität": "Entity",
  "Balkendiagramm für zwei Wochen": "Two Weeks Bar Chart", "Wochenwerte anzeigen": "Show weekly values", "Überschriftenfarbe": "Headline color", "Farbe des Legendentextes": "Legend text color", "Farbe der Vorwoche": "Previous week color", "Farbe der aktuellen Woche": "Current week color", "Farbe der Achsenbeschriftung": "Axis label color", "Position der Y-Achse": "Y-axis position", "Farbe der X-Achse": "X-axis color", "Aktuelle Woche": "Current week", "Vorwoche": "Previous week",
  ...Object.fromEntries(Object.entries({ Montag: "Monday", Dienstag: "Tuesday", Mittwoch: "Wednesday", Donnerstag: "Thursday", Freitag: "Friday", Samstag: "Saturday", Sonntag: "Sunday" }).flatMap(([de, en]) => [[`${de}: Entität`, `${en}: Entity`], [`${de}: Vorschauwert`, `${en}: Preview value`]])),
  "Wetter und Heizung": "Weather and Heating", "Allgemeines Diagramm": "General Chart", "Anzahl der Serien": "Series count", "Ohne Karte": "Without card", "Achsentyp": "Axis type", "Datumsformat X-Achse": "X-axis date format", "CSS Diagramm": "CSS Chart", "Achsenfarbe": "Axis color", "Rasterfarbe": "Grid color", "Serienname": "Series name", "Serien-Entität": "Series entity", "Datenattribut (optional)": "Data attribute (optional)", "Vorschau-Daten (JSON)": "Preview data (JSON)", "X-Schlüssel": "X key", "Y-Schlüssel": "Y key", "Serienfarbe": "Series color", "Serientyp": "Series type", "Differenz berechnen": "Calculate differences", "Daten": "Data",
  "HA Grafik – Gauges": "HA Grafik – Gauges", "Farbmesser": "Color gauge", "Wasserstand": "Water gauge", "Batterie": "Battery", "Bogenmesser": "Arc gauge", "Kompass": "Compass", "Linearmesser": "Linear gauge", "Rundinstrument": "Radial gauge", "Ringe": "Rings", "Thermometer": "Thermometer", "Messinstrument": "Gauge", "Instrument": "Instrument", "CSS Messinstrument": "CSS Gauge",
  "Anzahl Farbstufen": "Color level count", "Aktive Farbe": "Active color", "Skalenfarbe": "Scale color", "Zeigerfarbe": "Needle color", "Enden abrunden": "Round ends", "Bogenwinkel (°)": "Sweep angle (°)", "Wellen animieren": "Animate waves", "Wellenhöhe": "Wave amplitude", "Wellendauer (s)": "Wave duration (s)", "Batteriezellen": "Battery cells", "Ladezustand-Entität": "Charging entity", "Ladevorschau": "Charging preview", "Ladesymbolfarbe": "Charging symbol color", "Segmente": "Segments", "Segmentabstand (°)": "Segment gap (°)", "Von Null aus füllen": "Fill from zero", "Zielwert-Entität": "Target entity", "Zielwert (Vorschau)": "Target preview", "Zielmarkierung anzeigen": "Show target", "Zielfarbe": "Target color", "Nordversatz (°)": "North offset (°)", "Richtung umkehren": "Invert direction", "Skala mitdrehen": "Rotate dial", "Zwischenrichtungen anzeigen": "Show intercardinal directions", "Kompasswert": "Compass reading", "Grad und Richtung": "Degrees and direction", "Grad": "Degrees", "Geschwindigkeits-Entität": "Speed entity", "Geschwindigkeit (Vorschau)": "Speed preview", "Geschwindigkeitseinheit": "Speed unit", "Hauptintervalle": "Major intervals", "Unterteilungen": "Minor divisions", "Zeigertyp": "Needle type", "Instrumentenrahmen": "Bezel", "Dünn": "Thin", "Metall": "Metal", "Anzahl Ringe": "Ring count", "Seitlich": "Side", "Ringabstand (px)": "Ring gap (px)", "Tankform": "Tank shape", "Zylinder": "Cylinder", "Liegender Tank": "Horizontal tank", "Prozentwert anzeigen": "Show percentage", "Skalenseite": "Scale side", "Beide": "Both", "Ringfarbe": "Ring color", "Bis Wert": "Up to value",
  "Snapfunktion aktivieren": "Enable snapping",
  "Schriftgröße (px)": "Font size (px)", "Rahmenradius (px)": "Border radius (px)", "Vergleichswert": "Comparison value", "Gleich": "Equal", "Ungleich": "Not equal", "Größer": "Greater", "Kleiner": "Lower", "Größer gleich": "Greater or equal", "Kleiner gleich": "Lower or equal",
  "CSS Dropdown": "CSS Dropdown", "Eigene Optionen": "Custom options", "Eigene Optionen verwenden": "Use custom options", "Anzahl Optionen": "Option count", "Text anzeigen": "Show text", "Hintergrundfarb-Bedingungen": "Background color conditions", "Hintergrund-Entität (optional)": "Background entity (optional)", "Hervorhebungsfarbe": "Highlight color", "Titel Schriftgröße (px)": "Title font size (px)", "Hintergrundbedingung auf Titel anwenden": "Apply conditional background to title", "Titel Abstand oben": "Title padding top", "Titel Abstand unten": "Title padding bottom", "Titel Abstand links": "Title padding left", "Titel Abstand rechts": "Title padding right", "Option": "Option", "Hintergrundbedingung": "Background condition",
  "Dropdown-Schatten · X-Versatz": "Dropdown shadow · X offset", "Dropdown-Schatten · Y-Versatz": "Dropdown shadow · Y offset", "Dropdown-Schatten · Unschärfe": "Dropdown shadow · Blur", "Dropdown-Schatten · Ausdehnung": "Dropdown shadow · Spread", "Dropdown-Schatten · Schattenfarbe": "Dropdown shadow · Color", "Widget-Schatten · X-Versatz": "Widget shadow · X offset", "Widget-Schatten · Y-Versatz": "Widget shadow · Y offset", "Widget-Schatten · Unschärfe": "Widget shadow · Blur", "Widget-Schatten · Ausdehnung": "Widget shadow · Spread", "Widget-Schatten · Schattenfarbe": "Widget shadow · Color",
  "Bezeichnung": "Label", "Wert anzeigen": "Show value", "Wertfarbe": "Value color",
  "Radialer Schieberegler": "Radial Slider", "CSS Radialregler – Spur": "CSS Radial Slider – Track", "CSS Radialregler – Daumen": "CSS Radial Slider – Thumb", "CSS Radialregler – Wert": "CSS Radial Slider – Value", "Startwinkel (°)": "Start angle (°)", "Endwinkel (°)": "End angle (°)", "Bezeichnung anzeigen": "Show label", "Wertgröße (px)": "Value size (px)", "Bezeichnungsgröße (px)": "Label size (px)", "Bezeichnungsfarbe": "Label color",
  "Schalten": "Interactive Switch", "CSS Schalten – Spur": "CSS Switch – Track", "CSS Schalten – Daumen": "CSS Switch – Thumb", "Spurfarbe": "Track color", "Spurfarbe wahr": "Track color true", "Daumenfarbe wahr": "Thumb color true", "Schattenfarbe wahr": "Shadow color true",
  "Werteliste": "Value List", "Text (manuell)": "Text (manual)", "Trennzeichen": "Separator", "Leerzeichen entfernen": "Trim whitespace", "Leere Einträge ignorieren": "Ignore empty entries", "Aufzählungszeichen": "Bullet type", "Punkt (•)": "Disc (•)", "Kreis (○)": "Circle (○)", "Quadrat (▪)": "Square (▪)", "Strich (–)": "Dash (–)", "Pfeil (›)": "Arrow (›)", "Nummeriert (1. 2. 3.)": "Numbered (1. 2. 3.)", "Kein Zeichen": "No bullet", "Eigenes Zeichen": "Custom character", "Eigenes Aufzählungszeichen": "Custom bullet", "Farbe des Aufzählungszeichens": "Bullet color", "Abstand Zeichen zu Text (px)": "Spacing bullet to text (px)", "Zeilenabstand (px)": "Line spacing (px)",
  "Mehrere Zeichen sind möglich. \\n trennt Zeilen, \\t trennt Tabulatoren; leer zeigt den gesamten Text als einen Eintrag.": "Multiple characters are supported. \\n splits lines, \\t splits tabs; empty keeps the entire text as one item.",
  "Reduzierte Bewegung beachten": "Respect reduced motion",
  "Lauftext": "Marquee", "Lauftext (statisch)": "Static marquee text", "Geschwindigkeit (px/s)": "Speed (px/s)", "Textkopien": "Text copies", "Abstand zwischen Kopien (px)": "Gap between copies (px)", "Bei Hover pausieren": "Pause on hover",
  "Standard-Sortierspalte": "Default sort column", "Standard-Sortierreihenfolge": "Default sort order", "Sortierreihenfolge": "Sort order", "Standardsortierung": "Default sort", "Zeilenbedingung": "Row condition", "Spaltenschlüssel": "Column key", "Präfix": "Prefix", "Suffix": "Suffix", "Platzhalter": "Placeholder", "Dezimaltrennzeichen": "Decimal separator", "Tausendertrennzeichen": "Thousands separator", "IP-Adresse": "IP address",
  "Tabelle": "Interactive Table", "CSS Tabelle – Darstellung": "CSS Table – Appearance", "CSS Tabelle – Rahmenradius": "CSS Table – Corner radius", "CSS Tabelle – Rahmen": "CSS Table – Border", "CSS Tabelle – Äußerer Schatten": "CSS Table – Outer shadow",
  "HA-Attribut (optional)": "HA attribute (optional)", "Tabellendaten (JSON, Vorschau / ohne Entität)": "Table data (JSON, preview / without entity)", "Spalten zählen (0 = automatisch)": "Column count (0 = automatic)", "Max. Zeilen (0 = alle)": "Max. rows (0 = all)", "Kopf anzeigen": "Show header", "Paginierung": "Pagination", "Zeilen pro Seite": "Rows per page", "Kopfzeile fixieren": "Sticky header", "Summenzeile markieren": "Mark summary row", "Mehrspaltensortierung": "Multi-column sorting", "Anzahl Standardsortierungen": "Default sort count", "Zeilenbedingungen": "Row conditions", "Anzahl der Bedingungen": "Condition count", "Spalte ausblenden": "Hide column", "Schlüssel": "Key", "Spaltenbreite (px, 0 = automatisch)": "Column width (px, 0 = automatic)", "Titel ausrichten": "Header alignment", "Inhalt ausrichten": "Cell alignment", "Boolean-Farbe aktiv": "Boolean checked color", "Boolean-Farbe inaktiv": "Boolean unchecked color", "Eigenes Datumsformat": "Custom date format", "Link-Ziel": "Link target", "Gleicher Tab": "Same tab", "Übergeordnetes Frame": "Parent frame", "Oberstes Frame": "Top frame", "Sortierbar": "Sortable", "Filter aktivieren": "Enable filter", "Spaltenschlüssel oder Index (ab 0)": "Column key or index (from 0)", "Zeilenfarbe": "Row color", "Textfarbe ganze Zeile": "Whole row text color", "Textfarbe Bedingungsspalte": "Condition column text color", "Kopfzeilenhintergrund": "Header background", "Hintergrund ungerade Zeile": "Odd row background", "Hintergrund gerade Zeile": "Even row background", "Kopfzeilenhöhe (px)": "Header height (px)", "Zeilenhöhe (px)": "Row height (px)", "Höhe Seitenleiste (px)": "Pagination height (px)", "Kopfzeilenrand (px)": "Header border (px)", "Kopfzeilenrandfarbe": "Header border color", "Zeilenrand (px)": "Row border (px)", "Zeilenrandfarbe": "Row border color", "Vorherige Tabellenseite": "Previous table page", "Nächste Tabellenseite": "Next table page", "Zeilen": "Rows", "Sortieren": "Sort", "Filtern": "Filter",
  "Tabellendaten müssen eine JSON-Liste von Objekten sein.": "Table data must be a JSON array of objects.",
  "Liest eine JSON-Liste aus dem HA-Zustand oder dem gewählten Attribut. Lange Listen gehören in ein Attribut. Kein Schreibhelfer nötig; die Tabelle schreibt keine HA-Werte.": "Reads a JSON array from the HA state or selected attribute. Long lists belong in an attribute. No write helper required; the table never writes HA values.",
  "Formeln verwenden Zahlenfelder der Zeile, + - * / % ** und Klammern. Kein JavaScript; ungültige Formeln zeigen den Platzhalter.": "Formulas use numeric row fields, + - * / % ** and parentheses. No JavaScript; invalid formulas display the placeholder.",
  "Markiert die letzte angezeigte Ergebniszeile mit einer Doppellinie. Summen müssen bereits in den JSON-Daten stehen; es werden keine Summen berechnet.": "Marks the last result row with a double line. Totals must already exist in the JSON data; no totals are calculated.",
  "Schieberegler": "Interactive Slider", "CSS Schieberegler – Spur": "CSS Slider – Track", "CSS Schieberegler – Daumen": "CSS Slider – Thumb", "Abstand zur Überschrift (px)": "Title spacing (px)", "Mindestwert": "Minimum value", "Maximalwert": "Maximum value", "Orientierung": "Orientation", "Min./Max. anzeigen": "Show min/max", "Wertetikett anzeigen": "Value label", "Beim Bedienen": "During interaction", "Immer": "Always", "Nie": "Never", "Schrittmarkierungen": "Step marks", "Schritte anzeigen": "Show step marks", "Schritte innerhalb der Spur": "Marks inside track", "Schritte oben / links": "Marks above / left", "Schrittmodus": "Mark mode", "Markierungsabstand": "Mark interval", "Eigene Markierungen (Kommaliste)": "Custom marks (comma-separated)", "Farbe der Gleitschiene": "Rail color", "Aktive Spurfarbe": "Active track color", "Spurbreite (px)": "Track width (px)", "Spurrundung (%)": "Track radius (%)", "Daumenfarbe": "Thumb color", "Daumengröße (px)": "Thumb size (px)", "Daumenrundung (%)": "Thumb radius (%)",
  "Zum Schreiben wird ein input_number-Helfer benötigt. Minimum, Maximum und Schritt müssen zum Helfer passen. Sensoren werden nur gelesen. Ohne Entität bleibt der Wert lokal; im Editor wird nichts geschrieben.": "Writing requires an input_number helper. Minimum, maximum and step must match the helper. Sensors are read only. Without an entity, the value stays local; the editor never writes values.",
  "Markierungsabstand ist unabhängig vom Bedienschritt. Dichte Skalen werden auf höchstens 201 Markierungen ausgedünnt; Beschriftungen passen sich der Widgetgröße an.": "Mark spacing is independent of the interaction step. Dense scales are thinned to at most 201 marks; labels adapt to the widget size.",
  "CSS Checkbox – Stil": "CSS Checkbox – Style", "Text falsch": "False text", "Text wahr": "True text", "Boxfarbe": "Box color", "Boxfarbe aktiv": "Active box color", "Boxgröße (px)": "Box size (px)", "Textposition": "Text position", "Ende": "End", "Start": "Start", "Oben": "Top", "Unten": "Bottom",
  "Schalter nutzen on/off, Zahlenpaare einen input_number-Helfer und Textpaare einen input_text-Helfer. Sensoren werden nur gelesen. Leere false-/true-Werte bedeuten false/true. Ohne Entität wird lokal geschaltet; im Editor wird nichts geschrieben.": "Switches use on/off; number pairs require an input_number helper and text pairs an input_text helper. Sensors are read only. Empty false/true values mean false/true. Without an entity, switching stays local; the editor never writes values.",
  "Ansicht": "View", "Kalender": "Calendar", "Farbregel": "Color rule",
  "Terminkalender": "Event Calendar", "Termine (HA-Entität)": "Events (HA entity)", "Termine (JSON, ohne Entität)": "Events (JSON, without entity)", "Woche": "Week", "Tag": "Day", "Liste Tag": "Day list", "Liste Woche": "Week list", "Liste Monat": "Month list", "Liste Jahr": "Year list", "Kopfzeile anzeigen": "Show header", "Monats-/Wochen-/Tageswechsel erlauben": "Allow month/week/day navigation", "Max. Termine pro Tag (0 = alle)": "Max. events per day (0 = all)", "Termin-Farbregeln": "Event color rules", "Anzahl Regeln": "Rule count", "Weitere Kalender": "Additional calendars", "Anzahl Kalender": "Calendar count", "Legende anzeigen": "Show legend", "Quellfarbe": "Source color", "Legendentext": "Legend label", "Titel enthält": "Title contains", "Terminfarbe": "Event color",
  "CSS Terminkalender – Kopfzeile": "CSS Event Calendar – Header", "CSS Terminkalender – Wochentage": "CSS Event Calendar – Weekdays", "CSS Terminkalender – Tag": "CSS Event Calendar – Day", "CSS Terminkalender – Heute": "CSS Event Calendar – Today", "CSS Terminkalender – Termin-Kacheln": "CSS Event Calendar – Event tiles", "CSS Terminkalender – Rahmen": "CSS Event Calendar – Borders",
  "Kopfzeilen-Titelfarbe": "Header title color", "Schriftgröße Titel": "Title font size", "Button-Textfarbe": "Button text color", "Button-Hintergrundfarbe": "Button background", "Button-Rahmenfarbe": "Button border color", "Button-Rahmenradius": "Button border radius", "Button-Textfarbe (Hover)": "Button text color (hover)", "Button-Hintergrundfarbe (Hover)": "Button background (hover)", "Wochentag-Textfarbe": "Weekday text color", "Wochentag-Hintergrundfarbe": "Weekday background", "Schriftgröße Wochentage": "Weekday font size", "Tageszahl-Textfarbe": "Day number color", "Schriftgröße Tageszahl": "Day number font size", "Wochenend-Hintergrundfarbe": "Weekend background", "Hintergrundfarbe Kalenderwoche": "Week number background", "Schriftgröße Kalenderwoche": "Week number font size", "Heute-Hintergrundfarbe": "Today background", "Heute-Textfarbe": "Today text color", "Heute-Rahmenfarbe": "Today border color", "Heute-Rahmenbreite": "Today border width", "Aktuelle Uhrzeit anzeigen": "Show current time", "Farbe Uhrzeit-Linie": "Current time line color", "Termin-Hintergrundfarbe": "Event background", "Termin-Textfarbe": "Event text color", "Termin-Rahmenfarbe": "Event border color", "Termin-Rahmenradius": "Event border radius", "Schriftgröße Termine": "Event font size", "Farbe +N weitere-Link": "+N more link color", "Rahmenlinien anzeigen": "Show borders",
  "Kalenderdarstellung nicht verfügbar.": "Calendar rendering unavailable.", "Keine Terminliste verfügbar.": "No event list available.", "Termine müssen eine JSON-Liste sein.": "Events must be a JSON list.", "Ungültiger Termin.": "Invalid event.", "Ungültiger Titel oder Zeitraum im Termin.": "Invalid event title or date range.",
  "Termine werden nur gelesen: calendar.* liefert HA-Termine, andere Entitäten eine JSON-Terminliste. .ics über eine HA-Kalenderintegration einbinden. Mehrere Kalender ersetzen die einzelne Quelle. Kein Schreibhelfer nötig.": "Events are read only: calendar.* supplies HA events; other entities supply a JSON event list. Import .ics through an HA calendar integration. Multiple calendars replace the single source. No write helper required.",
  "Calendar": "Calendar", "Format des Datenpunktwerts": "Entity value format", "Zeitstempel (Zahl, ms)": "Timestamp (number, ms)", "ISO-Datum (JJJJ-MM-TT)": "ISO date (YYYY-MM-DD)", "Testdatum (nur Editor)": "Test date (editor only)", "Schreibgeschützt": "Read only", "Heute hervorheben": "Highlight today", "Vergangene Tage sperren": "Disable past dates", "Zukünftige Tage sperren": "Disable future dates", "Monats-/Jahresnavigation erlauben": "Allow month/year navigation", "Erster Wochentag": "First day of week", "Montag": "Monday", "Sonntag": "Sunday", "Kalenderwochen anzeigen": "Show week numbers", "Art der Kalenderwoche": "Week number type", "Einfach": "Simple", "Größe der Tageszellen (px)": "Day cell size (px)", "Vorheriger Monat": "Previous month", "Nächster Monat": "Next month", "Monat": "Month", "Jahr": "Year", "KW": "Wk", "Datum konnte nicht gespeichert werden.": "The date could not be saved.",
  "CSS Kalender – Kopfzeile": "CSS Calendar – Header", "CSS Kalender – Wochentage": "CSS Calendar – Weekdays", "CSS Kalender – Tag": "CSS Calendar – Day", "CSS Kalender – Ausgewählter Tag": "CSS Calendar – Selected day", "CSS Kalender – Heute": "CSS Calendar – Today", "CSS Kalender – Kalenderwoche": "CSS Calendar – Week number",
  "Textfarbe Kopfzeile": "Header text color", "Symbolfarbe Kopfzeile": "Header icon color", "Symbolfarbe Kopfzeile (Hover)": "Header icon hover color", "Textfarbe Wochentage": "Weekday text color", "Textfarbe Tag": "Day text color", "Hover-Farbe Tag": "Day hover color", "Rahmenradius Tag (%)": "Day border radius (%)", "Textfarbe Tag außerhalb des Monats": "Outside-month text color", "Textfarbe gesperrter Tag": "Disabled day text color", "Hintergrundfarbe ausgewählter Tag": "Selected day background", "Textfarbe ausgewählter Tag": "Selected day text color", "Rahmenfarbe Heute": "Today border color", "Hintergrundfarbe Heute": "Today background", "Textfarbe Heute": "Today text color", "Textfarbe Kalenderwoche": "Week number text color",
  "Zum Schreiben benötigt Zeitstempel einen input_number-Helfer (Millisekunden), ISO-Datum einen input_text-Helfer (JJJJ-MM-TT). Sensoren werden nur gelesen. Ohne Entität bleibt die Auswahl lokal; im Editor wird nichts geschrieben.": "Writing timestamps requires an input_number helper (milliseconds); ISO dates require an input_text helper (YYYY-MM-DD). Sensors are read only. Without an entity, selection stays local; the editor never writes dates.",
  "CSS Trennlinie bleibt aktiv, damit die Liniengestaltung gespeichert wird.": "CSS separator stays enabled to save line styling.",
  "CSS Trennlinie": "CSS separator", "Dicke (px)": "Thickness (px)", "Enden": "Ends", "Spitz (pfeilartig)": "Pointed (arrow-like)", "Einrasten": "Snap",
  "Einrasten verbindet rechtwinklige Trennlinien innerhalb von 8 Seitenpixeln, auch als T-Verbindung. Kein HA-Helfer nötig. Bei CSS-Transformationen oder Positionsüberschreibungen ist Einrasten deaktiviert.": "Snap connects perpendicular separators within 8 page pixels, including T junctions. No HA helper is needed. CSS transforms or position overrides disable snapping.",
  "Notiz öffnen": "Open note", "Notiztext": "Note text", "Leeren": "Clear",
  "Zum Bearbeiten wird ein verfügbarer input_text-Helfer ohne Attributauswahl benötigt.": "Editing requires an available input_text helper without an attribute selection.",
  "Notiz konnte nicht gespeichert werden.": "The note could not be saved.",
  "Zum Bearbeiten wird ein input_text-Helfer benötigt. Sensoren und HA-Attribute werden nur gelesen. Der Notizdialog schreibt ausschließlich den Notiztext, ohne Voranstellen und Anhängen.": "Editing requires an input_text helper. Sensors and HA attributes are read only. The note dialog writes only the note text, without prepend or append text.",
  "Testtext gilt nur im Editor. Wie im VIS2-Note-Widget werden Text und HTML-Felder als Text angezeigt; die Runtime verwendet den Entitätswert.": "Test text is editor-only. As in VIS2 Note, text and HTML fields are displayed as text; runtime uses the entity value.",
  "Rahmen und Titel sind reine Anzeige; kein HA-Helfer nötig. HTML im Titel wird bereinigt. Position und Größe werden über CSS Allgemein gespeichert.": "Frame and title are display only; no HA helper is needed. Title HTML is sanitized. CSS General stores position and size.",
  "0 blendet den Kopfbereich aus. Ohne Titelhintergrund erhält der Titel dann eine zum Thema passende Fläche; mit Kopfbereich bleibt sie transparent.": "0 hides the header. Without a title background, the title then receives a theme-matched background; with a header it remains transparent.",
  "Die HA-Entität liefert den Bildindex: false/off entspricht 0, true/on entspricht 1. Es wird nur gelesen; kein zusätzlicher HA-Helfer nötig. Ohne Entität wird Bild [0] angezeigt.": "The HA entity supplies the image index: false/off is 0, true/on is 1. It is read only; no additional HA helper is needed. Without an entity, Image [0] is displayed.",
  "Höchster Index: maximal 200 ergibt 201 Einträge von [0] bis [200]. Deaktivierte oder leere Einträge zeigen kein Bild.": "Highest index: the maximum of 200 gives 201 entries from [0] to [200]. Disabled or empty entries display no image.",
  "Bild über die Studio-Dateiauswahl oder eine URL wählen. VIS2-Pfade mit _PRJ_NAME müssen durch den passenden Studio-Dateipfad ersetzt werden. Kein HA-Helfer nötig.": "Select an image using Studio files or a URL. Replace VIS2 paths containing _PRJ_NAME with the appropriate Studio file path. No HA helper is needed.",
  "Erlaubt normale Browseraktionen am Bild, zum Beispiel Ziehen oder das Kontextmenü. Es wird kein HA-Wert geschrieben; im Editor bleibt das Widget bearbeitbar.": "Allows normal browser actions on the image, such as dragging or the context menu. No HA state is written; the widget remains editable in the editor.",
  "Ohne Strecken: volle Breite mit ursprünglichem Seitenverhältnis; überstehende Höhe wird abgeschnitten. Mit Strecken: volle Breite und Höhe.": "Without stretching: full width with the original aspect ratio; excess height is clipped. With stretching: full width and height.",
  "0 deaktiviert regelmäßiges Neuladen. Millisekunden aktualisieren das Bild; andere Zustandsänderungen laden es nicht erneut.": "0 disables periodic reloading. Milliseconds refresh the image; unrelated state changes do not reload it.",
  "Aktualisiert mit unveränderter URL; der Browser kann seinen Cache verwenden. Ohne Haken wird ein Zeitstempel ergänzt. Kein HA-Helfer nötig.": "Refreshes the unchanged URL; the browser may use its cache. Without the checkbox, a timestamp is added. No HA helper is needed.",
  "Zustand hinzufügen": "Add state",
  "Einzeltaste": "Single button", "Getrennte Tasten": "Separate buttons", "Taster / nächsten Zustand": "Button / next state", "Schalten": "Switch", "Wert false": "False value", "Wert true": "True value",
  "Standardzustand": "Default state", "Klick-Feedback": "Click feedback", "Klick durchlassen": "Pass clicks through", "Dauer (ms)": "Duration (ms)",
  "Vergleichen nach": "Compare using", "Widget-Standard": "Widget default", "Andere HA-Entität": "Other HA entity", "Vergleichsoperator": "Comparison operator", "Klick deaktivieren wenn aktiv": "Disable click when active",
  "Inhaltsblinkintervall (ms)": "Content blink interval (ms)", "Inhaltsgröße (px, 0 = Widget)": "Content size (px, 0 = widget)", "Inhaltsgröße (px)": "Content size (px)",
  "Inhaltsfarbe": "Content color", "Randfarbe": "Border color", "Äußere Schattenfarbe": "Outer shadow color", "Innere Schattenfarbe": "Inner shadow color", "Vom Widget": "From widget", "Eigene Einstellungen": "Local settings",
  "Inhaltstyp": "Content type", "Textdekoration": "Text decoration", "Keiner": "None", "Unterstrichen": "Underline", "Überstrichen": "Overline", "Durchgestrichen": "Strikethrough",
  "Rand oben": "Top margin", "Rand rechts": "Right margin", "Rand unten": "Bottom margin", "Rand links": "Left margin", "Spiegel": "Mirror", "Drehung": "Rotation",
  "Ausrichtung": "Alignment", "Richtung": "Direction", "Spalte": "Column", "Zeile": "Row", "Start": "Start", "Ende": "End", "Raum zwischen": "Space between", "Raum rundherum": "Space around", "Gleichmäßig": "Even spacing", "Strecken": "Stretch",
  "Textausrichtung": "Text alignment", "Inhalt ausrichten": "Align content", "Reihenfolge umkehren": "Reverse order", "Hintergrundopazität": "Background opacity", "Inhaltsopazität": "Content opacity",
  "Ecken": "Corners", "Eckentyp": "Corner type", "Abgerundet": "Rounded", "Abgeschrägt": "Chamfered", "Oben links": "Top left", "Oben rechts": "Top right", "Unten rechts": "Bottom right", "Unten links": "Bottom left",
  "Größe oben": "Top width", "Größe rechts": "Right width", "Größe unten": "Bottom width", "Größe links": "Left width", "Rahmenstil": "Border style", "Durchgezogen": "Solid", "Gestrichelt": "Dashed", "Gepunktet": "Dotted", "Doppelt": "Double", "Rille": "Groove", "Erhöht": "Ridge", "Vertieft": "Inset", "Hervorgehoben": "Outset",
  "Äußerer Schatten": "Outer shadow", "Innerer Schatten": "Inner shadow", "X-Versatz": "X offset", "Y-Versatz": "Y offset", "Verwischen": "Blur", "Größe": "Size", "Drehung der Form": "Shape rotation", "Eckenradius der Form (px)": "Shape corner radius (px)", "Raute": "Diamond", "Siebeneck": "Heptagon", "Benutzerdefiniertes Polygon": "Custom polygon",
  "Polygonpunkte (%, z. B. 50% 0%, 100% 100%, 0% 100%)": "Polygon points (%, e.g. 50% 0%, 100% 100%, 0% 100%)",
  "Die HA-Entität wird nur gelesen. Für Anzeige und Navigation wird kein zusätzlicher HA-Helfer benötigt.": "The HA entity is read-only. Display and navigation do not require an additional HA helper.",
  "Kein gültiger Seitenindex": "No valid page index", "Seite nicht gefunden": "Page not found", "Eingebettete Seite": "Embedded page",
  "Die HA-Entität liefert den Seitenindex 0, 1, 2 …; false/off entspricht 0, true/on entspricht 1. Es wird nur gelesen, kein zusätzlicher HA-Helfer benötigt. Ohne Entität wird Seite [0] verwendet.": "The HA entity provides page index 0, 1, 2 …; false/off maps to 0, true/on to 1. Read-only; no additional HA helper is needed. Without an entity, Page [0] is used.",
  "Höchster Index: 1 ergibt Seite [0] und Seite [1]. Eingebettet werden Studio-Projektseiten; alle benötigten Seiten müssen beim späteren Projekt-Export enthalten sein. Keine HA-Dashboards.": "Highest index: 1 creates Page [0] and Page [1]. Embeds Studio project pages; all required pages must be included in future project exports. These are not HA dashboards.",
  "Für Visualisierungen innerhalb von Home Assistant vorgesehen. Wenn ein Export in die externe Runtime geplant ist, dieses Widget möglichst nicht verwenden. Das eingebundene Dashboard wird nicht mit exportiert und benötigt weiterhin Home Assistant sowie eine Browser-Anmeldung.": "Intended for visualizations within Home Assistant. If you plan to export to the external runtime, avoid using this widget where possible. The embedded dashboard is not included in the export and still requires Home Assistant and browser authentication.",
  "Dashboard beim Export": "Dashboard export notice", "Trotzdem exportieren": "Export anyway",
  "Dashboard in widget": "Dashboard in widget", "HA-Dashboard": "HA dashboard", "HA-Dashboard auswählen": "Select HA dashboard", "Dashboard auswählen": "Select dashboard",
  "Dashboard-Ansicht (optional)": "Dashboard view (optional)", "HA-Basis-URL (optional)": "HA base URL (optional)",
  "Dashboard auswählen oder gültigen Pfad eintragen": "Select a dashboard or enter a valid path",
  "Dashboards werden geladen …": "Loading dashboards …", "Dashboards konnten nicht geladen werden.": "Could not load dashboards.",
  "Keine HA-Dashboards gefunden. Pfad direkt im Dashboard-Feld eintragen.": "No HA dashboards found. Enter the path directly in the dashboard field.",
  "Pfad direkt im Dashboard-Feld eintragen.": "Enter the path directly in the dashboard field.",
  "Bettet eine Studio-Projektseite ein; kein HA-Helfer nötig. Für HA-Dashboards gibt es Dashboard in widget unter Spezial. Rekursive Seiteneinbettung wird verhindert.": "Embeds a Studio project page; no HA helper is needed. For HA dashboards use Dashboard in widget under Special. Recursive page embedding is prevented.",
  "HA-Dashboard auswählen oder Pfad eintragen, zum Beispiel /lovelace. Anmeldung erfolgt über die normale HA-Browsersitzung; kein HA-Helfer oder Token im Widget nötig. Maximal 800 × 640 px.": "Select an HA dashboard or enter a path, e.g. /lovelace. Authentication uses the normal HA browser session; no HA helper or token in the widget is needed. Maximum 800 × 640 px.",
  "Im HA-Ingress leer lassen: Die aktuelle HA-Adresse wird verwendet. Bei direktem Studio-Zugriff die HA-Basis-URL eintragen, zum Beispiel https://ha.example.org. Einbettung hängt von Anmeldung und Browserregeln ab.": "Leave empty in HA ingress to use the current HA address. For direct Studio access enter the HA base URL, e.g. https://ha.example.org. Embedding depends on authentication and browser rules.",
  "Auto-setzen Verzögerung (ms)": "Auto-set delay (ms)",
  "Enter bestätigt die Eingabe immer. withEnter ergänzt eine Bestätigungstaste; Auto-setzen bleibt unabhängig davon aktiv. Ohne Auto-setzen wird beim Verlassen nicht geschrieben.": "Enter always submits the input. withEnter adds a confirmation button; auto-set works independently. Without auto-set, leaving the field does not write.",
  "Mit Style: Voranstellen ist die Feldbeschriftung, Anhängen der Hilfstext. Ohne Style: bereinigtes HTML vor und hinter einem einfachen Eingabefeld.": "Styled: prepend is the field label, append is helper text. No style: sanitized HTML before and after a plain input.",
  "HA-Attribut (leer: Zustand)": "HA attribute (empty: state)", "Symbolgröße in Pixel": "Icon size in pixels", "Testtext": "Test text",
  "ioBroker-Attributdatenpunkte wie friendly_name entsprechen HA-Attributen: Entität auswählen und hier friendly_name eintragen. Leer zeigt den Zustand. Kein HA-Helfer nötig.": "ioBroker attribute datapoints such as friendly_name map to HA attributes: select the entity and enter friendly_name here. Empty displays the state. No HA helper is needed.",
  "Testtext gilt nur im Editor. Der Entitätswert und der Testtext bleiben Text; nur HTML davor und dahinter wird formatiert.": "Test text applies only in the editor. Entity values and test text remain plain text; only prepended and appended HTML is formatted.",
  "Filterwerte entsprechen den Filterwörtern der Widgets auf dieser Seite. Kein HA-Helfer nötig. Textfarben werden als HEX gespeichert; Standard gilt beim Start der Runtime.": "Filter values match widget filter words on this page. No HA helper is needed. Text colors are stored as HEX; defaults apply when runtime starts.",
  "Dropdown-Menü": "Dropdown menu", "Horizontale Tasten": "Horizontal buttons", "Vertikale Tasten": "Vertical buttons", "Klein": "Small",
  "HTML wird bereinigt angezeigt. Eingebettete Skripte und Event-Handler werden nicht ausgeführt; keine HA-Schreibentität nötig.": "HTML is sanitized. Embedded scripts and event handlers are not executed; no HA write entity is needed.",
  "HTML-Beschriftung zum Wechseln einer Projektseite; Navigation erfolgt nur in der Runtime.": "HTML label for switching project pages; navigation runs only in runtime.",
  "Unteransicht": "Subview",
  "CSS Allgemein bleibt aktiv, damit Position und Größe gespeichert werden.": "CSS General stays enabled so position and size are saved.",
  "HTML wird bereinigt angezeigt; eingebettete Skripte werden nicht ausgeführt. Seitenwechsel benötigt keinen HA-Helfer.": "HTML is sanitized; embedded scripts are not executed. Page navigation needs no HA helper.",
  "VIS2-Unteransichten dienen speziellen Navigationssystemen, zum Beispiel Jaeger Design. Diese Funktion ist in Studio noch nicht angebunden; Tabs sind davon unabhängig.": "VIS2 subviews serve special navigation systems such as Jaeger Design. Studio does not support this function yet; tabs are independent of it.",
  "0 oder leer deaktiviert die Aktualisierung. Millisekunden bauen den HTML-Inhalt neu auf; das ist keine HA-Abfragezeit.": "0 or empty disables refresh. Milliseconds rebuild the HTML content; this is not an HA polling interval.",
  "Durchsichtigkeit (Schatten/CSS)": "Transparency (shadow/CSS)",
  "SVG bei false": "SVG when false",
  "Die HA-Entität liefert den URL-Index: false/off entspricht 0, true/on entspricht 1. Es wird nur gelesen; kein zusätzlicher HA-Helfer nötig. Ohne Entität wird Frame [0] angezeigt.": "The HA entity supplies the URL index: false/off maps to 0, true/on to 1. Read-only; no additional HA helper required. Without an entity, frame [0] is displayed.",
  "Höchster Index: 20 ergibt 21 Einträge von [0] bis [20]. Deaktivierte oder leere Einträge zeigen keinen Frame.": "Highest index: 20 creates 21 entries from [0] to [20]. Disabled or empty entries display no frame.",
  "Kein Sandkasten hebt die Einschränkung der eingebetteten Seite auf. Anmeldung und Einbettung richten sich weiterhin nach Browser und Zielseite; kein HA-Helfer nötig.": "No sandbox removes restrictions on the embedded page. Authentication and embedding still depend on the browser and target page; no HA helper required.",
  "0 deaktiviert regelmäßiges Neuladen. Millisekunden aktualisieren die eingebettete Seite, nicht HA-Entitäten.": "0 disables periodic reloads. Milliseconds refresh the embedded page, not HA entities.",
  "Aktualisiert mit unveränderter URL. Ohne Haken wird ein Zeitstempel als URL-Parameter ergänzt; vorhandene Parameter und Sprungmarken bleiben erhalten.": "Refreshes the unchanged URL. Otherwise a timestamp query parameter is added; existing parameters and fragments are preserved.",
  "Kreis": "Circle",
  "Dreieck": "Triangle", "Quadrat": "Square", "Sechseck": "Hexagon", "Achteck": "Octagon", "Stern": "Star", "Pfeil": "Arrow", "Benutzerdefiniertes Polygon": "Custom polygon",
  "Liest einen Zahlenwert; kein HA-Helfer nötig. Bei 0, false oder fehlendem Zahlenwert wird die Anzeige in der Runtime ausgeblendet. Im Editor bleibt sie bearbeitbar.": "Reads a numeric value; no HA helper required. Zero, false or a missing numeric value hides the display in runtime. It remains editable in the editor.",
  "SVG bei true": "SVG when true",
  "Im Editor bleibt das SVG mindestens zu 20 % sichtbar. In der Runtime gilt die eingestellte Durchsichtigkeit vollständig.": "The SVG remains at least 20% visible in the editor. Runtime uses the configured opacity without this limit.",
  "CSS-Rand angeben, zum Beispiel 2px solid blue. Eine einzelne 2 ist keine vollständige CSS-Randangabe.": "Enter a CSS border, for example 2px solid blue. A bare 2 is not a complete CSS border.",
  "VIS2 nennt dieses Feld Durchsichtigkeit, speichert aber shadow: CSS-Schatten, zum Beispiel 2px 2px 4px #0008.": "VIS2 calls this field transparency but stores shadow: a CSS box shadow, for example 2px 2px 4px #0008.",
  "Ändert die Wachstumsrichtung, nicht den Füllstand: horizontal von rechts, vertikal von unten.": "Changes the growth direction, not the fill percentage: from the right horizontally, from the bottom vertically.",
  "Liest einen Zahlenwert, zum Beispiel Solarleistung. Es wird kein HA-Wert geschrieben und kein zusätzlicher Helfer benötigt.": "Reads a numeric value, such as solar power. It does not write HA values or require an additional helper.",
  "Rufe URL bei Klick": "Call URL on click", "URL-Aufruf fehlgeschlagen": "URL request failed",
  "Schreibt bei jedem Klick denselben Wert; kein Umschalten zwischen zwei Zuständen.": "Writes the same value on each click; does not toggle between states.",
  "Die URL wird per GET vom Browser aufgerufen, nicht über den ioBroker-Server. Browser- und Netzwerkregeln gelten.": "The URL is called via GET from the browser, not the ioBroker server. Browser and network rules apply.",
  "Schreibt einen festen Wert an switch, light, input_boolean oder einen passenden input_number-/input_text-Helfer. Ein Sensor ist kein Schreibziel.": "Writes a fixed value to switch, light, input_boolean or a compatible input_number/input_text helper. A sensor is not a write target.",
  "Umsteigerhinweise anzeigen": "Show migration hints",
  "Benötigt einen input_number-Helfer für das berechnete Ergebnis. Ohne HA-Ausgabe bleibt die Berechnung lokal.": "Requires an input_number helper for the calculated result. Without HA output, calculation stays local.",
  "Liest JSON-Zeilen aus einem HA-Zustand. Ohne Entität wird Static JSON verwendet.": "Reads JSON rows from an HA state. Without an entity, Static JSON is used.",
  "Liest einzelne JSON-Ereigniszeilen. Zum Lesen ist kein zusätzlicher Helfer nötig.": "Reads individual JSON event rows. Reading requires no additional helper.",
  "Benötigt einen passenden input_text- oder input_number-Helfer für die Bestätigung; Typ und Länge müssen zum Wert passen.": "Requires a compatible input_text or input_number helper for acknowledgment; type and length must match the value.",
  "Benötigt einen input_text-Helfer für die ausgewählte JSON-Zeile. Die maximale Textlänge des Helfers beachten.": "Requires an input_text helper for the selected JSON row. Check the helper's maximum text length.",
  "Diese zusätzlichen Schreibziele sind noch nicht angebunden; hier wird derzeit kein HA-Wert geschrieben.": "These additional write targets are not connected yet; no HA value is currently written here.",
  "Nur Anzeige: Die Entität wird gelesen, nicht geschaltet. Dafür ist kein zusätzlicher Helfer nötig.": "Display only: the entity is read, not controlled. No additional helper is needed.",
  "Benötigt einen input_number-Helfer. Minimum, Maximum und Schrittweite müssen zum Helfer passen.": "Requires an input_number helper. Minimum, maximum and step must match the helper.",
  "Benötigt einen input_number-Helfer für Zahlen oder einen input_text-Helfer für Text.": "Requires an input_number helper for numbers or an input_text helper for text.",
  "Schaltet switch, light oder input_boolean; für 0/1 benötigt es einen passenden input_number- oder input_text-Helfer.": "Controls switch, light or input_boolean; 0/1 values require a compatible input_number or input_text helper.",
  "Schaltet switch, light oder input_boolean. Für numerische Min-/Max-Werte wird ein input_number-Helfer benötigt.": "Controls switch, light or input_boolean. Numeric min/max values require an input_number helper.",
  "Benötigt eine schaltbare HA-Entität: switch, light oder input_boolean. Ein Sensor ist kein Schreibziel.": "Requires a controllable HA entity: switch, light or input_boolean. A sensor is not a write target.",
  "Benötigt eine schaltbare HA-Entität oder einen passenden input_number-/input_text-Helfer für den gewählten Zustand.": "Requires a controllable HA entity or a compatible input_number/input_text helper for the selected state.",
  "HA hat kein ioBroker-ack-Flag. Eine eigene Bestätigungsentität liefert den Anzeigezustand.": "HA has no ioBroker ack flag. A separate acknowledgment entity supplies the display state.",
  "Die HA-Entität liefert den Listenindex, nicht den angezeigten Text. Zum Anzeigen ist kein zusätzlicher Helfer nötig.": "The HA entity supplies the list index, not the displayed text. Displaying it requires no additional helper.",
  "HTML bei 'false'": "HTML for 'false'", "HTML bei 'true'": "HTML for 'true'",
  "CSS-Deklarationen verwenden, zum Beispiel font-weight: bold; color: #29c8b5;": "Use CSS declarations, for example font-weight: bold; color: #29c8b5;",
  "Testwert (nur Editor)": "Test value (editor only)", "Livewert / Vorschauzustand": "Live value / preview state",
  "Andockpunkte und ihre Belegungszähler sind standardmäßig gelb. Der separate Ausgangspunkt ist standardmäßig hellblau. Beide Farben gelten nur im Editor.": "Docking points and their counters default to yellow. The separate output point defaults to light blue. Both colors apply only in the editor.",
  "Ausgangspunkt": "Output point", "Ausgangspunkt aktivieren": "Enable output point",
  "Oben": "Top", "Unten": "Bottom", "Rechts": "Right", "Links": "Left",
  "HA Grafik – Datenfluss": "HA Grafik – Data flow", "Datenfluss": "Data flow",
  "Wert-Konverter": "Value converter", "Wert-Verbindung": "Value connection", "Wert-Berechnung": "Value calculation",
  "Konvertierung bearbeiten": "Edit conversion", "Konvertierung": "Conversion", "Wert-Konverter · Konvertierung": "Value converter · Conversion",
  "Zahl → Text": "Number → text", "Text → Zahl": "Text → number", "Schaltzustand → Zahl": "Switch state → number",
  "Zahl → Schaltzustand": "Number → switch state", "Schaltzustand → Text": "Switch state → text",
  "Schaltzustand normalisieren": "Normalize switch state", "Zahl skalieren": "Scale number",
  "Ausgangs-Dockpunkt": "Output docking point", "Wert vom Datenfluss übernehmen": "Receive value from data flow",
  "In Runtime ausblenden": "Hide in runtime", "Gewählte Ein-/Ausgangs-Dockpunkte aktivieren": "Enable selected input/output docking points",
  "Nachkommastellen (Zahl → Text)": "Decimal places (number → text)", "Dezimalkomma (Zahl → Text)": "Decimal comma (number → text)",
  "Einheit als Fallback / Ziel bei Skalierung": "Fallback unit / target unit for scaling", "Einheit im Text mit ausgeben": "Include unit in text",
  "Schaltzustand-Ausgabe": "Switch state output", "Schaltzustand invertieren": "Invert switch state",
  "Text für Ein": "Text for on", "Text für Aus": "Text for off", "Schwellwert: Ein bei Wert ≥ Grenze": "Threshold: on when value ≥ limit",
  "Faktor (Skalierung)": "Factor (scaling)", "Offset (Skalierung)": "Offset (scaling)",
  "Ersatzwert bei Fehler aktivieren": "Enable fallback on error", "Ersatzwert (Text)": "Fallback (text)",
  "Dateien suchen": "Search files",
  "Dateien in allen Unterordnern suchen": "Search files in all subfolders",
  "Dateien · /config/www/studio": "Files · /config/www/studio",
  "Keine passenden Dateien gefunden.": "No matching files found.",
  "Widgets löschen": "Delete widgets",
  "Die Widgets {names} wirklich löschen?": "Really delete widgets {names}?",
  "Frage für die nächsten 5 Minuten unterdrücken": "Suppress this question for the next 5 minutes",
  "Wertquelle": "Value source", "Home-Assistant-Entität / Vorschau": "Home Assistant entity / preview",
  "Wert vom Dockpunkt": "Value from docking point", "Vorschauwert": "Preview value", "Eingangs-Dockpunkt": "Input docking point",
  "Den gewählten Andockpunkt aktivieren. Mehrere gültige Linienwerte werden mit Vorzeichen summiert. Ohne gültigen Eingang erscheint --; null ist ein gültiger Wert.": "Enable the selected docking point. Multiple valid line values are summed with signs. Missing input displays --; zero is a valid value.",
  "Inaktive Reiter abdunkeln (%)": "Dim inactive tabs (%)",
  "Textfarbe aktiv": "Active text color", "Textfarbe nicht aktiv": "Inactive text color",
  "Tab-Hintergrundfarbe": "Tab background color",
  "Zurück\nzum\nTabs-Widget": "Back\nto\nTabs widget",
  "Anzahl der Tabs": "Number of tabs", "Vertikale Tabs": "Vertical tabs", "Tab-Variante": "Tab variant",
  "Standard": "Standard", "zentriert": "Centered", "Gesamtbreite": "Full width", "Tab-Farbe": "Tab color",
  "Tab-Titel": "Tab title", "Tab-Inhalt": "Tab content", "Eigene Widget-Fläche": "Own widget surface",
  "Vorhandene Projektseite": "Existing project page", "Tabfläche bearbeiten": "Edit tab surface",
  "Symbolgröße (px)": "Icon size (px)", "Symbolfarbe": "Icon color",
  "Zurück zum Tabs-Widget": "Back to Tabs widget", "Überlauf X": "Overflow X", "Überlauf Y": "Overflow Y",
  "Verschachtelte eigene Tabs sind noch nicht unterstützt.": "Nested own Tabs widgets are not supported yet.",
  "Widget-Aktionen": "Widget actions", "Auswählen": "Select", "Alle Widgets": "All widgets",
  "Gruppe": "Group", "Gruppieren": "Group widgets", "Gruppierung aufheben": "Ungroup",
  "Gruppe bearbeiten": "Edit group", "Gruppenbearbeitung beenden": "Finish editing group",
  "Mehr": "More", "In den Vordergrund": "Bring to front", "In den Hintergrund": "Send to back",
  "Sperren": "Lock", "Entsperren": "Unlock",
  "Slider-Schiene": "Slider track", "Slider-Regler": "Slider thumb",
  "Schienenfarbe": "Track color", "Aktive Schienenfarbe": "Active track color",
  "Spurtyp": "Track fill", "Umgekehrt": "Inverted", "Ohne aktive Spur": "No active fill",
  "Schienenstärke (px)": "Track thickness (px)", "Schienenradius (%)": "Track rounding (%)",
  "Schienenschatten": "Track shadow", "Reglerschatten": "Thumb shadow",
  "Reglerfarbe": "Thumb color", "Reglergröße (px)": "Thumb size (px)", "Reglerradius (%)": "Thumb rounding (%)",
  "X-Versatz (px)": "X offset (px)", "Y-Versatz (px)": "Y offset (px)",
  "Unschärfe (px)": "Blur (px)", "Ausdehnung (px)": "Spread (px)", "Schattenfarbe (CSS / RGBA)": "Shadow color (CSS / RGBA)",
  "Lokale Favoriten übernehmen": "Import local favorites",
  "Gemeinsame Favoriten benötigen einen HA-Admin und einen aktuellen Ingress-Aufruf.": "Shared favorites require an HA administrator and a current Ingress session.",
  "Favoriten sind nur für HA-Admins verfügbar.": "Favorites are only available to HA administrators.",
  "HA-Adminprüfung momentan nicht verfügbar.": "HA administrator verification is currently unavailable.",
  "Ungültige Favoritendaten.": "Invalid favorites data.",
  "Favoriten": "Favorites", "Als Favorit speichern": "Save favorite", "Favoriten voll": "Favorites full",
  "Favorit löschen": "Delete favorite", "Favorit gelöscht": "Favorite deleted", "Favorit gespeichert": "Favorite saved",
  "Favoriten konnten nicht geladen werden.": "Favorites could not be loaded.",
  "Favoriten konnten nicht gespeichert werden.": "Favorites could not be saved.",
  "Colorpicker": "Color picker",
  "Farbe wählen und HEX oder Farbnamen kopieren. Farbnamen sind keine CSS-Farbwerte.": "Choose a color and copy HEX or its name. Color names are not CSS color values.",
  "Farbkreis": "Color wheel", "Helligkeit": "Brightness", "Ausgabe": "Output", "Farbname": "Color name",
  "Exakter Farbname": "Exact color name", "Nächster Farbname": "Nearest color name",
  "Kopieren nicht verfügbar. Ausgabe markieren und manuell kopieren.": "Copy unavailable. Select the output and copy manually.",
  "Farbnamen konnten nicht geladen werden. HEX bleibt verfügbar.": "Color names could not be loaded. HEX remains available.",
  "Seite": "Page", "B:": "W:", "H:": "H:",
  "Skalenposition": "Scale position",
  "Zwischenmarkierungen (0 = aus)": "Intermediate marks (0 = off)",
  "Werte der Zwischenmarkierungen anzeigen": "Show intermediate mark values",
  "Neuer Tab": "New tab",
  "Runtime in neuem Tab ohne Home-Assistant-Leisten öffnen": "Open runtime in a new tab without Home Assistant bars",
  "Seiten": "Pages", "Einstellungen": "Settings", "Entitäten": "Entities", "Dateien": "Files", "Projekte": "Projects",
  "Widgets filtern": "Filter widgets", "Widgets": "Widgets", "filtern": "filter", "Widgets auswählen": "Select widgets",
  "Aktive(s) Widget(s) von": "Active widget(s) out of", "Ausgewähltes Widget": "Selected widget",
  "Keine Widgets": "No widgets", "Widgets ausgewählt": "widgets selected",
  "Widgets anhand ihrer Filterschlüssel filtern": "Filter widgets by their filter keys",
  "Eine Ebene nach vorn": "Bring forward one layer", "Eine Ebene nach hinten": "Send backward one layer",
  "Widget importieren": "Import widget", "Ausgewähltes Widget exportieren": "Export selected widget",
  "Widget duplizieren": "Duplicate widget", "Widget löschen": "Delete widget",
  "Widget-Zwischenablage": "Widget clipboard", "Ausgewählte Widgets ausschneiden": "Cut selected widgets",
  "Widgets ausschneiden": "Cut widgets", "Ausgewählte Widgets kopieren": "Copy selected widgets",
  "Widgets kopieren": "Copy widgets", "Widgets einfügen": "Paste widgets", "Bearbeiten": "Edit",
  "Widget-Verlauf": "Widget history", "Rückgängig": "Undo", "Wiederholen": "Redo",
  "Letzte Änderung rückgängig machen": "Undo last change", "Letzte rückgängig gemachte Änderung wiederholen": "Redo last undone change",
  "Ausgewählte Widgets ausrichten": "Align selected widgets", "Ausrichten": "Align",
  "Linksbündig ausrichten": "Align left", "Oben ausrichten": "Align top", "Horizontal mittig ausrichten": "Center horizontally",
  "Horizontal gleichmäßig verteilen": "Distribute horizontally", "Breite ausrichten": "Match width",
  "Rechtsbündig ausrichten": "Align right", "Unten ausrichten": "Align bottom", "Vertikal mittig ausrichten": "Center vertically",
  "Vertikal gleichmäßig verteilen": "Distribute vertically", "Höhe ausrichten": "Match height",
  "Linksbündig am ersten Widget ausrichten": "Align left with the first widget",
  "Oben am ersten Widget ausrichten": "Align top with the first widget",
  "Horizontal mittig am ersten Widget ausrichten": "Center horizontally on the first widget",
  "Breite des ersten Widgets übernehmen; lange drücken für Wunschbreite": "Use the first widget's width; press and hold for a custom width",
  "Rechtsbündig am ersten Widget ausrichten": "Align right with the first widget",
  "Unten am ersten Widget ausrichten": "Align bottom with the first widget",
  "Vertikal mittig am ersten Widget ausrichten": "Center vertically on the first widget",
  "Höhe des ersten Widgets übernehmen; lange drücken für Wunschhöhe": "Use the first widget's height; press and hold for a custom height",
  "Modus": "Mode", "Seitengröße": "Page size", "Telefon 390 × 844": "Phone 390 × 844",
  "Benutzerdefiniert": "Custom", "Breite": "Width", "Höhe": "Height", "Speichern": "Save",
  "Alle": "All", "Auswählen": "Select", "Aufheben": "Clear selection", "Widget-Auswahl": "Widget selection",
  "Seitenmenü schließen": "Close pages menu", "Neue Seite": "New page", "Widget-Palette": "Widget palette",
  "Widgets suchen": "Search widgets", "Widget-Palette durchsuchen": "Search widget palette", "Keine Widgets gefunden": "No widgets found",
  "Palette einklappen": "Collapse palette", "Eigenschaften einklappen": "Collapse properties",
  "Grundgerüst – Widgets sind eigene HA-Elemente": "Basic editor – widgets are individual HA elements",
  "Visualisierungsfläche": "Visualization canvas", "Eigenschaften": "Properties",
  "Wähle ein Widget aus, um seine Eigenschaften zu bearbeiten.": "Select a widget to edit its properties.",
  "Seiten öffnen": "Open pages", "Schließen": "Close", "Abbrechen": "Cancel", "Anwenden": "Apply",
  "Projekteinstellungen": "Project settings", "Automatisches Speichern": "Autosave",
  "Änderungen automatisch speichern": "Save changes automatically",
  "Speichern nach letzter Änderung (Sekunden)": "Save after last change (seconds)",
  "Änderungen werden nach der eingestellten Ruhezeit im aktuellen Projekt gespeichert.": "Changes are saved in the current project after the selected idle time.",
  "Sprache": "Language", "App-Sprache": "App language", "Automatisch (Home Assistant)": "Automatic (Home Assistant)", "Deutsch": "German",
  "Home-Assistant-Zustände konnten nicht geladen werden": "Home Assistant states could not be loaded",
  "Home-Assistant-Zustände wieder verfügbar": "Home Assistant states are available again",
  "Schaltbefehl gesendet; warte auf Home Assistant": "Switch command sent; waiting for Home Assistant",
  "Keine schaltbare Home-Assistant-Entität mit verfügbarem Zustand": "No controllable Home Assistant entity with an available state",
  "Schalten fehlgeschlagen": "Switch failed",
  "Diese Entität unterstützt die Schaltersteuerung nicht.": "This entity does not support switch control.",
  "Schaltbefehl läuft …": "Switch command pending …",
  "Home-Assistant-Zustand nicht geladen. Prüfe Verbindung und Entity-ID.": "Home Assistant state not loaded. Check connection and entity ID.",
  "Home-Assistant-Zustand nicht schaltbar": "Home Assistant state cannot be switched",
  "Wert an Home Assistant gesendet": "Value sent to Home Assistant",
  "Wert konnte nicht gesetzt werden": "Could not set value",
  "Ungültige Home-Assistant-Entität.": "Invalid Home Assistant entity.",
  "Der Zahlenhelfer benötigt einen endlichen Zahlenwert.": "The number helper requires a finite numeric value.",
  "Der Texthelfer benötigt höchstens 255 Zeichen.": "The text helper accepts at most 255 characters.",
  "Nur input_number und input_text können hier beschrieben werden.": "Only input_number and input_text can be written here.",
  "Ungültiger Wertbefehl.": "Invalid value command.",
  "Diese Entität unterstützt die Schaltersteuerung nicht.": "This entity does not support switch control.",
  "Ungültiger Schaltzustand.": "Invalid switch state.",
  "Ungültiger Schaltbefehl.": "Invalid switch command.",
  "JSON-Anfrage erforderlich.": "A JSON request is required.",
  "Bei Automatisch wird Deutsch nur bei deutscher Home-Assistant-Sprache angezeigt, sonst Englisch. Diese Auswahl gilt nur für diesen Browser.": "Automatic uses German only when Home Assistant is set to German; otherwise it uses English. This choice applies only to this browser.",
  "Editor und Andockpunkte": "Editor and docking points", "Farbe der Andockpunkte": "Docking point color",
  "Diese Farbe gilt für alle Andockpunkte und ihre Belegungszähler. Standard: Gelb.": "This color applies to all docking points and their occupancy counters. Default: yellow.",
  "Bei Projektänderungen laden": "Reload when project changes", "Alle Browser neu laden": "Reload all browsers",
  "Nicht automatisch neu laden": "Do not reload automatically",
  "Dunkler Bildschirm zum erneuten Verbinden": "Dark screen while reconnecting",
  "Zustands-Entprellzeit (Millisekunden)": "State debounce (milliseconds)",
  "Browserinstanz-ID": "Browser instance ID", "Neue ID": "New ID",
  "Projekt für alle Benutzer zugänglich": "Make project available to all users",
  "Titel der Runtime": "Runtime title", "Favicon / Bildpfad": "Favicon / image path",
  "Datei auswählen": "Choose file", "Nicht geladene Widgets ignorieren": "Ignore unloaded widgets",
  "Widgets (mit Filterschlüssel) im Bearbeitungsmodus filtern": "Filter widgets by filter key in edit mode",
  "Filterwirkung": "Filter action", "Ausgewählte Widgets ausblenden": "Hide selected widgets",
  "Nur ausgewählte Widgets anzeigen": "Show only selected widgets",
  "Um den Filter zu verwenden, aktiviere bei mindestens einem Widget den Bereich „Generell“ und trage dort ein Filterwort ein.": "To use the filter, enable General on at least one widget and enter a filter key there.",
  "Filter aufheben": "Clear filter", "Dateien · /config/www": "Files · /config/www",
  "Dateien-Dialog schließen": "Close files dialog", "Dateien des gewählten Typs hochladen": "Upload files of the selected type",
  "Dateien hochladen": "Upload files", "Ordner im aktuellen Verzeichnis erstellen": "Create folder in current directory",
  "Ordner erstellen": "Create folder", "Dateiliste neu laden": "Reload file list", "Dateien nach Typ filtern": "Filter files by type",
  "Dateien filtern": "Filter files", "Alle Dateien": "All files", "Bilder": "Images", "Code/JSON": "Code/JSON",
  "Audio": "Audio", "Video": "Video", "Kachelansicht anzeigen": "Show grid view", "Listenansicht anzeigen": "Show list view",
  "Ansicht wechseln": "Switch view", "Ausgewählte Pfade in die Zwischenablage kopieren": "Copy selected paths to clipboard",
  "In Zwischenablage kopieren": "Copy to clipboard", "Keine Dateien ausgewählt": "No files selected",
  "Dialog abbrechen": "Cancel dialog", "Ausgewählte Datei übernehmen": "Use selected file",
  "Bilder, Code/JSON, Text, Audio und Video bis 20 MB. Für Icons und Bildfelder können Bilddateien übernommen werden.": "Images, code/JSON, text, audio and video up to 20 MB. Image files can be used for icon and image fields.",
  "Home-Assistant-Entitäten": "Home Assistant entities", "Entitäten-Dialog schließen": "Close entities dialog",
  "Entitäten und Zustände neu laden": "Reload entities and states", "Neu laden": "Reload",
  "Name, Entity-ID oder Gerät suchen …": "Search name, entity ID or device …", "Entitäten suchen": "Search entities",
  "Entity-ID in die Zwischenablage kopieren": "Copy entity ID to clipboard", "Zwischenablage": "Clipboard",
  "Entity-ID ins aktive Widget-Feld einfügen": "Insert entity ID into active widget field", "Einfügen": "Insert",
  "Ausgewählt": "Selected", "Keine Entität ausgewählt": "No entity selected", "Entitäten werden geladen …": "Loading entities …",
  "Neues Projekt": "New project", "Icon oder Bild auswählen": "Choose icon or image",
  "Icon suchen, z. B. home, mdi:home oder atlas:home": "Search icons, e.g. home, mdi:home or atlas:home",
  "MDI-Icons auswählen oder einen Icon-Namen bzw. Bildpfad eintragen. Unterstützt werden z. B. mdi:home, atlas:home, custom:..., /local/... sowie PNG, JPG und SVG.": "Choose an MDI icon or enter an icon name or image path. Supported examples include mdi:home, atlas:home, custom:..., /local/..., PNG, JPG and SVG.",
  "Icon-Suchergebnisse": "Icon search results", "Dateien …": "Files …", "Wert übernehmen": "Use value",
};

Object.assign(ENGLISH, {
  "Abstand": "Spacing", "Addiere nichts zu URL": "Add nothing to URL", "Aktive Farbe": "Active color",
  "Akzentfarbe": "Accent color", "Allgemein": "General", "Alternativtext": "Alternative text",
  "Einstellungsbereiche": "Settings sections", "Widget-Pakete": "Widget packages", "Installierte Widget-Pakete": "Installed widget packages",
  "Installierte Tool-Pakete": "Installed tool packages", "Installierte Tools": "Installed tools", "Tool-Pakete verwalten": "Manage tool packages", "Keine zusätzlichen Widget-Pakete installiert.": "No additional widget packages installed.",
  "Keine zusätzlichen Tool-Pakete installiert.": "No additional tool packages installed.",
  "Zusätzliche Widget-Pakete werden hier angezeigt. Integrierte Widgets sind Teil der App.": "Additional widget packages appear here. Built-in widgets are part of the app.",
  "Zusätzliche Widget-Pakete mit Schnittstelle 0.1 oder 0.2. Integrierte Widgets bleiben Teil der App.": "Additional widget packages using API 0.1 or 0.2. Built-in widgets remain part of the app.",
  "Lokales .wg / .wg.zip installieren": "Install local .wg / .wg.zip", "Paketliste neu laden": "Reload package list",
  "Paket entfernen": "Remove package", "Widget-Paket wirklich entfernen?": "Really remove this widget package?",
  "Widget-Paket wird geprüft …": "Checking widget package …",
  "Widget-Paket muss auf .wg oder .wg.zip enden.": "Widget package must end in .wg or .wg.zip.",
  "Widget-Paket konnte nicht installiert werden.": "Widget package could not be installed.",
  "Paket konnte nicht entfernt werden.": "Package could not be removed.",
  "Tool-Schnittstelle 0.1: Aktionen werden erst nach Vorschau und Bestätigung ausgeführt.": "Tool API 0.1: actions run only after preview and confirmation.",
  "Lokales .tp / .tp.zip installieren": "Install local .tp / .tp.zip", "Tool-Paket muss auf .tp oder .tp.zip enden.": "Tool package must end in .tp or .tp.zip.",
  "Tool-Paket wird geprüft …": "Checking tool package …", "Tool-Paket installiert.": "Tool package installed.",
  "Tool-Paket konnte nicht installiert werden.": "Tool package could not be installed.",
  "Tool-Pakete konnten nicht geladen werden.": "Tool packages could not be loaded.",
  "Tool-Paket wirklich entfernen?": "Really remove this tool package?", "Tool-Paket konnte nicht entfernt werden.": "Tool package could not be removed.",
  "Tool ausführen": "Run tool", "Neue Hintergrundfarbe": "New background color", "Aktuelle Seite": "Current page",
  "Die Änderung betrifft nur die aktuelle Seite und kann mit Rückgängig zurückgenommen werden.": "The change affects only the current page and can be undone.",
  "Seitenhintergrund geändert. Rückgängig ist möglich.": "Page background changed. Undo is available.",
  "Installierte Tool-Pakete werden hier angezeigt. Integrierte Editor-Werkzeuge sind Teil der App.": "Installed tool packages appear here. Built-in editor tools are part of the app.",
  "Am Anfang": "At start", "Am Ende": "At end", "Am Sammelpunkt synchron ankommen": "Arrive together at collector",
  "Andockpunkt": "Docking point", "Andockpunkte": "Docking points", "Andockpunkte dauerhaft anzeigen": "Always show docking points",
  "Alle Punkte": "All points",
  "Der Haken in der Überschrift aktiviert den Bereich. Alle Punkte sind zunächst aus und lassen sich gemeinsam oder einzeln einschalten.": "The heading checkbox enables this section. All docking points start off and can be enabled together or individually.",
  "Anfang → Ende": "Start → End", "Anfangsfilter": "Initial filter", "Animation": "Animation",
  "Animation aktivieren": "Enable animation", "Animationsart": "Animation type", "Animationsfarbe": "Animation color",
  "Richtungsquelle": "Direction source", "Manuell": "Manual", "Zahlen-Entität": "Numeric entity",
  "Bool-Entität": "Boolean entity", "Bool-Richtung umkehren": "Invert boolean direction", "Teiler": "Divisor",
  "Nur eine Richtungsquelle ist aktiv. Zahlenwert / Teiler ergibt Zyklen pro Sekunde (0,05 bis 20); bei 0 stoppt die Animation.": "Only one direction source is active. Numeric value / divisor gives cycles per second (0.05 to 20); zero stops the animation.",
  "Animationstakt der Hauptlinie übernehmen (eigene Farben behalten)": "Follow main line's animation timing (keep own colors)",
  "Anwendungsleiste": "App bar", "Anzahl der Signale": "Number of signals", "Anzahl der Zustände": "Number of states",
  "Anzeige": "Display", "Anzeigen": "Show", "Auflösung": "Resolution", "Aus": "Off",
  "Ausgewählt ID": "Selected ID", "Ausrichtung": "Alignment", "Autofokus": "Autofocus",
  "Automatisch": "Automatic", "Automatisch rechtwinklig": "Automatic orthogonal",
  "Balken": "Bar", "Bedienung": "Controls",
  "Bedingte Sichtbarkeit wird aktiv, sobald die Home-Assistant-Zustandsbindung verfügbar ist.": "Conditional visibility will become active once Home Assistant state binding is available.",
  "Bedingung": "Condition", "Beschriftung (optional)": "Label (optional)", "Bestätigung ID": "Acknowledgement ID",
  "Bild": "Image", "Bild (Datei oder HA-Pfad)": "Image (file or HA path)", "Bild (URL oder HA-Pfad)": "Image (URL or HA path)",
  "Bild / Kamera": "Image / camera", "Bild aus Entity": "Image from entity", "Bild-URL / Testwert": "Image URL / test value",
  "Bildanpassung": "Image fit", "Bildgröße (px)": "Image size (px)", "Bildgröße in px": "Image size in px",
  "Bildpfad / URL": "Image path / URL", "Blinken": "Blink", "Breite (px)": "Width (px)",
  "Breitenskala": "Width scale", "Brücke / Bogen": "Bridge / arc", "Buchstaben-Abstand": "Letter spacing",
  "Button: nächsten Zustand zeigen": "Button: show next state", "CSS Allgemein": "General CSS",
  "CSS Bildstil": "CSS image style", "CSS Hintergrund": "CSS background", "CSS Klasse": "CSS class",
  "CSS Ränder": "CSS borders", "CSS Schatten und Abstand": "CSS shadow and spacing",
  "CSS Textstil": "CSS text style", "CSS-Hintergrund": "CSS background", "CSS-Klasse": "CSS class",
  "CSS-Schriftart und -Text": "CSS font and text", "CSS-Stil je Zeile (Bestandsdaten)": "CSS style per row (existing data)",
  "Darstellung": "Appearance", "Darüber": "Above", "Darunter": "Below", "Daten": "Data",
  "Datumsformat": "Date format", "Dauer (Sekunden)": "Duration (seconds)", "Deckkraft": "Opacity",
  "Der Haken in der Überschrift aktiviert oder deaktiviert alle Andockpunkte dieses Widgets.": "The checkbox in the heading enables or disables all docking points on this widget.",
  "Der Name ist optional. Lass ihn leer, wenn du das Widget zum Beispiel über ein separates Textfeld beschriftest.": "The name is optional. Leave it blank if you label the widget with a separate text field, for example.",
  "Dezimalkomma verwenden": "Use decimal comma", "Dicke": "Thickness", "Drehen": "Rotate",
  "Durchgezogen": "Solid", "Durchsichtigkeit": "Transparency", "Ecke ausblenden": "Hide corner",
  "Eckenradius": "Corner radius", "Eckenradius (px)": "Corner radius (px)", "Ein": "On",
  "Ein Parameter": "One parameter", "Einheit": "Unit", "Ende → Anfang": "End → Start",
  "Entität für Bedingung": "Condition entity", "Ereignis ID": "Event ID", "Etikett Kein Filter": "Label: no filter",
  "Extrasteuerung": "Extra control", "Falls Anwender nicht in der Gruppe": "If user is not in group",
  "Falls nicht erfüllt": "If not met", "Farbe": "Color", "Filter": "Filter",
  "Filteroptionen (durch Semikolon getrennt)": "Filter options (semicolon-separated)", "Filterwort": "Filter key",
  "Freies X": "Free X", "Freies Y": "Free Y", "Füllfarbe": "Fill color",
  "Gemeinsame Angaben für Auswahl, Suche, Filterung und Darstellung dieses Widgets.": "Common settings for selection, search, filtering and appearance of this widget.",
  "Generell": "General", "Gepunktet": "Dotted", "Gerade": "Straight", "Gestrichelt": "Dashed",
  "Gleicher Takt": "Same timing", "Grenzradius": "Border radius", "Größe": "Size",
  "Größe und Position": "Size and position", "Grundfarbe": "Base color",
  "HA Grafik – Basis": "HA Graphics – Basic", "HA Grafik – Interaktiv": "HA Graphics – Interactive",
  "HA Grafik – Spezial": "HA Graphics – Special", "Hauptlinie / Flussgruppe": "Main line / flow group",
  "Hintergrund": "Background", "Hintergrundfarbe": "Background color", "Hintergrundklasse": "Background class",
  "Höhe (px)": "Height (px)", "Höhenskala": "Height scale", "Home-Assistant-Entität": "Home Assistant entity",
  "Home-Assistant-Entity": "Home Assistant entity", "Home-Assistant-Entity (Indexwert)": "Home Assistant entity (index value)",
  "Home-Assistant-Entity (JSON-Attribut, später)": "Home Assistant entity (JSON attribute, later)",
  "Horizontal": "Horizontal", "Horizontale Position (px)": "Horizontal position (px)",
  "HTML anhängen": "Append HTML", "HTML anhängen (Plural)": "Append HTML (plural)",
  "HTML anhängen (Singular)": "Append HTML (singular)", "HTML bei false": "HTML when false",
  "HTML bei true": "HTML when true", "HTML für Aus": "HTML for off", "HTML für Ein": "HTML for on",
  "HTML voranstellen": "Prepend HTML", "HTML-Inhalt": "HTML content", "HTML-Steuerung": "HTML control",
  "HTML-Wert": "HTML value", "Icon / Iconset": "Icon / icon set", "Icon für Aus (Bild-URL)": "Off icon (image URL)",
  "Icon für Ein (Bild-URL)": "On icon (image URL)", "Iconfarbe": "Icon color", "Icongröße (px)": "Icon size (px)",
  "Immer rendern": "Always render", "Inaktiv (gesperrt)": "Inactive (locked)", "Inhalt": "Content",
  "Inhaltsanordnung": "Content layout", "Innenabstand (px)": "Padding (px)", "JSON-Testdaten": "JSON test data",
  "Kacheln": "Tile", "Kamera": "Camera", "Kein Header": "No header", "Kein Rahmen": "No border",
  "Kein Sammelpunkt": "No collector point", "Kein Sandkasten": "No sandbox", "Kein Widget / freier Punkt": "No widget / free point",
  "Keine Hauptlinie": "No main line", "Keine Option Kein Filter": "No option: no filter", "Keine Seite": "No page",
  "Klassen": "Classes", "Kleines Symbol": "Small icon", "Klicks durchlassen": "Allow click-through",
  "Kolumnanzahl": "Column count", "Kommentar": "Comment", "Kopffarbe": "Header color",
  "Kopfhöhe (px)": "Header height (px)", "Kreuzung und z-index": "Crossing and z-index",
  "Kreuzungsdarstellung": "Crossing style", "Kurve": "Curve", "Lampe": "Bulb",
  "Lampe ein/aus": "Bulb on/off", "Laufende Striche": "Moving dashes", "Lichtpunkt": "Moving light",
  "Linie": "Line", "Linienart": "Line style", "Linienbreite": "Line width", "Linienenden": "Line caps",
  "Linienfarbe": "Line color", "Links / oben": "Left / top", "Linktext": "Link text", "Lücke": "Gap",
  "Manuell": "Manual", "Manueller Zickzack-/Mehrpunktpfad": "Manual zigzag / multi-point path",
  "Maximale Verbindungen (0 = unbegrenzt)": "Maximum connections (0 = unlimited)",
  "Maximale Zeilenanzahl": "Maximum row count", "Maximum": "Maximum", "Mehrfachauswahl": "Multiple selection",
  "Mehrfachbelegung erlauben": "Allow multiple connections", "Messanzeige": "Gauge", "Minimum": "Minimum",
  "Multiplikator": "Multiplier", "Nachkommastellen": "Decimal places", "Navigation anzeigen": "Show navigation",
  "Netz": "Grid", "Neues Ereignis am Anfang": "New event at start", "Nicht im Editor zeigen": "Hide in editor",
  "Nur Anzeige": "Display only", "Nur anzeigen": "Show only", "Nur für Gruppen": "Only for groups",
  "Nur lesen": "Read only", "Objekt ID bei false": "Object ID when false", "Objekt ID bei true": "Object ID when true",
  "Oder aktiver Sammelpunkt": "Or active collector point", "Öffnen": "Open", "Optionen": "Options",
  "Pfad und Sammelpunkte": "Path and collector points", "Pfadart": "Path type", "Pfeilspitzen": "Arrowheads",
  "Puls": "Pulse", "Punkteanzahl": "Point count", "Quelle": "Source", "Rahmen": "Frame",
  "Rahmenbreite (px)": "Border width (px)", "Rahmenfarbe": "Border color", "Rahmenstil": "Border style",
  "Rand": "Border", "Randfarbe": "Border color", "Rechts / unten": "Right / bottom",
  "Regler": "Slider", "Reihenlücke (px)": "Row gap (px)", "Relative Zeit anzeigen": "Show relative time",
  "Responsive Einstellungen": "Responsive settings", "Richtung": "Direction", "Schalter": "Switch",
  "Schalter: Zustand wechseln": "Switch: change state", "Schaltfläche": "Button",
  "Schaltfläche (Icon Ein/Aus)": "Button (on/off icon)", "Schaltflächentext": "Button text",
  "Schatten": "Shadow", "Schatten aktivieren": "Enable shadow", "Schriftart-Variante": "Font variant",
  "Schriftfamilie": "Font family", "Schriftgröße": "Font size", "Schriftstärke": "Font weight",
  "Schriftstil": "Font style", "Schrittweite": "Step size", "Scroll X": "Scroll X", "Scroll Y": "Scroll Y",
  "Seite": "Page", "Sichtbar": "Visible", "Sichtbarkeit": "Visibility", "Signalbilder": "Signal images",
  "Spaltenbreite (px)": "Column width (px)", "Spaltenlücke (px)": "Column gap (px)",
  "Spurabstand (px)": "Lane spacing (px)", "Standard": "Default", "Startwidget": "Start widget",
  "Steuert die Sichtbarkeit anhand eines Home-Assistant-Zustands und optionaler Benutzergruppen.": "Controls visibility based on a Home Assistant state and optional user groups.",
  "Strecken": "Stretch", "Strichlänge": "Dash length", "Symbol": "Symbol",
  "Symbol Aus (Bild-URL)": "Off symbol (image URL)", "Symbol Ein (Bild-URL)": "On symbol (image URL)",
  "Symbol neben Text": "Symbol beside text", "Symbol über Text": "Symbol above text",
  "Synchronisierung": "Synchronization", "Tabelle": "Interactive Table", "Test-Index / Zustand": "Test index / state",
  "Testtext (HTML)": "Test text (HTML)", "Testwert": "Test value", "Testwert (HTML)": "Test value (HTML)",
  "Testwert / Zeitstempel": "Test value / timestamp", "Testzustand": "Test state",
  "Text für Aus": "Text for off", "Text für Ein": "Text for on", "Text oder Vorlage ({value})": "Text or template ({value})",
  "Text-Schatten": "Text shadow", "Textausrichtung": "Text alignment", "Textfarbe": "Text color",
  "Textwert": "Text value", "Thema": "Theme", "Titel": "Title",
  "Titel-Links-Abstand (px)": "Title left offset (px)", "Titel-Oben-Abstand (px)": "Title top offset (px)",
  "Titelfarbe": "Title color", "Titelhintergrund": "Title background", "Typ": "Type",
  "Überlagerung": "Overlay", "Update bei Aufwachen": "Update on wake", "Update bei Viewwechsel": "Update on view change",
  "Updatezeit (ms)": "Update interval (ms)", "URL bei false": "URL when false", "URL bei true": "URL when true",
  "URL beim Anklicken (optional)": "URL on click (optional)", "URL falls Wert": "URL if value", "URL öffnen": "Open URL",
  "URLs sind nutzbar; Zielentitäten und Schreibwerte werden erst mit der HA-Schreibanbindung aktiv.": "URLs work; target entities and write values become active only with HA write binding.",
  "Variante": "Variant", "Verbindung": "Connection", "Vergleich": "Comparison", "Vertikal": "Vertical",
  "Vertikale Position (px)": "Vertical position (px)", "View zum Navigieren": "View for navigation",
  "Vollbild": "Full screen", "Vorschau-/Testzustand": "Preview / test state", "Vorschau-Index": "Preview index",
  "Vorschauwert": "Preview value", "Wenn der Benutzer nicht in der Gruppe ist": "If the user is not in the group",
  "Wert": "Value", "Wert (Vorschau)": "Value (preview)", "Wert für die Bedingung": "Condition value",
  "Wert für ID bei false": "Value for ID when false", "Wert für ID bei true": "Value for ID when true",
  "Wert umkehren": "Invert value", "Werteanzahl bis": "Number of values up to",
  "Werteliste (ein Eintrag pro Zeile oder mit Semikolon)": "Value list (one per line or separated by semicolons)",
  "Widget-Darstellung": "Widget appearance", "Wortabstand": "Word spacing", "Zahlenformat": "Number format",
  "Zahlenwert": "Number value", "Zeige Scrollbar": "Show scrollbar", "Zeilenhöhe": "Line height",
  "Zentriert": "Centered", "Ziel": "Destination", "Ziel-URL für Navigation": "Destination URL for navigation",
  "Ziel-URL oder HA-Pfad": "Destination URL or HA path", "Zielwidget": "Destination widget",
  "Zustand": "State", "Zustände und Inhalte": "States and content", "Zustands-Element": "State element",
  "Zustandsabhängige Bild-Overlays, zum Beispiel für Warnungen oder Batteriestände. Die Vorschau vergleicht den konfigurierten Wert mit dem Widget-Testzustand.": "State-dependent image overlays, for example for warnings or battery levels. The preview compares the configured value with the widget's test state.",
  "Zustandswert": "State value", "Zweifarbenfluss": "Two-color flow",
  "Zwischenpunkte und Sammelpunkte": "Intermediate and collector points", "SVG-Verbindungslinie": "SVG connection line",
  "Boolesches SVG": "Boolean SVG", "Eingegebener Wert": "Input value", "Bool HTML-Steuerung": "Bool HTML control",
  "Nummer": "Number", "Auto-setzen": "Auto-set", "nur lesend": "read only", "Kein Style": "No style",
  "Min-/Max-Werte anzeigen": "Show min/max values",
  "Der Zustand passt nicht zur schaltbaren Entität": "The value does not match a switchable entity",
  "Der Zustand muss eine Zahl sein": "The value must be a number",
  "Schreibt im Runtime-Modus in input_number oder input_text; ohne Entität bleibt die Eingabe lokal.": "Writes to input_number or input_text in runtime; without an entity the input remains local.",
  "beim Bearbeiten": "while editing", "sichtbar": "visible", "aus": "off", "deaktivieren": "disable", "ausblenden": "hide",
});

Object.assign(ENGLISH, {
  "Eigenschaften-Reiter": "Property tabs", "ANSICHT": "VIEW", "SKRIPTE": "SCRIPTS",
  "Ansicht / Hintergrund": "View / background", "Globales CSS · alle Widgets dieses Projekts": "Global CSS · all widgets in this project",
  "Diese Regeln gelten projektweit. Individuelle CSS-Werte des ausgewählten Widgets findest du unter WIDGET.": "These rules apply to the whole project. Individual CSS values for the selected widget are under WIDGET.",
  "Globales Projekt-CSS": "Global project CSS", "Widget-Skripte werden in einem späteren Ausbauschritt ergänzt.": "Widget scripts will be added in a later development step.",
  "Optionen dieser Gruppe im gespeicherten Projekt übernehmen": "Include this group's options in the saved project",
  "Icon oder Bild auswählen": "Choose icon or image", "Seiten auswählen": "Select pages", "HTML bearbeiten": "Edit HTML",
  "Projekt wird noch geladen …": "Project is still loading …", "Projekteinstellungen gespeichert": "Project settings saved",
  "Name des neuen Ordners": "New folder name", "Ordner konnte nicht erstellt werden": "Could not create folder",
  "Zwischenablage nicht verfügbar": "Clipboard unavailable", "Name des neuen Projekts": "New project name",
  "Keine passenden MDI-Icons gefunden. Andere Iconsets oder Bildpfade kannst du unten direkt eintragen.": "No matching MDI icons found. You can enter other icon sets or image paths below.",
  "MDI-Katalog konnte nicht geladen werden.": "Could not load the MDI catalog.",
  "Andockpunkt aktiv": "Docking point active", "Sammelpunkt aktiv": "Collector point active",
  "Linie auswählen und Eigenschaften anzeigen": "Select line and show properties",
  "Liniennamen bearbeiten": "Edit line name", "Anfangspunkt verschieben": "Move start point",
  "Endpunkt verschieben": "Move endpoint", "Strg halten und ziehen, um die Verbindung zu lösen": "Hold Ctrl and drag to detach the connection",
  "Anfangspunkt mit Strg und Ziehen lösen": "Hold Ctrl and drag to detach the start point",
  "Endpunkt mit Strg und Ziehen lösen": "Hold Ctrl and drag to detach the endpoint",
  "Generell aktivieren": "Enable General", "Sichtbarkeit aktivieren": "Enable Visibility",
  "Generell vollständig aktivieren oder deaktivieren": "Enable or disable all General settings",
  "Sichtbarkeit vollständig aktivieren oder deaktivieren": "Enable or disable all Visibility settings",
  "Verbindung hinzugefügt": "Connection added", "Projekt automatisch gespeichert": "Project autosaved",
  "Projekt lokal gespeichert": "Project saved locally", "Filter bearbeiten": "Edit filter",
  "Letzte Widget-Änderung rückgängig gemacht": "Last widget change undone",
  "Widget-Änderung wiederholt": "Widget change redone",
  "Speichern fehlgeschlagen – bitte erneut speichern": "Save failed – please try again",
  "In Runtime sichtbar": "Visible in runtime", "In Runtime ausgeblendet": "Hidden in runtime",
  "Ausblenden": "Hide", "Einblenden": "Show", "Seitennamen bearbeiten": "Edit page name",
  "Name der Seite": "Page name", "Seite duplizieren": "Duplicate page", "Seite löschen": "Delete page",
  "Seite exportieren": "Export page", "Seite importieren": "Import page",
  "Verwendete Filterschlüssel": "Filter keys used", "Die ausgewählten Widgets besitzen keinen aktivierten Filterschlüssel.": "The selected widgets have no active filter key.",
  "Widget-Filter aufgehoben": "Widget filter cleared", "Entitäten und Zustände werden von Home Assistant geladen …": "Loading entities and states from Home Assistant …",
  "Zustand": "State", "unbekannt": "unknown", "Ohne Gerät": "Without device",
  "Keine passenden Entitäten gefunden.": "No matching entities found.",
  "WebSocket-Abhängigkeit fehlt. Erstelle das Add-on-Image neu.": "WebSocket dependency is missing. Rebuild the add-on image.",
  "Zum Übernehmen bitte genau eine Bilddatei auswählen": "Select exactly one image file to use",
  "Ausgewählte Bilddatei ins Feld übernehmen": "Use selected image file in field",
  "Upload läuft …": "Uploading …", "⬆ Hochladen": "⬆ Upload",
  "Übergeordneter Ordner": "Parent folder", "Ordner": "Folder",
  "Datei konnte nicht gelöscht werden": "Could not delete file",
  "Dieser Ordner enthält keine unterstützten Dateien.": "This folder contains no supported files.",
  "Keine Dateien dieses Typs in diesem Ordner.": "No files of this type in this folder.",
  "Projekt umbenennen": "Rename project", "Projektname": "Project name",
  "Projekt duplizieren": "Duplicate project", "Name für die Projektkopie": "Name for project copy",
  "Projekt löschen": "Delete project", "(Kopie)": "(copy)",
  "Seite „{name}“ löschen?": "Delete page “{name}”?",
  "Datei „{name}“ dauerhaft löschen?": "Permanently delete file “{name}”?",
  "Projekt „{name}“ löschen?": "Delete project “{name}”?",
  "Übernehmen": "Apply", "Gewünschte Breite": "Desired width", "Gewünschte Höhe": "Desired height",
  "Breite in Pixel": "Width in pixels", "Höhe in Pixel": "Height in pixels",
  "Punkt auf der Linie erstellen": "Create a point on the line",
  "Ein Zwischenpunkt teilt den Pfad in weitere Segmente. Nur ein Sammelpunkt kann von anderen Linien gezielt verwendet werden.": "An intermediate point splits the path into more segments. Only a collector point can be used by other lines.",
  "Punkttyp": "Point type", "Zwischenpunkt": "Intermediate point", "Sammelpunkt": "Collector point",
  "Wert-Koppelpunkt": "Value output point", "Linienpunkte": "Line points",
  "Stapel-Kopfteil": "Stack inverter head", "Batteriemodul": "Battery module", "Wechselrichter Solo": "Standalone inverter",
  "Solarpanel mit Standfuß": "Solar panel with base", "Eingangsentität (Leistung)": "Input entity (power)",
  "Schriftfarbe des Werts": "Reading text color", "Widgetkante Mitte": "Widget edge center", "Gehäusekante an unterer Naht": "Enclosure edge at lower seam",
  "Links: Position": "Left: position", "Rechts: Position": "Right: position",
  "Unten Ecke links: Rolle": "Bottom left corner: role", "Unten Ecke links: Wert": "Bottom left corner: value",
  "Unten links außen: Rolle": "Bottom outer left: role", "Unten links außen: Wert": "Bottom outer left: value",
  "Unten links innen: Rolle": "Bottom inner left: role", "Unten links innen: Wert": "Bottom inner left: value",
  "Unten rechts innen: Rolle": "Bottom inner right: role", "Unten rechts innen: Wert": "Bottom inner right: value",
  "Unten rechts außen: Rolle": "Bottom outer right: role", "Unten rechts außen: Wert": "Bottom outer right: value",
  "Unten Ecke rechts: Rolle": "Bottom right corner: role", "Unten Ecke rechts: Wert": "Bottom right corner: value",
  "Solar links oben": "Solar upper left", "Solar links unten": "Solar lower left", "Solar rechts oben": "Solar upper right", "Solar rechts unten": "Solar lower right",
  "Solar links oben: Eingang aktiv": "Solar upper left: enable input", "Solar links unten: Eingang aktiv": "Solar lower left: enable input",
  "Solar rechts oben: Eingang aktiv": "Solar upper right: enable input", "Solar rechts unten: Eingang aktiv": "Solar lower right: enable input",
  "Wie Vorlage": "Original", "Gespiegelt": "Mirrored", "Linienanschluss": "Line port",
  "Ausgangspunkt aktiv": "Enable output point", "Position des Ausgangspunkts": "Output point position",
  "Am Standrohr über dem Fuß": "At the pole above the base", "Widgetkante links": "Left widget edge", "Widgetkante rechts": "Right widget edge",
  "Solar-Modul": "Solar module", "Linienanschlüsse": "Line ports", "Ladezustand (SoC)": "State of charge (SoC)",
  "Wert anzeigen": "Show reading", "Vorschauwert": "Preview value", "Leistungsrichtung": "Power direction",
  "Richtungssymbol anzeigen": "Show direction symbol", "Positive Leistung bedeutet": "Positive power means",
  "Energie hinein": "Energy in", "Energie heraus": "Energy out", "Symbol Energie hinein": "Energy in symbol", "Symbol Energie heraus": "Energy out symbol",
  "Wertdarstellung": "Reading appearance", "Schriftgröße (px)": "Font size (px)",
  "Links: Rolle": "Left: role", "Rechts: Rolle": "Right: role", "Oben: Rolle": "Top: role", "Unten: Rolle": "Bottom: role",
  "Links: Wert": "Left: value", "Rechts: Wert": "Right: value", "Oben: Wert": "Top: value", "Unten: Wert": "Bottom: value",
  "Sammel- oder Wert-Koppelpunkt": "Collector or value output point",
  "Ein Zwischenpunkt teilt den Pfad. Ein Sammelpunkt koppelt Linien. Ein Wert-Koppelpunkt gibt den Linienwert über eine in der Runtime unsichtbare Verbindung aus.": "An intermediate point splits the path. A collector connects lines. A value output point forwards the line value through a connection hidden in runtime.",
  "Wert-Koppelpunkte sind reine Ausgänge und nur im Editor sichtbar. Ihre Verbindungen bleiben in der Runtime unsichtbar. Kreuzungen koppeln sich nie automatisch.": "Value output points are outputs visible only in the editor. Their connections stay hidden in runtime. Crossings never connect automatically.",
  "Angedockten Linienpunkt mit Strg + Maustaste ziehen": "Hold Ctrl and drag to move a docked line point",
  "Angedockten Linienpunkt mit Strg + Pfeiltaste lösen": "Hold Ctrl and press an arrow key to detach a docked line point",
  "Ziehen zum Verschieben": "Drag to move", "Verbindungslinie vollständig verschoben": "Connection line moved",
  "Linienname": "Line name", "Ziehen zum Ändern der Größe": "Drag to resize",
  "Seiten auswählen": "Select pages", "HTML-Code": "HTML code",
  "Zwischen- und Sammelpunkte": "Intermediate and collector points",
  "Nur ausdrücklich aktivierte Sammelpunkte können von anderen Linien gewählt werden. Kreuzungen koppeln sich nie automatisch.": "Other lines can choose only explicitly enabled collector points. Crossings never connect automatically.",
  "Unsichtbar": "Invisible", "Punkt": "Point", "Ring": "Ring", "Verteiler": "Distributor",
  "+ Zwischenpunkt": "+ Intermediate point", "+ Hinzufügen": "+ Add",
  "Home-Assistant-Entität auswählen": "Select Home Assistant entity", "Punkte bearbeiten": "Edit points",
  "Element hinzufügen": "Add item", "Eintrag löschen": "Delete item",
  "Anschlüsse": "Ports", "Rolle": "Role", "Eingang": "Input", "Nullstellung": "Neutral", "Ausgang": "Output",
  "Berechneten Wert weitergeben": "Pass calculated value", "SVG LineBox-Teiler (bei Übergabe)": "SVG LineBox divisor (on handoff)",
  "Verbindungspunkt": "Junction", "Kreis anzeigen": "Show circle", "Durchmesser (px)": "Diameter (px)",
  "Ausgabewert": "Output value", "Ausgabewert anzeigen": "Show output value",
  "Über dem Kreis": "Above the circle", "Unter dem Kreis": "Below the circle",
  "Randbreite (px)": "Border width (px)", "Zahlenhelfer-Ausgabe": "Number helper output",
  "Zusätzlich an Zahlenhelfer schreiben": "Also write to a number helper", "Zahlenhelfer": "Number helper",
  "Die interne Übergabe bleibt aktiv. Ein optionaler input_number-Helfer erhält die Summe nur bei einer Wertänderung.": "Internal handoff remains active. An optional input_number helper receives the sum only when its value changes.",
  "Links oben": "Left top", "Links Mitte": "Left center", "Links unten": "Left bottom",
  "Rechts oben": "Right top", "Rechts Mitte": "Right center", "Rechts unten": "Right bottom",
  "Oben 1/4": "Top 1/4", "Oben Mitte": "Top center", "Oben 3/4": "Top 3/4",
  "Unten 1/4": "Bottom 1/4", "Unten Mitte": "Bottom center", "Unten 3/4": "Bottom 3/4",
  "Nur aktive Andockpunkte erhalten eine Rolle. Eingänge werden mit Vorzeichen summiert; Ausgänge geben den Wert nur bei aktiviertem Haken weiter.": "Only enabled docking points have a role. Inputs are summed with their signs; outputs pass the value only when the checkbox is enabled.",
  "Zahlenwert / Teiler ergibt Zyklen pro Sekunde (0,05 bis 20). Ein aktiver SVG LineBox-Ausgang hat Vorrang vor der gewählten Richtungsquelle; Farbe und Linienart bleiben erhalten.": "Numeric value divided by divisor gives cycles per second (0.05 to 20). An active SVG LineBox output takes priority over the selected direction source; color and line style remain unchanged.",
});

Object.assign(ENGLISH, Object.fromEntries(Object.entries(UI_EXTRA).map(([source,row])=>[source,row.en])));
const trackedText = new WeakMap();
const trackedAttributes = new WeakMap();
const ATTRIBUTES = ["title", "aria-label", "placeholder", "alt"];
let activeLanguage = "de";
let localizationPending = false;

function homeAssistantLanguage() {
  try {
    if (window.parent !== window) {
      const parentLanguage = window.parent.document.documentElement.lang;
      if (parentLanguage) return parentLanguage;
    }
  } catch { /* Cross-origin embedding: use the browser language. */ }
  return navigator.language || "en";
}

export function getLanguagePreference() {
  const saved = localStorage.getItem(LANGUAGE_KEY);
  return ["auto", "de", "en", "fr"].includes(saved) ? saved : "auto";
}

export function resolveLanguage(preference, homeAssistantLocale) {
  if (["de", "en", "fr"].includes(preference)) return preference;
  const locale = String(homeAssistantLocale || "").match(/^(de|en|fr)(?:-|$)/i)?.[1]?.toLowerCase();
  return preference === "auto" ? locale || "en" : "en";
}

function resolvedLanguage() { return resolveLanguage(getLanguagePreference(), homeAssistantLanguage()); }

export const UI_SOURCE_TEXTS = Object.freeze(Object.keys(ENGLISH));
const canonical = new Map();
for (const [source, target] of Object.entries(ENGLISH)) if (source !== target && !Object.hasOwn(ENGLISH, target)) canonical.set(target, source);
for (const [source, target] of Object.entries(FRENCH_UI)) if (source !== target && !Object.hasOwn(ENGLISH, target)) canonical.set(target, source);
export function translateUI(source, language = "en") {
  if (typeof source !== "string" || !source) return source;
  const trimmed = source.trim(), key = Object.hasOwn(ENGLISH, trimmed) ? trimmed : canonical.get(trimmed) || trimmed;
  const dictionary = language === "fr" ? FRENCH_UI : ENGLISH;
  const translate = value => translateUI(value, language);
  let translated = language === "de" ? key : dictionary[key];
  const fr = language === "fr";
  if (!translated) {
    const entities = key.match(/^(\d+) Entitäten geladen(.*)$/);
    if (entities) translated = entities[1] + (fr ? " entités chargées" : " entities loaded") + translate(entities[2]);
  }
  if (!translated) {
    const changes = key.match(/^· (\d+) neu, (\d+) entfernt, (\d+) geändert$/);
    if (changes) translated = fr ? `· ${changes[1]} ajoutées, ${changes[2]} supprimées, ${changes[3]} modifiées` : `· ${changes[1]} added, ${changes[2]} removed, ${changes[3]} changed`;
    if (key === "· keine Änderungen") translated = fr ? "· aucun changement" : "· no changes";
  }
  if (!translated) {
    const group = key.match(/^(.+): Optionen im Projekt speichern$/);
    if (group) translated = translate(group[1]) + (fr ? ": Enregistrer les options dans le projet" : ": Save options in project");
  }
  if (!translated) {
    const group = key.match(/^(.+) vollständig aktivieren oder deaktivieren$/);
    if (group) translated = translate(group[1]) + (fr ? ": Activer ou désactiver entièrement" : ": Enable or disable completely");
  }
  if (!translated) {
    const port = key.match(/^(.+): (Rolle|Berechneten Wert weitergeben)$/);
    if (port) translated = translate(port[1]) + ": " + translate(port[2]);
  }
  if (!translated) {
    const item = key.match(/^(Wert|HTML Wert|Stil für|Bild|frames|Tab|Kalender|Farbregel|Spalte|Standardsortierung|Zeilenbedingung|Zellbedingung|Option|Hintergrundbedingung|Daten|Statuszeile) \[(\d+)\]$/);
    if (item) translated = translate(item[1]) + " [" + item[2] + "]";
  }
  if (!translated) {
    const gauge = key.match(/^(Ring|Farbstufe) (\d+)$/);
    if (gauge) translated = (gauge[1] === "Farbstufe" ? fr ? "Palier de couleur" : "Color level" : fr ? "Anneau" : "Ring") + " " + gauge[2];
  }
  if (!translated) {
    const selection = key.match(/^(\d+) Widgets ausgewählt$/);
    if (selection) translated = selection[1] + (fr ? " widgets sélectionnés" : " widgets selected");
  }
  if (!translated) {
    const heading = key.match(/^(.*) — (.+) · (.+)$/);
    if (heading) translated = heading[1] + " — " + translate(heading[2]) + " · " + heading[3];
  }
  if (!translated) {
    const line = key.match(/^Liniennamen von (.+) bearbeiten$/);
    if (line) translated = (fr ? "Modifier le nom de ligne de " : "Edit line name of ") + line[1];
  }
  if (!translated) {
    const points = key.match(/^(\d+) Punkte bearbeiten$/);
    if (points) translated = fr ? "Modifier " + points[1] + " points" : "Edit " + points[1] + " points";
  }
  if (!translated) {
    const files = key.match(/^(\d+) Datei\(en\) ausgewählt$/);
    if (files) translated = files[1] + (fr ? " fichier(s) sélectionné(s)" : " file(s) selected");
  }
  if (!translated) {
    const copied = key.match(/^(\d+) Widget\(s\) (ausgeschnitten|kopiert|eingefügt|importiert)$/);
    if (copied) translated = copied[1] + " widget(s) " + (fr ? {ausgeschnitten:"coupé(s)",kopiert:"copié(s)",eingefügt:"collé(s)",importiert:"importé(s)"} : {ausgeschnitten:"cut",kopiert:"copied",eingefügt:"pasted",importiert:"imported"})[copied[2]];
  }
  if (!translated) {
    const state = key.match(/^Zustand: (.+)$/);
    if (state) translated = (fr ? "État : " : "State: ") + state[1];
  }
  if (!translated) {
    const error = key.match(/^Entitäten konnten nicht geladen werden: (.+)$/);
    if (error) translated = (fr ? "Impossible de charger les entités : " : "Could not load entities: ") + translate(error[1]);
  }
  if (!translated) {
    const files = key.match(/^Der HA-www-Ordner ist nicht verfügbar\. Geprüfte Pfade: (.+)\. Prüfe die schreibgeschützte Konfigurationseinbindung\.$/);
    if (files) translated = fr ? "Dossier HA www indisponible. Chemins vérifiés : " + files[1] + ". Vérifiez le montage de configuration en lecture seule." : "The HA www folder is unavailable. Checked paths: " + files[1] + ". Check the read-only configuration mount.";
  }
  if (!translated && language !== "de") {
    const widget = deviceText(key, language), fallback = restText(key, language);
    if (widget !== key) translated = widget;
    else if (fallback !== key) translated = fallback;
  }
  if (!translated) return source;
  return (source.match(/^\s*/)?.[0] || "") + translated + (source.match(/\s*$/)?.[0] || "");
}
function translate(source) { return translateUI(source, activeLanguage); }

export function uiText(source, values = {}) {
  return translate(source).replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ""));
}

function excluded(element) {
  if (element.closest("[data-basic-locale], [data-widget-locale], [data-user-content], [data-basic-user-content], [data-studio-user-text]")) return true;
  if (element.closest("#projects-list .project-row button")) return false;
  if (element.id === "entity-selected-id") return false;
  if (element.classList.contains("empty") && element.closest("#objects-browser, #entities-tree")) return false;
  if (element.closest(".widget-choice-label")) return true;
  return element.closest("#stage, #page-list, #editor-page-tabs, #active-page-name, #projects-list, #widget-selector-list, #entities-tree, #objects-browser, #icon-picker-results, script, style, textarea, code, pre") !== null;
}

function localizeText(node) {
  if (!node.parentElement || excluded(node.parentElement)) return;
  const option = node.parentElement.closest("option");
  if (option && !option.hasAttribute("value")) option.setAttribute("value", option.value);
  let record = trackedText.get(node);
  if (!record || node.nodeValue !== record.applied) record = { source: node.nodeValue, applied: node.nodeValue };
  const next = translate(record.source);
  trackedText.set(node, { source: record.source, applied: next });
  if (node.nodeValue !== next) node.nodeValue = next;
}

function localizeAttributes(element) {
  if (excluded(element) && !["stage", "entities-tree"].includes(element.id)) return;
  const records = trackedAttributes.get(element) || new Map();
  for (const attribute of ATTRIBUTES) {
    if (!element.hasAttribute(attribute)) continue;
    const current = element.getAttribute(attribute);
    let record = records.get(attribute);
    if (!record || current !== record.applied) record = { source: current, applied: current };
    const next = translate(record.source);
    records.set(attribute, { source: record.source, applied: next });
    if (current !== next) element.setAttribute(attribute, next);
  }
  trackedAttributes.set(element, records);
}

function localizeDocument() {
  activeLanguage = resolvedLanguage();
  document.documentElement.lang = activeLanguage;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  let node = walker.currentNode;
  while (node) {
    if (node.nodeType === Node.TEXT_NODE) localizeText(node);
    else if (node.nodeType === Node.ELEMENT_NODE) localizeAttributes(node);
    node = walker.nextNode();
  }
}

function scheduleLocalization() {
  if (localizationPending) return;
  localizationPending = true;
  queueMicrotask(() => { localizationPending = false; localizeDocument(); });
}

export function setLanguagePreference(preference) {
  if (!["auto", "de", "en", "fr"].includes(preference)) return;
  localStorage.setItem(LANGUAGE_KEY, preference);
  activeLanguage = resolvedLanguage();
  document.documentElement.lang = activeLanguage;
  scheduleLocalization();
}

export function startLocalization() {
  localizeDocument();
  new MutationObserver((records) => {
    if (records.some(record => {
      const element = record.target.nodeType === Node.ELEMENT_NODE ? record.target : record.target.parentElement;
      return element && !element.closest("#stage");
    })) scheduleLocalization();
  }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRIBUTES });
  window.addEventListener("storage", event => { if (event.key === LANGUAGE_KEY) scheduleLocalization(); });
  try {
    if (window.parent !== window) new MutationObserver(scheduleLocalization).observe(window.parent.document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  } catch { /* Cross-origin embedding cannot observe Home Assistant's document. */ }
}
