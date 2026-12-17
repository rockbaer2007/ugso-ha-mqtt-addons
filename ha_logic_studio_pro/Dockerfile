FROM python:3.13-alpine
WORKDIR /app
RUN apk add --no-cache nodejs npm icu-data-full
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts --no-audit --no-fund
COPY runtime/ ./runtime/
COPY server.py shared_ha.py project_versions.py LICENSE THIRD-PARTY.txt ./
COPY ha_import.py ha_templates.py ha_packages.py ha_sensor_platforms.py template_options.py template_parser.py requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY web/ ./web/
ENV PYTHONUNBUFFERED=1 PYTHONDONTWRITEBYTECODE=1
EXPOSE 8097
CMD ["python", "server.py", "--ha-app", "--port", "8097", "--no-browser"]
