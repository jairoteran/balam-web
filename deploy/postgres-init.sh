#!/usr/bin/env bash
(
set -Eeuo pipefail
psql --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" --set ON_ERROR_STOP=1 \
  --set "app_password=$APP_DATABASE_PASSWORD" <<'SQL'
CREATE ROLE balam_app LOGIN PASSWORD :'app_password';
GRANT CONNECT ON DATABASE balam TO balam_app;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
GRANT USAGE ON SCHEMA public TO balam_app;
SQL
)
