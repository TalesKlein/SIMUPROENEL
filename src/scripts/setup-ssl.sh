#!/bin/bash

###############################################################################
# SIMUPRO - Script para configurar SSL con Let's Encrypt
###############################################################################

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

print_message() {
    echo -e "${BLUE}==>${NC} $1"
}

print_success() {
    echo -e "${GREEN}✓${NC} $1"
}

print_error() {
    echo -e "${RED}✗${NC} $1"
}

# Solicitar dominio
read -p "Enter your domain name (e.g., simupro.tudominio.com): " DOMAIN
read -p "Enter your email for Let's Encrypt notifications: " EMAIL

if [ -z "$DOMAIN" ] || [ -z "$EMAIL" ]; then
    print_error "Domain and email are required!"
    exit 1
fi

print_message "Setting up SSL for $DOMAIN..."

# Instalar Certbot
print_message "Installing Certbot..."

if ! command -v certbot &> /dev/null; then
    sudo apt-get update
    sudo apt-get install -y certbot python3-certbot-nginx
    print_success "Certbot installed"
else
    print_success "Certbot already installed"
fi

# Detener Nginx temporalmente
print_message "Stopping Nginx temporarily..."
docker-compose -f docker-compose.prod.yml stop nginx

# Obtener certificado
print_message "Obtaining SSL certificate..."

sudo certbot certonly --standalone \
    --preferred-challenges http \
    --email $EMAIL \
    --agree-tos \
    --no-eff-email \
    -d $DOMAIN

# Copiar certificados
print_message "Copying certificates..."

sudo cp /etc/letsencrypt/live/$DOMAIN/fullchain.pem ./nginx/ssl/cert.pem
sudo cp /etc/letsencrypt/live/$DOMAIN/privkey.pem ./nginx/ssl/key.pem
sudo chown -R $USER:$USER ./nginx/ssl/

print_success "Certificates copied"

# Actualizar nginx.conf con el dominio
print_message "Updating Nginx configuration..."

sed -i "s/simupro.tudominio.com/$DOMAIN/g" ./nginx/nginx.conf

# Descomentar configuración SSL en nginx.conf
sed -i 's/# listen 443/listen 443/g' ./nginx/nginx.conf
sed -i 's/# ssl_/ssl_/g' ./nginx/nginx.conf

print_success "Nginx configuration updated"

# Reiniciar Nginx
print_message "Restarting Nginx..."
docker-compose -f docker-compose.prod.yml up -d nginx

print_success "Nginx restarted with SSL"

# Setup auto-renewal
print_message "Setting up auto-renewal..."

CRON_JOB="0 0 * * * certbot renew --quiet --post-hook 'cd $(pwd) && docker-compose -f docker-compose.prod.yml restart nginx'"

(crontab -l 2>/dev/null; echo "$CRON_JOB") | crontab -

print_success "Auto-renewal configured"

print_success "🎉 SSL setup completed!"
echo ""
echo -e "${GREEN}Your site is now available at:${NC}"
echo -e "  ${BLUE}https://$DOMAIN${NC}"
echo ""
echo -e "${YELLOW}Certificate will auto-renew every 90 days${NC}"
