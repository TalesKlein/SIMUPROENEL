# SIMUPRO - Sistema de Gestión de Propuestas Eléctricas

Plataforma SaaS B2B integral para la gestión y cotización de suministro eléctrico para clientes libres de Enel como energy partner.

[![Deploy Status](https://img.shields.io/badge/deploy-ready-brightgreen)]()
[![License](https://img.shields.io/badge/license-Private-red)]()
[![Node](https://img.shields.io/badge/node-18+-green)]()
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)]()

---

## 🎯 Quick Start

### ⚡ Deployment Más Rápido (15 minutos)

```bash
# 1. Script interactivo (RECOMENDADO)
chmod +x scripts/deploy-all.sh
./scripts/deploy-all.sh

# 2. O sigue la guía rápida
cat QUICK_START_DEPLOY.md
```

### 📚 Documentación Completa

- **🌟 Empezar aquí:** [DEPLOYMENT_SUMMARY.md](DEPLOYMENT_SUMMARY.md)
- **⚡ Quick Start:** [QUICK_START_DEPLOY.md](QUICK_START_DEPLOY.md)
- **📖 Guía completa:** [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md)
- **📋 Comandos listos:** [COPY_PASTE_COMMANDS.md](COPY_PASTE_COMMANDS.md)
- **📑 Índice completo:** [INDEX.md](INDEX.md)

---

## 🚀 Stack Tecnológico

### Frontend
- **Next.js 14** (App Router) con TypeScript
- **Tailwind CSS** para estilos
- **PWA** (Progressive Web App)
- **Zustand** para state management
- **React Hook Form + Zod** para formularios
- **Recharts** para gráficos
- **React DND** para drag & drop

### Backend
- **NestJS** con TypeScript
- **PostgreSQL** como base de datos
- **TypeORM** para ORM
- **JWT** para autenticación
- **Swagger** para documentación API

### DevOps
- **Docker & Docker Compose** para containerización
- **GitHub Actions** para CI/CD (opcional)

## 📋 Prerrequisitos

- Node.js 18+ 
- Docker & Docker Compose
- PostgreSQL 15+ (si no usa Docker)
- npm o yarn

## 🛠️ Instalación

### 1. Clonar el repositorio

```bash
git clone https://github.com/tu-usuario/simupro.git
cd simupro
```

### 2. Configurar variables de entorno

**Backend:**
```bash
cd backend
cp .env.example .env
# Editar .env con tus valores
```

**Frontend:**
```bash
cd frontend
cp .env.example .env.local
# Editar .env.local con tus valores
```

### 3. Opción A: Usando Docker (Recomendado)

```bash
# Desde la raíz del proyecto
docker-compose up -d
```

Esto levantará:
- PostgreSQL en puerto 5432
- Backend (NestJS) en puerto 3001
- Frontend (Next.js) en puerto 3000
- pgAdmin en puerto 5050

### 4. Opción B: Instalación Manual

**Backend:**
```bash
cd backend
npm install
npm run migration:run
npm run start:dev
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

## 🎯 Acceso a la aplicación

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:3001/api
- **Swagger Docs:** http://localhost:3001/api/docs
- **pgAdmin:** http://localhost:5050

### Credenciales por defecto

**Primera vez - Crear usuario:**
- Usar endpoint `/api/auth/register` o crear desde la interfaz

**pgAdmin:**
- Email: admin@simupro.com
- Password: admin

## 📦 Estructura del Proyecto

```
simupro/
├── frontend/          # Next.js PWA
│   ├── src/
│   │   ├── app/      # App Router pages
│   │   ├── components/
│   │   ├── services/
│   │   ├── hooks/
│   │   └── types/
│   └── public/       # Assets estáticos y PWA
├── backend/          # NestJS API
│   ├── src/
│   │   ├── auth/
│   │   ├── users/
│   │   ├── proposals/
│   │   ├── clients/
│   │   ├── pricing/
│   │   └── reports/
│   └── test/
└── docker-compose.yml
```

## 🔧 Scripts Disponibles

### Backend

```bash
npm run start:dev      # Modo desarrollo
npm run build          # Build producción
npm run start:prod     # Iniciar producción
npm run test           # Tests
npm run migration:generate  # Generar migración
npm run migration:run      # Ejecutar migraciones
```

### Frontend

```bash
npm run dev           # Modo desarrollo
npm run build         # Build producción
npm run start         # Iniciar producción
npm run lint          # Linter
```

## 📱 PWA (Progressive Web App)

La aplicación está configurada como PWA:

- ✅ Funciona offline
- ✅ Instalable en dispositivos móviles y desktop
- ✅ Service Worker para caché
- ✅ Manifest.json configurado

## 🔐 Autenticación

La aplicación usa JWT (JSON Web Tokens):

1. Login → `/api/auth/login`
2. Token guardado en localStorage
3. Token enviado en header `Authorization: Bearer <token>`
4. Token expira según `JWT_EXPIRATION` (.env)

## 📊 Features Principales

### Dashboard CRM
- ✅ Métricas KPI (propuestas, pipeline, GWh)
- ✅ Gráficos interactivos (Recharts)
- ✅ Pipeline Kanban con drag & drop
- ✅ Filtros y búsqueda

### Gestión de Propuestas
- ✅ Wizard de creación paso a paso
- ✅ Auto-rellenado desde facturas
- ✅ Servicios de valor agregado
- ✅ Cálculo automático de precios
- ✅ Historial de versiones
- ✅ Generación de PDF

### Gestión de Clientes
- ✅ CRUD completo
- ✅ Historial de propuestas
- ✅ Vista detallada por cliente

### Reportes
- ✅ Reportes personalizados
- ✅ Exportación a CSV
- ✅ Integración Salesforce (Kanban)

### Configuración
- ✅ Gestión de usuarios (Admin)
- ✅ Precios de energía
- ✅ Personalización

## 🧪 Testing

### Backend
```bash
cd backend
npm run test           # Unit tests
npm run test:e2e       # E2E tests
npm run test:cov       # Coverage
```

### Frontend
```bash
cd frontend
npm run test
```

## 🚀 Deployment

### Producción con Docker

```bash
docker-compose -f docker-compose.prod.yml up -d
```

### Variables de entorno de producción

Asegúrate de cambiar:
- `JWT_SECRET` → Clave segura de 32+ caracteres
- `DATABASE_PASSWORD` → Password seguro
- `NODE_ENV=production`
- URLs de producción

## 📝 Migraciones de Base de Datos

### Crear una nueva migración

```bash
cd backend
npm run migration:generate -- src/migrations/NombreMigracion
```

### Ejecutar migraciones

```bash
npm run migration:run
```

### Revertir última migración

```bash
npm run migration:revert
```

## 🐛 Troubleshooting

### Error de conexión a PostgreSQL

```bash
# Verificar que PostgreSQL esté corriendo
docker ps

# Ver logs
docker logs simupro-db
```

### Error de CORS

Verificar que `FRONTEND_URL` en backend/.env coincida con la URL del frontend

### PWA no funciona en desarrollo

PWA está deshabilitada en modo desarrollo por defecto. Para probar:

```bash
npm run build
npm run start
```

## 📚 Documentación API

Swagger disponible en: http://localhost:3001/api/docs

## 🤝 Contribución

1. Fork el proyecto
2. Crear feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push al branch (`git push origin feature/AmazingFeature`)
5. Abrir Pull Request

## 📄 Licencia

Este proyecto es privado y confidencial.

## 👥 Autores

**SIMUPRO Team** - Sistema de Gestión Eléctrica para Enel

## 📞 Soporte

Para soporte, contactar a: support@simupro.com