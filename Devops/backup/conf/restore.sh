#!/bin/sh

if docker compose exec -T postgres sh -c 'psql -q -o /dev/null -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"' < "$1"; then
  echo "RESTORE OK"
else
  echo "RESTORE FAILED"
fi
