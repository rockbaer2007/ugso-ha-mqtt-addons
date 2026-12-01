# App-Recorder-Zählvorschau 0.1.9 – lokal

Stand 01.12.2026. Gestrigen Einzeltest nicht wiederholt. Heute keine HA-Zugriffe,
Installation, Aktivierung der Integration, Änderung von Einstellungen oder Veröffentlichung.

## Zweck und Sicherung

Der bisherige Live-Test prüfte den direkten Admin-Dienst der Integration. Für eine
Zählvorschau aus der App fehlte ein expliziter Modus, der keinen Löschauftrag erzeugt.
Dieser Backend-Baustein ist jetzt lokal vorhanden. Es gibt noch keinen neuen
Oberflächenknopf und keinen vollständigen App-Löschlauf als Prüfergebnis.

Vor Änderungen sauberen Git-Stand a6b9d3b gesichert; vollständiges Bundle
`M:/backups/UGSo-mariadb-hygiene-before-0.1.9-20261201.bundle` erfolgreich geprüft.
Vorhandene HA-/MariaDB-Sicherungen und private Nachweise vom 30.11. erhalten.

## Schnittstelle und feste Grenzen

`POST /api/loeschen/zaehlvorschau`, nur über den bestehenden Ingress-Zugang.
Der App-Schlüssel allein öffnet diesen Endpunkt nicht. Beispiel für eine spätere,
ausdrücklich abgestimmte Live-Prüfung, heute nicht auf HA aufgerufen:

```json
{"name":"sensor.fake_wecker","vor_ts":1795906800}
```

- Exakt diese beiden Eingabefelder. Keine Auswahl anderer Tabellen, Muster,
  `alle`, `mit_meta`, `max_zeilen` oder vom Client gesetzter Schreibmodus.
- Genau eine vollständige Statistik-ID und endliche vergangene Zeitgrenze.
- Nur `statistics_short_term`; App setzt `nur_zaehlen=true`, `alle=false`,
  `mit_meta=false`, `max_zeilen=1`. Die Zahl 1 ist eine zusätzliche feste Grenze,
  kein Schreibauftrag und keine Begrenzung der angezeigten Kandidatenzahl.
- Aktiver `purge`-Dienst erforderlich. Bei deaktivierter/nicht erreichbarer
  Integration keine Übertragung eines Auftrags und keine automatische Aktivierung.
- MariaDB-Zielkennung wird wie bei der vorhandenen Anbindung mitgegeben;
  Schema-/Zielprüfungen der Integration bleiben unverändert.
- Laufender App-Job blockiert die Vorschau. Kein Lösch-Worker, keine Analyse,
  Regeländerung, Cache-Veröffentlichung oder Änderung einer Freigabe.
- Antwort nur akzeptieren, wenn gültige ganze Zähler, gelöscht=0 und Rest=Vorher
  sowie keine weiteren gemeldeten Löschungen vorliegen. Unbekannte Statistik-ID,
  Transportfehler und widersprüchliche Antwort führen ohne Wiederholung zum Fehler.
- Die vorhandene Schreibfunktion behält ihren Standardmodus; neue Zählaufrufe
  setzen den Modus ausdrücklich. Kein Wechsel in den Schreibmodus durch API-Felder.

## Prüfungen

- **101 Python-Tests erfolgreich**, keine übersprungen; vollständige lokale Suite
  mit MariaDB 11.4.5 auf 127.0.0.1:13316, einschließlich älterer synthetischer
  Transaktions-, Wiederherstellungs-, Abbruch- und Checkpoint-Tests.
- Neue HTTP-Prüfungen: Vorschau bei ausgeschalteter Löschfreigabe möglich,
  kein Workerstart; Schreibfelder und aktive Jobs abgewiesen; keine Offenlegung
  von Transport-Geheimnissen; fremde Adresse auch mit App-Schlüssel abgewiesen.
- Neue Dispatcher-Prüfungen: genaue Zielauswahl und Zähl-Payload, ungültige
  Grenzen/Muster vor Netzwerkzugriff abgewiesen, deaktivierte Integration und
  fehlerhafte Antworten ohne Wiederholung behandelt.
- App-Aufruf an simulierten HTTP-Transport angeschlossen, der den **tatsächlichen
  PurgeTask-Code und SQLAlchemy-Adapter** auf der lokalen MariaDB ausführt.
  Vier künstliche Kurzzeitzeilen gezählt, null gelöscht; alle Zeilen identisch,
  keine Recorder-Cache- oder Metadatenbereinigung. Sämtliche aufgezeichneten
  SQL-Anweisungen dieses Aufrufs waren SELECTs mit den vorhandenen Limits.
- Die HA-Hülle und HTTP-Antwort sind im lokalen Test simuliert. Kein vollständiger
  installierter HA-Test der neuen App-Route behauptet. Keine neue Frontend-Funktion;
  die bisherigen JavaScript-UI-Tests wurden für diesen Backend-Schritt nicht wiederholt.
- Lokale MariaDB nach Tests regulär beendet. Prüflog privat:
  `M:/backups/UGSo-019-python-tests-20261201.log`.

Nächster offener Schritt: Oberfläche anbinden und eine gesondert abgestimmte reine
Zählprüfung auf HA vorbereiten. Dort gelten bis dahin die deaktivierte Integration
und ausgeschalteten Freigaben aus dem letzten dokumentierten Stand.
