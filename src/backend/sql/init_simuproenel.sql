-- Inicializa PostgreSQL para SIMUPRO sin Docker
-- Requiere ejecutar con un usuario con permisos de crear DB/schema (ej: postgres)

-- 1) Crear base de datos solo si no existe
SELECT 'CREATE DATABASE simupro'
WHERE NOT EXISTS (
  SELECT 1 FROM pg_database WHERE datname = 'simupro'
)\gexec

-- 2) Conectarse a la DB
\connect simupro

-- 3) Extensiones utiles (opcional pero recomendado)
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 4) Crear schema objetivo
CREATE SCHEMA IF NOT EXISTS "SIMUPROENEL";

-- 5) Permisos para usuario local (ajusta si usas otro usuario)
GRANT USAGE, CREATE ON SCHEMA "SIMUPROENEL" TO postgres;

-- 6) Search path para priorizar el schema de la app
ALTER ROLE postgres IN DATABASE simupro SET search_path TO "SIMUPROENEL", public;
ALTER DATABASE simupro SET search_path TO "SIMUPROENEL", public;

-- 7) Privilegios para objetos existentes y futuros
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA "SIMUPROENEL" TO postgres;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA "SIMUPROENEL" TO postgres;
GRANT ALL PRIVILEGES ON ALL FUNCTIONS IN SCHEMA "SIMUPROENEL" TO postgres;

ALTER DEFAULT PRIVILEGES IN SCHEMA "SIMUPROENEL"
  GRANT ALL ON TABLES TO postgres;
ALTER DEFAULT PRIVILEGES IN SCHEMA "SIMUPROENEL"
  GRANT ALL ON SEQUENCES TO postgres;
ALTER DEFAULT PRIVILEGES IN SCHEMA "SIMUPROENEL"
  GRANT ALL ON FUNCTIONS TO postgres;

-- 8) Verificacion rapida
SELECT current_database() AS db_actual;
SHOW search_path;
SELECT schema_name
FROM information_schema.schemata
WHERE schema_name = 'SIMUPROENEL';
