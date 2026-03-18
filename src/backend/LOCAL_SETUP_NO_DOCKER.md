# SIMUPRO Backend Local (sin Docker)

## 1) Prerrequisitos
- Node.js 20 LTS
- PostgreSQL 14+ instalado localmente

## 2) Crear schema SIMUPROENEL en PostgreSQL
Ejecuta en psql (con un usuario con permisos):

```sql
CREATE DATABASE simupro;
\c simupro;
CREATE SCHEMA IF NOT EXISTS "SIMUPROENEL";
GRANT USAGE, CREATE ON SCHEMA "SIMUPROENEL" TO postgres;
ALTER ROLE postgres IN DATABASE simupro SET search_path TO "SIMUPROENEL", public;
```

Si usas otro usuario distinto de postgres, reemplázalo en los comandos.

## 3) Configurar entorno
1. Copia `.env.example` como `.env` dentro de esta carpeta (`src/backend`).
2. Ajusta `DATABASE_USER`, `DATABASE_PASSWORD` y `DATABASE_NAME` según tu instalación local.
3. Mantén `DATABASE_SCHEMA=SIMUPROENEL` para trabajar en ese schema.

## 4) Instalar dependencias y ejecutar backend
Desde `src/backend`:

```bash
npm install
npm run start:dev
```

Backend esperado: `http://localhost:3001`
Swagger esperado: `http://localhost:3001/api/docs`

## 5) Ejecutar frontend Vite (raíz del repo)
Desde la raíz del proyecto:

```bash
npm install
npm run dev
```

Frontend esperado: `http://localhost:5173`

## Notas
- En desarrollo, TypeORM usa `synchronize` cuando `NODE_ENV=development`.
- Si el schema no existe, la app no podrá crear tablas en `SIMUPROENEL`.
