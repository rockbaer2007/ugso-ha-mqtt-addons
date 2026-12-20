import { FRENCH_UI } from './french-catalog.js';
// DE/EN/FR editor vocabulary. Technical keys and saved values are never translated.
const rows = `
Allgemein|General|Général
Art der Umschaltung|Toggle type|Type de commutation
Zustand bei anderem Wert|State for other values|État pour les autres valeurs
off|Off|Arrêt
on|On|Marche
Original Details|Original details|Détails originaux
Bereinigtes HTML in Listentexten|Sanitized HTML in list text|HTML nettoyé dans les textes de liste
Sperrsymbol oben (px)|Lock icon top (px)|Icône de verrouillage en haut (px)
Sperrsymbol links (px)|Lock icon left (px)|Icône de verrouillage à gauche (px)
CSS Allgemein|CSS general|CSS général
CSS Font & Text|CSS font and text|CSS police et texte
CSS Hintergrund|CSS background|CSS fond
CSS Ränder|CSS borders|CSS bordures
CSS Schatten und Abstand|CSS shadows and spacing|CSS ombres et espacement
Material-Sprache|Material language|Langue Material
Klassisch|Classic|Classique
Projektstandard|Project default|Défaut du projet
Hell|Light|Clair
Dunkel|Dark|Sombre
Schaltfläche|Button|Bouton
Boolesche Entität|Boolean entity|Entité booléenne
Erhöht|Raised|En relief
Umrandet|Outlined|Contour
Links|Left|Gauche
Rechts|Right|Droite
Mitte|Center|Centre
Klein|Small|Petit
Mittel|Medium|Moyen
Groß|Large|Grand
Schreiben|Write|Écrire
Auswählen|Select|Sélectionner
Über den Editor|From editor|Depuis l’éditeur
Entitätsoptionen|Entity options|Options de l’entité
Felder neu aus der Entität befüllen|Refill fields from entity|Remplir les champs depuis l’entité
Text löschen|Clear text|Effacer le texte
Kalenderdarstellung nicht verfügbar.|Calendar display unavailable.|Affichage du calendrier indisponible.
Keine Terminliste verfügbar.|No event list available.|Aucune liste d’événements disponible.
Termine müssen eine JSON-Liste sein.|Events must be a JSON list.|Les événements doivent être une liste JSON.
Ungültiger Termin.|Invalid event.|Événement invalide.
Ungültiger Titel oder Zeitraum im Termin.|Invalid event title or period.|Titre ou période d’événement invalide.
auto|Automatic|Automatique
targets|Multiple targets|Plusieurs cibles
cycle|Value cycle (previous mode)|Cycle de valeurs (ancien mode)
mapped|Mapped values (previous mode)|Valeurs associées (ancien mode)
name|Page name / ID|Nom / ID de page
index|Numeric index|Index numérique
links|Page links (previous mode)|Liens de pages (ancien mode)
state|State|État
static|Static|Statique
always|Always|Toujours
none|None|Aucun
average|Average|Moyenne
last|Last|Dernière
sum|Sum|Somme
duration|Duration (seconds)|Durée (secondes)
percent|Percentage|Pourcentage
value|Value|Valeur
round|Round|Rond
linear|Linear|Linéaire
horizontal|Horizontal|Horizontal
vertical|Vertical|Vertical
navigation|Navigation|Navigation
link|Link|Lien
text|Text|Texte
image|Image|Image
number|Number|Nombre
boolean|Boolean|Booléen
date|Date|Date
time|Time|Heure
datetime|Date and time|Date et heure
password|Password|Mot de passe
de|German|Allemand
en|English|Anglais
fr|French|Français
top|Top|Haut
bottom|Bottom|Bas
left|Left|Gauche
right|Right|Droite
center|Center|Centre
flex-start|Left|Gauche
flex-end|Right|Droite
standard|Standard|Standard
card|Card|Carte
cardOutlined|Outlined card|Carte avec contour
Basic|Basic|Simple
BasicHeader|Header above image|En-tête au-dessus de l’image
BasicHeaderOverlay|Header over image|En-tête sur l’image
Horizontal|Horizontal|Horizontal
category|Categories|Catégories
line|Line|Ligne
bar|Bar|Barres
pie|Pie|Secteurs
doughnut|Doughnut|Anneau
permanent|Permanent|Permanent
modal|Modal|Modal
monday|Monday|Lundi
sunday|Sunday|Dimanche
month|Month|Mois
week|Week|Semaine
day|Day|Jour
year|Year|Année
listWeek|Week list|Liste hebdomadaire
axis3|Axis 3|Axe 3
axis4|Axis 4|Axe 4
min|Minimum|Minimum
max|Maximum|Maximum
exist|Exists|Existe
not exist|Does not exist|N’existe pas
consist|Contains|Contient
not consist|Does not contain|Ne contient pas
json|JSON|JSON
editor|Editor|Éditeur
select|Select|Sélection
write|Write|Écriture
raised|Raised|En relief
outlined|Outlined|Contour
regular|Regular|Classique
solo|Solo|Solo
solo-rounded|Solo rounded|Solo arrondi
solo-shaped|Solo shaped|Solo façonné
filled|Filled|Rempli
filled-rounded|Filled rounded|Rempli arrondi
filled-shaped|Filled shaped|Rempli façonné
outlined-rounded|Outlined rounded|Contour arrondi
outlined-shaped|Outlined shaped|Contour façonné
no|None|Aucun
prepend|Leading|Avant
prepend-inner|Inner leading|Intérieur avant
append-outer|Outer trailing|Extérieur après
inputPerEditor|From editor|Depuis l’éditeur
jsonStringObject|JSON string|Chaîne JSON
multistatesObject|Entity options|Options de l’entité
valueList|Value list|Liste de valeurs
Darstellung|Appearance|Apparence
erweitert|advanced|avancé
Abstand|Spacing|Espacement
Abstand zum Rand (px)|Edge spacing (px)|Espacement du bord (px)
Achsen|Axes|Axes
Addition|Addition|Addition
Aktion|Action|Action
Angehängter Text|Suffix text|Texte ajouté
Anhänge der Eingabe|Input affixes|Affixes du champ
Ansicht|View|Vue
Anzahl Datenreihen|Series count|Nombre de séries
Anzahl Editor-Zeilen|Editor row count|Nombre de lignes
Anzahl Menüpunkte|Menu item count|Nombre d’entrées
Anzahl Seiten|Page count|Nombre de pages
Anzahl Teilstriche|Tick count|Nombre de graduations
Attribut|Attribute|Attribut
Auf mobilen Geräten vibrieren (ms)|Mobile vibration (ms)|Vibration mobile (ms)
Ausgewählte Farbe|Selected color|Couleur sélectionnée
Ausrichtung|Orientation|Orientation
Automatisch fokussieren|Autofocus|Mise au point automatique
Bedienung|Control|Commande
Beschriftung|Label|Libellé
Beschriftung der Eingabe|Input label|Libellé du champ
Bezeichnung|Label|Libellé
Bild-URL|Image URL|URL de l’image
Boolesche Entität zum Anzeigen des Dialogs|Boolean entity opening the dialog|Entité booléenne ouvrant le dialogue
Breite|Width|Largeur
Breite (px)|Width (px)|Largeur (px)
Button Layout|Button layout|Disposition du bouton
Buttontext|Button text|Texte du bouton
Daten|Data|Données
Daten des Menüs|Menu data|Données du menu
Datenquelle|Data source|Source des données
Datumformat|Date format|Format de date
Deckkraft der Hintergrundüberlagerung|Overlay opacity|Opacité de la superposition
Diagrammdaten|Chart data|Données du graphique
Diagrammtitel|Chart title|Titre du graphique
Eckenradius|Corner radius|Rayon des coins
Eingabe|Input|Saisie
Eingabemethode|Input method|Méthode de saisie
Eingabemodus|Input mode|Mode de saisie
Eingabetyp|Input type|Type de saisie
Einheit|Unit|Unité
Entität|Entity|Entité
Erster Wochentag|First weekday|Premier jour de la semaine
Erweiterte Optionen anzeigen|Show advanced options|Afficher les options avancées
Faktor|Factor|Facteur
Farbe|Color|Couleur
Farbe ausgewählt|Selected color|Couleur sélectionnée
Farbe der Trennlinie|Divider color|Couleur du séparateur
Farbe des Vollbildsymbols|Fullscreen icon color|Couleur de l’icône plein écran
Farbe des Vollbildsymbols gedrückt|Pressed fullscreen icon color|Couleur de l’icône plein écran appuyée
Farbe gedrückt|Pressed color|Couleur à l’appui
Farbschema|Color scheme|Jeu de couleurs
Fortschritt|Progress|Progression
Gestaltungsstil|Design style|Style graphique
Gestreift|Striped|Rayé
Griffgröße|Handle size|Taille de la poignée
Größe und Position|Size and position|Taille et position
Hintergrund heute|Today background|Fond du jour actuel
Hintergrundfarbe|Background color|Couleur de fond
Hintergrundfarbe ausgewählt|Selected background color|Couleur de fond sélectionnée
Hintergrundfarbe der Fußzeile|Footer background color|Couleur de fond du pied
Hintergrundfarbe der Kopfzeile|Header background color|Couleur de fond de l’en-tête
Hintergrundfarbe hover|Hover background color|Couleur de fond au survol
Home-Assistant-Entität|Home Assistant entity|Entité Home Assistant
Horizontal scrollen|Horizontal scrolling|Défilement horizontal
Hover-Farbe|Hover color|Couleur au survol
Höhe|Height|Hauteur
Höhe (px)|Height (px)|Hauteur (px)
Höhe der Fußzeile|Footer height|Hauteur du pied
Höhe der Kopfzeile|Header height|Hauteur de l’en-tête
Höhe des Menüpunktes|Menu item height|Hauteur de l’entrée
Höhe einer Ansicht|View height|Hauteur d’une vue
Icon-Spalten|Icon columns|Colonnes d’icônes
Immer anzeigen|Always show|Toujours afficher
Inhalt|Content|Contenu
Inhalt als isoliertes HTML anzeigen|Show content as isolated HTML|Afficher le contenu en HTML isolé
Inneres vorangestelltes Symbol|Inner leading icon|Icône intérieure avant
Äußeres angehängtes Symbol|Outer trailing icon|Icône extérieure après
Inneres angehängtes Symbol|Inner trailing icon|Icône intérieure après
JSON (Chart.js oder Punkte)|JSON (Chart.js or points)|JSON (Chart.js ou points)
JSON-Daten|JSON data|Données JSON
JSON-Punkte|JSON points|Points JSON
JSON-String|JSON string|Chaîne JSON
JSON-Termine|JSON events|Événements JSON
Kalender|Calendar|Calendrier
Kalender Layout|Calendar layout|Disposition du calendrier
Kalenderwochen anzeigen|Show week numbers|Afficher les numéros de semaine
Karte|Card|Carte
Klicksound abspielen|Play click sound|Jouer un son au clic
Klicksound-Lautstärke|Click sound volume|Volume du son au clic
Kopfzeile anzeigen|Show header|Afficher l’en-tête
Layout|Layout|Disposition
Layout Dialog|Dialog layout|Disposition du dialogue
Layout Eingabe|Input layout|Disposition du champ
Layout Kopfzeile|Header layout|Disposition de l’en-tête
Layout der Schaltflächen in der Dialogfußzeile|Dialog footer buttons|Boutons du pied du dialogue
Legende anzeigen|Show legend|Afficher la légende
Linienbreite|Line width|Épaisseur de ligne
Link (HTTP/HTTPS)|Link (HTTP/HTTPS)|Lien (HTTP/HTTPS)
Maximale Breite (px)|Maximum width (px)|Largeur maximale (px)
Maximale Textlänge|Maximum text length|Longueur maximale du texte
Maximum|Maximum|Maximum
Menü-Layout|Menu layout|Disposition du menu
Menü-Schrift|Menu typography|Typographie du menu
Menüsymbol|Menu icon|Icône du menu
Methode zum Anzeigen des Dialogs|Dialog trigger|Déclencheur du dialogue
Minimum|Minimum|Minimum
Mobil-Breakpoint|Mobile breakpoint|Seuil mobile
Nach Löschen öffnen|Open after clearing|Ouvrir après effacement
Nachkommastellen|Decimal places|Décimales
Nahtlos (ohne Rahmen)|Seamless (no border)|Sans cadre
Name|Name|Nom
Navigation erlauben|Allow navigation|Autoriser la navigation
Nur anzeigen|Read only|Lecture seule
Offset|Offset|Décalage
Position|Position|Position
Positionsoffset verwenden|Use position offset|Utiliser un décalage de position
Primärfarbe|Primary color|Couleur principale
Präfix|Prefix|Préfixe
Punkte anzeigen|Show points|Afficher les points
Quelle (HTTP/HTTPS oder relativer Pfad)|Source (HTTP/HTTPS or relative path)|Source (HTTP/HTTPS ou chemin relatif)
Quittierungs-Entität|Acknowledgement entity|Entité d’acquittement
Quittierungswert|Acknowledgement value|Valeur d’acquittement
Randfarbe|Border color|Couleur de bordure
Randfarbe ausgewählt|Selected border color|Couleur de bordure sélectionnée
Randfarbe hover|Hover border color|Couleur de bordure au survol
Rasterfarbe|Grid color|Couleur de grille
Regler|Slider|Curseur
Sandbox deaktivieren|Disable sandbox|Désactiver le bac à sable
Schaltfläche in voller Breite|Full-width button|Bouton pleine largeur
Schaltflächengröße|Button size|Taille du bouton
Schaltflächenposition|Button position|Position du bouton
Schaltflächenstil|Button style|Style du bouton
Schaltwerte|Switch values|Valeurs de commutation
Schließen beim Klicken außerhalb|Close on outside click|Fermer au clic extérieur
Schreibwert|Write value|Valeur à écrire
Schriftart|Font family|Police
Schriftfarbe|Font color|Couleur de police
Schriftgröße|Font size|Taille de police
Schrittweite|Step|Pas
Seiten|Pages|Pages
Sekundäre Farbe|Secondary color|Couleur secondaire
Skala|Scale|Échelle
Spalten|Columns|Colonnes
Spalten (Schlüssel:Beschriftung)|Columns (key:label)|Colonnes (clé:libellé)
Sperr-Entität|Lock entity|Entité de verrouillage
Spurbreite|Track width|Épaisseur de piste
Studio-Seite|Studio page|Page Studio
Suffix|Suffix|Suffixe
Symbol|Icon|Icône
Symbol (Text oder Unicode)|Icon (text or Unicode)|Icône (texte ou Unicode)
Symbol AUS|OFF icon|Icône ARRÊT
Symbol EIN|ON icon|Icône MARCHE
Symbol des ausgewählten Elements|Selected item icon|Icône de l’entrée sélectionnée
Symbole|Icons|Icônes
Symbolfarbe|Icon color|Couleur d’icône
Symbolfarbe ausgewählt|Selected icon color|Couleur d’icône sélectionnée
Symbolfarbe hover|Hover icon color|Couleur d’icône au survol
Symbolfarbe im Textfeld|Text field icon color|Couleur d’icône du champ
Symbolgröße|Icon size|Taille d’icône
Symbolhöhe|Icon height|Hauteur d’icône
Symbolposition|Icon position|Position d’icône
Teilstriche anzeigen|Show ticks|Afficher les graduations
Termin-Schriftgröße|Event font size|Taille du texte des événements
Terminfarbe|Event color|Couleur d’événement
Termintextfarbe|Event text color|Couleur du texte d’événement
Text|Text|Texte
Text bei AUS|OFF text|Texte ARRÊT
Text bei EIN|ON text|Texte MARCHE
Text des Schließen-Buttons|Close button text|Texte du bouton de fermeture
Text-Löschen-Symbol|Clear icon|Icône d’effacement
Text-Löschen-Symbol anzeigen|Show clear icon|Afficher l’icône d’effacement
Textausrichtung|Text alignment|Alignement du texte
Textbreite (%)|Text width (%)|Largeur du texte (%)
Textfarbe|Text color|Couleur du texte
Textfarbe ausgewählt|Selected text color|Couleur du texte sélectionné
Textgröße|Text size|Taille du texte
Titel|Title|Titre
Trennlinie anzeigen|Show divider|Afficher le séparateur
Unbestimmter Fortschritt|Indeterminate progress|Progression indéterminée
Untertext der Eingabe|Input hint|Aide du champ
Verlauf in Stunden|History hours|Heures d’historique
Versatz X|X offset|Décalage X
Versatz Y|Y offset|Décalage Y
Vertikal scrollen|Vertical scrolling|Défilement vertical
Vollbild bei Bildschirmbreite bis (px)|Fullscreen below width (px)|Plein écran sous la largeur (px)
Vollbild-Symbol zum Schließen|Fullscreen close icon|Icône de fermeture plein écran
Vorangestellter Text|Prefix text|Texte avant
Vorangestelltes Symbol|Leading icon|Icône avant
Vorschauwert|Preview value|Valeur d’aperçu
Wert|Value|Valeur
Wert AUS|OFF value|Valeur ARRÊT
Wert EIN|ON value|Valeur MARCHE
Wert anzeigen|Show value|Afficher la valeur
Wertefolge (Semikolon)|Value sequence (semicolon)|Séquence de valeurs (point-virgule)
Werteliste|Value list|Liste de valeurs
Werteliste: Beschriftung|Value list: labels|Liste de valeurs : libellés
Werteliste: Bilder|Value list: images|Liste de valeurs : images
Wertformat|Value format|Format de valeur
Werttyp|Value type|Type de valeur
Y-Maximum|Y maximum|Maximum Y
Y-Minimum|Y minimum|Minimum Y
Zeilen Layout|Row layout|Disposition des lignes
Zeilenhöhe|Row height|Hauteur de ligne
Zielseite|Target page|Page cible
Zu schreibender Wert|Value to write|Valeur à écrire
Zustandswert|State value|Valeur d’état
Zweiter Text|Secondary text|Texte secondaire
Zähler anzeigen|Show counter|Afficher le compteur
Zählerlayout|Counter layout|Disposition du compteur
iFrame Einstellungen|iFrame settings|Paramètres iFrame
z-Index|z-index|z-index
Überlagerungsfarbe des Hintergrunds|Overlay background color|Couleur de superposition
Überschrift|Heading|Titre
Überschrift anzeigen|Show heading|Afficher le titre
Feedback und Sperre|Feedback and lock|Retour et verrouillage
Sperre aktivieren|Enable lock|Activer le verrouillage
Automatisch sperren nach (s)|Lock automatically after (s)|Verrouiller après (s)
Sperrsymbol|Lock icon|Icône de verrouillage
Sperrsymbolgröße|Lock icon size|Taille de l’icône de verrouillage
Sperrsymbolfarbe|Lock icon color|Couleur de l’icône de verrouillage
Original Button|Original button|Bouton original
Beschriftung bei EIN|ON label|Libellé MARCHE
Beschriftung bei AUS|OFF label|Libellé ARRÊT
Textfarbe bei EIN|ON text color|Couleur du texte MARCHE
Textfarbe bei AUS|OFF text color|Couleur du texte ARRÊT
Hintergrund bei EIN|ON background|Fond MARCHE
Hintergrund bei AUS|OFF background|Fond ARRÊT
Symbol bei EIN|ON icon|Icône MARCHE
Symbolfarbe bei EIN|ON icon color|Couleur d’icône MARCHE
Abstand Text und Symbol|Text to icon spacing|Espacement texte et icône
In neuem Fenster öffnen|Open in new window|Ouvrir dans une nouvelle fenêtre
Taster-Modus|Momentary button|Bouton momentané
Mehrziel-Aktion|Multiple-target action|Action sur plusieurs cibles
Mehrziel-Modus|Multiple-target mode|Mode multicible
Anzahl Ziele|Target count|Nombre de cibles
Verzögerung (ms)|Delay (ms)|Délai (ms)
Button-Regler|Button slider|Curseur du bouton
Reglerform|Slider shape|Forme du curseur
Original Schalter|Original toggle|Interrupteur original
Beschriftungsposition|Label position|Position du libellé
Symbol im Schalter|Switch icon|Icône de l’interrupteur
Schalterfarbe EIN|ON switch color|Couleur de l’interrupteur MARCHE
Schalterspurfarbe|Switch track color|Couleur de piste de l’interrupteur
Schaltergriff-Farbe|Switch thumb color|Couleur du bouton de l’interrupteur
Checkbox-Farbe|Checkbox color|Couleur de case à cocher
Checkbox-Randfarbe|Checkbox border color|Couleur de bordure de case
Original Regler|Original slider|Curseur original
Regler umkehren|Reverse slider|Inverser le curseur
Arbeitsstatus-Entität|Working state entity|Entité d’état de travail
Erst beim Loslassen schreiben|Write on release|Écrire au relâchement
Skalenbeschriftungen (Semikolon)|Tick labels (semicolon)|Graduations (point-virgule)
Wertdarstellung|Value presentation|Présentation de la valeur
Mindestens Nachkommastellen|Minimum decimals|Décimales minimales
Maximal Nachkommastellen|Maximum decimals|Décimales maximales
Startwinkel|Start angle|Angle initial
Bogenlänge|Arc length|Longueur d’arc
Gegen Uhrzeigersinn|Counterclockwise|Sens antihoraire
Kreisgröße|Circle size|Taille du cercle
Innere Farbe|Inner color|Couleur intérieure
Original Fortschritt|Original progress|Progression originale
Drehung|Rotation|Rotation
Fortschrittsfarbe|Progress color|Couleur de progression
Spurfarbe|Track color|Couleur de piste
Erster Farbschwellwert|First color threshold|Premier seuil de couleur
Erste Schwellenfarbe|First threshold color|Première couleur de seuil
Zweiter Farbschwellwert|Second color threshold|Deuxième seuil de couleur
Zweite Schwellenfarbe|Second threshold color|Deuxième couleur de seuil
Eigener Werttext|Custom value text|Texte de valeur personnalisé
Werttextfarbe|Value text color|Couleur du texte de valeur
Original Wertanzeige|Original value display|Affichage de valeur original
Anzeigebedingung|Display condition|Condition d’affichage
Vergleichswert|Comparison value|Valeur de comparaison
Änderungseffekt aktivieren|Enable change effect|Activer l’effet de changement
Effektfarbe|Effect color|Couleur de l’effet
Effektdauer (ms)|Effect duration (ms)|Durée de l’effet (ms)
Symbolmodus|Icon mode|Mode d’icône
Original Karte|Original card|Carte originale
Kartenlayout|Card layout|Disposition de carte
Untertitel|Subtitle|Sous-titre
Titel anzeigen|Show title|Afficher le titre
Text anzeigen|Show text|Afficher le texte
Titel-Schriftgröße|Title font size|Taille du titre
Titelfarbe|Title color|Couleur du titre
Inhaltsfarbe|Content color|Couleur du contenu
Titelhintergrund|Title background|Fond du titre
Inhaltshintergrund|Content background|Fond du contenu
Bildaktualisierung (s)|Image refresh (s)|Actualisation d’image (s)
Original Liste|Original list|Liste originale
Listenlayout|List layout|Disposition de liste
Zeilenhintergrund|Row background|Fond de ligne
Maximale Meldungen|Maximum alerts|Nombre maximal d’alertes
Kompakte Meldungen|Compact alerts|Alertes compactes
Meldungsrandfarbe|Alert border color|Couleur de bordure d’alerte
Original Tabelle|Original table|Tableau original
Tabellenlayout|Table layout|Disposition du tableau
Feste Kopfzeile|Fixed header|En-tête fixe
Spalte anzeigen|Show column|Afficher la colonne
Spaltentyp|Column type|Type de colonne
Kein Zeilenumbruch|No wrapping|Sans retour à la ligne
Bildgröße|Image size|Taille d’image
Original Diagramm|Original chart|Graphique original
Diagrammtyp|Chart type|Type de graphique
Donut-Innengröße (%)|Doughnut cutout (%)|Découpe de l’anneau (%)
Farbpalette|Color palette|Palette de couleurs
Balkenbreite|Bar width|Largeur des barres
Randbreite|Border width|Épaisseur de bordure
Tooltip anzeigen|Show tooltip|Afficher l’infobulle
Wertlabels anzeigen|Show value labels|Afficher les valeurs
Legendenposition|Legend position|Position de légende
Legenden-Schriftgröße|Legend font size|Taille de légende
Achsen-Schriftgröße|Axis font size|Taille des axes
Achsenbeschriftung drehen|Rotate axis labels|Tourner les libellés des axes
X-Achsentitel|X axis title|Titre de l’axe X
Y-Achsentitel|Y axis title|Titre de l’axe Y
Punktgröße|Point size|Taille des points
Animation (ms)|Animation (ms)|Animation (ms)
X-Achsentyp|X axis type|Type d’axe X
Verlauf-Auswertung|History analysis|Analyse d’historique
Aggregation|Aggregation|Agrégation
Intervall (Minuten)|Interval (minutes)|Intervalle (minutes)
Y-Achse|Y axis|Axe Y
Stapel-ID|Stack ID|ID de pile
Linie füllen|Fill line|Remplir la ligne
Stufenlinie|Stepped line|Ligne en escalier
Original Ansichten|Original views|Vues originales
Ansichtsauswahl|View selection|Sélection de vue
Navigationsmodus|Navigation mode|Mode de navigation
Ansichten erhalten|Keep views mounted|Conserver les vues
Alle Ansichten vorladen|Preload all views|Précharger toutes les vues
Einblendung (ms)|Fade in (ms)|Fondu entrant (ms)
Ansichtstitel anzeigen|Show view title|Afficher le titre de vue
Hinweis ausblenden|Hide message|Masquer le message
Mobile Spalten|Mobile columns|Colonnes mobiles
Tablet-Breakpoint|Tablet breakpoint|Seuil tablette
Tablet-Spalten|Tablet columns|Colonnes tablette
Drawer-Modus|Drawer mode|Mode du panneau latéral
Drawer-Breite|Drawer width|Largeur du panneau latéral
Permanenter Drawer ab (px)|Permanent drawer above (px)|Panneau permanent au-delà de (px)
Drawer-Kopfzeile|Drawer header|En-tête du panneau
Auswahl als Titel|Use selection as title|Utiliser la sélection comme titre
Elterneinträge auswählbar|Allow parent selection|Autoriser la sélection du parent
Entität für ausgewählten Namen|Entity for selected name|Entité pour le nom sélectionné
App-Bar-Höhe|App bar height|Hauteur de barre
App-Bar-Hintergrund|App bar background|Fond de barre
App-Bar-Titelfarbe|App bar title color|Couleur du titre de barre
Drawer-Hintergrund|Drawer background|Fond du panneau
Elternindex|Parent index|Index du parent
Sichtbar ab Breite|Visible above width|Visible à partir de la largeur
Sichtbar bis Breite|Visible below width|Visible jusqu’à la largeur
Sichtbarkeits-Entität|Visibility entity|Entité de visibilité
Bedingung|Condition|Condition
Original Eingabe|Original input|Champ original
Eingabemaske|Input mask|Masque de saisie
Original Kalender|Original calendar|Calendrier original
Aktuelle Zeit anzeigen|Show current time|Afficher l’heure actuelle
Farbe aktuelle Zeit|Current time color|Couleur de l’heure actuelle
Tag-Schriftgröße|Day font size|Taille du texte du jour
Tag-Textfarbe|Day text color|Couleur du texte du jour
Textfarbe außerhalb des Monats|Outside month text color|Couleur du texte hors du mois
Ränder anzeigen|Show borders|Afficher les bordures
Zeitachse von|Time axis start|Début de l’axe horaire
Zeitachse bis|Time axis end|Fin de l’axe horaire
Zeitraster (Minuten)|Time grid (minutes)|Grille horaire (minutes)
Entsperren|Unlock|Déverrouiller
Menü öffnen|Open menu|Ouvrir le menu
Öffnen|Open|Ouvrir
Ausführen|Run|Exécuter
Quittieren|Acknowledge|Acquitter
Installiert|Installed|Installé
Unbekannt|Unknown|Inconnu
Keine Einträge.|No entries.|Aucune entrée.
Keine Diagrammdaten.|No chart data.|Aucune donnée de graphique.
Keine positiven Kreisdiagrammwerte.|No positive pie values.|Aucune valeur positive pour le graphique circulaire.
Keine Ansicht für diesen Zustand.|No view for this state.|Aucune vue pour cet état.
Ansicht in der Runtime|View in runtime|Vue dans le lecteur
Andere Studio-Seite auswählen.|Select another Studio page.|Choisir une autre page Studio.
Wert konnte nicht geschrieben werden.|Could not write value.|Impossible d’écrire la valeur.
Ungültige Material-Aktion.|Invalid Material action.|Action Material invalide.
Entität ist nicht verfügbar.|Entity is unavailable.|L’entité est indisponible.
Ein endlicher Zahlenwert ist erforderlich.|A finite number is required.|Un nombre fini est nécessaire.
Der Wert liegt außerhalb der Entitätsgrenzen.|Value is outside the entity limits.|La valeur dépasse les limites de l’entité.
Der Wert muss zwischen 0 und 100 liegen.|Value must be between 0 and 100.|La valeur doit être entre 0 et 100.
Der Text überschreitet die Entitätsgrenze.|Text exceeds the entity limit.|Le texte dépasse la limite de l’entité.
Die Auswahl ist nicht verfügbar.|Selection is unavailable.|La sélection est indisponible.
Diese Entität unterstützt den Material-Befehl nicht.|Entity does not support this Material command.|L’entité ne prend pas en charge cette commande Material.
Material-Aktion fehlgeschlagen; Zustand erneut prüfen.|Material action failed; check state again.|Échec de l’action Material ; vérifier l’état.
Verlauf nicht verfügbar.|History unavailable.|Historique indisponible.
Home-Assistant-Verlauf nicht verfügbar.|Home Assistant history unavailable.|Historique Home Assistant indisponible.
Ungültige JSON-Daten.|Invalid JSON data.|Données JSON invalides.
Die Daten müssen eine JSON-Liste enthalten.|Data must contain a JSON list.|Les données doivent contenir une liste JSON.
Ungültiger JSON-String für das Menü.|Invalid menu JSON.|JSON du menu invalide.
Menüdaten müssen eine JSON-Liste sein.|Menu data must be a JSON list.|Les données du menu doivent être une liste JSON.
Ungültige Datenreihe.|Invalid data series.|Série de données invalide.
Datenreihe muss eine Liste sein.|Series must be a list.|La série doit être une liste.
Ungültige Diagramm-JSON-Daten.|Invalid chart JSON.|JSON du graphique invalide.
Diagramm benötigt labels/datasets oder axisLabels/graphs.|Chart requires labels/datasets or axisLabels/graphs.|Le graphique exige labels/datasets ou axisLabels/graphs.
`;
export const materialVocabulary = new Map(rows.trim().split('\n').map(line=>{const [de,en,fr]=line.split('|');return [de,{en,fr}];}));
const repeated={ 'Menüpunkt':['Menu item','Entrée'], 'Zeile':['Row','Ligne'], 'Datenreihe':['Series','Série'], 'Ansicht':['View','Vue'], 'Ziel':['Target','Cible'], 'Spalte':['Column','Colonne'], 'Zeilenzusätze':['Row extras','Options de ligne'], 'Datenreihenoptionen':['Series options','Options de série'], 'Ansichtsoptionen':['View options','Options de vue'] };
export function materialText(value,locale='de') {
  if(typeof value!=='string' || locale.startsWith('de'))return value;
  const language=locale.startsWith('fr')?'fr':'en';if(language==='fr' && Object.hasOwn(FRENCH_UI,value))return FRENCH_UI[value];const direct=materialVocabulary.get(value);if(direct)return direct[language];
  const indexed=value.match(/^(.*) \[(\d+)\]$/);if(indexed && repeated[indexed[1]])return `${repeated[indexed[1]][language==='fr'?1:0]} [${indexed[2]}]`;
  if(value.endsWith(' (erweitert)'))return `${materialText(value.slice(0,-12),locale)} (${language==='fr'?'avancé':'advanced'})`;
  for(const prefix of ['Farbe ','Größe '])if(value.startsWith(prefix))return `${language==='fr'?prefix==='Farbe '?'Couleur':'Taille':prefix==='Farbe '?'Color':'Size'}: ${materialText(value.slice(prefix.length),locale)}`;
  for(const prefix of ['Text ','Wert ','Zweiter Text '])if(value.startsWith(prefix))return `${materialText(prefix.trim(),locale)}: ${materialText(value.slice(prefix.length),locale)}`;
  return value;
}
