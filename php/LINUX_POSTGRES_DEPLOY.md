# SIMUPRO PHP en Linux con PostgreSQL

## Objetivo
Desplegar la capa PHP en Linux usando PostgreSQL, sin Docker.

## Stack recomendado
- Ubuntu 22.04 o 24.04 LTS
- Apache 2.4
- PHP 8.2 (mod_php o PHP-FPM)
- PostgreSQL 14+

## 1. Paquetes del sistema
```bash
sudo apt update
sudo apt install -y apache2 postgresql postgresql-contrib php8.2 libapache2-mod-php8.2 php8.2-cli php8.2-pgsql php8.2-mbstring php8.2-xml php8.2-curl unzip git
```

## 2. Base de datos PostgreSQL
Entrar a psql como postgres:
```bash
sudo -u postgres psql
```

Crear usuario, base y permisos:
```sql
CREATE USER simupro_app WITH PASSWORD 'cambiar-esta-clave';
CREATE DATABASE simupro_php OWNER simupro_app;
\c simupro_php
CREATE SCHEMA IF NOT EXISTS simupro AUTHORIZATION simupro_app;
ALTER ROLE simupro_app IN DATABASE simupro_php SET search_path TO simupro, public;
\q
```

Inicializar estructura:
```bash
psql -h 127.0.0.1 -U simupro_app -d simupro_php -f php/sql/init_simupro_pgsql.sql
```

## 3. Variables de entorno
Define estas variables para PHP-FPM o en el virtual host:
```bash
export DB_DRIVER=pgsql
export DB_HOST=127.0.0.1
export DB_PORT=5432
export DB_NAME=simupro_php
export DB_USER=simupro_app
export DB_PASSWORD=cambiar-esta-clave
export DB_SCHEMA=simupro
```

Si compilas el frontend React por separado, define tambien:
```bash
export VITE_PHP_API_BASE=https://tu-dominio.com/php/api
```

## 4. Apache
Usa el VirtualHost de ejemplo incluido en:
- `php/deploy/apache-simupro.conf`

Pasos tipicos:
```bash
sudo cp php/deploy/apache-simupro.conf /etc/apache2/sites-available/simupro.conf
sudo a2enmod rewrite headers
sudo a2ensite simupro.conf
sudo systemctl reload apache2
```

Si usas SSL, crea la variante `*:443` con tus certificados o integra Let's Encrypt.

## 5. Frontend React
Compilar frontend:
```bash
npm install
VITE_PHP_API_BASE=https://tu-dominio.com/php/api npm run build
```

Publicar carpeta `build/` o el resultado generado por Vite en el document root deseado.

## 6. Permisos
```bash
sudo chown -R www-data:www-data /var/www/simupro
sudo find /var/www/simupro -type d -exec chmod 755 {} \;
sudo find /var/www/simupro -type f -exec chmod 644 {} \;
```

## 7. Reinicio de servicios
```bash
sudo systemctl restart apache2
```

## 8. Verificaciones
- Health: `https://tu-dominio.com/php/api/health.php`
- Proposals: `https://tu-dominio.com/php/api/proposals/index.php`
- Demo PHP: `https://tu-dominio.com/php/public/index.html`

## Notas
- `updated_at` en PostgreSQL se mantiene con trigger definido en `init_simupro_pgsql.sql`.
- La conexion PHP ya soporta `DB_DRIVER=pgsql` en `php/config.php` y `php/db.php`.
- Si mantienes frontend y API bajo el mismo dominio, usa `VITE_PHP_API_BASE` para evitar rutas locales de desarrollo.
- Si prefieres PHP-FPM con Apache, cambia `libapache2-mod-php8.2` por `php8.2-fpm` y ajusta el VirtualHost.
