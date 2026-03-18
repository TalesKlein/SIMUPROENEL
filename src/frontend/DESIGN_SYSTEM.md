# 🎨 SIMUPRO - Design System Documentation

Sistema de diseño completo para la aplicación SIMUPRO, preparado para exportación a React + Tailwind CSS.

---

## 📐 Arquitectura de Nomenclatura

### Convenciones de Nombres

Todos los componentes siguen nomenclatura semántica:

```
✅ CORRECTO:
- PrimaryButton
- InputField
- MetricCard
- ProposalCard
- Sidebar
- Header

❌ INCORRECTO:
- Button1
- Input_2
- Card-v3
- Frame123
- Group20
```

### Nombres de Campos Backend-Ready

Los inputs de formulario usan nombres que coinciden con la base de datos:

```typescript
// Login Form
user_email       → string (email)
user_password    → string (password)
remember_me      → boolean

// Proposal Form
client_name      → string
client_rut       → string
total_amount     → number (decimal)
gwh_offered      → number (decimal)
contract_years   → number (integer)
proposal_status  → enum

// Client Form
client_id        → uuid
contact_name     → string
contact_email    → string
contact_phone    → string
```

---

## 🎨 Sistema de Colores

### Paleta Principal - Enel Blue

```css
/* Primary Colors */
primary-50:  #e6f3ff  /* Lightest */
primary-100: #cce7ff
primary-200: #99cfff
primary-300: #66b7ff
primary-400: #339fff
primary-500: #0087ff  /* Base */
primary-600: #006ccc  /* Interactive elements */
primary-700: #005199
primary-800: #003666
primary-900: #001b33  /* Darkest */
```

### Colores Secundarios - Neutrales

```css
/* Secondary Colors */
secondary-50:  #f7f8f9  /* Backgrounds */
secondary-100: #ebeef2
secondary-200: #d3dae5
secondary-300: #99a8ba
secondary-400: #6b7a8f
secondary-500: #4a5568
secondary-600: #2d3748  /* Text */
secondary-700: #1a202c  /* Sidebar */
secondary-800: #171923
secondary-900: #0d0f14  /* Headings */
```

### Colores de Estado

```css
/* Accent Colors */
success: #10b981  /* Green - Awarded proposals */
warning: #f59e0b  /* Yellow - In negotiation */
error:   #ef4444  /* Red - Lost/Errors */
info:    #3b82f6  /* Blue - Information */
```

### Uso de Colores

| Elemento | Color | Uso |
|----------|-------|-----|
| Botones primarios | primary-600 | CTAs principales |
| Sidebar | secondary-700 | Navegación lateral |
| Fondo de página | neutral-50 | Body background |
| Texto principal | secondary-900 | Headings |
| Texto secundario | neutral-600 | Párrafos |
| Links | primary-600 | Enlaces |
| Bordes | neutral-200 | Divisores |

---

## 📝 Tipografía

### Familia de Fuentes

```css
Font Family Sans: 'Inter', system-ui, sans-serif
Font Family Mono: 'Fira Code', monospace
```

### Escala Tipográfica

```css
h1: text-4xl (2.25rem / 36px) - font-bold
h2: text-3xl (1.875rem / 30px) - font-bold
h3: text-2xl (1.5rem / 24px) - font-semibold
h4: text-xl (1.25rem / 20px) - font-semibold
h5: text-lg (1.125rem / 18px) - font-medium
h6: text-base (1rem / 16px) - font-medium
p:  text-base (1rem / 16px) - font-normal
```

### Pesos de Fuente

```css
font-normal: 400     /* Párrafos */
font-medium: 500     /* Subtítulos */
font-semibold: 600   /* Headings secundarios */
font-bold: 700       /* Headings principales */
```

---

## 📦 Componentes UI

### Button - Estados y Variantes

```typescript
// Variantes
<Button variant="primary">Primary</Button>
<Button variant="secondary">Secondary</Button>
<Button variant="outline">Outline</Button>
<Button variant="ghost">Ghost</Button>
<Button variant="danger">Danger</Button>

// Tamaños
<Button size="sm">Small</Button>
<Button size="md">Medium</Button>
<Button size="lg">Large</Button>

// Estados
<Button isLoading>Loading...</Button>
<Button disabled>Disabled</Button>

// Con iconos
<Button leftIcon={<Plus />}>New Proposal</Button>
<Button rightIcon={<ArrowRight />}>Continue</Button>
```

**Clases CSS:**
```css
.btn-base      /* Base styles */
.btn-primary   /* Primary variant */
.btn-secondary /* Secondary variant */
.btn-outline   /* Outline variant */
.btn-ghost     /* Ghost variant */
.btn-danger    /* Danger variant */
.btn-sm        /* Small size */
.btn-md        /* Medium size */
.btn-lg        /* Large size */
```

---

### Input - Campo de Formulario

```typescript
<Input
  name="user_email"           // Backend-ready name
  type="email"
  label="Email"
  placeholder="usuario@empresa.com"
  error="Email inválido"      // Error state
  helperText="Formato: example@domain.com"
  leftIcon={<Mail />}
  rightIcon={<Check />}
  required
  disabled
/>
```

**Clases CSS:**
```css
.input-base   /* Base input styles */
.input-error  /* Error state */
```

---

### Card - Contenedor de Información

```typescript
<Card>
  <CardHeader>
    <CardTitle>Título</CardTitle>
    <CardDescription>Descripción</CardDescription>
  </CardHeader>
  <CardBody>
    Contenido principal
  </CardBody>
  <CardFooter>
    <Button>Acción</Button>
  </CardFooter>
</Card>
```

**Clases CSS:**
```css
.card         /* Base card */
.card-header  /* Header section */
.card-body    /* Body section */
.card-footer  /* Footer section */
```

---

### Badge - Indicadores de Estado

```typescript
<Badge variant="primary">Primary</Badge>
<Badge variant="success">Ganado</Badge>
<Badge variant="warning">En Negociación</Badge>
<Badge variant="error">Perdido</Badge>
<Badge variant="neutral">Lead</Badge>
```

**Clases CSS:**
```css
.badge           /* Base badge */
.badge-primary   /* Primary variant */
.badge-success   /* Success variant */
.badge-warning   /* Warning variant */
.badge-error     /* Error variant */
.badge-neutral   /* Neutral variant */
```

---

## 🏗️ Componentes de Layout

### Sidebar - Navegación Lateral

```typescript
<Sidebar />
```

**Características:**
- Dark theme (secondary-900)
- Active state highlighting
- Collapsible on mobile
- Logout button centered at bottom

**Estructura:**
```
Sidebar
├── Header (Logo + Toggle)
├── Navigation (Nav items)
└── Footer (Logout button)
```

---

### Header - Barra Superior

```typescript
<Header 
  title="Dashboard"
  breadcrumbs={[
    { label: 'Home', href: '/dashboard' },
    { label: 'Propuestas' }
  ]}
/>
```

**Características:**
- Sticky positioning
- Search bar
- Notifications
- User menu dropdown

---

## 📊 Componentes de Dashboard

### MetricCard - Tarjeta de Métrica KPI

```typescript
<MetricCard
  title="Total Propuestas"
  value="127"
  subtitle="En el pipeline"
  icon={FileText}
  trend={{ value: 12, isPositive: true }}
  variant="primary"
/>
```

**Variantes:**
- `default` - Neutral gray
- `primary` - Enel blue
- `success` - Green
- `warning` - Yellow
- `error` - Red

---

### ProposalCard - Tarjeta de Propuesta

```typescript
<ProposalCard
  proposal_id="uuid"
  client_name="Empresa ABC S.A."
  total_amount={2500000}
  gwh_offered={125.5}
  status={ProposalStatus.NEGOTIATION}
  created_at={new Date()}
  onEdit={(id) => {}}
  onView={(id) => {}}
/>
```

---

## 🎭 Estados de Componentes

### Estados Interactivos

Todos los componentes interactivos tienen estados definidos:

```css
/* Default State */
background: white
border: neutral-300

/* Hover State */
background: neutral-50
border: neutral-400

/* Active State */
background: primary-600
color: white

/* Focus State */
ring: 2px primary-500
ring-offset: 2px

/* Disabled State */
opacity: 0.5
cursor: not-allowed
```

### Estados de Formulario

```css
/* Default */
.input-base

/* Focus */
border: primary-500
ring: primary-500/20

/* Error */
border: red-500
ring: red-500/20

/* Disabled */
background: neutral-100
cursor: not-allowed
```

---

## 📏 Sistema de Espaciado

### Escala de Espaciado

```css
xs:  0.25rem (4px)
sm:  0.5rem  (8px)
md:  1rem    (16px)
lg:  1.5rem  (24px)
xl:  2rem    (32px)
2xl: 3rem    (48px)
3xl: 4rem    (64px)
```

### Uso Común

```css
/* Padding interno de componentes */
Card padding: 1.5rem (24px)
Button padding: 0.75rem 1.5rem (12px 24px)

/* Gaps entre elementos */
Grid gap: 1rem (16px)
Flex gap: 0.5rem (8px)

/* Márgenes */
Section margin-bottom: 2rem (32px)
Heading margin-bottom: 1rem (16px)
```

---

## 🔲 Border Radius

```css
sm:   0.25rem (4px)   /* Small elements */
md:   0.5rem  (8px)   /* Buttons, inputs */
lg:   0.75rem (12px)  /* Cards */
xl:   1rem    (16px)  /* Large cards */
2xl:  1.5rem  (24px)  /* Special containers */
full: 9999px          /* Circles, pills */
```

---

## 🌟 Shadows

```css
sm:  0 1px 2px rgba(0,0,0,0.05)        /* Subtle */
md:  0 4px 6px rgba(0,0,0,0.1)         /* Default */
lg:  0 10px 15px rgba(0,0,0,0.1)       /* Elevated */
xl:  0 20px 25px rgba(0,0,0,0.1)       /* High elevation */
2xl: 0 25px 50px rgba(0,0,0,0.25)      /* Modal */
```

---

## 🎬 Animaciones

### Transiciones

```css
/* Hover/Active transitions */
transition: all 200ms ease

/* Color transitions */
transition: colors 200ms ease

/* Transform transitions */
transition: transform 200ms ease
```

### Animaciones Predefinidas

```css
.animate-slide-down  /* Dropdown menus */
.animate-slide-up    /* Bottom sheets */
.animate-fade-in     /* Modal overlays */
.animate-spin        /* Loading spinners */
```

---

## 🔢 Z-Index Scale

```css
dropdown:       1000  /* Dropdowns */
sticky:         1020  /* Sticky headers */
fixed:          1030  /* Fixed elements */
modal-backdrop: 1040  /* Modal overlay */
modal:          1050  /* Modal dialogs */
popover:        1060  /* Popovers */
tooltip:        1070  /* Tooltips */
```

---

## 📱 Responsive Breakpoints

```css
sm:  640px   /* Small tablets */
md:  768px   /* Tablets */
lg:  1024px  /* Laptops */
xl:  1280px  /* Desktops */
2xl: 1536px  /* Large screens */
```

### Mobile-First Approach

```css
/* Mobile (default) */
.grid-cols-1

/* Tablet */
.md:grid-cols-2

/* Desktop */
.lg:grid-cols-4
```

---

## 🎯 Auto Layout Patterns

### Flex Layout

```css
/* Horizontal stack */
.flex .items-center .gap-4

/* Vertical stack */
.flex .flex-col .gap-4

/* Space between */
.flex .justify-between .items-center

/* Center */
.flex .items-center .justify-center
```

### Grid Layout

```css
/* Responsive grid */
.grid .grid-cols-1 .md:grid-cols-2 .lg:grid-cols-4 .gap-4

/* Auto-fit grid */
.grid .grid-cols-[repeat(auto-fit,minmax(280px,1fr))] .gap-4
```

---

## ✅ Checklist de Exportación

Antes de exportar a código:

- [ ] Todos los layers tienen nombres semánticos
- [ ] Colores están en el sistema de diseño (no huérfanos)
- [ ] Tipografías usan estilos consistentes
- [ ] Componentes interactivos tienen todos los estados
- [ ] Auto Layout aplicado a todos los contenedores
- [ ] Componentes repetitivos están componentizados
- [ ] Campos de formulario tienen nombres backend-ready
- [ ] Responsive breakpoints definidos
- [ ] Espaciado usa la escala del sistema
- [ ] Iconos son consistentes (Lucide React)

---

## 🛠️ Utilidades Personalizadas

```typescript
// Clase utils
cn(...classes)              // Merge Tailwind classes
formatCurrency(amount)      // Format to CLP
formatDate(date)            // Format to es-CL
formatGWh(gwh)             // Format GWh with decimals
validateRUT(rut)           // Validate Chilean RUT
formatRUT(rut)             // Format RUT with dots
getInitials(name)          // Get initials from name
```

---

## 📖 Recursos

- **Componentes UI:** `/frontend/src/components/ui/`
- **Layout:** `/frontend/src/components/layout/`
- **Dashboard:** `/frontend/src/components/dashboard/`
- **Estilos globales:** `/frontend/src/styles/globals.css`
- **Config Tailwind:** `/frontend/tailwind.config.js`
- **Utilidades:** `/frontend/src/lib/utils.ts`

---

**Actualizado:** Enero 2024
**Versión:** 1.0.0
