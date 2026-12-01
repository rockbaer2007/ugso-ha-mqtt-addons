# Punkt 381: Basis direkt im Dockerfile statt build.yaml (laut HA-Doku deprecated; seit Supervisor 2026.04.0
# wird BUILD_FROM nicht mehr übergeben). Multi-Arch-Image für amd64 und aarch64, per Index-Digest festgelegt
# (base:3.24, Stand 29.11.2026); zum Aktualisieren neuen Digest eintragen.
ARG BUILD_FROM=ghcr.io/home-assistant/base:3.24@sha256:5021aac8a4b7f2a1397e23a9749dfe9f736463ffa471df6b200216c68d530fe6
FROM ${BUILD_FROM}

# Alpine-Pakete statt pip: keine Kompilierung, keine Fremdquellen
RUN apk add --no-cache python3 py3-aiohttp py3-pymysql

COPY app /app
COPY run.sh /run.sh
RUN chmod a+x /run.sh

CMD ["/run.sh"]
