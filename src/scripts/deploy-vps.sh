#!/bin/bash

###############################################################################
# SIMUPRO - Script de Deployment a VPS
# Este script automatiza el deployment completo en un VPS
###############################################################################

set -e

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Función para imprimir mensajes
print_message() {
    echo -e "${BLUE}==>${NC} $1"
}

print_success() {
    echo -e "${GREEN}✓${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}⚠${NC} $1"
}

print_error() {
    echo -e "${RED}✗${NC} $1"
}

# Verificar que estamos en el directorio correcto
if [ ! -f "docker-compose.prod.yml" ]; then
    print_error "Error: docker-compose.prod.yml not found!"
    print_error "Please run this script from the project root directory."
    exit 1
fi

print_message "Starting SIMUPRO deployment..."

# 1. Verificar variables de entorno
print_message "Checking environment variables..."

if [ ! -f ".env.production" ]; then
    print_warning ".env.production not found!"
    print_message "Creating from .env.production.example..."
    cp .env.production.example .env.production
    print_error "Please edit .env.production with your production values and run this script again."
    exit 1
fi

# Source environment variables
export $(cat .env.production | grep -v '^#' | xargs)

print_success "Environment variables loaded"

# 2. Verificar Docker
print_message "Checking Docker installation..."

if ! command -v docker &> /dev/null; then
    print_error "Docker is not installed!"
    print_message "Installing Docker..."
    curl -fsSL https://get.docker.com -o get-docker.sh
    sudo sh get-docker.sh
    sudo usermod -aG docker $USER
    rm get-docker.sh
    print_success "Docker installed"
else
    print_success "Docker is already installed"
fi

# 3. Verificar Docker Compose
print_message "Checking Docker Compose installation..."

if ! command -v docker-compose &> /dev/null; then
    print_error "Docker Compose is not installed!"
    print_message "Installing Docker Compose..."
    sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
    sudo chmod +x /usr/local/bin/docker-compose
    print_success "Docker Compose installed"
else
    print_success "Docker Compose is already installed"
fi

# 4. Crear directorios necesarios
print_message "Creating necessary directories..."

mkdir -p nginx/ssl
mkdir -p nginx/logs
mkdir -p database/init
mkdir -p uploads

print_success "Directories created"

# 5. Backup de base de datos (si existe)
if docker ps | grep -q simupro-db-prod; then
    print_message "Creating database backup..."
    BACKUP_FILE="backup_$(date +%Y%m%d_%H%M%S).sql"
    docker exec simupro-db-prod pg_dump -U $DATABASE_USER $DATABASE_NAME > "./database/backups/$BACKUP_FILE"
    print_success "Database backup created: $BACKUP_FILE"
fi

# 6. Detener contenedores anteriores
print_message "Stopping existing containers..."
docker-compose -f docker-compose.prod.yml down

print_success "Containers stopped"

# 7. Build de las imágenes
print_message "Building Docker images..."

docker-compose -f docker-compose.prod.yml build --no-cache

print_success "Images built successfully"

# 8. Iniciar servicios
print_message "Starting services..."

docker-compose -f docker-compose.prod.yml up -d

print_success "Services started"

# 9. Esperar a que los servicios estén listos
print_message "Waiting for services to be ready..."

sleep 10

# 10. Verificar health de los servicios
print_message "Checking service health..."

max_attempts=30
attempt=0

while [ $attempt -lt $max_attempts ]; do
    if docker-compose -f docker-compose.prod.yml ps | grep -q "healthy"; then
        print_success "All services are healthy"
        break
    fi
    
    attempt=$((attempt + 1))
    echo -n "."
    sleep 2
done

if [ $attempt -eq $max_attempts ]; then
    print_warning "Some services might not be fully ready. Check logs."
fi

# 11. Ejecutar migraciones de base de datos
print_message "Running database migrations..."

docker exec simupro-backend-prod npm run migration:run

print_success "Migrations completed"

# 12. Limpiar imágenes antiguas
print_message "Cleaning up old Docker images..."

docker system prune -af

print_success "Cleanup completed"

# 13. Mostrar status
print_message "Deployment Status:"
echo ""
docker-compose -f docker-compose.prod.yml ps
echo ""

# 14. Mostrar URLs
print_success "🎉 Deployment completed successfully!"
echo ""
echo -e "${GREEN}Application URLs:${NC}"
echo -e "  Frontend:  ${BLUE}http://localhost:3000${NC}"
echo -e "  Backend:   ${BLUE}http://localhost:3001${NC}"
echo -e "  API Docs:  ${BLUE}http://localhost:3001/api/docs${NC}"
echo ""
echo -e "${YELLOW}Next steps:${NC}"
echo "  1. Configure your domain DNS to point to this server"
echo "  2. Setup SSL certificates (use setup-ssl.sh)"
echo "  3. Test the application"
echo "  4. Monitor logs: docker-compose -f docker-compose.prod.yml logs -f"
echo ""
print_message "Logs location: ./nginx/logs/"
