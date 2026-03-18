# 🧩 SIMUPRO - Component Implementation Guide

Guía práctica para implementar componentes React con el sistema de diseño de SIMUPRO.

---

## 📋 Estructura de Árbol de Componentes

### Jerarquía Recomendada

```
App
├── LoginPage (Unauthenticated)
│   ├── BrandingSection
│   │   ├── Logo
│   │   ├── Heading
│   │   └── FeatureList
│   └── LoginForm
│       ├── EmailInput (name: user_email)
│       ├── PasswordInput (name: user_password)
│       ├── RememberMeCheckbox (name: remember_me)
│       └── SubmitButton
│
└── DashboardLayout (Authenticated)
    ├── Sidebar
    │   ├── Logo
    │   ├── NavigationMenu
    │   │   ├── NavItem (Dashboard)
    │   │   ├── NavItem (Proposals)
    │   │   ├── NavItem (Clients)
    │   │   ├── NavItem (Pricing)
    │   │   ├── NavItem (Reports)
    │   │   └── NavItem (Settings)
    │   └── LogoutButton
    │
    ├── Header
    │   ├── Breadcrumbs
    │   ├── SearchBar
    │   ├── NotificationDropdown
    │   └── UserMenu
    │
    └── MainContent
        ├── DashboardPage
        │   ├── PageHeader
        │   ├── MetricsGrid
        │   │   ├── MetricCard (Total Proposals)
        │   │   ├── MetricCard (Pipeline)
        │   │   ├── MetricCard (Closure Rate)
        │   │   └── MetricCard (GWh Offered)
        │   ├── ChartsSection
        │   │   ├── PipelineChart
        │   │   └── GWhChart
        │   └── RecentProposalsGrid
        │       └── ProposalCard[]
        │
        ├── ProposalsPage
        │   ├── PageHeader
        │   ├── FilterBar
        │   ├── KanbanBoard
        │   │   ├── KanbanColumn (Lead)
        │   │   ├── KanbanColumn (Qualified)
        │   │   ├── KanbanColumn (Proposal)
        │   │   ├── KanbanColumn (Negotiation)
        │   │   └── KanbanColumn (Awarded)
        │   └── ProposalList
        │
        └── NewProposalPage
            └── ProposalForm (Wizard)
                ├── Step1_ClientInfo
                │   ├── Input (client_name)
                │   ├── Input (client_rut)
                │   └── Input (contact_email)
                ├── Step2_BranchesInfo
                │   └── BranchList[]
                ├── Step3_Services
                │   └── ServiceCheckboxList[]
                └── Step4_Summary
```

---

## 🎨 Convenciones de Nomenclatura

### Componentes

```typescript
// ✅ CORRECTO - PascalCase semántico
export function PrimaryButton() {}
export function MetricCard() {}
export function ProposalCard() {}
export function Sidebar() {}
export function InputField() {}

// ❌ INCORRECTO
export function Button1() {}
export function card() {}
export function Proposal_Card() {}
export function input-field() {}
```

### Props

```typescript
// ✅ CORRECTO - camelCase descriptivo
interface ProposalCardProps {
  proposalId: string;
  clientName: string;
  totalAmount: number;
  gwhOffered: number;
  proposalStatus: ProposalStatus;
  createdAt: Date;
  onEdit?: (id: string) => void;
  onView?: (id: string) => void;
}

// ❌ INCORRECTO
interface Props {
  id: string;
  name: string;
  amount: number;
  gwh: number;
  status: string;
  date: Date;
  handler1?: Function;
  handler2?: Function;
}
```

### Campos de Formulario (Backend-Ready)

```typescript
// ✅ CORRECTO - snake_case para coincidir con DB
<Input name="user_email" />
<Input name="user_password" />
<Input name="client_name" />
<Input name="client_rut" />
<Input name="total_amount" />
<Input name="gwh_offered" />

// ❌ INCORRECTO
<Input name="email" />
<Input name="password" />
<Input name="clientName" />
<Input name="rut" />
```

---

## 🏗️ Patrón de Componente Base

### Template Básico

```typescript
'use client';

import { forwardRef, HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export interface ComponentNameProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'primary' | 'secondary';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  isDisabled?: boolean;
}

/**
 * ComponentName - Component
 * 
 * Brief description of what this component does
 * States: Default, Hover, Active, Disabled, Loading
 * Used in: Where this component is used
 */
export const ComponentName = forwardRef<HTMLDivElement, ComponentNameProps>(
  (
    {
      className,
      variant = 'default',
      size = 'md',
      isLoading = false,
      isDisabled = false,
      children,
      ...props
    },
    ref
  ) => {
    // Component logic here

    return (
      <div
        ref={ref}
        className={cn(
          'base-classes',
          variant === 'primary' && 'primary-classes',
          variant === 'secondary' && 'secondary-classes',
          size === 'sm' && 'small-classes',
          size === 'lg' && 'large-classes',
          isDisabled && 'disabled-classes',
          className
        )}
        aria-disabled={isDisabled}
        {...props}
      >
        {isLoading ? (
          <LoadingSpinner />
        ) : (
          children
        )}
      </div>
    );
  }
);

ComponentName.displayName = 'ComponentName';
```

---

## 🎯 Estados de Componentes

### Todos los Componentes Interactivos

Implementar estos estados obligatoriamente:

```typescript
// 1. Default State
<Button>Default</Button>

// 2. Hover State (CSS)
.hover:bg-primary-700

// 3. Active State (CSS)
.active:bg-primary-800

// 4. Focus State (CSS + aria)
.focus-visible:ring-2 .focus-visible:ring-primary-500

// 5. Disabled State
<Button disabled>Disabled</Button>
aria-disabled="true"

// 6. Loading State (if applicable)
<Button isLoading>Loading...</Button>
```

### Estados de Formulario

```typescript
// 1. Default
<Input name="field_name" />

// 2. Focus
.focus:border-primary-500

// 3. Error
<Input error="Error message" />

// 4. Success
<Input success="Success message" />

// 5. Disabled
<Input disabled />
```

---

## 🔄 Auto Layout con Tailwind

### Flex Patterns

```typescript
// Horizontal Stack (Fill container)
<div className="flex items-center gap-4 w-full">
  <div className="flex-1">...</div>
  <div>...</div>
</div>

// Vertical Stack (Hug contents)
<div className="flex flex-col gap-4">
  <div>...</div>
  <div>...</div>
</div>

// Space Between
<div className="flex items-center justify-between">
  <div>Left</div>
  <div>Right</div>
</div>

// Center
<div className="flex items-center justify-center h-full">
  <div>Centered</div>
</div>
```

### Grid Patterns

```typescript
// Responsive Grid (Auto Layout)
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
  <div>Item 1</div>
  <div>Item 2</div>
  <div>Item 3</div>
  <div>Item 4</div>
</div>

// Auto-fit Grid
<div className="grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-4">
  {items.map(item => <Item key={item.id} {...item} />)}
</div>
```

---

## 📝 Formularios Backend-Ready

### Ejemplo Completo

```typescript
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

// Schema de validación
const proposalSchema = z.object({
  client_name: z.string().min(3, 'Nombre muy corto'),
  client_rut: z.string().refine((val) => validateRUT(val), 'RUT inválido'),
  contact_email: z.string().email('Email inválido'),
  contact_phone: z.string().min(9, 'Teléfono inválido'),
  total_amount: z.number().positive('Monto debe ser positivo'),
  gwh_offered: z.number().positive('GWh debe ser positivo'),
  contract_years: z.number().int().min(1).max(10),
});

type ProposalFormData = z.infer<typeof proposalSchema>;

export function ProposalForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProposalFormData>({
    resolver: zodResolver(proposalSchema),
  });

  const onSubmit = async (data: ProposalFormData) => {
    setIsSubmitting(true);
    try {
      // API call
      await api.post('/proposals', data);
      router.push('/dashboard/proposals');
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Client Name - Backend field: client_name */}
      <Input
        {...register('client_name')}
        label="Nombre del Cliente"
        error={errors.client_name?.message}
        required
      />

      {/* Client RUT - Backend field: client_rut */}
      <Input
        {...register('client_rut')}
        label="RUT del Cliente"
        error={errors.client_rut?.message}
        required
      />

      {/* Contact Email - Backend field: contact_email */}
      <Input
        {...register('contact_email')}
        type="email"
        label="Email de Contacto"
        error={errors.contact_email?.message}
        required
      />

      {/* Total Amount - Backend field: total_amount */}
      <Input
        {...register('total_amount', { valueAsNumber: true })}
        type="number"
        label="Monto Total"
        error={errors.total_amount?.message}
        required
      />

      {/* GWh Offered - Backend field: gwh_offered */}
      <Input
        {...register('gwh_offered', { valueAsNumber: true })}
        type="number"
        step="0.01"
        label="GWh Ofrecidos"
        error={errors.gwh_offered?.message}
        required
      />

      <Button
        type="submit"
        variant="primary"
        size="lg"
        isLoading={isSubmitting}
        className="w-full"
      >
        Crear Propuesta
      </Button>
    </form>
  );
}
```

---

## 🎨 Estilos y Variantes

### Usando el Sistema de Diseño

```typescript
// ✅ CORRECTO - Usar clases del sistema
<div className="card">
  <div className="card-header">
    <h3 className="text-xl font-semibold text-secondary-900">
      Título
    </h3>
  </div>
  <div className="card-body">
    Contenido
  </div>
</div>

// ❌ INCORRECTO - Colores hardcoded
<div className="bg-white rounded-lg shadow p-6">
  <h3 className="text-[20px] font-[600] text-[#1a202c]">
    Título
  </h3>
</div>
```

### Componentes con Variantes

```typescript
// Implementar variantes con objeto
const variants = {
  default: 'bg-neutral-100 text-neutral-800',
  primary: 'bg-primary-100 text-primary-800',
  success: 'bg-green-100 text-green-800',
  warning: 'bg-yellow-100 text-yellow-800',
  error: 'bg-red-100 text-red-800',
};

export function Badge({ variant = 'default', children }: BadgeProps) {
  return (
    <span className={cn('badge', variants[variant])}>
      {children}
    </span>
  );
}
```

---

## ♿ Accesibilidad

### ARIA Labels

```typescript
// Botones sin texto
<button aria-label="Cerrar" onClick={onClose}>
  <X className="w-5 h-5" />
</button>

// Inputs
<input
  id="user_email"
  name="user_email"
  aria-invalid={!!error}
  aria-describedby={error ? 'email-error' : undefined}
/>
{error && (
  <p id="email-error" role="alert">
    {error}
  </p>
)}

// Navegación
<nav aria-label="Main navigation">
  <ul>...</ul>
</nav>
```

### Keyboard Navigation

```typescript
// Tab index
<button tabIndex={0}>Clickeable</button>
<button tabIndex={-1}>Not in tab order</button>

// Focus management
useEffect(() => {
  inputRef.current?.focus();
}, []);
```

---

## 📱 Responsive Design

### Mobile-First

```typescript
// ✅ CORRECTO - Mobile first
<div className="
  grid
  grid-cols-1          /* Mobile: 1 column */
  md:grid-cols-2       /* Tablet: 2 columns */
  lg:grid-cols-4       /* Desktop: 4 columns */
  gap-4
">
  ...
</div>

// ❌ INCORRECTO - Desktop first
<div className="grid-cols-4 md:grid-cols-2 grid-cols-1">
  ...
</div>
```

### Responsive Visibility

```typescript
// Mostrar solo en mobile
<div className="lg:hidden">
  Mobile menu
</div>

// Ocultar en mobile
<div className="hidden lg:block">
  Desktop content
</div>

// Diferentes layouts
<div className="
  flex flex-col         /* Mobile: vertical */
  lg:flex-row          /* Desktop: horizontal */
  gap-4
">
  ...
</div>
```

---

## 🧪 Testing Checklist

Antes de marcar un componente como completo:

- [ ] Todos los estados implementados (default, hover, active, focus, disabled)
- [ ] Responsive en todos los breakpoints
- [ ] ARIA labels apropiados
- [ ] Keyboard navigation funciona
- [ ] Nombres de campos coinciden con backend
- [ ] Validación de formularios implementada
- [ ] Loading states manejados
- [ ] Error states manejados
- [ ] TypeScript sin errores
- [ ] Tailwind classes optimizadas (no duplicadas)

---

## 📦 Exports del Sistema

```typescript
// components/ui/index.ts
export { Button } from './Button';
export type { ButtonProps, ButtonVariant, ButtonSize } from './Button';

export { Input } from './Input';
export type { InputProps } from './Input';

export { 
  Card, 
  CardHeader, 
  CardTitle, 
  CardDescription, 
  CardBody, 
  CardFooter 
} from './Card';

export { Badge } from './Badge';
export type { BadgeProps, BadgeVariant } from './Badge';
```

Uso:
```typescript
import { Button, Input, Card, Badge } from '@/components/ui';
```

---

## 🎯 Best Practices

1. **Un componente, un archivo**
2. **Nombres descriptivos y semánticos**
3. **Props interface siempre exportada**
4. **forwardRef para componentes de UI base**
5. **displayName para debugging**
6. **Comentarios JSDoc para documentación**
7. **Usar `cn()` para merge de clases**
8. **Extraer lógica compleja a custom hooks**
9. **Memoizar componentes costosos**
10. **Lazy load componentes grandes**

---

**Actualizado:** Enero 2024
