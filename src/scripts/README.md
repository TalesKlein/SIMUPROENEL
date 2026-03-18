# 📜 SIMUPRO - Scripts de Deployment

Esta carpeta contiene scripts para facilitar el deployment y mantenimiento de SIMUPRO.

## 🔧 Scripts Disponibles

### `deploy-all.sh`
**Script interactivo principal de deployment**

```bash
chmod +x scripts/deploy-all.sh
./scripts/deploy-all.sh
```

Te guía paso a paso para elegir y ejecutar el método de deployment:
- Opción 1: Vercel + Railway
- Opción 2: VPS con Docker
- Opción 3: Railway completo

---

### `deploy-vps.sh`
**Deployment automático en VPS**

```bash
chmod +x scripts/deploy-vps.sh
./scripts/deploy-vps.sh
```

Automatiza completamente el deployment en VPS:
- ✅ Instala Docker y Docker Compose
- ✅ Crea backups de DB
- ✅ Build de imágenes
- ✅ Inicia servicios
- ✅ Ejecuta migraciones
- ✅ Verifica health

**Requisitos:**
- Ubuntu 20.04+ o Debian 11+
- Archivo `.env.production` configurado

---

### `setup-ssl.sh`
**Configuración automática de SSL con Let's Encrypt**

```bash
chmod +x scripts/setup-ssl.sh
./scripts/setup-ssl.sh
```

Configura SSL/HTTPS automáticamente:
- ✅ Instala Certbot
- ✅ Obtiene certificado gratuito
- ✅ Configura Nginx
- ✅ Auto-renovación cada 90 días

**Requisitos:**
- Dominio apuntando a tu servidor
- Puerto 80 abierto
- Email válido

---

### `backup-database.sh`
**Backup automático de base de datos**

```bash
chmod +x scripts/backup-database.sh
./scripts/backup-database.sh
```

Crea backup comprimido de PostgreSQL:
- ✅ Backup en formato SQL
- ✅ Compresión GZIP
- ✅ Limpieza automática (7 días)
- ✅ Compatible con cron

**Uso con cron (diario a las 2am):**
```bash
crontab -e
# Agregar:
0 2 * * * /var/www/simupro/scripts/backup-database.sh
```

---

### `restore-database.sh`
**Restauración de base de datos**

```bash
chmod +x scripts/restore-database.sh
./scripts/restore-database.sh
```

Restaura un backup de base de datos:
- ✅ Lista backups disponibles
- ✅ Confirmación antes de restaurar
- ✅ Soporte para archivos .gz

**⚠️ ADVERTENCIA:** Esto reemplazará la base de datos actual.

---

## 🚀 Uso Rápido

### Primera vez (VPS)

```bash
# 1. Dar permisos
chmod +x scripts/*.sh

# 2. Configurar entorno
cp .env.production.example .env.production
nano .env.production

# 3. Deploy
./scripts/deploy-vps.sh

# 4. Configurar SSL
./scripts/setup-ssl.sh
```

### Actualizar aplicación

```bash
# Pull últimos cambios
git pull origin main

# Re-deploy
./scripts/deploy-vps.sh
```

### Backup manual

```bash
./scripts/backup-database.sh
```

### Restaurar backup

```bash
./scripts/restore-database.sh
```

---

## 🛠️ Troubleshooting

### Error: Permission denied

```bash
chmod +x scripts/*.sh
```

### Error: Docker not found

```bash
# El script deploy-vps.sh lo instala automáticamente
# O instalar manualmente:
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
```

### Error al conectar a base de datos

```bash
# Verificar que .env.production tenga variables correctas
cat .env.production | grep DATABASE

# Verificar contenedor
docker ps | grep postgres
```

---

## 📝 Logs

Los scripts generan logs en:

- Deployment: salida estándar
- Backups: `./database/backups/`
- Nginx: `./nginx/logs/`
- Docker: `docker-compose logs -f`

---

## 🔒 Seguridad

**Nunca commitees estos archivos:**
- `.env.production`
- Backups de base de datos
- Certificados SSL privados

Todos están en `.gitignore` ✅

---

## 💡 Tips

1. **Siempre haz backup antes de deployment:**
   ```bash
   ./scripts/backup-database.sh
   ./scripts/deploy-vps.sh
   ```

2. **Verifica logs después de deploy:**
   ```bash
   docker-compose -f docker-compose.prod.yml logs -f
   ```

3. **Configura backups automáticos:**
   ```bash
   crontab -e
   0 2 * * * /ruta/scripts/backup-database.sh
   ```

4. **Monitorea el espacio en disco:**
   ```bash
   df -h
   du -sh database/backups/
   ```

---

## 📞 Soporte

Si encuentras problemas con los scripts:

1. Revisa los logs
2. Verifica permisos (`chmod +x`)
3. Consulta DEPLOYMENT_GUIDE.md
4. Abre un issue en GitHub

---

**Happy deploying! 🚀**
