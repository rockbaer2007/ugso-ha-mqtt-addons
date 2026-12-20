// Display labels only; translated text never becomes a storage or protocol key.
const rows=`
Runtime-Fernsteuerung|Runtime remote control|Télécommande du runtime
Runtime-Diagnose|Runtime diagnostics|Diagnostic du runtime
Projektpaket importieren|Import project package|Importer un paquet de projet
Entitätsverwendung|Entity usage|Utilisation des entités
Editor|Editor|Éditeur
Ordner {name} öffnen|Open folder {name}|Ouvrir le dossier {name}
Datei {name} auswählen|Select file {name}|Sélectionner le fichier {name}
Widget {id} an der {edge}-Kante skalieren|Resize widget {id} at the {edge} edge|Redimensionner le widget {id} sur le bord {edge}
Widget-Sprache|Widget language|Langue des widgets
Editor bereit|Editor ready|Éditeur prêt
Seitenüberlauf|Page overflow|Débordement de page
Mehrfachansichten (Bestandsdaten)|Multiple views (legacy data)|Vues multiples (données existantes)
Automatisch (App-Sprache)|Automatic (app language)|Automatique (langue de l’application)
Automatisch folgt Home Assistant: Deutsch, Englisch oder Französisch; andere Sprachen verwenden Englisch. Diese Auswahl gilt nur für diesen Browser.|Automatic follows Home Assistant: German, English or French; other languages use English. This choice applies only to this browser.|Le mode automatique suit Home Assistant : allemand, anglais ou français ; toute autre langue utilise l’anglais. Ce choix ne concerne que ce navigateur.
Seiteneinstellungen|Page settings|Paramètres de page
Aus HA erzeugen|Generate from HA|Générer depuis HA
Tools|Tools|Outils
＋ Neues Projekt|＋ New project|＋ Nouveau projet
mdi:home, atlas:home, custom:... oder /local/...|mdi:home, atlas:home, custom:... or /local/...|mdi:home, atlas:home, custom:... ou /local/...
Wird geladen …|Loading …|Chargement…
CSS allgemein|CSS General|CSS Général
Attribut|Attribute|Attribut
EIN/AUS|ON/OFF|MARCHE/ARRÊT
Kein verfügbarer HA-Helfer für die Tabellenausgabe|No available HA helper for table output|Aucun assistant HA disponible pour la sortie du tableau
Widget-Filter|Widget filter|Filtre des widgets
Tabs|Tabs|Onglets
Berechnete Werte|Calculated values|Valeurs calculées
Im Editor sichtbar, in Runtime unsichtbar. Genau eine Quelle am Eingang; Wert-Verbindungen vom Start zum Ziel. Fehlende Werte und unbekannte Schaltzustände werden gemeldet.|Visible in the editor, hidden in runtime. Exactly one input source; value connections run from source to target. Missing values and unknown switch states are reported.|Visible dans l’éditeur, invisible dans le runtime. Une seule source d’entrée ; connexions de valeur de la source à la cible. Valeurs absentes et états inconnus signalés.
Ein- und Ausgang müssen verschiedene Dockpunkte sein|Input and output must use different docking points|L’entrée et la sortie doivent utiliser des points d’accrochage différents
Ungültige Zahleneinstellung|Invalid numeric setting|Paramètre numérique invalide
SVG LineBox Math · Berechnungen|SVG LineBox Math · Calculations|SVG LineBox Math · Calculs
Vier getrennte Rechnungen. Ausgänge als Buchstabenliste, z. B. E,F;H. Eingänge A–P können in mehreren Formeln verwendet werden. Interne Übergabe ist je Rechnung zunächst aus und ersetzt am gewählten Eingang externe Leitungswerte.|Four separate calculations. Outputs as a list of letters, e.g. E,F;H. Inputs A–P can be used in several formulas. Internal handoff defaults off per calculation and replaces external line values at the selected input.|Quatre calculs indépendants. Sorties sous forme de lettres, par exemple E,F;H. Entrées A–P réutilisables dans plusieurs formules. Transmission interne désactivée au départ ; elle remplace les valeurs externes à l’entrée choisie.
Breite / Höhe (px)|Width / height (px)|Largeur / hauteur (px)
Zuordnung gültig. Formel: + − * / und Klammern; Dezimalzahlen mit Punkt.|Valid assignment. Formula: + − * / and parentheses; decimal point.|Affectation valide. Formule : + − * / et parenthèses ; point décimal.
Ausgeschaltet|Off|Désactivé
Breite und Höhe: 32 bis 2000 px|Width and height: 32 to 2000 px|Largeur et hauteur : 32 à 2000 px
Berechnung bearbeiten|Edit calculation|Modifier le calcul
Lizenz|License|Licence
Kopiert|Copied|Copié
Dropdown|Dropdown|Liste déroulante
OFF|OFF|ARRÊT
Gauge/Poti|Gauge/dial|Jauge/potentiomètre
Dialog öffnen|Open dialog|Ouvrir le dialogue
Dialog schließen|Close dialog|Fermer le dialogue
Eine gültige HTTP-/HTTPS-Quelle auswählen.|Select a valid HTTP/HTTPS source.|Choisissez une source HTTP/HTTPS valide.
Eine andere Studio-Seite als Ansicht auswählen.|Select another Studio page as the view.|Choisissez une autre page Studio comme vue.
Tooltip|Tooltip|Infobulle
Andere Widgets und Dienste laufen weiter.|Other widgets and services keep running.|Les autres widgets et services continuent.
Solarpanel mit Standrohr und Fuß|Solar panel with pole and base|Panneau solaire avec tube et pied
Akkupack|Battery pack|Bloc de batteries
Wechselrichter Kopfteil|Inverter head|Tête d’onduleur
Checkbox|Checkbox|Case à cocher
Device|Device|Appareil
Schalten fehlgeschlagen. Bitte erneut versuchen.|Switch failed. Please try again.|Échec de la commutation. Veuillez réessayer.
Modus unbekannt|Unknown mode|Mode inconnu
Manuell → Automatik|Manual → Automatic|Manuel → Automatique
Keine Wetterreihen aktiviert|No weather series enabled|Aucune série météo activée
Universal Element|Universal Element|Élément universel
Icon Toggle Button|Icon Toggle Button|Bouton à icône de commutation
Bool Checkbox|Bool Checkbox|Case booléenne
Keine aktive Spur|No active track|Aucune piste active
Aufsteigend|Ascending|Croissant
Absteigend|Descending|Décroissant
Rahmenbreite|Border width|Largeur de bordure
Ausdehnung|Spread|Étendue
Screen Resolution|Screen Resolution|Résolution de l’écran
Red Number|Red Number|Nombre rouge
Bool SVG|Bool SVG|SVG booléen
SVG shape|SVG shape|Forme SVG
Input val|Input value|Valeur saisie
View in widget|View in widget|Vue dans un widget
View in widget 8|View in widget 8|Vues multiples dans un widget
iFrame|iFrame|Cadre intégré
iFrame 8|iFrame 8|Cadres intégrés multiples
Image 8|Image 8|Images multiples
AckFlag HTML|AckFlag HTML|Confirmation HTML
String|String|Chaîne de texte
String (unescaped)|String (unescaped)|Texte non échappé
String img src|String img src|URL d’image textuelle
TimesValue|TimesValue|Valeur multipliée
Timestamp Value|Timestamp Value|Valeur horodatée
Timestamp|Timestamp|Horodatage
Last change Timestamp|Last change Timestamp|Horodatage du dernier changement
ValueList Text|ValueList Text|Liste de valeurs textuelles
ValueList HTML|ValueList HTML|Liste de valeurs HTML
ValueList HTML Style|ValueList HTML Style|Liste HTML avec styles
Bool HTML|Bool HTML|HTML booléen
Bool Select|Bool Select|Sélection booléenne
Bool HTML (control)|Bool HTML (control)|Commande HTML booléenne
HTML State|HTML State|État HTML
Table|Table|Tableau
Full Screen|Full Screen|Plein écran
HTML navigation|HTML navigation|Navigation HTML
filter - dropdown|filter - dropdown|Filtre déroulant
Horizontal line|Horizontal line|Ligne horizontale
Vertical line|Vertical line|Ligne verticale
Speech to Text|Speech to Text|Reconnaissance vocale
HTML logout|HTML logout|Déconnexion HTML
Digital Clock|Digital Clock|Horloge numérique
Flip Clock|Flip Clock|Horloge à volets
Object ID|Home Assistant entity|Entité Home Assistant
`;
export const UI_EXTRA=Object.freeze(Object.fromEntries(rows.trim().split('\n').map(line=>{const [source,en,fr]=line.split('|');return [source,{en,fr}];})));
