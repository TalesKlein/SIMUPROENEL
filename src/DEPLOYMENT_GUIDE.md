# 🚀 SIMUPRO - Guía de Deployment a Producción

Esta guía cubre **3 opciones** de deployment para llevar SIMUPRO a producción.

---

## 📋 Tabla de Contenidos

1. [Opción 1: Vercel + Railway (Más Fácil)](#opción-1-vercel--railway)
2. [Opción 2: VPS con Docker (Control Total)](#opción-2-vps-con-docker)
3. [Opción 3: Todo en Railway](#opción-3-todo-en-railway)
4. [Post-Deployment](#post-deployment)
5. [Troubleshooting](#troubleshooting)

---

## Opción 1: Vercel + Railway (⭐ Recomendado para empezar)

**Ventajas:** 
- ✅ Setup rápido (15 minutos)
- ✅ SSL automático
- ✅ CDN global
- ✅ Escalado automático
- ✅ Gratis para empezar

### 1.1 Deploy Frontend en Vercel

```bash
# 1. Instalar Vercel CLI
npm i -g vercel

# 2. Login
vercel login

# 3. Deploy Frontend
cd frontend
vercel --prod

# Seguir los prompts:
# - Set up and deploy: Yes
# - Which scope: Tu cuenta
# - Link to existing project: No
# - Project name: simupro-frontend
# - Directory: ./
# - Override settings: No
```

**Configurar variables de entorno en Vercel:**

1. Ve a https://vercel.com/dashboard
2. Selecciona tu proyecto `simupro-frontend`
3. Settings → Environment Variables
4. Agrega:
   - `NEXT_PUBLIC_API_URL` = `https://simupro-backend.up.railway.app/api`

### 1.2 Deploy Backend en Railway

```bash
# 1. Crear cuenta en Railway.app
# 2. Instalar Railway CLI
npm i -g @railway/cli

# 3. Login
railway login

# 4. Crear nuevo proyecto
railway init

# 5. Deploy Backend
cd backend
railway up

# 6. Agregar PostgreSQL
railway add postgresql

# 7. Configurar variables de entorno
```

**Variables de entorno en Railway:**

```bash
railway variables set NODE_ENV=production
railway variables set JWT_SECRET=tu-secreto-super-seguro-min-32-chars
railway variables set JWT_EXPIRATION=7d
railway variables set FRONTEND_URL=https://tu-app.vercel.app
```

Railway automáticamente detecta:
- `DATABASE_HOST`
- `DATABASE_PORT`
- `DATABASE_NAME`
- `DATABASE_USER`
- `DATABASE_PASSWORD`

### 1.3 Conectar Frontend con Backend

```bash
# En Vercel, actualizar variable
NEXT_PUBLIC_API_URL=https://simupro-backend.up.railway.app/api

# Re-deploy
vercel --prod
```

✅ **¡Listo! Tu app está en producción**

- Frontend: `https://simupro-frontend.vercel.app`
- Backend: `https://simupro-backend.up.railway.app`
- API Docs: `https://simupro-backend.up.railway.app/api/docs`

---

## Opción 2: VPS con Docker (🔥 Control Total)

**Ventajas:**
- ✅ Control total del servidor
- ✅ Sin límites de recursos
- ✅ Costos predecibles
- ✅ Datos en tu infraestructura

**Requisitos:**
- VPS (DigitalOcean, AWS, Azure, Contabo, etc.)
- Ubuntu 20.04+ o Debian 11+
- Mínimo 2GB RAM, 2 CPU cores
- Dominio configurado

### 2.1 Preparar VPS

```bash
# SSH a tu VPS
ssh root@tu-servidor-ip

# Actualizar sistema
apt update && apt upgrade -y

# Instalar dependencias
apt install -y git curl

# Crear usuario para la app (más seguro que root)
adduser simupro
usermod -aG sudo simupro
su - simupro
```

### 2.2 Clonar proyecto

```bash
# Clonar desde GitHub
cd /var/www
sudo mkdir simupro
sudo chown simupro:simupro simupro
cd simupro

git clone https://github.com/tu-usuario/simupro.git .
```

### 2.3 Configurar variables de entorno

```bash
# Copiar ejemplo
cp .env.production.example .env.production

# Editar con tus valores
nano .env.production
```

**Valores importantes a cambiar:**

```bash
# Generar JWT_SECRET seguro
openssl rand -base64 32

# En .env.production
DATABASE_PASSWORD=tu-password-super-seguro
JWT_SECRET=resultado-del-comando-anterior
FRONTEND_URL=https://tu-dominio.com
NEXT_PUBLIC_API_URL=https://api.tu-dominio.com/api
```

### 2.4 Deploy automático

```bash
# Dar permisos de ejecución
chmod +x scripts/deploy-vps.sh
chmod +x scripts/setup-ssl.sh

# Ejecutar deployment
./scripts/deploy-vps.sh
```

Este script:
- ✅ Instala Docker y Docker Compose
- ✅ Crea backups de la DB
- ✅ Build de imágenes
- ✅ Inicia servicios
- ✅ Ejecuta migraciones
- ✅ Limpia recursos antiguos

### 2.5 Configurar DNS

En tu proveedor de dominio (GoDaddy, Namecheap, etc.):

```
Type    Name    Value           TTL
A       @       tu.servidor.ip  3600
A       www     tu.servidor.ip  3600
CNAME   api     tu-dominio.com  3600
```

### 2.6 Configurar SSL (HTTPS)

```bash
# Esperar a que DNS propague (15-30 min)
# Verificar: ping tu-dominio.com

# Ejecutar setup SSL
./scripts/setup-ssl.sh

# Seguir prompts:
# - Domain: simupro.tudominio.com
# - Email: tu@email.com
```

✅ **¡Listo! Tu app está en producción con SSL**

- Frontend: `https://tu-dominio.com`
- Backend: `https://tu-dominio.com/api`
- API Docs: `https://tu-dominio.com/api/docs`

---

## Opción 3: Todo en Railway

**Ventajas:**
- ✅ Más simple que VPS
- ✅ Un solo lugar para todo
- ✅ Monitoreo incluido

### 3.1 Deploy completo

```bash
# 1. Login Railway
railway login

# 2. Crear proyecto
railway init

# 3. Agregar PostgreSQL
railway add postgresql

# 4. Deploy Backend
cd backend
railway up

# 5. Deploy Frontend
cd ../frontend
railway up

# 6. Configurar variables
```

**Variables Backend:**
```bash
railway variables set NODE_ENV=production
railway variables set JWT_SECRET=tu-secreto
railway variables set FRONTEND_URL=https://simupro-frontend.up.railway.app
```

**Variables Frontend:**
```bash
railway variables set NEXT_PUBLIC_API_URL=https://simupro-backend.up.railway.app/api
```

---

## 🎯 Post-Deployment

### Verificar que todo funciona

```bash
# 1. Health checks
curl https://tu-dominio.com/api/health
curl https://tu-dominio.com/health

# 2. Crear primer usuario
curl -X POST https://tu-dominio.com/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@simupro.com",
    "password": "ChangeThis123!",
    "firstName": "Admin",
    "lastName": "SIMUPRO",
    "role": "admin"
  }'

# 3. Test login
curl -X POST https://tu-dominio.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@simupro.com",
    "password": "ChangeThis123!"
  }'
```

### Monitorear logs

**Docker (VPS):**
```bash
# Ver todos los logs
docker-compose -f docker-compose.prod.yml logs -f

# Ver solo backend
docker-compose -f docker-compose.prod.yml logs -f backend

# Ver solo frontend
docker-compose -f docker-compose.prod.yml logs -f frontend
```

**Railway:**
```bash
railway logs
```

**Vercel:**
- Dashboard → Tu proyecto → Logs

### Backups automáticos

**VPS - Agregar a crontab:**

```bash
crontab -e

# Agregar línea:
0 2 * * * /var/www/simupro/scripts/backup-database.sh
```

**Railway:**
- Automático, snapshots cada 24h

### Actualizar aplicación

**VPS:**
```bash
cd /var/www/simupro
git pull origin main
./scripts/deploy-vps.sh
```

**Railway/Vercel:**
```bash
# Push a GitHub
git push origin main

# Auto-deploy activado automáticamente
```

---

## 🔧 Troubleshooting

### Error: Cannot connect to database

```bash
# VPS - Verificar que PostgreSQL está corriendo
docker ps | grep postgres

# Ver logs
docker logs simupro-db-prod

# Railway - Verificar variables
railway variables
```

### Error: CORS

```bash
# Backend .env
FRONTEND_URL=https://tu-frontend.vercel.app

# Restart backend
railway restart  # o docker-compose restart backend
```

### Error: SSL certificate

```bash
# VPS - Re-ejecutar setup SSL
./scripts/setup-ssl.sh

# Verificar certificados
sudo certbot certificates
```

### Error: Out of memory

```bash
# VPS - Verificar recursos
docker stats

# Si necesitas más RAM, aumentar en tu proveedor VPS
```

### PWA no funciona

```bash
# Verificar que manifest.json sea accesible
curl https://tu-dominio.com/manifest.json

# Verificar service worker
# En Chrome DevTools → Application → Service Workers
```

---

## 📊 Monitoreo y Métricas

### Configurar Sentry (Errores)

```bash
# 1. Crear cuenta en sentry.io
# 2. Crear proyecto Next.js
# 3. Agregar variable

# Backend
SENTRY_DSN=tu-sentry-dsn

# Frontend
NEXT_PUBLIC_SENTRY_DSN=tu-sentry-dsn
```

### Configurar Analytics

```bash
# Frontend .env
NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX
```

---

## 🚨 Seguridad

### Checklist Pre-Producción

- [ ] Cambiar `JWT_SECRET` a valor seguro (32+ chars)
- [ ] Cambiar `DATABASE_PASSWORD` a valor seguro
- [ ] SSL/HTTPS configurado
- [ ] Variables de entorno seguras (no en código)
- [ ] CORS configurado correctamente
- [ ] Rate limiting activado (Nginx)
- [ ] Backups automáticos configurados
- [ ] Firewall configurado (VPS)
- [ ] User no-root para Docker (VPS)

### Firewall (VPS)

```bash
# Instalar UFW
sudo apt install ufw

# Configurar
sudo ufw allow 22/tcp   # SSH
sudo ufw allow 80/tcp   # HTTP
sudo ufw allow 443/tcp  # HTTPS
sudo ufw enable
```

---

## 💰 Costos Estimados

### Vercel + Railway
- **Gratis** hasta 100K requests/mes
- **Pro:** $20-50/mes (escalado)

### VPS
- **DigitalOcean:** $12-24/mes (2-4GB RAM)
- **Contabo:** €5-10/mes (4-8GB RAM)
- **AWS EC2:** $10-30/mes (t3.small-medium)

### Railway Solo
- **Gratis:** $0/mes (500h + 100GB transferencia)
- **Pro:** $20/mes base + uso

---

## 📞 Soporte

Si tienes problemas:

1. Revisa los logs primero
2. Verifica variables de entorno
3. Consulta [GitHub Issues](https://github.com/tu-repo/simupro/issues)
4. Contacta soporte: support@simupro.com

---

## ✅ Checklist Final

- [ ] App desplegada y accesible
- [ ] SSL/HTTPS funcionando
- [ ] Base de datos conectada
- [ ] Primer usuario admin creado
- [ ] Login funcionando
- [ ] PWA instalable
- [ ] Backups configurados
- [ ] Monitoreo activo
- [ ] DNS configurado
- [ ] Dominio custom funcionando

---

**¡Felicitaciones! 🎉 SIMUPRO está en producción**
