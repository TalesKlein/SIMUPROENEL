#!/bin/bash

###############################################################################
# SIMUPRO - Script de Deployment Completo
# Este script te guía para elegir el método de deployment
###############################################################################

set -e

# Colores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
MAGENTA='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m'

clear

echo -e "${CYAN}"
echo "╔═══════════════════════════════════════════════════════════╗"
echo "║                                                           ║"
echo "║        🚀 SIMUPRO - DEPLOYMENT A PRODUCCIÓN 🚀           ║"
echo "║                                                           ║"
echo "╚═══════════════════════════════════════════════════════════╝"
echo -e "${NC}"
echo ""

echo -e "${YELLOW}Selecciona tu método de deployment:${NC}"
echo ""
echo -e "${GREEN}1)${NC} Vercel + Railway ${CYAN}(⭐ Recomendado - Más fácil)${NC}"
echo "   → Frontend en Vercel, Backend + DB en Railway"
echo "   → Setup: ~15 minutos"
echo "   → Costo: Gratis para empezar, ~$5-10/mes después"
echo ""
echo -e "${GREEN}2)${NC} VPS con Docker ${CYAN}(🔥 Control total)${NC}"
echo "   → Todo en tu servidor (DigitalOcean, AWS, etc.)"
echo "   → Setup: ~30 minutos"
echo "   → Costo: ~$10-20/mes VPS"
echo ""
echo -e "${GREEN}3)${NC} Railway completo ${CYAN}(🎯 Todo en un lugar)${NC}"
echo "   → Frontend + Backend + DB en Railway"
echo "   → Setup: ~10 minutos"
echo "   → Costo: ~$20/mes"
echo ""
echo -e "${GREEN}4)${NC} Ver guía completa"
echo ""

read -p "Elige una opción (1-4): " OPTION

case $OPTION in
  1)
    echo ""
    echo -e "${CYAN}═══════════════════════════════════════════════════${NC}"
    echo -e "${YELLOW}DEPLOYMENT: Vercel + Railway${NC}"
    echo -e "${CYAN}═══════════════════════════════════════════════════${NC}"
    echo ""
    
    # Verificar Git
    if ! git rev-parse --git-dir > /dev/null 2>&1; then
      echo -e "${YELLOW}→ Inicializando repositorio Git...${NC}"
      git init
      git add .
      git commit -m "Initial commit - SIMUPRO"
    fi
    
    echo ""
    echo -e "${GREEN}PASO 1: Subir a GitHub${NC}"
    echo "─────────────────────────────────────────────────────"
    echo "1. Crea un repositorio en GitHub.com"
    echo "2. Ejecuta estos comandos:"
    echo ""
    echo -e "${BLUE}git remote add origin https://github.com/TU-USUARIO/simupro.git${NC}"
    echo -e "${BLUE}git push -u origin main${NC}"
    echo ""
    read -p "Presiona Enter cuando hayas subido el código a GitHub..."
    
    echo ""
    echo -e "${GREEN}PASO 2: Deploy Backend en Railway${NC}"
    echo "─────────────────────────────────────────────────────"
    echo "1. Ve a https://railway.app"
    echo "2. Sign up con GitHub"
    echo "3. New Project → Deploy from GitHub repo"
    echo "4. Selecciona tu repositorio 'simupro'"
    echo "5. Add PostgreSQL: Click 'New' → Database → PostgreSQL"
    echo "6. Add variables de entorno:"
    echo ""
    echo -e "${BLUE}NODE_ENV=production${NC}"
    echo -e "${BLUE}JWT_SECRET=$(openssl rand -base64 32)${NC}"
    echo -e "${BLUE}JWT_EXPIRATION=7d${NC}"
    echo ""
    read -p "Presiona Enter cuando Railway esté desplegado..."
    
    echo ""
    read -p "Ingresa la URL de Railway (ej: https://simupro-backend.up.railway.app): " RAILWAY_URL
    
    echo ""
    echo -e "${GREEN}PASO 3: Deploy Frontend en Vercel${NC}"
    echo "─────────────────────────────────────────────────────"
    echo "1. Ve a https://vercel.com"
    echo "2. Sign up con GitHub"
    echo "3. New Project → Importar 'simupro'"
    echo "4. Configure:"
    echo "   - Root Directory: frontend"
    echo "   - Framework: Next.js"
    echo "5. Environment Variables:"
    echo ""
    echo -e "${BLUE}NEXT_PUBLIC_API_URL=${RAILWAY_URL}/api${NC}"
    echo ""
    read -p "Presiona Enter cuando Vercel esté desplegado..."
    
    echo ""
    read -p "Ingresa la URL de Vercel (ej: https://simupro.vercel.app): " VERCEL_URL
    
    echo ""
    echo -e "${GREEN}PASO 4: Conectar Frontend con Backend${NC}"
    echo "─────────────────────────────────────────────────────"
    echo "En Railway → Tu Backend → Variables, agrega:"
    echo ""
    echo -e "${BLUE}FRONTEND_URL=${VERCEL_URL}${NC}"
    echo ""
    read -p "Presiona Enter cuando hayas agregado la variable..."
    
    echo ""
    echo -e "${GREEN}PASO 5: Crear Usuario Admin${NC}"
    echo "─────────────────────────────────────────────────────"
    echo ""
    read -p "Email admin: " ADMIN_EMAIL
    read -s -p "Password admin: " ADMIN_PASSWORD
    echo ""
    
    echo -e "${YELLOW}Creando usuario admin...${NC}"
    
    curl -X POST "${RAILWAY_URL}/api/auth/register" \
      -H "Content-Type: application/json" \
      -d "{
        \"email\": \"${ADMIN_EMAIL}\",
        \"password\": \"${ADMIN_PASSWORD}\",
        \"firstName\": \"Admin\",
        \"lastName\": \"SIMUPRO\",
        \"role\": \"admin\"
      }" || echo ""
    
    echo ""
    echo ""
    echo -e "${GREEN}╔═══════════════════════════════════════════════════════╗${NC}"
    echo -e "${GREEN}║                                                       ║${NC}"
    echo -e "${GREEN}║    ✅ ¡DEPLOYMENT COMPLETADO EXITOSAMENTE! ✅         ║${NC}"
    echo -e "${GREEN}║                                                       ║${NC}"
    echo -e "${GREEN}╚═══════════════════════════════════════════════════════╝${NC}"
    echo ""
    echo -e "${CYAN}Tu aplicación está disponible en:${NC}"
    echo ""
    echo -e "  ${GREEN}Frontend:${NC}    ${BLUE}${VERCEL_URL}${NC}"
    echo -e "  ${GREEN}Backend:${NC}     ${BLUE}${RAILWAY_URL}${NC}"
    echo -e "  ${GREEN}API Docs:${NC}    ${BLUE}${RAILWAY_URL}/api/docs${NC}"
    echo ""
    echo -e "${CYAN}Credenciales Admin:${NC}"
    echo -e "  ${GREEN}Email:${NC}    ${ADMIN_EMAIL}"
    echo -e "  ${GREEN}Password:${NC} (la que ingresaste)"
    echo ""
    ;;
    
  2)
    echo ""
    echo -e "${CYAN}═══════════════════════════════════════════════════${NC}"
    echo -e "${YELLOW}DEPLOYMENT: VPS con Docker${NC}"
    echo -e "${CYAN}═══════════════════════════════════════════════════${NC}"
    echo ""
    
    read -p "IP de tu VPS: " VPS_IP
    read -p "Usuario SSH (default: root): " VPS_USER
    VPS_USER=${VPS_USER:-root}
    
    echo ""
    echo -e "${YELLOW}Conectando a VPS y configurando...${NC}"
    
    # Copiar archivos necesarios
    scp -r .env.production.example scripts docker-compose.prod.yml nginx ${VPS_USER}@${VPS_IP}:/tmp/
    
    # Conectar y ejecutar deployment
    ssh ${VPS_USER}@${VPS_IP} << 'ENDSSH'
      cd /var/www
      mkdir -p simupro
      cd simupro
      
      # Aquí iría el código de deployment
      echo "Clona tu repositorio aquí manualmente"
      echo "Luego ejecuta: ./scripts/deploy-vps.sh"
ENDSSH
    
    echo ""
    echo -e "${GREEN}Próximos pasos:${NC}"
    echo "1. SSH a tu VPS: ssh ${VPS_USER}@${VPS_IP}"
    echo "2. cd /var/www/simupro"
    echo "3. git clone https://github.com/TU-USUARIO/simupro.git ."
    echo "4. Configurar .env.production"
    echo "5. ./scripts/deploy-vps.sh"
    ;;
    
  3)
    echo ""
    echo -e "${CYAN}═══════════════════════════════════════════════════${NC}"
    echo -e "${YELLOW}DEPLOYMENT: Railway Completo${NC}"
    echo -e "${CYAN}═══════════════════════════════════════════════════${NC}"
    echo ""
    
    echo "1. Instala Railway CLI:"
    echo -e "   ${BLUE}npm i -g @railway/cli${NC}"
    echo ""
    echo "2. Login:"
    echo -e "   ${BLUE}railway login${NC}"
    echo ""
    echo "3. Deploy:"
    echo -e "   ${BLUE}railway init${NC}"
    echo -e "   ${BLUE}railway add postgresql${NC}"
    echo -e "   ${BLUE}railway up${NC}"
    echo ""
    echo "Ver guía completa en: DEPLOYMENT_GUIDE.md"
    ;;
    
  4)
    echo ""
    cat DEPLOYMENT_GUIDE.md
    ;;
    
  *)
    echo -e "${RED}Opción inválida${NC}"
    exit 1
    ;;
esac

echo ""
echo -e "${CYAN}📚 Documentación completa en: DEPLOYMENT_GUIDE.md${NC}"
echo -e "${CYAN}⚡ Guía rápida en: QUICK_START_DEPLOY.md${NC}"
echo ""
