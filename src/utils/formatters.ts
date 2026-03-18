/**
 * Utilidades de formateo compartidas en toda la aplicación
 * Evita duplicación de código y mejora mantenibilidad
 */

/**
 * Formatea un número como moneda chilena (CLP)
 */
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

/**
 * Formatea un número como dólares estadounidenses (USD)
 */
export const formatUSD = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

/**
 * Formatea una fecha en formato chileno
 */
export const formatDate = (date: Date): string => {
  return new Intl.DateTimeFormat('es-CL', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
};

/**
 * Formatea GWh con 2 decimales
 */
export const formatGwh = (gwh: number): string => {
  return `${gwh.toFixed(2)} GWh`;
};

/**
 * Formatea un número con separadores de miles
 */
export const formatNumber = (num: number): string => {
  return new Intl.NumberFormat('es-CL').format(num);
};

/**
 * Trunca texto con puntos suspensivos
 */
export const truncateText = (text: string, maxLength: number): string => {
  return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
};

/**
 * Valida formato de RUT chileno
 */
export const validateRUT = (rut: string): boolean => {
  const cleanRUT = rut.replace(/[.-]/g, '');
  if (cleanRUT.length < 2) return false;
  
  const body = cleanRUT.slice(0, -1);
  const dv = cleanRUT.slice(-1).toUpperCase();
  
  let sum = 0;
  let multiplier = 2;
  
  for (let i = body.length - 1; i >= 0; i--) {
    sum += parseInt(body[i]) * multiplier;
    multiplier = multiplier === 7 ? 2 : multiplier + 1;
  }
  
  const expectedDV = 11 - (sum % 11);
  const calculatedDV = expectedDV === 11 ? '0' : expectedDV === 10 ? 'K' : expectedDV.toString();
  
  return calculatedDV === dv;
};

/**
 * Formatea RUT chileno con puntos y guión
 */
export const formatRUT = (rut: string): string => {
  const cleanRUT = rut.replace(/[.-]/g, '');
  if (cleanRUT.length < 2) return rut;
  
  const body = cleanRUT.slice(0, -1);
  const dv = cleanRUT.slice(-1);
  
  const formattedBody = body.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${formattedBody}-${dv}`;
};

/**
 * Valida formato de email
 */
export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Valida formato de teléfono chileno
 */
export const validatePhone = (phone: string): boolean => {
  const cleanPhone = phone.replace(/\s/g, '');
  const phoneRegex = /^\+?56\s?[2-9]\d{8}$/;
  return phoneRegex.test(cleanPhone);
};
