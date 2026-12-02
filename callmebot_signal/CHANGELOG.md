# Changelog

## 0.1.5

- Native HA MQTT `notify` entity per recipient profile, selectable in `notify.send_message` alongside mobile-app targets. No extra integration or profile migration.
- Stable profile-based unique IDs, availability, profile updates/removals, stale own-discovery cleanup after reconnect and republishing on HA birth.
- Separate non-retained, profile-bound text command topics. Existing JSON send API, profile catalog, queue, rate limit and secret handling retained. MQTT notify forwards message text only; separate titles are not supported by HA's MQTT notify platform.
- DE/EN/FR instructions and local unit/MQTT tests with a mocked provider; no real messages or HA installation during development.

## 0.1.4

- Remove the experimental flag in the Home Assistant catalog (stage: stable); retain the separate Beta label.
- Existing profiles, preferences and MQTT configuration remain unchanged.

## 0.1.3

- Compact framed header with app icon, title and description; existing color palettes retained.
- Auto/DE/EN/FR language buttons and Auto/Light/Dark appearance buttons replace dropdowns.
- Existing browser preferences, unsaved profile fields, keys, topics and stored data remain unchanged.

## 0.1.2

- Beta designation in UI/docs; HA experimental stage retained because beta is not a supported stage.
- Persistent metadata-only send history (200 entries), profile/error filters and confirmed clearing in DE/EN/FR.
- Password-encrypted profile backup/restore (scrypt + AES-GCM), provider isolation and no changes on invalid backup; pending sends block restore.
- External MQTT with verified TLS, custom CA and client certificate/key. Automatic HA broker remains the default; existing profiles, keys, topics and entity IDs are preserved.


## 0.1.1

- Removed UGSo from the visible application name; existing technical IDs, saved data and MQTT topics remain compatible.
- Verified German, English and French application messages.

## 0.1.0

- First experimental UGSo CallMeBot Signal app, alongside UGSo CallMeBot Whatsapp.
- Authenticated HA Ingress with DE/EN/FR, system language and light/dark/system appearance.
- Private recipient profiles accept international numbers or Signal UUIDs and matching CallMeBot Signal API keys.
- Fixed Signal HTTPS endpoint, isolated MQTT topics/discovery/client ID, retained profile catalog for Blocks for HA 0.1.50.
- Queue, ten-second per-profile rate limit, safe status results and optional request deduplication. No automatic retries or retained commands.
- Home Assistant icon with Signal overlay.
