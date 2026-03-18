# SIMUPRO PHP Stack (sin Docker)

## Objetivo
Versión base con PHP + MySQL + JS, ejecutable en WAMP sin Docker.

## 1) Crear base de datos
Importa el script SQL:
- Archivo: `php/sql/init_simupro_php.sql`
- Desde phpMyAdmin o consola MySQL.

## 2) Configurar credenciales
Edita:
- `php/config.php`

Ajusta host, usuario y password de MySQL si es necesario.

## 3) Probar API
URLs:
- `/SimuProEnel/php/api/health.php`
- `/SimuProEnel/php/api/auth/login.php` (POST JSON)
- `/SimuProEnel/php/api/proposals/index.php`

## 4) Abrir la página de prueba
- `/SimuProEnel/php/public/index.html`

## Credenciales demo
- email: demo@enel.com
- password: enel2026
