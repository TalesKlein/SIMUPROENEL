#!/bin/bash

###############################################################################
# SIMUPRO - Script de Backup de Base de Datos
# Ejecutar diariamente via cron
###############################################################################

set -e

# Configuración
BACKUP_DIR="./database/backups"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="simupro_backup_${TIMESTAMP}.sql"
CONTAINER_NAME="simupro-db-prod"

# Colores
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${YELLOW}Starting database backup...${NC}"

# Crear directorio si no existe
mkdir -p $BACKUP_DIR

# Source variables de entorno
if [ -f ".env.production" ]; then
    export $(cat .env.production | grep -v '^#' | xargs)
fi

# Crear backup
docker exec $CONTAINER_NAME pg_dump -U $DATABASE_USER $DATABASE_NAME > "${BACKUP_DIR}/${BACKUP_FILE}"

# Comprimir backup
gzip "${BACKUP_DIR}/${BACKUP_FILE}"

echo -e "${GREEN}✓ Backup created: ${BACKUP_FILE}.gz${NC}"

# Eliminar backups antiguos (mantener últimos 7 días)
find $BACKUP_DIR -name "simupro_backup_*.sql.gz" -mtime +7 -delete

echo -e "${GREEN}✓ Old backups cleaned${NC}"

# Mostrar tamaño
SIZE=$(du -h "${BACKUP_DIR}/${BACKUP_FILE}.gz" | cut -f1)
echo -e "${GREEN}✓ Backup size: ${SIZE}${NC}"

# Opcional: Subir a S3/Cloud Storage
# aws s3 cp "${BACKUP_DIR}/${BACKUP_FILE}.gz" s3://your-bucket/backups/

echo -e "${GREEN}✓ Backup completed successfully${NC}"
