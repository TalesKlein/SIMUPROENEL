#!/bin/bash

###############################################################################
# SIMUPRO - Script de Restauración de Base de Datos
###############################################################################

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

BACKUP_DIR="./database/backups"
CONTAINER_NAME="simupro-db-prod"

echo -e "${YELLOW}Available backups:${NC}"
ls -lh $BACKUP_DIR/*.sql.gz

read -p "Enter backup filename to restore: " BACKUP_FILE

if [ ! -f "$BACKUP_DIR/$BACKUP_FILE" ]; then
    echo -e "${RED}Error: Backup file not found!${NC}"
    exit 1
fi

echo -e "${YELLOW}⚠ WARNING: This will replace the current database!${NC}"
read -p "Are you sure? (yes/no): " CONFIRM

if [ "$CONFIRM" != "yes" ]; then
    echo "Restore cancelled."
    exit 0
fi

# Source variables
if [ -f ".env.production" ]; then
    export $(cat .env.production | grep -v '^#' | xargs)
fi

# Descomprimir si es necesario
if [[ $BACKUP_FILE == *.gz ]]; then
    echo -e "${YELLOW}Decompressing backup...${NC}"
    gunzip -c "$BACKUP_DIR/$BACKUP_FILE" > "$BACKUP_DIR/temp_restore.sql"
    RESTORE_FILE="$BACKUP_DIR/temp_restore.sql"
else
    RESTORE_FILE="$BACKUP_DIR/$BACKUP_FILE"
fi

# Restaurar
echo -e "${YELLOW}Restoring database...${NC}"

docker exec -i $CONTAINER_NAME psql -U $DATABASE_USER -d $DATABASE_NAME < "$RESTORE_FILE"

# Limpiar archivo temporal
if [[ $BACKUP_FILE == *.gz ]]; then
    rm "$RESTORE_FILE"
fi

echo -e "${GREEN}✓ Database restored successfully!${NC}"
