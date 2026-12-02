# CallMeBot Whatsapp 0.1.9 verification

Verified locally on 2026-12-02 before publication:

- 26 Python unit tests passed, including profile-bound native MQTT notification discovery and command handling.
- Combined frontend suite: 8 Node tests passed across WhatsApp and Signal, including both headers and existing request-ID behavior.
- Mosquitto 2.0.22, loopback only on port 18890: native notification round trip and existing JSON command round trip passed. All provider sends were mocked.
- Covered profile routing, stable unique IDs on rename, deletion and stale discovery cleanup, HA birth announcements, unavailable targets, rejected retained replays and exclusion of credentials from public metadata.
- Existing settings schema and profile files are preserved. No production Home Assistant installation, real message, or recipient account was used.

MQTT notification targets support message text only; include headings in the message. Native HA automation selection still needs verification on a user-authorized HA test system. Docker Desktop was unavailable locally; the repository workflows run the Linux container build and Mosquitto round trips.
