# 📋 SIMUPRO - Comandos Copy-Paste

Comandos listos para copiar y pegar según tu método de deployment.

---

## 🌟 OPCIÓN 1: Vercel + Railway (15 minutos)

### Paso 1: Preparar Proyecto

```bash
# Dar permisos a scripts
chmod +x scripts/*.sh

# Inicializar Git (si no está)
git init
git add .
git commit -m "Initial commit - SIMUPRO ready for production"
```

### Paso 2: Crear Repositorio en GitHub

```bash
# Crear repo en GitHub.com primero, luego:
git remote add origin https://github.com/TU-USUARIO/simupro.git
git branch -M main
git push -u origin main
```

### Paso 3: Generar Secrets

```bash
# Generar JWT Secret (copia el resultado)
openssl rand -base64 32

# Generar password de DB (copia el resultado)
openssl rand -base64 24
```

### Paso 4: Variables para Railway

```bash
# Backend en Railway - Agregar estas variables:
NODE_ENV=production
JWT_SECRET=resultado_del_comando_openssl_de_arriba
JWT_EXPIRATION=7d
FRONTEND_URL=https://simupro.vercel.app
```

### Paso 5: Variables para Vercel

```bash
# Frontend en Vercel - Agregar esta variable:
NEXT_PUBLIC_API_URL=https://simupro-backend.up.railway.app/api
```

### Paso 6: Crear Usuario Admin

```bash
# Reemplaza TU-BACKEND-URL con tu URL de Railway
curl -X POST https://TU-BACKEND-URL.up.railway.app/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@simupro.com",
    "password": "Admin123!Simupro",
    "firstName": "Admin",
    "lastName": "SIMUPRO",
    "role": "admin"
  }'
```

### Paso 7: Verificar

```bash
# Test health backend
curl https://TU-BACKEND-URL.up.railway.app/api/health

# Test health frontend
curl https://simupro.vercel.app/api/health

# Test login
curl -X POST https://TU-BACKEND-URL.up.railway.app/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@simupro.com",
    "password": "Admin123!Simupro"
  }'
```

---

## 🔥 OPCIÓN 2: VPS con Docker

### Paso 1: Preparar VPS

```bash
# Conectar a VPS
ssh root@TU-IP-VPS

# Actualizar sistema
apt update && apt upgrade -y

# Instalar dependencias básicas
apt install -y git curl wget vim

# Crear usuario para la app
adduser simupro
usermod -aG sudo simupro
su - simupro
```

### Paso 2: Clonar Proyecto

```bash
# Crear directorio
sudo mkdir -p /var/www/simupro
sudo chown simupro:simupro /var/www/simupro
cd /var/www/simupro

# Clonar desde GitHub
git clone https://github.com/TU-USUARIO/simupro.git .
```

### Paso 3: Configurar Variables

```bash
# Copiar template
cp .env.production.example .env.production

# Generar secrets
echo "JWT_SECRET=$(openssl rand -base64 32)"
echo "DATABASE_PASSWORD=$(openssl rand -base64 24)"

# Editar .env.production con los valores
nano .env.production
```

Contenido de `.env.production`:

```bash
# Database
DATABASE_HOST=postgres
DATABASE_PORT=5432
DATABASE_NAME=simupro_prod
DATABASE_USER=simupro_prod_user
DATABASE_PASSWORD=PEGAR_PASSWORD_GENERADO_AQUI

# JWT
JWT_SECRET=PEGAR_JWT_SECRET_GENERADO_AQUI
JWT_EXPIRATION=7d

# URLs (cambiar por tu dominio)
FRONTEND_URL=https://simupro.tudominio.com
NEXT_PUBLIC_API_URL=https://simupro.tudominio.com/api

# Backend
NODE_ENV=production
PORT=3001
```

### Paso 4: Deploy Automático

```bash
# Dar permisos
chmod +x scripts/*.sh

# Ejecutar deployment
./scripts/deploy-vps.sh
```

### Paso 5: Configurar Firewall

```bash
# Instalar UFW
sudo apt install ufw

# Configurar reglas
sudo ufw allow 22/tcp   # SSH
sudo ufw allow 80/tcp   # HTTP
sudo ufw allow 443/tcp  # HTTPS

# Activar firewall
sudo ufw enable
sudo ufw status
```

### Paso 6: Configurar DNS

En tu proveedor de dominio (GoDaddy, Namecheap, etc.):

```
Type    Name    Value           TTL
A       @       TU.IP.VPS       3600
A       www     TU.IP.VPS       3600
CNAME   api     tudominio.com   3600
```

### Paso 7: Configurar SSL

```bash
# Esperar a que DNS propague (15-30 min)
# Verificar: ping tudominio.com

# Ejecutar setup SSL
./scripts/setup-ssl.sh

# Ingresar:
# - Domain: simupro.tudominio.com
# - Email: tu@email.com
```

### Paso 8: Verificar

```bash
# Ver logs
docker-compose -f docker-compose.prod.yml logs -f

# Ver status
docker-compose -f docker-compose.prod.yml ps

# Test endpoints
curl https://tudominio.com/health
curl https://tudominio.com/api/health
```

### Paso 9: Backups Automáticos

```bash
# Configurar cron para backups diarios
crontab -e

# Agregar esta línea (backup diario a las 2am):
0 2 * * * /var/www/simupro/scripts/backup-database.sh
```

---

## 🎯 OPCIÓN 3: Railway Completo

### Paso 1: Instalar Railway CLI

```bash
# Instalar CLI
npm install -g @railway/cli

# O con Homebrew (Mac)
brew install railway
```

### Paso 2: Login y Setup

```bash
# Login
railway login

# Iniciar proyecto
railway init

# Link a proyecto existente (opcional)
railway link
```

### Paso 3: Deploy Backend

```bash
# Ir a backend
cd backend

# Deploy
railway up

# Agregar PostgreSQL
railway add postgresql
```

### Paso 4: Variables Backend

```bash
# Configurar variables
railway variables set NODE_ENV=production
railway variables set JWT_SECRET=$(openssl rand -base64 32)
railway variables set JWT_EXPIRATION=7d
```

### Paso 5: Deploy Frontend

```bash
# Ir a frontend
cd ../frontend

# Deploy
railway up
```

### Paso 6: Variables Frontend

```bash
# Configurar variable (reemplazar con tu URL de Railway)
railway variables set NEXT_PUBLIC_API_URL=https://simupro-backend.up.railway.app/api
```

### Paso 7: Conectar Services

```bash
# Actualizar backend con URL del frontend
cd ../backend
railway variables set FRONTEND_URL=https://simupro-frontend.up.railway.app
```

---

## 🛠️ Comandos de Mantenimiento

### Ver Logs

```bash
# Docker (VPS)
docker-compose -f docker-compose.prod.yml logs -f
docker-compose -f docker-compose.prod.yml logs -f backend
docker-compose -f docker-compose.prod.yml logs -f frontend

# Railway
railway logs
railway logs --service backend
railway logs --service frontend

# Vercel
vercel logs
```

### Reiniciar Servicios

```bash
# Docker (VPS)
docker-compose -f docker-compose.prod.yml restart
docker-compose -f docker-compose.prod.yml restart backend
docker-compose -f docker-compose.prod.yml restart frontend

# Railway
railway restart
```

### Actualizar Aplicación

```bash
# VPS
cd /var/www/simupro
git pull origin main
./scripts/deploy-vps.sh

# Railway/Vercel
git push origin main  # Auto-deploy ✅
```

### Backup Manual

```bash
# VPS
./scripts/backup-database.sh

# Railway
railway run pg_dump $DATABASE_URL > backup.sql
```

### Restore Backup

```bash
# VPS
./scripts/restore-database.sh

# Railway
railway run psql $DATABASE_URL < backup.sql
```

---

## 🧪 Testing en Producción

### Health Checks

```bash
# Backend health
curl https://tu-dominio.com/api/health

# Frontend health  
curl https://tu-dominio.com/health

# Swagger docs
curl https://tu-dominio.com/api/docs
```

### Test API

```bash
# Register user
curl -X POST https://tu-dominio.com/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@simupro.com",
    "password": "Test123!",
    "firstName": "Test",
    "lastName": "User"
  }'

# Login
curl -X POST https://tu-dominio.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@simupro.com",
    "password": "Test123!"
  }'

# Get profile (reemplaza TOKEN)
curl -X GET https://tu-dominio.com/api/auth/profile \
  -H "Authorization: Bearer TU-TOKEN-AQUI"
```

---

## 🔍 Debugging

### Ver Variables de Entorno

```bash
# Docker (VPS)
docker exec simupro-backend-prod env | grep -E 'DATABASE|JWT|NODE_ENV'

# Railway
railway variables

# Vercel
vercel env ls
```

### Conectar a Base de Datos

```bash
# Docker (VPS)
docker exec -it simupro-db-prod psql -U simupro_user simupro

# Railway
railway run psql $DATABASE_URL

# Dentro de psql:
\dt                    # Listar tablas
\d users              # Ver estructura de tabla
SELECT * FROM users;  # Query
\q                    # Salir
```

### Ver Recursos

```bash
# Docker (VPS)
docker stats

# Espacio en disco
df -h
du -sh /var/www/simupro

# Tamaño de backups
du -sh database/backups/
```

---

## 🚨 Comandos de Emergencia

### Rollback (VPS)

```bash
# Ver commits
git log --oneline -10

# Rollback a commit anterior
git reset --hard COMMIT-ID

# Re-deploy
./scripts/deploy-vps.sh
```

### Restaurar Backup de DB

```bash
# Listar backups
ls -lh database/backups/

# Restaurar
./scripts/restore-database.sh
```

### Rebuild Completo

```bash
# Docker (VPS)
docker-compose -f docker-compose.prod.yml down
docker-compose -f docker-compose.prod.yml build --no-cache
docker-compose -f docker-compose.prod.yml up -d

# Railway
railway down
railway up
```

---

## ✅ Verificación Final

Copiar y pegar todos estos checks:

```bash
# 1. Backend health
echo "Backend Health:"
curl -s https://tu-dominio.com/api/health | jq

# 2. Frontend health
echo "Frontend Health:"
curl -s https://tu-dominio.com/health | jq

# 3. SSL check
echo "SSL Certificate:"
curl -I https://tu-dominio.com | grep -E "HTTP|ssl|tls"

# 4. API docs
echo "API Docs:"
curl -s https://tu-dominio.com/api/docs | grep title

# 5. PWA manifest
echo "PWA Manifest:"
curl -s https://tu-dominio.com/manifest.json | jq

echo "✅ All checks completed!"
```

---

## 📞 URLs Importantes

```bash
# Guardar estas URLs
echo "SIMUPRO Production URLs" > production-urls.txt
echo "========================" >> production-urls.txt
echo "" >> production-urls.txt
echo "Frontend: https://simupro.vercel.app" >> production-urls.txt
echo "Backend: https://simupro-backend.up.railway.app" >> production-urls.txt
echo "API Docs: https://simupro-backend.up.railway.app/api/docs" >> production-urls.txt
echo "Admin: admin@simupro.com" >> production-urls.txt
echo "" >> production-urls.txt
echo "Created: $(date)" >> production-urls.txt

cat production-urls.txt
```

---

**💡 Tip:** Guarda este archivo para referencia rápida.

**¡Todo listo para production! 🚀**
