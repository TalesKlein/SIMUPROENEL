import React, { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Textarea } from './ui/textarea';
import { Checkbox } from './ui/checkbox';
import { ArrowLeft, Save, Zap, LogOut } from 'lucide-react';
import { Proposal } from '../App';

interface ProposalFormProps {
  onSubmit: (proposal: Omit<Proposal, 'id' | 'createdAt' | 'status'>) => void;
  onCancel: () => void;
  onLogout: () => void;
}

export function ProposalForm({ onSubmit, onCancel, onLogout }: ProposalFormProps) {
  const [formData, setFormData] = useState({
    companyName: '',
    contactName: '',
    email: '',
    phone: '',
    currentSupplier: '',
    estimatedConsumption: '',
    consumptionType: '',
    contractType: '',
    points: '',
    additionalServices: [] as string[],
    notes: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Limpiar error del campo cuando el usuario empieza a escribir
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const handleServiceToggle = (service: string) => {
    setFormData(prev => ({
      ...prev,
      additionalServices: prev.additionalServices.includes(service)
        ? prev.additionalServices.filter(s => s !== service)
        : [...prev.additionalServices, service]
    }));
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.companyName.trim()) {
      newErrors.companyName = 'El nombre de la empresa es obligatorio';
    }
    if (!formData.contactName.trim()) {
      newErrors.contactName = 'El nombre del contacto es obligatorio';
    }
    if (!formData.email.trim()) {
      newErrors.email = 'El email es obligatorio';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'El email no es válido';
    }
    if (!formData.phone.trim()) {
      newErrors.phone = 'El teléfono es obligatorio';
    }
    if (!formData.currentSupplier.trim()) {
      newErrors.currentSupplier = 'El proveedor actual es obligatorio';
    }
    if (!formData.estimatedConsumption.trim()) {
      newErrors.estimatedConsumption = 'El consumo estimado es obligatorio';
    }
    if (!formData.consumptionType) {
      newErrors.consumptionType = 'Seleccione el tipo de consumo';
    }
    if (!formData.contractType) {
      newErrors.contractType = 'Seleccione el tipo de contrato';
    }
    if (!formData.points.trim()) {
      newErrors.points = 'El número de puntos de suministro es obligatorio';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    // Calcular ahorro estimado basado en consumo
    const consumption = parseInt(formData.estimatedConsumption);
    const estimatedSavings = Math.round(consumption * 0.15); // 15% de ahorro estimado

    onSubmit({
      ...formData,
      estimatedSavings
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <Zap className="w-8 h-8 text-blue-600" />
              <div>
                <h1 className="text-xl font-bold text-gray-900">Enel Energy Partner</h1>
                <p className="text-xs text-gray-500">Nueva Propuesta</p>
              </div>
            </div>
            <Button variant="outline" onClick={onLogout}>
              <LogOut className="w-4 h-4 mr-2" />
              Cerrar Sesión
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Button variant="ghost" onClick={onCancel}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver al Panel
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Nueva Propuesta Comercial</CardTitle>
            <CardDescription>
              Complete el formulario con la información del cliente para generar una propuesta personalizada
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Información del Cliente */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900">Información del Cliente</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="companyName">
                      Nombre de la Empresa <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="companyName"
                      placeholder="Ej: Empresa S.A."
                      value={formData.companyName}
                      onChange={(e) => handleInputChange('companyName', e.target.value)}
                      className={errors.companyName ? 'border-red-500' : ''}
                    />
                    {errors.companyName && (
                      <p className="text-sm text-red-500">{errors.companyName}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="contactName">
                      Nombre del Contacto <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="contactName"
                      placeholder="Ej: Juan Pérez"
                      value={formData.contactName}
                      onChange={(e) => handleInputChange('contactName', e.target.value)}
                      className={errors.contactName ? 'border-red-500' : ''}
                    />
                    {errors.contactName && (
                      <p className="text-sm text-red-500">{errors.contactName}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">
                      Email <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="contacto@empresa.com"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      className={errors.email ? 'border-red-500' : ''}
                    />
                    {errors.email && (
                      <p className="text-sm text-red-500">{errors.email}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">
                      Teléfono <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="+34 600 123 456"
                      value={formData.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      className={errors.phone ? 'border-red-500' : ''}
                    />
                    {errors.phone && (
                      <p className="text-sm text-red-500">{errors.phone}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Información de Consumo */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900">Información de Consumo Energético</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="currentSupplier">
                      Proveedor Actual <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="currentSupplier"
                      placeholder="Ej: Iberdrola, Endesa, etc."
                      value={formData.currentSupplier}
                      onChange={(e) => handleInputChange('currentSupplier', e.target.value)}
                      className={errors.currentSupplier ? 'border-red-500' : ''}
                    />
                    {errors.currentSupplier && (
                      <p className="text-sm text-red-500">{errors.currentSupplier}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="estimatedConsumption">
                      Consumo Estimado Anual (kWh) <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="estimatedConsumption"
                      type="number"
                      placeholder="Ej: 50000"
                      value={formData.estimatedConsumption}
                      onChange={(e) => handleInputChange('estimatedConsumption', e.target.value)}
                      className={errors.estimatedConsumption ? 'border-red-500' : ''}
                    />
                    {errors.estimatedConsumption && (
                      <p className="text-sm text-red-500">{errors.estimatedConsumption}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="consumptionType">
                      Tipo de Consumo <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      value={formData.consumptionType}
                      onValueChange={(value) => handleInputChange('consumptionType', value)}
                    >
                      <SelectTrigger className={errors.consumptionType ? 'border-red-500' : ''}>
                        <SelectValue placeholder="Seleccione tipo de consumo" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="industrial">Industrial</SelectItem>
                        <SelectItem value="commercial">Comercial</SelectItem>
                        <SelectItem value="residential">Residencial</SelectItem>
                        <SelectItem value="office">Oficinas</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.consumptionType && (
                      <p className="text-sm text-red-500">{errors.consumptionType}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="contractType">
                      Tipo de Contrato Deseado <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      value={formData.contractType}
                      onValueChange={(value) => handleInputChange('contractType', value)}
                    >
                      <SelectTrigger className={errors.contractType ? 'border-red-500' : ''}>
                        <SelectValue placeholder="Seleccione tipo de contrato" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="fixed">Precio Fijo</SelectItem>
                        <SelectItem value="variable">Precio Variable</SelectItem>
                        <SelectItem value="indexed">Precio Indexado</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.contractType && (
                      <p className="text-sm text-red-500">{errors.contractType}</p>
                    )}
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="points">
                      Número de Puntos de Suministro <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="points"
                      type="number"
                      placeholder="Ej: 1"
                      value={formData.points}
                      onChange={(e) => handleInputChange('points', e.target.value)}
                      className={errors.points ? 'border-red-500' : ''}
                    />
                    {errors.points && (
                      <p className="text-sm text-red-500">{errors.points}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Servicios Adicionales */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900">Servicios Adicionales</h3>
                <p className="text-sm text-gray-600">Seleccione los servicios adicionales de interés</p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="solar"
                      checked={formData.additionalServices.includes('solar')}
                      onCheckedChange={() => handleServiceToggle('solar')}
                    />
                    <Label htmlFor="solar" className="cursor-pointer">
                      Instalación Solar Fotovoltaica
                    </Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="monitoring"
                      checked={formData.additionalServices.includes('monitoring')}
                      onCheckedChange={() => handleServiceToggle('monitoring')}
                    />
                    <Label htmlFor="monitoring" className="cursor-pointer">
                      Monitorización de Consumo
                    </Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="consulting"
                      checked={formData.additionalServices.includes('consulting')}
                      onCheckedChange={() => handleServiceToggle('consulting')}
                    />
                    <Label htmlFor="consulting" className="cursor-pointer">
                      Consultoría Energética
                    </Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="efficiency"
                      checked={formData.additionalServices.includes('efficiency')}
                      onCheckedChange={() => handleServiceToggle('efficiency')}
                    />
                    <Label htmlFor="efficiency" className="cursor-pointer">
                      Auditoría de Eficiencia
                    </Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="batteries"
                      checked={formData.additionalServices.includes('batteries')}
                      onCheckedChange={() => handleServiceToggle('batteries')}
                    />
                    <Label htmlFor="batteries" className="cursor-pointer">
                      Sistemas de Almacenamiento
                    </Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="evcharging"
                      checked={formData.additionalServices.includes('evcharging')}
                      onCheckedChange={() => handleServiceToggle('evcharging')}
                    />
                    <Label htmlFor="evcharging" className="cursor-pointer">
                      Puntos de Recarga VE
                    </Label>
                  </div>
                </div>
              </div>

              {/* Notas Adicionales */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900">Información Adicional</h3>
                
                <div className="space-y-2">
                  <Label htmlFor="notes">Notas y Comentarios</Label>
                  <Textarea
                    id="notes"
                    placeholder="Información adicional relevante para la propuesta..."
                    rows={4}
                    value={formData.notes}
                    onChange={(e) => handleInputChange('notes', e.target.value)}
                  />
                </div>
              </div>

              {/* Form Actions */}
              <div className="flex items-center justify-end gap-4 pt-6 border-t">
                <Button type="button" variant="outline" onClick={onCancel}>
                  Cancelar
                </Button>
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                  <Save className="w-4 h-4 mr-2" />
                  Crear Propuesta
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}