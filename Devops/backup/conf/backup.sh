#!/bin/sh

while true; do
  FILE="/backups/backup_$(date +%Y-%m-%d_%H-%M-%S).sql"

  if pg_dump --clean --if-exists > /backups/in_progress.tmp; then
    mv /backups/in_progress.tmp "$FILE"
    echo "Backup OK: $FILE"
  else
    rm -f /backups/in_progress.tmp
    echo "Backup FAILED"
  fi

  find /backups -name "backup_*.sql" -mtime +7 -delete

  sleep 86400
done