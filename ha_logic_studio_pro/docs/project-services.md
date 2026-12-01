# Projektdaten, Antworten und Kalender / Project services · 0.1.141

## Deutsch

Die acht neuen Bausteine gelten für **Blocks JS** und dieselben APIs für **JS/TS**.
Blocks A behält seine nativen HA-Funktionen. Projekte, Optionen und Freigaben
werden nicht migriert oder automatisch erweitert.

### System: virtuelle Datenpunkte

**Virtuellen Datenpunkt definieren** legt einen Datenpunkt mit technischem
Schlüssel, Anzeigename, Typ **Zahl / Text / Logikwert**, Einheit und Startwert an.
Die Einheit ist nur für Zahlen erlaubt. Den Startwert als passenden Wertbaustein
anschließen. **Dauerhaft speichern** ist standardmäßig eingeschaltet.
Danach **Datenpunkt setzen**, **Wert des Datenpunkts** und **HA-Entität des
Datenpunkts** verwenden. Definieren und Setzen warten auf Bestätigung; nachfolgende
Blöcke lesen den bestätigten Wert. Dezimalzahlen bleiben erhalten.

Jeder Benutzer und jedes Projekt erhält einen eigenen Namensraum:
`sensor.logic_studio_<Projektkennung>_<Schlüssel>`. WRITE für diese konkrete
Entität ist erforderlich; bei fehlender Freigabe nennt die Fehlermeldung die ID.
Bestehende fremde Sensoren werden nicht überschrieben. Maximal 32 Datenpunkte
pro Projekt, vier gleichzeitige Aufträge; Textwerte höchstens 255 Zeichen.
Technische Schlüssel: Kleinbuchstaben, Zahlen und Unterstriche, beginnend mit
einem Buchstaben, maximal 48 Zeichen.

Dauerhafte Werte liegen atomar in den **App-Daten**, getrennt nach Benutzer und
Projekt. Beim nächsten Definieren nach Projekt-/App-Neustart wird der gespeicherte
Wert wiederhergestellt, nicht erneut der Startwert. Dafür das Definieren unter
**Beim Projektstart** verwenden und bei Bedarf den bestehenden Projekt-Autostart
aktivieren. Ohne dauerhafte Speicherung gilt nach einem neuen Runtime-Start
wieder der Startwert. Typ oder Speicherart eines bestehenden Punktes ändern
erfordert einen neuen Schlüssel; vorhandene gespeicherte Werte werden nicht gelöscht.

Dies erzeugt einen von der App verwalteten **HA-Zustand**, keinen registrierten
Integrationssensor und keinen physischen Gerätebefehl. Nach HA-Neustart wird er
beim nächsten Definieren wieder veröffentlicht. Manuelle Änderungen in den
HA-Entwicklerwerkzeugen ändern den gespeicherten App-Wert nicht. Projekt-JSON
enthält die Definition, nicht die privaten gespeicherten Werte. Eine Kopie als
neues Projekt bekommt einen neuen Namensraum. App-Daten im Backup einschließen.

### Sendto: Benachrichtigung mit Antworten

**Benachrichtigung mit Antworten** benötigt einen vorhandenen Companion-Dienst
`notify.mobile_app_…`, Nachricht und optionalen Titel. Über das **Zahnrad** eine
bis drei Schaltflächen hinzufügen, entfernen oder umordnen; Texte und verbundene
Aktionen bleiben beim Umordnen zusammen. Jeder Zweig hat einen eindeutigen
technischen Antwortschlüssel und einen sichtbaren Schaltflächentext.

Erforderlich sind WRITE für den Benachrichtigungsdienst und EVENT für
`mobile_app_notification_action`. Es werden keine Freigaben automatisch gesetzt.
Die Ereignisüberwachung beginnt vor dem Senden. Jede Anfrage bekommt eigene
Antwort-IDs: Eine Antwort eines anderen Aufrufs oder ein späterer zweiter Klick
führt den Zweig nicht erneut aus. Es wird auf Sendeannahme und passende Antwort
gewartet. Der äußere Ablauf geht nach Antwort, Zeitlimit oder Fehler weiter.

**Benachrichtigungsergebnis** ist nur innerhalb der Zweige verfügbar: Grund
`response`, `timeout`, `error` oder `disconnected`, Antwortschlüssel und Fehlertext.
Zeiten im Editor sind Sekunden, in JS/TS Millisekunden. Maximal vier wartende
Anfragen, Zeitlimit 50 ms bis 24 Stunden. Projektstopp/Neustart verwirft wartende
Antworten; Verbindungsabbruch liefert `disconnected`. Die bereits versendete
Benachrichtigung wird dadurch nicht vom Telefon entfernt. Smartphone-Zustellung
und Anzeige der Schaltflächen hängen von Companion-App und Geräteeinstellungen ab.

### Datum und Zeit: Kalendertermine

**Kalendertermine abfragen** verwendet die HA-Entitätenauswahl für `calendar.…`,
Start, Ende und optional **Titel enthält**. Groß-/Kleinschreibung wird ignoriert,
ein leerer Filter nimmt alle Titel. Zeitpunkte als Datum, Zeitstempel in
Millisekunden oder ISO-Text mit ausdrücklicher Zeitzone angeben. Maximal 366 Tage
und 1000 Termine je Abfrage; größere Antworten erzeugen einen Fehler statt einer
unbemerkten Kürzung. Nur READ erforderlich, keinerlei Terminänderungen.

Im Erfolgszweig liefert **Kalenderergebnis → Termine** eine Liste mit `summary`,
`start`, `end`, `allDay`, `description` und `location`. Eine leere Liste ist Erfolg.
Im Fehlerzweig **Fehlertext** verwenden. Ganztägige Anfangs-/Enddaten bleiben
unverändert; ihr Enddatum ist exklusiv. Zeitgrenzen und Wiederholungen löst der
HA-Kalender für den angefragten Zeitraum auf. Zur Verarbeitung Listen-/Objektblöcke
verwenden. Vorhandene Kalender müssen eingerichtet sein.

**Testlauf** verwendet ausdrücklich simulierte Datenpunkte, einen Beispieltermin
und die erste Benachrichtigungsantwort. Er schreibt keine dauerhaften Werte,
liest keinen echten Kalender und sendet nichts an ein Telefon.

## English

The eight new blocks apply to **Blocks JS** and the same APIs to **JS/TS**.
Blocks A retains native HA features. Existing projects, options and permissions
are neither migrated nor automatically expanded.

### System: virtual data points

**Define virtual data point** accepts a technical key, display name, type
**Number / Text / Boolean**, unit and initial value. Units are allowed only for
numbers. Connect a value block of the matching type. **Persist value** defaults
to enabled. Then use **Set data point**, **Data point value** and **Data point
HA entity**. Definition and writing await confirmation; following blocks read
the confirmed value. Decimal values are preserved.

Each user and project has its own namespace:
`sensor.logic_studio_<project-id>_<key>`. WRITE for that specific entity is
required; a permission error includes its ID. Existing sensors belonging to
others are not overwritten. At most 32 points per project, four concurrent
requests; text values up to 255 characters. Keys use lowercase letters, digits
and underscores, start with a letter and have at most 48 characters.

Persistent values are stored atomically in **app data**, isolated by user and
project. Defining again after a project/app restart restores the saved value,
not the initial value. Define under **When project starts** and enable existing
project autostart if needed. Nonpersistent points use the initial value in a
fresh runtime. Changing an existing point’s type or persistence mode requires
a new key; existing stored values are not deleted.

This creates an app-managed **HA state**, not a registered integration sensor
or a physical device command. After HA restarts, the next definition publishes
it again. Manual changes in HA developer tools do not change the stored app
value. Project JSON contains definitions, not private saved values. A copy as a
new project receives a new namespace. Include app data in backups.

### Sendto: notification with responses

**Notification with responses** requires an existing `notify.mobile_app_…`
Companion service, message and optional title. Use the **gear** to add, remove
or reorder one to three buttons; labels and connected actions stay together
when reordered. Every branch has a unique technical response key and visible
button label.

Requires WRITE for the notification service and EVENT for
`mobile_app_notification_action`. Permissions are never enabled automatically.
Event monitoring starts before sending. Each request gets unique response IDs:
another request’s response or a later second click cannot rerun its branch.
It awaits send acceptance and the matching response. The outer sequence continues
after a response, timeout or error.

**Notification result** is available only inside the branches: reason
`response`, `timeout`, `error` or `disconnected`, response key and error text.
Editor durations are seconds, JS/TS durations milliseconds. At most four pending
requests; timeout from 50 ms to 24 hours. Project stop/restart discards pending
responses; disconnection returns `disconnected`. This does not remove a
notification already sent to a phone. Delivery and button display depend on
the Companion app and device settings.

### Date and time: calendar events

**Query calendar events** uses HA entity selection for `calendar.…`, start, end
and optional **Title contains**. Matching ignores case; an empty filter accepts
all titles. Supply dates, epoch milliseconds or ISO strings with an explicit
time zone. At most 366 days and 1000 events per query; oversized responses fail
rather than being silently truncated. READ only; no event changes.

Inside the success branch, **Calendar result → Events** provides a list of
`summary`, `start`, `end`, `allDay`, `description` and `location`. An empty list
is success. Use **Error text** in the error branch. All-day start/end dates are
preserved; their end date is exclusive. HA resolves range boundaries and
recurrences for the requested period. Process results using list/object blocks.
Calendar integrations must already be configured.

**Test run** explicitly simulates data points, one sample event and the first
notification response. It saves no persistent values, reads no real calendar
and sends nothing to a phone.

## Français

Les huit nouveaux blocs concernent **Blocks JS**, avec les mêmes API en **JS/TS**.
Blocks A conserve ses fonctions HA natives. Projets, options et autorisations
existants ne sont ni migrés ni élargis automatiquement.

### Système : points de données virtuels

**Définir un point virtuel** accepte une clé technique, un nom, un type
**Nombre / Texte / Booléen**, une unité et une valeur initiale. Unité uniquement
pour les nombres. Relier un bloc de valeur du type correspondant. **Conserver
la valeur** est activé par défaut. Utiliser ensuite **Définir la valeur**,
**Valeur du point** et **Entité HA du point**. Définition et écriture attendent
la confirmation ; les blocs suivants lisent la valeur confirmée. Décimales conservées.

Chaque utilisateur et projet dispose de son espace :
`sensor.logic_studio_<identifiant-projet>_<clé>`. WRITE requis pour cette entité ;
un refus indique son identifiant. Aucun capteur appartenant à un tiers n’est
écrasé. Maximum 32 points par projet, quatre requêtes simultanées ; texte limité
à 255 caractères. Clés : lettres minuscules, chiffres et soulignements, une
lettre au début, 48 caractères maximum.

Les valeurs persistantes sont enregistrées atomiquement dans les **données de
l’app**, séparées par utilisateur et projet. Après redémarrage du projet/de
l’app, une nouvelle définition restaure la valeur enregistrée, pas la valeur
initiale. Définir sous **Au démarrage du projet** et activer le démarrage
automatique existant si nécessaire. Sans persistance, une nouvelle exécution
reprend la valeur initiale. Changer le type ou le mode de stockage d’un point
existant nécessite une autre clé ; aucune ancienne valeur n’est supprimée.

Il s’agit d’un **état HA** géré par l’app, pas d’un capteur enregistré par une
intégration ni d’une commande physique. Après redémarrage de HA, la prochaine
définition le publie à nouveau. Une modification manuelle dans les outils HA
ne change pas la valeur stockée. Le JSON du projet contient les définitions,
pas les valeurs privées. Copier en nouveau projet crée un nouvel espace.
Inclure les données de l’app dans les sauvegardes.

### Sendto : notification avec réponses

**Notification avec réponses** nécessite un service Companion existant
`notify.mobile_app_…`, un message et éventuellement un titre. L’**engrenage**
permet d’ajouter, supprimer ou réordonner un à trois boutons ; leurs libellés
et actions connectées restent associés. Chaque branche possède une clé de
réponse technique unique et un libellé visible.

WRITE requis pour le service et EVENT pour `mobile_app_notification_action`.
Aucune autorisation activée automatiquement. La surveillance démarre avant
l’envoi. Chaque demande possède ses identifiants : une réponse à une autre
demande ou un deuxième clic tardif ne relance pas sa branche. Attente de
l’acceptation d’envoi et de la réponse correspondante ; la séquence extérieure
continue après réponse, expiration ou erreur.

**Résultat de notification** est disponible uniquement dans les branches :
motif `response`, `timeout`, `error` ou `disconnected`, clé de réponse et message
d’erreur. Durées en secondes dans l’éditeur, millisecondes en JS/TS. Maximum
quatre demandes en attente ; délai de 50 ms à 24 heures. Arrêt/redémarrage du
projet : attente abandonnée ; déconnexion : `disconnected`. Cela n’efface pas
une notification déjà envoyée. Livraison et affichage des boutons dépendent
de l’app Companion et des réglages du téléphone.

### Date et heure : événements de calendrier

**Consulter le calendrier** utilise la sélection HA de `calendar.…`, début, fin
et filtre facultatif **Titre contient**. Recherche sans distinction de casse ;
filtre vide : tous les titres. Dates, millisecondes depuis l’époque ou texte ISO
avec fuseau explicite. Maximum 366 jours et 1000 événements ; une réponse trop
grande échoue sans être tronquée silencieusement. READ uniquement, aucune
modification d’événement.

Dans la branche de succès, **Résultat du calendrier → Événements** fournit une
liste avec `summary`, `start`, `end`, `allDay`, `description` et `location`.
Liste vide : succès. **Message d’erreur** dans l’autre branche. Dates entières
conservées ; date de fin exclusive. HA résout les limites et récurrences pour
la période demandée. Utiliser les blocs de listes/objets pour les résultats.
Les intégrations de calendrier doivent déjà être configurées.

**Test** simule explicitement les points, un événement d’exemple et la première
réponse de notification. Aucun stockage persistant, aucune lecture de vrai
calendrier, aucun envoi à un téléphone.

## JS / TS

```js
const entity = await ha.defineDataPoint('solar', {
  name: 'Solar', type: 'number', unit: 'W', initial: 0.5, persist: true,
});
await ha.setDataPoint('solar', 33.25);
ha.log(entity + ': ' + ha.getDataPoint('solar'));
const events = await ha.calendarEvents('calendar.example',
  '2026-12-01T00:00:00+01:00', '2026-12-08T00:00:00+01:00', 'holiday');
ha.log(JSON.stringify(events));
const result = await ha.notifyWithActions('notify.mobile_app_example', {
  title: 'Studio', message: 'Continue?',
  buttons: [{key: 'yes', title: 'Yes'}, {key: 'no', title: 'No'}],
  timeoutMs: 60000,
});
ha.log(result.reason + ': ' + (result.action ?? ''));
```

[HA REST API](https://developers.home-assistant.io/docs/api/rest/)
· [HA Calendar](https://www.home-assistant.io/integrations/calendar/)
· [Companion notifications](https://companion.home-assistant.io/docs/notifications/actionable-notifications/)
