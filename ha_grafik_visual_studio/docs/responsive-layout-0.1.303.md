# Responsive Seitenlayouts / Responsive page layouts / Pages adaptatives

## Deutsch

**0.1.303:** Neben den Seitenreitern öffnet **Seitenlayout** einen Dialog mit
Seiteneinstellungen, responsiven Sektionen und Auflösungsprofilen. Er ist auch
unter **ANSICHT** erreichbar. Der Dialog unterstützt DE/EN/FR.

Bestehende Seiten behalten ihre freie Positionierung. Für Sektionen zunächst
Widgets im Editor auswählen (Mehrfachauswahl mit Strg+Shift+Klick), dann im Dialog
eine Sektion erstellen und **Ausgewählte Widgets zuordnen** wählen. Unter
Seiteneinstellungen **Sektionen mit Umbruch** aktivieren. Reihenfolge ändern,
Sektion entfernen oder Widgets neu zuordnen verändert keine Widgetpositionen,
IDs oder Verbindungen. Nicht zugeordnete Widgets bleiben in einer zusätzlichen
Sektion sichtbar. Namen dienen der Organisation, ohne sichtbare Überschriften.

Nur die Runtime ordnet Sektionen in Spalten an. Verbundene Widgets, Leitungen,
Sammler und Editorgruppen bleiben zusammen; bei überlappender Zuordnung hat die
erste Sektion Vorrang. Zu breite Sektionen werden gleichmäßig verkleinert,
niemals vergrößert. Die Bearbeitung und eigene Tab-Flächen bleiben frei.

Optional automatisch nach verfügbarer Fensterbreite wählen: Telefon bis 767 px
(390 × 844, eine Spalte), Tablet bis 1199 px (1280 × 800, zwei Spalten), sonst
Desktop (1920 × 1080, drei Spalten). Grenzen, Abmessungen und Spalten sind
editierbar. Freie Seiten verwenden Profilabmessungen; Sektionen verwenden die
verfügbare Breite und Profilspalten. Ohne Profile bestimmt die Spaltenbreite den
Umbruch. Innenabstand und Spalten-/Reihenlücken sind einstellbar.

Freie Seiten können zusätzlich auf Fensterbreite verkleinert oder vollständig
eingepasst werden. Originalgröße und Zentrierung bleiben Standard. Seitennavigation,
optionale Anwendungsleiste und eine Runtime-Startseite sind einstellbar. Ein
expliziter Seitenlink hat Vorrang vor der Startseite. **Übernehmen** ändert den
Entwurf; **Speichern** oder Auto-Save sichert ihn für die Runtime. Undo, Projekt-
und Seitenexport sowie Projektversionen erhalten die Einstellungen.

Grenzen: 32 Sektionen, bis zwölf Profilspalten. Prozentpositionen, feste globale
CSS-Regeln und eigene CSS-Transformationen benötigen eine Sichtprüfung; es gibt
keine automatische Neugestaltung beliebiger Widget-Inhalte. Profile ergänzen die
bisherigen festen Editor-Abmessungen. Es werden keine HA-Geräte geschaltet.

## English

**0.1.303:** **Page layout**, next to the page tabs and under **VIEW**, opens a
DE/EN/FR dialog for page settings, responsive sections and resolution profiles.
Existing pages retain free positioning. Select widgets first (Ctrl+Shift+click for
multiple selection), create a section and assign the selected widgets. Enable
**Wrapping sections** in page settings. Ordering, removing or reassigning sections
preserves widget positions, IDs and connections. Unassigned widgets remain visible
in an additional section. Section names organize settings without visible headings.

Only runtime reflows sections into columns. Connected widgets, lines, collectors
and editor groups stay together; the first section wins overlapping assignments.
Wide sections shrink uniformly and never enlarge. Editing and owned tab surfaces
retain their free layout.

Optional automatic profiles use available window width: phone up to 767 px
(390 × 844, one column), tablet up to 1199 px (1280 × 800, two columns), otherwise
desktop (1920 × 1080, three columns). Breakpoints, dimensions and column counts
are editable. Free layouts use profile dimensions; sections use available width
and profile columns. Without profiles, column width controls wrapping. Padding,
column gaps and row gaps are adjustable.

Free layouts can shrink to window width or fit inside the window. Original size
and centered alignment remain defaults. Page navigation, an optional app bar and
one runtime home page are configurable; an explicit page link overrides the home
page. **Apply** changes the draft; **Save** or auto-save persists it for runtime.
Undo, project/page export and project history preserve the settings.

Limits: 32 sections, up to twelve profile columns. Percentage positions, fixed
global CSS and custom CSS transforms require visual checks; arbitrary widget
content is not redesigned automatically. Profiles supplement existing fixed editor
dimensions. No HA devices are switched.

## Français

**0.1.303 :** **Disposition de la page**, près des onglets et sous **VUE**, ouvre
un dialogue DE/EN/FR pour les réglages, sections adaptatives et profils de résolution.
Les pages existantes gardent leur positionnement libre. Sélectionner les widgets
d’abord (Ctrl+Maj+clic pour une sélection multiple), créer une section et les affecter.
Activer **Sections avec retour à la ligne**. Réordonner, retirer ou réaffecter une
section conserve positions, ID et connexions. Les widgets sans affectation restent
visibles dans une section supplémentaire. Les noms ne deviennent pas des titres.

Seul le runtime répartit les sections en colonnes. Widgets connectés, lignes,
collecteurs et groupes restent ensemble ; la première section est prioritaire.
Les sections trop larges sont réduites uniformément, jamais agrandies. L’éditeur
et les surfaces d’onglets propres gardent leur disposition libre.

Profils automatiques optionnels selon la largeur disponible : téléphone jusqu’à
767 px (390 × 844, une colonne), tablette jusqu’à 1199 px (1280 × 800, deux
colonnes), sinon ordinateur (1920 × 1080, trois colonnes). Limites, dimensions et
colonnes sont modifiables. Les pages libres utilisent les dimensions du profil ;
les sections utilisent la largeur disponible et ses colonnes. Sans profil, la
largeur de colonne détermine le retour à la ligne. Marges et écarts sont réglables.

Les pages libres peuvent être réduites à la largeur ou adaptées à la fenêtre.
Taille originale et centrage restent les valeurs par défaut. Navigation, barre
d’application optionnelle et page d’accueil runtime sont réglables ; un lien de
page explicite est prioritaire. **Appliquer** modifie le brouillon ; **Enregistrer**
ou l’enregistrement automatique le conserve pour le runtime. Annulation,
export des projets/pages et historique préservent ces réglages.

Limites : 32 sections, douze colonnes au maximum. Positions en pourcentage, CSS
global fixe et transformations personnalisées nécessitent une vérification
visuelle ; le contenu arbitraire des widgets n’est pas remanié automatiquement.
Les profils complètent les dimensions fixes de l’éditeur. Aucun appareil HA
n’est commandé.

## Prüfstand / Verification / Vérification

- 2026-12-17: 420 Node tests passed; 151 Python tests passed (46/1 environment-dependent tests skipped).
- Isolated browser: 390 × 844, 1024 × 768 and 1600 × 900; one/two/three columns,
  live resize, original free layout and DE/EN/FR dialog verified.
- Full .193 backup `e6b64d5e`, 384.84 MB, HA 2026.12.2, plus separate options/project backup.
- .193, HA 2026.12.2: 390 × 844, 1024 × 768 and 1600 × 900; boundaries 767/768 px;
  connected line endpoints remained aligned (browser rounding below 0.02 px).
- Custom 600/1000 px breakpoints, three tablet columns at 900 px and 24 px padding
  persisted. Free layout retained 100/100 px and 1920 × 1080; contain fit reached
  960 × 540 with scale 0.5. Runtime home page respected, explicit page links won.
- Navigation off hides both menu button and page buttons after the CSS correction.
  Inline runtime start/stop, DE/EN/FR, save/reload and readiness after app rebuild passed.
- Project export matches the saved project exactly, including profile settings;
  package manifest reports 0.1.303. Previous layout snapshots remain in history.
- Original project bytes and app options/switches unchanged. No device actions.
  Own test project soft-deleted; recoverable history and a PC test archive retained.
- Local Docker Desktop engine unavailable; production image successfully rebuilt
  and run on .193. Repository CI performs the independent container check.
