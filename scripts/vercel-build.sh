#!/usr/bin/env bash
# Vercel build pipeline: migrate -> seed -> next build.
#
# `prisma migrate deploy` needs a direct (session-level) Postgres connection
# to take its advisory lock. The runtime DATABASE_URL may point at a pooler
# (e.g. Neon's `-pooler` host, or PgBouncer in transaction mode), which fails
# with P1002: "Timed out trying to acquire a postgres advisory lock".
#
# So: use DIRECT_URL when set; otherwise derive it from DATABASE_URL by
# stripping the `-pooler` host suffix (Neon's direct host). If the URL is
# still pooled, add `pgbouncer=true` so Prisma Migrate uses
# transaction-scoped locking instead of a session lock.
set -euo pipefail
cd "$(dirname "$0")/.."

if [ -z "${DIRECT_URL:-}" ] && [ -n "${DATABASE_URL:-}" ]; then
  DIRECT_URL="$(printf '%s' "$DATABASE_URL" | sed -E 's/-pooler(\.|:[0-9]|\/|$)/\1/')"
  case "$DIRECT_URL" in
    *pooler*|*:6543*)
      if [[ "$DIRECT_URL" != *"pgbouncer=true"* ]]; then
        if [[ "$DIRECT_URL" == *"?"* ]]; then
          DIRECT_URL="${DIRECT_URL}&pgbouncer=true&connection_limit=1"
        else
          DIRECT_URL="${DIRECT_URL}?pgbouncer=true&connection_limit=1"
        fi
      fi
      ;;
  esac
  export DIRECT_URL
fi

# Log the target host only (never credentials) to aid debugging.
printf 'migrate host: %s\n' "$(printf '%s' "${DIRECT_URL:-}" | sed -E 's#^[^@]*@##; s#/.*$##')"

attempt=1
until prisma migrate deploy; do
  if [ "$attempt" -ge 3 ]; then
    echo "prisma migrate deploy failed after 3 attempts" >&2
    exit 1
  fi
  attempt=$((attempt + 1))
  echo "migrate attempt failed; retrying ($attempt/3)..." >&2
  sleep 5
done

prisma db seed
next build
