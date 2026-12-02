# CallMeBot Signal

[Local verification report for 0.1.5](TESTREPORT-0.1.5.md).

## Native Home Assistant notification targets · 0.1.5

Each saved recipient profile now exposes a native MQTT `notify` entity. In a Home Assistant automation choose **Send a notification message** (`notify.send_message`) and select the Signal profile alongside a phone or another notification target. Example suggested ID: `notify.ugso_callmebot_signal_default`. Existing user-customized entity IDs remain under Home Assistant's control.

Requires the existing HA MQTT integration with discovery enabled (prefix `homeassistant`) on the same/forwarded broker. Update and restart this app; no extra custom integration, credentials or profile migration is needed. Profile names and IDs are public discovery metadata; recipient numbers/UUIDs, keys and message bodies are never included in discovery. Renaming a profile retains its unique entity ID. Removing a profile removes only its own discovery entry; stale entries are also reconciled after reconnect. Existing JSON commands and Blocks profile catalogs remain compatible.

**Message only:** HA's MQTT notify implementation does not forward a separate `title`. Put a desired heading into `message`, for example `Posteinwurf\nPost da!!!`. Retained send replays are rejected; discovery messages remain retained. Existing queue, 4000-character limit and 10-second per-profile rate limit still apply. Provider acceptance does not confirm delivery. [Instructions DE/EN/FR](DOCS.md#native-ha-notification-targets--de--en--fr).

Beta Home Assistant app **0.1.5**, in the same repository as CallMeBot Whatsapp and Blocks for HA. Original UGSo implementation inspired by [ioBroker.signal-cmb](https://github.com/derAlff/ioBroker.signal-cmb). No ioBroker runtime required.

DE/EN/FR Ingress UI, recipient profiles with international phone numbers or Signal UUIDs, separate Signal API keys and MQTT namespace. Matching **Signal · CallMeBot** block and profile picker in Blocks for HA **0.1.50**. WhatsApp profiles/keys are not reused.

![App icon](icon.png)

- [Deutsch](https://opensource.ugso-software.de/projects/callmebot-signal/)
- [English](https://opensource.ugso-software.de/en/projects/callmebot-signal/)
- [Français](https://opensource.ugso-software.de/fr/projects/callmebot-signal/)
- [Setup and protocol in DE/EN/FR](DOCS.md)

## Development

```sh
python -m pip install -r callmebot_signal/requirements.txt
python -m unittest discover -s callmebot_signal/tests -v
node --test callmebot_signal/tests/request-id.test.mjs
docker build -t ugso-callmebot-signal:test callmebot_signal
```

Local preview: set CALLMEBOT_NO_MQTT=1 and CALLMEBOT_PORT=4183; use a temporary CALLMEBOT_DATA directory, then run python callmebot_signal/app/server.py. Browser tests intercept send requests and use dummy keys. No real messages in automated tests.

## Beta: history, profile backup and MQTT TLS

History persists up to 200 entries with timestamp, profile ID, source and result. Filter by profile/error status and explicitly confirm clearing. It contains no messages, numbers, API keys or request IDs. Accepted still means provider acceptance, not confirmed delivery. A storage error never causes automatic resending.

Profile backups encrypt numbers, API keys and the default profile using AES-GCM and a password-derived key (scrypt). Choose at least 12 characters and keep the password separately; it is not stored. Restoration requires it, explicit confirmation and valid authenticated content. Wrong passwords, damaged files or backups from the other CallMeBot app leave profiles untouched. Pending sends block restoration. MQTT credentials and history are excluded; use a full HA app backup for those.

Automatic HA broker selection remains the existing default. Disable it to configure an external host, port, username and password. TLS always checks certificates and hostname; custom PEM CA and client certificate/key uploads are supported. Choose the broker TLS port, often 8883. Empty secret fields preserve saved values. HA/Blocks must use this broker or forward send/result/profile/discovery topics between brokers; this is not an automatic broker bridge.

Existing profiles.json, recipient keys, MQTT topics and entity IDs remain unchanged. History uses /data/history.json; explicitly saved MQTT settings use /data/mqtt.json. No automatic configuration rewrite. All new UI labels support DE/EN/FR.

The HA catalog no longer marks this app as experimental (stage: stable). The separate Beta label in the interface and description remains.

## Kompakter Kopfbereich ab 0.1.3

App-Icon, Name, Versions-/Beta-Hinweis und Beschreibung stehen links in einer eigenen eingerahmten Kopffläche. Rechts ersetzen Auto/DE/EN/FR die Sprach-Dropdownliste; Auto/Hell/Dunkel ersetzen die Design-Dropdownliste. Die bisherigen Farbpaletten bleiben erhalten. Sprache und Design verwenden dieselben gespeicherten Browserpräferenzen wie zuvor.

Lokale Oberflächentests prüfen das Wiederherstellen der Präferenzen sowie Sprach-/Designwechsel mit ungespeicherten Empfänger-, Nachrichten-, Sicherungspasswort- und MQTT-Eingaben. Dabei wird kein Schreib- oder Versandauftrag ausgelöst. Die vorhandenen Backend- und Request-ID-Tests bestehen weiterhin. Profile, Zugangsdaten, MQTT-Topics und technische Kennungen bleiben unverändert.

## Compact header from 0.1.3

App icon, name, version/beta label and description sit on the left of a separate framed header. On the right, Auto/DE/EN/FR replace the language dropdown; Auto/Light/Dark replace the appearance dropdown. Existing color palettes are retained. Language and appearance use the same stored browser preferences as before.

Local frontend tests check restored preferences and language/appearance changes with unsaved recipient, message, backup-password and MQTT fields. No write or send request is triggered. Existing backend and request-ID tests still pass. Profiles, credentials, MQTT topics and technical identifiers remain unchanged.

## En-tête compact à partir de 0.1.3

Icône, nom, version/mention bêta et description se trouvent à gauche d’un en-tête encadré distinct. À droite, Auto/DE/EN/FR remplacent la liste de langue ; Auto/Clair/Sombre remplacent la liste d’apparence. Les palettes existantes sont conservées. Langue et apparence utilisent les mêmes préférences enregistrées qu’auparavant.

Les tests locaux vérifient les préférences restaurées et le changement de langue/apparence avec destinataire, message, mot de passe de sauvegarde et champs MQTT non enregistrés. Aucune écriture ni aucun envoi n’est déclenché. Les tests backend et d’identifiant de requête restent réussis. Profils, identifiants d’accès, topics MQTT et identifiants techniques restent inchangés.
