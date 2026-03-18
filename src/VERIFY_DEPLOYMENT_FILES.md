# ✅ Verificación de Archivos de Deployment

Usa esta checklist para verificar que todos los archivos necesarios están presentes antes del deployment.

---

## 📋 Verificación Automática

Ejecuta este comando para verificar todos los archivos:

```bash
# Copiar y pegar todo esto
echo "🔍 Verificando archivos de deployment..."
echo ""

# Función para verificar archivo
check_file() {
    if [ -f "$1" ]; then
        echo "✅ $1"
        return 0
    else
        echo "❌ FALTA: $1"
        return 1
    fi
}

# Documentación
echo "📚 DOCUMENTACIÓN:"
check_file "README.md"
check_file "INDEX.md"
check_file "DEPLOYMENT_SUMMARY.md"
check_file "DEPLOYMENT_GUIDE.md"
check_file "QUICK_START_DEPLOY.md"
check_file "PRODUCTION_CHECKLIST.md"
check_file "COPY_PASTE_COMMANDS.md"
check_file "PROJECT_STRUCTURE.md"
echo ""

# Docker
echo "🐳 DOCKER:"
check_file "docker-compose.yml"
check_file "docker-compose.prod.yml"
check_file "backend/Dockerfile"
check_file "frontend/Dockerfile"
check_file ".dockerignore"
echo ""

# Configuración
echo "⚙️ CONFIGURACIÓN:"
check_file ".env.production.example"
check_file "backend/.env.example"
check_file "frontend/.env.example"
check_file "vercel.json"
check_file "railway.json"
echo ""

# Nginx
echo "🌐 NGINX:"
check_file "nginx/nginx.conf"
echo ""

# Scripts
echo "🛠️ SCRIPTS:"
check_file "scripts/deploy-all.sh"
check_file "scripts/deploy-vps.sh"
check_file "scripts/setup-ssl.sh"
check_file "scripts/backup-database.sh"
check_file "scripts/restore-database.sh"
check_file "scripts/README.md"
echo ""

# CI/CD
echo "🔄 CI/CD:"
check_file ".github/workflows/deploy.yml"
echo ""

# Git
echo "📁 GIT:"
check_file ".gitignore"
echo ""

echo ""
echo "✨ Verificación completada"
echo ""
echo "Si ves algún ❌, ese archivo falta y debes crearlo."
```

---

## 📁 Checklist Manual

### ✅ Documentación (8 archivos)

- [ ] `README.md`
- [ ] `INDEX.md`
- [ ] `DEPLOYMENT_SUMMARY.md`
- [ ] `DEPLOYMENT_GUIDE.md`
- [ ] `QUICK_START_DEPLOY.md`
- [ ] `PRODUCTION_CHECKLIST.md`
- [ ] `COPY_PASTE_COMMANDS.md`
- [ ] `PROJECT_STRUCTURE.md`

### ✅ Docker (5 archivos)

- [ ] `docker-compose.yml`
- [ ] `docker-compose.prod.yml`
- [ ] `backend/Dockerfile`
- [ ] `frontend/Dockerfile`
- [ ] `.dockerignore`

### ✅ Variables de Entorno (3 archivos)

- [ ] `.env.production.example`
- [ ] `backend/.env.example`
- [ ] `frontend/.env.example`

### ✅ Configuración de Plataformas (2 archivos)

- [ ] `vercel.json`
- [ ] `railway.json`

### ✅ Nginx (1 archivo)

- [ ] `nginx/nginx.conf`

### ✅ Scripts (6 archivos)

- [ ] `scripts/deploy-all.sh`
- [ ] `scripts/deploy-vps.sh`
- [ ] `scripts/setup-ssl.sh`
- [ ] `scripts/backup-database.sh`
- [ ] `scripts/restore-database.sh`
- [ ] `scripts/README.md`

### ✅ CI/CD (1 archivo)

- [ ] `.github/workflows/deploy.yml`

### ✅ Git (1 archivo)

- [ ] `.gitignore`

---

## 🔍 Verificación por Comando

### Listar todos los archivos de deployment

```bash
# Documentación
ls -la *.md

# Docker
ls -la docker-compose*.yml
ls -la backend/Dockerfile
ls -la frontend/Dockerfile

# Configuración
ls -la .env*.example
ls -la **/\.env.example
ls -la vercel.json railway.json

# Scripts
ls -la scripts/

# CI/CD
ls -la .github/workflows/

# Nginx
ls -la nginx/
```

### Verificar permisos de scripts

```bash
# Ver permisos actuales
ls -l scripts/*.sh

# Dar permisos si es necesario
chmod +x scripts/*.sh

# Verificar nuevamente
ls -l scripts/*.sh
```

Deberías ver algo como:
```
-rwxr-xr-x  1 user  staff  1234 Jan 30 10:00 scripts/deploy-all.sh
-rwxr-xr-x  1 user  staff  2345 Jan 30 10:00 scripts/deploy-vps.sh
...
```

---

## 📦 Verificación de Directorios

```bash
# Verificar estructura de directorios
tree -L 2 -d

# O manualmente:
ls -la backend/
ls -la frontend/
ls -la scripts/
ls -la nginx/
ls -la .github/workflows/
```

Deberías tener:

```
simupro/
├── backend/
│   ├── src/
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   ├── Dockerfile
│   └── package.json
├── scripts/
│   ├── deploy-all.sh
│   ├── deploy-vps.sh
│   ├── setup-ssl.sh
│   ├── backup-database.sh
│   └── restore-database.sh
├── nginx/
│   └── nginx.conf
├── .github/
│   └── workflows/
│       └── deploy.yml
└── [archivos .md de documentación]
```

---

## 🧪 Test de Scripts

Verifica que los scripts funcionan:

```bash
# Test deploy-all.sh (Ctrl+C para salir)
./scripts/deploy-all.sh

# Debería mostrar menú interactivo

# Test otros scripts (modo dry-run)
bash -n scripts/deploy-vps.sh
bash -n scripts/setup-ssl.sh
bash -n scripts/backup-database.sh
bash -n scripts/restore-database.sh

# No deberían mostrar errores
```

---

## 🔐 Verificación de Seguridad

```bash
# Verificar que archivos sensibles NO están en Git
git status --ignored

# Estos NO deberían aparecer:
# - .env
# - .env.local
# - .env.production
# - node_modules/
# - dist/
# - *.log

# Verificar .gitignore
cat .gitignore | grep -E ".env$|.env.local|.env.production"

# Debería mostrar:
# .env
# .env.local
# .env.production
```

---

## 📊 Verificación de Contenido

### Verificar que los archivos tienen contenido

```bash
# Verificar tamaño de archivos (>0 bytes)
find . -name "*.md" -size 0
find . -name "*.sh" -size 0
find . -name "Dockerfile" -size 0

# NO debería retornar nada (todos los archivos deben tener contenido)

# Ver tamaño de archivos importantes
du -h README.md
du -h DEPLOYMENT_GUIDE.md
du -h docker-compose.prod.yml
du -h scripts/*.sh
```

---

## ✅ Checklist Final Antes de Commit

```bash
# 1. Todos los archivos creados
[ ] Verificados con script automático

# 2. Permisos correctos
[ ] Scripts tienen +x (chmod +x scripts/*.sh)

# 3. Seguridad
[ ] .gitignore configurado
[ ] Sin archivos .env en Git
[ ] Sin contraseñas hardcoded

# 4. Documentación
[ ] README.md actualizado
[ ] Links en documentación funcionan
[ ] Comandos copy-paste probados

# 5. Git
[ ] Todo agregado al staging
[ ] Commit message descriptivo
[ ] Ready para push
```

---

## 🚀 Comando para Push a GitHub

```bash
# Agregar todos los archivos
git add .

# Verificar qué se va a commitear
git status

# Commit
git commit -m "Add complete deployment infrastructure

- Docker configuration for production
- Nginx reverse proxy with SSL
- Automated deployment scripts
- CI/CD with GitHub Actions
- Complete documentation
- PWA configuration
- Backup and restore scripts
"

# Push
git push origin main
```

---

## 📝 Registro de Verificación

Marca con ✅ cuando completes cada sección:

```
Fecha: _____________
Verificado por: _____________

[ ] Archivos de documentación (8)
[ ] Archivos Docker (5)
[ ] Variables de entorno (3)
[ ] Configuración plataformas (2)
[ ] Nginx (1)
[ ] Scripts (6)
[ ] CI/CD (1)
[ ] Git config (1)

[ ] Permisos de scripts verificados
[ ] Seguridad verificada
[ ] Contenido verificado
[ ] Test de scripts OK
[ ] Ready para deployment

Firma: _____________
```

---

## 🎯 Siguiente Paso

Si todas las verificaciones están ✅:

→ Continúa con [DEPLOYMENT_SUMMARY.md](DEPLOYMENT_SUMMARY.md)

---

**¡Todo verificado! Listo para deployment 🚀**
