#!/usr/bin/env bash
set -Eeuo pipefail
umask 077
cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.."
mkdir -p backups
filename="backups/balam-$(date -u +%Y%m%dT%H%M%SZ)-$$.dump"
temporary="${filename}.partial"
trap 'rm -f -- "$temporary"' EXIT
docker compose exec -T db sh -c 'exec pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" --format=custom --no-owner --no-privileges' > "$temporary"
test -s "$temporary"
mv -- "$temporary" "$filename"
printf '%s\n' "$filename"
