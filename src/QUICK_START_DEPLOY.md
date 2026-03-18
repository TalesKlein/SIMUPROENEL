# ⚡ SIMUPRO - Deployment Rápido en 15 Minutos

## 🎯 Opción Más Rápida: Vercel + Railway

### Paso 1: Preparar Código (2 min)

```bash
# Commitear todo a GitHub
git init
git add .
git commit -m "Initial commit - SIMUPRO"
git remote add origin https://github.com/TU-USUARIO/simupro.git
git push -u origin main
```

---

### Paso 2: Deploy Backend en Railway (5 min)

1. **Ir a [railway.app](https://railway.app)**
2. **Sign up** con GitHub
3. **New Project** → **Deploy from GitHub repo**
4. Seleccionar repositorio `simupro`
5. **Add variables:**

```bash
NODE_ENV=production
JWT_SECRET=simupro-super-secret-key-min-32-characters-random
JWT_EXPIRATION=7d
```

6. **Add PostgreSQL database** (botón Add → Database → PostgreSQL)
7. Railway auto-conecta la DB ✅

**URL Backend:** `https://simupro-backend.up.railway.app`

---

### Paso 3: Deploy Frontend en Vercel (5 min)

1. **Ir a [vercel.com](https://vercel.com)**
2. **Sign up** con GitHub
3. **Add New Project** → Importar `simupro`
4. **Configure:**
   - Framework: Next.js ✅
   - Root Directory: `frontend`
   - Build Command: `npm run build`
   - Output Directory: `.next`

5. **Environment Variables:**

```bash
NEXT_PUBLIC_API_URL=https://simupro-backend.up.railway.app/api
```

6. **Deploy** ✅

**URL Frontend:** `https://simupro.vercel.app`

---

### Paso 4: Conectar Frontend con Backend (1 min)

**En Railway → Backend → Variables:**

```bash
FRONTEND_URL=https://simupro.vercel.app
```

**Re-deploy automático** ✅

---

### Paso 5: Crear Usuario Admin (2 min)

```bash
# Usar la URL de Railway
curl -X POST https://simupro-backend.up.railway.app/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@simupro.com",
    "password": "Admin123!Simupro",
    "firstName": "Admin",
    "lastName": "SIMUPRO",
    "role": "admin"
  }'
```

---

## ✅ ¡LISTO! Tu app está en producción

- **Frontend:** https://simupro.vercel.app
- **Backend API:** https://simupro-backend.up.railway.app/api
- **Swagger Docs:** https://simupro-backend.up.railway.app/api/docs

---

## 🔧 Configurar Dominio Custom (Opcional)

### En Vercel:

1. Settings → Domains
2. Add Domain: `simupro.tudominio.com`
3. Configurar DNS según instrucciones

### En Railway:

1. Settings → Networking → Custom Domain
2. Add: `api.simupro.tudominio.com`
3. Configurar CNAME en tu DNS

---

## 📱 Verificar PWA

1. Abre `https://simupro.vercel.app`
2. Chrome → Click en ⊕ en la barra de direcciones
3. "Instalar SIMUPRO" ✅

---

## 🔄 Auto-Deploy Activado

Cada vez que hagas `git push`:
- ✅ Vercel auto-deploya Frontend
- ✅ Railway auto-deploya Backend

---

## 💰 Costos

- **Vercel:** Gratis hasta 100GB bandwidth/mes
- **Railway:** $5/mes después de 500 horas gratis
- **Total estimado:** $5-10/mes para empezar

---

## 🆘 Troubleshooting Rápido

### Error de CORS:
```bash
# Railway → Variables
FRONTEND_URL=https://TU-URL.vercel.app
```

### Error de Database:
```bash
# Railway → PostgreSQL → Connect
# Copiar DATABASE_URL y pegar en variables del backend
```

### Frontend no conecta:
```bash
# Vercel → Settings → Environment Variables
NEXT_PUBLIC_API_URL=https://TU-BACKEND.up.railway.app/api
```

---

## 📊 Monitorear

**Railway:**
- Dashboard → Deployments → Logs

**Vercel:**  
- Dashboard → Tu Proyecto → Logs

---

**¡Felicitaciones! 🎉**

Tu aplicación SIMUPRO está en producción en menos de 15 minutos.
