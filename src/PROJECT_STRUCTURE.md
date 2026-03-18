# SIMUPRO - Estructura del Proyecto

```
simupro/
├── frontend/                    # Next.js Frontend (PWA)
│   ├── src/
│   │   ├── app/
│   │   │   ├── (auth)/
│   │   │   │   └── login/
│   │   │   │       └── page.tsx
│   │   │   ├── (dashboard)/
│   │   │   │   ├── layout.tsx
│   │   │   │   ├── page.tsx
│   │   │   │   ├── proposals/
│   │   │   │   │   ├── page.tsx
│   │   │   │   │   ├── new/
│   │   │   │   │   │   └── page.tsx
│   │   │   │   │   └── [id]/
│   │   │   │   │       └── page.tsx
│   │   │   │   ├── clients/
│   │   │   │   │   ├── page.tsx
│   │   │   │   │   └── [id]/
│   │   │   │   │       └── page.tsx
│   │   │   │   ├── pricing/
│   │   │   │   │   └── page.tsx
│   │   │   │   ├── reports/
│   │   │   │   │   └── page.tsx
│   │   │   │   └── settings/
│   │   │   │       └── page.tsx
│   │   │   ├── layout.tsx
│   │   │   └── globals.css
│   │   ├── components/
│   │   │   ├── ui/              # Componentes UI reutilizables
│   │   │   ├── layout/
│   │   │   │   ├── Sidebar.tsx
│   │   │   │   └── Header.tsx
│   │   │   ├── dashboard/
│   │   │   │   ├── KanbanBoard.tsx
│   │   │   │   ├── ProposalCard.tsx
│   │   │   │   └── MetricsCards.tsx
│   │   │   └── proposals/
│   │   │       ├── ProposalForm.tsx
│   │   │       └── ProposalWizard.tsx
│   │   ├── lib/
│   │   │   ├── api.ts           # Cliente API
│   │   │   ├── auth.ts          # Utilidades autenticación
│   │   │   └── utils.ts
│   │   ├── services/
│   │   │   ├── auth.service.ts
│   │   │   ├── proposal.service.ts
│   │   │   ├── client.service.ts
│   │   │   └── user.service.ts
│   │   ├── types/
│   │   │   └── index.ts
│   │   └── hooks/
│   │       ├── useAuth.ts
│   │       └── useProposals.ts
│   ├── public/
│   │   ├── icons/
│   │   ├── manifest.json
│   │   └── sw.js
│   ├── next.config.js
│   ├── package.json
│   └── tsconfig.json
│
├── backend/                     # NestJS Backend
│   ├── src/
│   │   ├── auth/
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── auth.module.ts
│   │   │   ├── jwt.strategy.ts
│   │   │   ├── guards/
│   │   │   │   └── jwt-auth.guard.ts
│   │   │   └── dto/
│   │   │       ├── login.dto.ts
│   │   │       └── register.dto.ts
│   │   ├── users/
│   │   │   ├── users.controller.ts
│   │   │   ├── users.service.ts
│   │   │   ├── users.module.ts
│   │   │   ├── entities/
│   │   │   │   └── user.entity.ts
│   │   │   └── dto/
│   │   │       ├── create-user.dto.ts
│   │   │       └── update-user.dto.ts
│   │   ├── proposals/
│   │   │   ├── proposals.controller.ts
│   │   │   ├── proposals.service.ts
│   │   │   ├── proposals.module.ts
│   │   │   ├── entities/
│   │   │   │   ├── proposal.entity.ts
│   │   │   │   └── branch.entity.ts
│   │   │   └── dto/
│   │   │       ├── create-proposal.dto.ts
│   │   │       └── update-proposal.dto.ts
│   │   ├── clients/
│   │   │   ├── clients.controller.ts
│   │   │   ├── clients.service.ts
│   │   │   ├── clients.module.ts
│   │   │   ├── entities/
│   │   │   │   └── client.entity.ts
│   │   │   └── dto/
│   │   │       ├── create-client.dto.ts
│   │   │       └── update-client.dto.ts
│   │   ├── pricing/
│   │   │   ├── pricing.controller.ts
│   │   │   ├── pricing.service.ts
│   │   │   ├── pricing.module.ts
│   │   │   ├── entities/
│   │   │   │   └── pricing.entity.ts
│   │   │   └── dto/
│   │   │       └── create-pricing.dto.ts
│   │   ├── reports/
│   │   │   ├── reports.controller.ts
│   │   │   ├── reports.service.ts
│   │   │   └── reports.module.ts
│   │   ├── common/
│   │   │   ├── decorators/
│   │   │   ├── filters/
│   │   │   ├── interceptors/
│   │   │   └── pipes/
│   │   ├── config/
│   │   │   ├── database.config.ts
│   │   │   └── jwt.config.ts
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── package.json
│   ├── tsconfig.json
│   └── nest-cli.json
│
├── database/
│   ├── migrations/
│   └── seeds/
│
└── docker-compose.yml
```

## Stack Tecnológico

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Lenguaje**: TypeScript
- **Estilos**: Tailwind CSS
- **PWA**: next-pwa
- **State Management**: React Context / Zustand
- **HTTP Client**: Axios
- **UI Components**: Shadcn/ui
- **Charts**: Recharts
- **Drag & Drop**: react-dnd
- **Forms**: React Hook Form + Zod

### Backend
- **Framework**: NestJS
- **Lenguaje**: TypeScript
- **Database ORM**: TypeORM
- **Database**: PostgreSQL
- **Autenticación**: JWT (Passport)
- **Validación**: class-validator
- **Documentación**: Swagger
- **Testing**: Jest

### DevOps
- **Containerización**: Docker
- **Orquestación**: Docker Compose
- **CI/CD**: GitHub Actions (opcional)

## Instalación

### Prerrequisitos
- Node.js 18+
- Docker & Docker Compose
- PostgreSQL (si no usa Docker)

### Configuración

1. Clonar el repositorio
2. Configurar variables de entorno
3. Levantar base de datos con Docker
4. Instalar dependencias
5. Ejecutar migraciones
6. Iniciar aplicación
