#!/usr/bin/env bash
# Sauvegarde quotidienne de la base et des photos. À lancer via cron :
#   0 3 * * * /home/petromag/app/deploy/backup.sh
set -euo pipefail
APP_DIR="$(cd "$(dirname "$0")/.." && pwd)"
DATA_DIR="${DATA_DIR:-$APP_DIR/data}"
DEST="${BACKUP_DIR:-$HOME/backups}"
STAMP="$(date +%Y-%m-%d)"
mkdir -p "$DEST"
sqlite3 "$DATA_DIR/petromag.db" ".backup '$DEST/petromag-$STAMP.db'"
tar -czf "$DEST/uploads-$STAMP.tar.gz" -C "$DATA_DIR" uploads
# On garde 30 jours de sauvegardes
find "$DEST" -name 'petromag-*.db' -mtime +30 -delete
find "$DEST" -name 'uploads-*.tar.gz' -mtime +30 -delete
echo "Sauvegarde OK : $DEST ($STAMP)"
