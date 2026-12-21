#!/bin/sh
# SRS 9.6 / NFR-BACKUP-03: daily copy of the database and the uploaded files, kept 7 days.
# The VPS provider's own backup carries no guarantee (its terms put backups on the customer).
# Cron (user deploy): 30 3 * * * $HOME/nezfocus/infra/backup/backup.sh >> $HOME/backups/backup.log 2>&1
# Restore drill: P4-B2.2 (#192).
set -eu

cd "$(dirname "$0")/.."
DEST="${BACKUP_DIR:-$HOME/backups}"
KEEP_DAYS="${BACKUP_KEEP_DAYS:-7}"
stamp=$(date +%Y%m%d-%H%M%S)
mkdir -p "$DEST"

# Custom format: compressed, and pg_restore can pick single tables.
docker compose -f docker-compose.prod.yml --env-file .env.prod exec -T postgres \
  sh -c 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc' > "$DEST/.db.partial"
mv "$DEST/.db.partial" "$DEST/db-$stamp.dump"

# ponytail: tars the SeaweedFS volume while it runs; a file written mid-copy may be torn. Stop `s3`
# around the tar, or use `weed backup`, if that ever matters.
docker run --rm -v nezfocus_s3data:/data:ro -v "$DEST":/backup alpine \
  tar czf /backup/.files.partial -C /data .
mv "$DEST/.files.partial" "$DEST/files-$stamp.tar.gz"

find "$DEST" -maxdepth 1 -type f \( -name 'db-*.dump' -o -name 'files-*.tar.gz' \) \
  -mtime +"$KEEP_DAYS" -delete
echo "$(date -Iseconds) backup ok: db-$stamp.dump files-$stamp.tar.gz"
