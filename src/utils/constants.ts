/**
 * Constantes compartidas en toda la aplicación
 */

import { ProposalStatus } from '../App';

/**
 * Configuración de estados de propuestas
 */
export const PROPOSAL_STATUS_CONFIG: Record<ProposalStatus, {
  label: string;
  className: string;
  color: string;
}> = {
  draft: {
    label: 'Borrador',
    className: 'bg-gray-100 text-gray-800',
    color: 'gray'
  },
  'internal-review': {
    label: 'Revisión Interna',
    className: 'bg-yellow-100 text-yellow-800',
    color: 'yellow'
  },
  'sent-to-client': {
    label: 'Enviada a Cliente',
    className: 'bg-blue-100 text-blue-800',
    color: 'blue'
  },
  'under-negotiation': {
    label: 'En Negociación',
    className: 'bg-purple-100 text-purple-800',
    color: 'purple'
  },
  accepted: {
    label: 'Aceptada',
    className: 'bg-green-100 text-green-800',
    color: 'green'
  },
  rejected: {
    label: 'Rechazada',
    className: 'bg-red-100 text-red-800',
    color: 'red'
  },
  won: {
    label: 'Ganada',
    className: 'bg-emerald-100 text-emerald-800',
    color: 'emerald'
  },
  lost: {
    label: 'Perdida',
    className: 'bg-rose-100 text-rose-800',
    color: 'rose'
  }
};

/**
 * Estados de clientes
 */
export const CLIENT_STATUS_CONFIG = {
  active: { 
    label: 'Activo', 
    className: 'bg-green-100 text-green-800' 
  },
  inactive: { 
    label: 'Inactivo', 
    className: 'bg-gray-100 text-gray-800' 
  },
  potential: { 
    label: 'Potencial', 
    className: 'bg-blue-100 text-blue-800' 
  }
};

/**
 * Servicios adicionales disponibles
 */
export const ADDITIONAL_SERVICES = [
  {
    id: 'efficiency',
    name: 'Eficiencia Energética',
    description: 'Análisis y optimización del consumo energético',
    basePrice: 500000
  },
  {
    id: 'solar',
    name: 'Instalación Solar',
    description: 'Paneles solares fotovoltaicos',
    basePrice: 2000000
  },
  {
    id: 'monitoring',
    name: 'Monitoreo 24/7',
    description: 'Sistema de monitoreo en tiempo real',
    basePrice: 300000
  },
  {
    id: 'maintenance',
    name: 'Mantenimiento Predictivo',
    description: 'Mantenimiento preventivo de instalaciones',
    basePrice: 400000
  },
  {
    id: 'consulting',
    name: 'Consultoría Energética',
    description: 'Asesoría especializada en gestión energética',
    basePrice: 600000
  },
  {
    id: 'backup',
    name: 'Sistema de Respaldo',
    description: 'Generadores y UPS de respaldo',
    basePrice: 1500000
  }
];

/**
 * Regiones de Chile
 */
export const REGIONS = [
  'RM', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 
  'XI', 'XII', 'XIV', 'XV', 'XVI'
];

/**
 * Rangos de contrato (años)
 */
export const CONTRACT_YEARS = {
  min: 1,
  max: 5,
  default: 3
};

/**
 * Configuración de tasas
 */
export const RATES = {
  defaultDiscount: 0.05, // 5%
  maxDiscount: 0.20, // 20%
  minMargin: 0.10 // 10%
};
