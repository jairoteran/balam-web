#!/usr/bin/env bash
set -Eeuo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.."
test -f .env || { echo 'Copia .env.production.example a .env y configura sus valores.' >&2; exit 1; }
docker compose config --quiet
domain="$(docker compose config --format json | docker run --rm -i --network none \
  --mount "type=bind,src=$PWD/deploy/check-compose.mjs,dst=/check-compose.mjs,readonly" \
  node:24-bookworm-slim node /check-compose.mjs --domain)"
export APP_VERSION="${APP_VERSION:-$(git rev-parse --short=12 HEAD)}"
printf 'Preparando versión %s para %s\n' "$APP_VERSION" "$domain"
docker compose pull db caddy
docker compose build --pull app migrate
docker compose up -d --wait db
bash deploy/backup.sh
docker compose run --rm --no-deps migrate
docker compose up -d --wait --no-deps app
docker compose up -d --no-deps --force-recreate caddy
curl --fail --silent --show-error --retry 12 --retry-delay 5 --retry-all-errors \
  --connect-timeout 5 --max-time 20 "https://${domain}/api/health"
printf '\nDespliegue completado. Versión: %s\n' "$APP_VERSION"
