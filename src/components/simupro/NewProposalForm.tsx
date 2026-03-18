import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Slider } from '../ui/slider';
import { Switch } from '../ui/switch';
import { Checkbox } from '../ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog';
import { 
  Upload, 
  Save, 
  FileText, 
  Plus, 
  Trash2,
  AlertCircle,
  CheckCircle2,
  TrendingUp,
  TrendingDown,
  Zap,
  Building2,
  MapPin,
  ArrowRight,
  Eye,
  Download,
  ChevronRight,
  DollarSign,
  Battery,
  Car,
  Sun,
  Lightbulb
} from 'lucide-react';
import { SimuproProposal, ExtraService, BranchData } from '../../App';
import { toast } from 'sonner';

interface NewProposalFormProps {
  onSubmit: (proposal: Omit<SimuproProposal, 'id' | 'createdAt' | 'status'>) => void;
  onSaveDraft: (proposal: Omit<SimuproProposal, 'id' | 'createdAt' | 'status'>) => void;
  editingProposal?: SimuproProposal | null;
  onUpdateExisting?: (proposal: SimuproProposal) => void;
}

// Puntos de conexión disponibles por zona
const CONNECTION_POINTS: Record<string, { trunk: string; substation: string }[]> = {
  'santiago': [
    { trunk: 'Troncal Central - Av. Providencia', substation: 'SE Providencia 220kV' },
    { trunk: 'Troncal Oriente - Las Condes', substation: 'SE Las Condes 110kV' },
    { trunk: 'Troncal Sur - Gran Avenida', substation: 'SE La Cisterna 220kV' },
  ],
  'providencia': [
    { trunk: 'Troncal Central - Av. Providencia', substation: 'SE Providencia 220kV' },
    { trunk: 'Troncal Oriente - Las Condes', substation: 'SE Las Condes 110kV' },
  ],
  'las condes': [
    { trunk: 'Troncal Oriente - Las Condes', substation: 'SE Las Condes 110kV' },
    { trunk: 'Troncal Nor-Oriente - Lo Barnechea', substation: 'SE Lo Barnechea 110kV' },
  ],
  'vitacura': [
    { trunk: 'Troncal Oriente - Las Condes', substation: 'SE Las Condes 110kV' },
    { trunk: 'Troncal Nor-Oriente - Lo Barnechea', substation: 'SE Lo Barnechea 110kV' },
  ],
  'maipu': [
    { trunk: 'Troncal Poniente - Maipú', substation: 'SE Maipú 110kV' },
    { trunk: 'Troncal Sur-Poniente - Pudahuel', substation: 'SE Pudahuel 220kV' },
  ],
  'default': [
    { trunk: 'Troncal Central - Metropolitana', substation: 'SE Central 220kV' },
  ]
};

interface ExtendedBranch extends BranchData {
  name: string;
  address: string;
  basePriceUSD: string;
  trunkConnection: string;
  substation: string;
  power: string;
  currentAnnualCost: string;
  intervalCurveFile?: File;
}

export function NewProposalForm({ onSubmit, onSaveDraft, editingProposal, onUpdateExisting }: NewProposalFormProps) {
  const [currentStep, setCurrentStep] = useState<1 | 2>(1);
  
  // Datos del cliente
  const [clientName, setClientName] = useState('');
  const [rut, setRut] = useState('');
  const [address, setAddress] = useState('');
  const [invoiceFile, setInvoiceFile] = useState<File | null>(null);

  // Nuevos campos para el cliente
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');

  // Sucursales con datos extendidos
  const [branches, setBranches] = useState<ExtendedBranch[]>([
    { 
      id: '1', 
      name: '',
      address: '',
      basePriceUSD: '', 
      trunkConnection: '', 
      substation: '',
      power: '',
      currentAnnualCost: '',
      basePrice: '',
      trunkPrice: ''
    }
  ]);

  // Parámetros de negocio
  const [contractYears, setContractYears] = useState([3]);
  const [autoGeneration, setAutoGeneration] = useState(false);
  const [usdToClpRate] = useState(950); // Tipo de cambio

  // Servicios extras (Paso 2)
  const [extraServices, setExtraServices] = useState<ExtraService[]>([
    { id: 'ems', name: 'Sistema EMS', icon: '🔌', price: 5000000, selected: false },
    { id: 'consulting', name: 'Consultoría Energética', icon: '📊', price: 3000000, selected: false },
    { id: 'chargers', name: 'Cargadores Eléctricos', icon: '🚗', price: 8000000, selected: false },
    { id: 'solar', name: 'Planta Fotovoltaica (PV)', icon: '☀️', price: 15000000, selected: false },
    { id: 'bess', name: 'Sistema BESS', icon: '🔋', price: 20000000, selected: false },
  ]);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showPreview, setShowPreview] = useState(false);
  const [previewFormat, setPreviewFormat] = useState<'pdf' | 'word'>('pdf');

  useEffect(() => {
    if (!editingProposal) {
      return;
    }

    setClientName(editingProposal.clientName || '');
    setRut(editingProposal.rut || '');
    setAddress(editingProposal.address || '');
    setContractYears([editingProposal.contractYears || 1]);
    setAutoGeneration(Boolean(editingProposal.autoGeneration));
    setExtraServices(editingProposal.extraServices?.length ? editingProposal.extraServices : extraServices);

    if (editingProposal.branches && editingProposal.branches.length > 0) {
      setBranches(editingProposal.branches.map((b, index) => ({
        id: b.id || `${Date.now()}-${index}`,
        name: b.name || `Sucursal ${index + 1}`,
        address: b.address || '',
        basePriceUSD: b.basePrice || '',
        trunkConnection: b.trunkAddress || '',
        substation: b.substation || '',
        power: b.power || '',
        currentAnnualCost: b.currentConsumption ? String(b.currentConsumption) : '',
        basePrice: b.basePrice || '',
        trunkPrice: b.trunkPrice || '',
      })));
    }
  }, [editingProposal]);

  const handleInvoiceUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setInvoiceFile(file);
      // Simulación de auto-rellenado
      setTimeout(() => {
        setClientName('Retail Solutions SpA');
        setRut('77.987.654-3');
        setAddress('Av. Apoquindo 4800, Las Condes, Santiago');
        
        // Auto-rellenar primera sucursal
        setBranches([{
          id: '1',
          name: 'Sucursal Principal',
          address: 'Av. Apoquindo 4800, Las Condes',
          basePriceUSD: '120',
          trunkConnection: 'Troncal Oriente - Las Condes',
          substation: 'SE Las Condes 110kV',
          power: '500',
          currentAnnualCost: '85000000',
          basePrice: '',
          trunkPrice: ''
        }]);
        
        toast.success('Datos extraídos de la factura exitosamente');
      }, 1000);
    }
  };

  const addBranch = () => {
    setBranches([
      ...branches,
      { 
        id: Date.now().toString(), 
        name: '',
        address: '',
        basePriceUSD: '', 
        trunkConnection: '', 
        substation: '',
        power: '',
        currentAnnualCost: '',
        basePrice: '',
        trunkPrice: ''
      }
    ]);
  };

  const removeBranch = (id: string) => {
    if (branches.length > 1) {
      setBranches(branches.filter(b => b.id !== id));
    }
  };

  const updateBranch = (id: string, field: keyof ExtendedBranch, value: string | File) => {
    setBranches(branches.map(b => {
      if (b.id === id) {
        const updated = { ...b, [field]: value };
        
        // Auto-detectar punto de conexión según dirección
        if (field === 'address' && typeof value === 'string') {
          const addressLower = value.toLowerCase();
          let zone = 'default';
          
          for (const key of Object.keys(CONNECTION_POINTS)) {
            if (addressLower.includes(key)) {
              zone = key;
              break;
            }
          }
          
          const connections = CONNECTION_POINTS[zone];
          if (connections && connections.length > 0) {
            updated.trunkConnection = connections[0].trunk;
            updated.substation = connections[0].substation;
          }
        }
        
        return updated;
      }
      return b;
    }));
  };

  const toggleExtraService = (id: string) => {
    setExtraServices(extraServices.map(s =>
      s.id === id ? { ...s, selected: !s.selected } : s
    ));
  };

  // Calcular ahorro energético por sucursal
  const calculateBranchSavings = (branch: ExtendedBranch) => {
    const baseUSD = parseFloat(branch.basePriceUSD) || 0;
    const power = parseFloat(branch.power) || 0;
    const currentCost = parseFloat(branch.currentAnnualCost) || 0;
    
    // Estimación de consumo anual en kWh
    const annualConsumption = power * 24 * 365 * 0.6; // Factor de carga 0.6
    
    // Costo propuesto (base USD * tipo cambio * consumo)
    const proposedCost = (baseUSD * usdToClpRate * annualConsumption) / 1000;
    
    // Ahorro
    const savings = currentCost - proposedCost;
    const savingsPercent = currentCost > 0 ? (savings / currentCost) * 100 : 0;
    
    return {
      currentCost,
      proposedCost,
      savings,
      savingsPercent,
      annualConsumption
    };
  };

  // Calcular totales
  const calculateTotals = () => {
    let totalCurrentCost = 0;
    let totalProposedCost = 0;
    let totalSavings = 0;
    let totalGwh = 0;
    
    branches.forEach(branch => {
      const calc = calculateBranchSavings(branch);
      totalCurrentCost += calc.currentCost;
      totalProposedCost += calc.proposedCost;
      totalSavings += calc.savings;
      totalGwh += calc.annualConsumption / 1000000; // kWh to GWh
    });
    
    const extrasTotal = extraServices
      .filter(s => s.selected)
      .reduce((sum, s) => sum + s.price, 0);
    
    const finalProposedCost = totalProposedCost + extrasTotal;
    const finalSavings = totalCurrentCost - finalProposedCost;
    const finalSavingsPercent = totalCurrentCost > 0 ? (finalSavings / totalCurrentCost) * 100 : 0;
    
    return {
      totalCurrentCost,
      totalProposedCost,
      totalSavings,
      totalGwh,
      extrasTotal,
      finalProposedCost,
      finalSavings,
      finalSavingsPercent
    };
  };

  const validateStep1 = () => {
    const newErrors: Record<string, string> = {};

    if (!clientName.trim()) newErrors.clientName = 'Nombre del cliente requerido';
    if (!rut.trim()) newErrors.rut = 'RUT requerido';
    if (!address.trim()) newErrors.address = 'Dirección requerida';

    // Validación de nuevos campos para el cliente
    if (!clientEmail.trim()) newErrors.clientEmail = 'Correo electrónico requerido';
    if (!clientPhone.trim()) newErrors.clientPhone = 'Teléfono de contacto requerido';

    branches.forEach((branch, index) => {
      if (!branch.name.trim()) newErrors[`branch-${index}-name`] = 'Nombre requerido';
      if (!branch.address.trim()) newErrors[`branch-${index}-address`] = 'Dirección requerida';
      if (!branch.basePriceUSD) newErrors[`branch-${index}-base`] = 'Precio base requerido';
      if (!branch.power) newErrors[`branch-${index}-power`] = 'Potencia requerida';
      if (!branch.currentAnnualCost) newErrors[`branch-${index}-current`] = 'Costo actual requerido';
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNextStep = () => {
    if (!validateStep1()) {
      toast.error('Por favor complete todos los campos requeridos del Paso 1');
      return;
    }
    setCurrentStep(2);
    toast.success('Sucursales agregadas al carrito. Ahora agrega servicios extras.');
  };

  const handlePreviousStep = () => {
    setCurrentStep(1);
  };

  const handleGeneratePreview = (format: 'pdf' | 'word') => {
    if (currentStep === 1 && !validateStep1()) {
      toast.error('Complete los datos antes de generar la vista previa');
      return;
    }
    
    setPreviewFormat(format);
    setShowPreview(true);
  };

  const buildProposalPayload = (isDraft: boolean) => {
    const totals = calculateTotals();

    return {
      clientName,
      rut,
      address,
      contractYears: contractYears[0],
      autoGeneration,
      extraServices,
      totalAmount: totals.finalProposedCost,
      isDraft,
      gwhOffered: totals.totalGwh,
      branches: branches.map(b => ({
        ...b,
        gwhBranch: calculateBranchSavings(b).annualConsumption / 1000000,
        tariffPrice: parseFloat(b.basePriceUSD) * usdToClpRate,
        savings: calculateBranchSavings(b).savings
      })),
      version: 1
    };
  };

  const handleConfirmGenerate = () => {
    const proposal = buildProposalPayload(false);

    if (editingProposal && onUpdateExisting) {
      onUpdateExisting({
        ...proposal,
        id: editingProposal.id,
        createdAt: editingProposal.createdAt,
        status: editingProposal.status,
        version: editingProposal.version,
        previousVersionId: editingProposal.previousVersionId,
      });
      setShowPreview(false);
      toast.success('Version actualizada y guardada en el pipeline');
      return;
    }

    onSubmit(proposal);
    setShowPreview(false);
    toast.success(`Propuesta generada en formato ${previewFormat.toUpperCase()} y enviada al pipeline`);
  };

  const handleSaveDraft = () => {
    if (editingProposal) {
      toast.info('En modo edicion utiliza "Generar" para guardar cambios');
      return;
    }

    const proposal = {
      ...buildProposalPayload(true),
      clientName: clientName || 'Borrador sin nombre',
    };

    onSaveDraft(proposal);
    toast.success('Borrador guardado exitosamente');
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatUSD = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const totals = calculateTotals();

  return (
    <div className="p-8">
      {/* Header con indicador de pasos */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 text-center">
          {editingProposal ? 'Editar Version de Propuesta' : 'Nueva Propuesta'}
        </h1>
        <p className="text-gray-600 mt-1 text-center">Crea una cotización de suministro eléctrico</p>
        
        {/* Indicador de pasos */}
        <div className="flex items-center gap-4 mt-4">
          <div className={`flex items-center gap-2 ${currentStep === 1 ? 'text-blue-600' : 'text-green-600'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
              currentStep === 1 ? 'bg-blue-600 text-white' : 'bg-green-600 text-white'
            }`}>
              {currentStep === 1 ? '1' : <CheckCircle2 className="w-5 h-5" />}
            </div>
            <span className="font-semibold">Datos y Sucursales</span>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-400" />
          <div className={`flex items-center gap-2 ${currentStep === 2 ? 'text-blue-600' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
              currentStep === 2 ? 'bg-blue-600 text-white' : 'bg-gray-300 text-white'
            }`}>
              2
            </div>
            <span className="font-semibold">Servicios Extras</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* COLUMNA IZQUIERDA - Área de Ingreso */}
        <div className="lg:col-span-2 space-y-6">
          {currentStep === 1 ? (
            <>
              {/* Datos del Cliente & Auto-rellenado */}
              <Card>
                <CardHeader className="text-center">
                  <CardTitle className="flex items-center justify-center gap-2 font-bold">
                    <Building2 className="w-5 h-5 text-blue-600" />
                    Datos del Cliente & Auto-rellenado
                  </CardTitle>
                  <CardDescription>
                    Sube una factura eléctrica para extraer datos automáticamente
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Zona de carga de factura */}
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-500 transition-colors">
                    <input
                      type="file"
                      id="invoice-upload"
                      className="hidden"
                      accept=".pdf,.jpg,.png"
                      onChange={handleInvoiceUpload}
                    />
                    <label htmlFor="invoice-upload" className="cursor-pointer">
                      <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-lg font-medium text-gray-700 mb-2">
                        📄 Subir Factura Eléctrica para Auto-rellenado de Datos
                      </p>
                      <p className="text-sm text-gray-500">
                        PDF, JPG o PNG - Máx. 10MB
                      </p>
                      {invoiceFile && (
                        <div className="mt-4 flex items-center justify-center gap-2 text-green-600">
                          <CheckCircle2 className="w-5 h-5" />
                          <span className="font-medium">{invoiceFile.name}</span>
                        </div>
                      )}
                    </label>
                  </div>

                  {/* Inputs manuales */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
                    <div className="space-y-2">
                      <Label htmlFor="clientName">
                        Razón Social <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="clientName"
                        placeholder="Ej: Empresa S.A."
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        className={errors.clientName ? 'border-red-500' : ''}
                      />
                      {errors.clientName && (
                        <p className="text-sm text-red-500">{errors.clientName}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="rut">
                        RUT <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="rut"
                        placeholder="Ej: 76.123.456-7"
                        value={rut}
                        onChange={(e) => setRut(e.target.value)}
                        className={errors.rut ? 'border-red-500' : ''}
                      />
                      {errors.rut && (
                        <p className="text-sm text-red-500">{errors.rut}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="clientEmail">
                        Correo Electrónico <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="clientEmail"
                        type="email"
                        placeholder="contacto@empresa.cl"
                        value={clientEmail}
                        onChange={(e) => setClientEmail(e.target.value)}
                        className={errors.clientEmail ? 'border-red-500' : ''}
                      />
                      {errors.clientEmail && (
                        <p className="text-sm text-red-500">{errors.clientEmail}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="clientPhone">
                        Teléfono de Contacto <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="clientPhone"
                        type="tel"
                        placeholder="+56 9 1234 5678"
                        value={clientPhone}
                        onChange={(e) => setClientPhone(e.target.value)}
                        className={errors.clientPhone ? 'border-red-500' : ''}
                      />
                      {errors.clientPhone && (
                        <p className="text-sm text-red-500">{errors.clientPhone}</p>
                      )}
                    </div>

                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="address">
                        Dirección <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="address"
                        placeholder="Ej: Av. Providencia 1234, Santiago"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        className={errors.address ? 'border-red-500' : ''}
                      />
                      {errors.address && (
                        <p className="text-sm text-red-500">{errors.address}</p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Datos Técnicos de Sucursales */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="text-center flex-1">
                      <CardTitle className="flex items-center justify-center gap-2 font-bold">
                        <Zap className="w-5 h-5 text-blue-600" />
                        Datos Técnicos de Sucursales
                      </CardTitle>
                      <CardDescription>
                        Ingresa los datos de consumo por sucursal (se agregarán al carrito)
                      </CardDescription>
                    </div>
                    <Button 
                      onClick={addBranch} 
                      className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700"
                      size="sm"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Agregar Sucursal
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  {branches.map((branch, index) => (
                    <div key={branch.id} className="p-6 border-2 border-blue-200 bg-blue-50/30 rounded-lg space-y-4">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold text-gray-900 text-lg">
                          Sucursal {index + 1}
                        </h4>
                        {branches.length > 1 && (
                          <Button
                            onClick={() => removeBranch(branch.id)}
                            variant="ghost"
                            size="sm"
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        )}
                      </div>

                      {/* Nombre y dirección */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor={`name-${branch.id}`}>
                            Nombre de Sucursal <span className="text-red-500">*</span>
                          </Label>
                          <Input
                            id={`name-${branch.id}`}
                            placeholder="Ej: Sucursal Centro"
                            value={branch.name}
                            onChange={(e) => updateBranch(branch.id, 'name', e.target.value)}
                            className={errors[`branch-${index}-name`] ? 'border-red-500' : ''}
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor={`address-${branch.id}`}>
                            <MapPin className="w-4 h-4 inline mr-1" />
                            Dirección <span className="text-red-500">*</span>
                          </Label>
                          <Input
                            id={`address-${branch.id}`}
                            placeholder="Ej: Av. Providencia 123"
                            value={branch.address}
                            onChange={(e) => updateBranch(branch.id, 'address', e.target.value)}
                            className={errors[`branch-${index}-address`] ? 'border-red-500' : ''}
                          />
                        </div>
                      </div>

                      {/* Datos técnicos */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor={`base-${branch.id}`}>
                            <DollarSign className="w-4 h-4 inline mr-1" />
                            Precio Base (USD/MWh) <span className="text-red-500">*</span>
                          </Label>
                          <Input
                            id={`base-${branch.id}`}
                            type="number"
                            placeholder="120.50"
                            value={branch.basePriceUSD}
                            onChange={(e) => updateBranch(branch.id, 'basePriceUSD', e.target.value)}
                            className={errors[`branch-${index}-base`] ? 'border-red-500' : ''}
                          />
                          {branch.basePriceUSD && (
                            <p className="text-xs text-gray-600">
                              ≈ {formatCurrency(parseFloat(branch.basePriceUSD) * usdToClpRate)}/MWh
                            </p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor={`power-${branch.id}`}>
                            Potencia (kW) <span className="text-red-500">*</span>
                          </Label>
                          <Input
                            id={`power-${branch.id}`}
                            type="number"
                            placeholder="500"
                            value={branch.power}
                            onChange={(e) => updateBranch(branch.id, 'power', e.target.value)}
                            className={errors[`branch-${index}-power`] ? 'border-red-500' : ''}
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor={`current-${branch.id}`}>
                            Costo Actual Anual (CLP) <span className="text-red-500">*</span>
                          </Label>
                          <Input
                            id={`current-${branch.id}`}
                            type="number"
                            placeholder="85000000"
                            value={branch.currentAnnualCost}
                            onChange={(e) => updateBranch(branch.id, 'currentAnnualCost', e.target.value)}
                            className={errors[`branch-${index}-current`] ? 'border-red-500' : ''}
                          />
                        </div>
                      </div>

                      {/* Punto de conexión y subestación */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor={`trunk-${branch.id}`}>
                            Punto de Conexión (Troncal)
                          </Label>
                          <select
                            id={`trunk-${branch.id}`}
                            value={branch.trunkConnection}
                            onChange={(e) => updateBranch(branch.id, 'trunkConnection', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="">Seleccionar punto de conexión...</option>
                            {(branch.address ? 
                              CONNECTION_POINTS[
                                Object.keys(CONNECTION_POINTS).find(key => 
                                  branch.address.toLowerCase().includes(key)
                                ) || 'default'
                              ] : CONNECTION_POINTS.default
                            ).map((point, i) => (
                              <option key={i} value={point.trunk}>
                                {point.trunk}
                              </option>
                            ))}
                          </select>
                          {branch.trunkConnection && (
                            <p className="text-xs text-green-600">✓ Auto-detectado según dirección</p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor={`substation-${branch.id}`}>
                            Subestación
                          </Label>
                          <select
                            id={`substation-${branch.id}`}
                            value={branch.substation}
                            onChange={(e) => updateBranch(branch.id, 'substation', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            <option value="">Seleccionar subestación...</option>
                            {(branch.address ? 
                              CONNECTION_POINTS[
                                Object.keys(CONNECTION_POINTS).find(key => 
                                  branch.address.toLowerCase().includes(key)
                                ) || 'default'
                              ] : CONNECTION_POINTS.default
                            ).map((point, i) => (
                              <option key={i} value={point.substation}>
                                {point.substation}
                              </option>
                            ))}
                          </select>
                          {branch.substation && (
                            <p className="text-xs text-green-600">✓ Auto-detectado según dirección</p>
                          )}
                        </div>
                      </div>

                      {/* Carga de curva de intervalo */}
                      <div className="pt-2">
                        <Label htmlFor={`curve-${branch.id}`} className="text-sm text-gray-600">
                          📈 Carga de Curva de Intervalo 15-min (Opcional)
                        </Label>
                        <Input
                          id={`curve-${branch.id}`}
                          type="file"
                          accept=".csv,.xlsx,.xls"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) updateBranch(branch.id, 'intervalCurveFile', file);
                          }}
                          className="mt-2"
                        />
                      </div>

                      {/* Previsualización de ahorro para esta sucursal */}
                      {branch.basePriceUSD && branch.power && branch.currentAnnualCost && (
                        <div className="mt-4 p-3 bg-white border border-green-300 rounded-lg">
                          <h5 className="font-semibold text-sm text-gray-700 mb-2">
                            💰 Previsualización de Ahorro - {branch.name || `Sucursal ${index + 1}`}
                          </h5>
                          <div className="grid grid-cols-3 gap-4 text-sm">
                            <div>
                              <p className="text-gray-600">Costo Actual</p>
                              <p className="font-bold text-red-600">
                                {formatCurrency(calculateBranchSavings(branch).currentCost)}
                              </p>
                            </div>
                            <div>
                              <p className="text-gray-600">Costo Propuesto</p>
                              <p className="font-bold text-blue-600">
                                {formatCurrency(calculateBranchSavings(branch).proposedCost)}
                              </p>
                            </div>
                            <div>
                              <p className="text-gray-600">Ahorro Anual</p>
                              <p className="font-bold text-green-600 flex items-center gap-1">
                                <TrendingDown className="w-4 h-4" />
                                {formatCurrency(calculateBranchSavings(branch).savings)}
                                <span className="text-xs">
                                  ({calculateBranchSavings(branch).savingsPercent.toFixed(1)}%)
                                </span>
                              </p>
                            </div>
                          </div>
                          <p className="text-xs text-gray-600 mt-2">
                            Consumo estimado: {(calculateBranchSavings(branch).annualConsumption / 1000).toFixed(0)} MWh/año 
                            ({(calculateBranchSavings(branch).annualConsumption / 1000000).toFixed(3)} GWh)
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Parámetros de Negocio */}
              <Card>
                <CardHeader>
                  <CardTitle>Parámetros de Negocio</CardTitle>
                  <CardDescription>Configura los términos del contrato</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="contract-years">Años de Contrato</Label>
                      <span className="text-2xl font-bold text-blue-600">
                        {contractYears[0]} {contractYears[0] === 1 ? 'año' : 'años'}
                      </span>
                    </div>
                    <Slider
                      id="contract-years"
                      min={1}
                      max={10}
                      step={1}
                      value={contractYears}
                      onValueChange={setContractYears}
                      className="w-full"
                    />
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>1 año</span>
                      <span>10 años</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <Label htmlFor="autogen" className="font-medium">
                        Autogeneración (Max 10%)
                      </Label>
                      <p className="text-sm text-gray-600 mt-1">
                        Incluir capacidad de autogeneración en la propuesta
                      </p>
                    </div>
                    <Switch
                      id="autogen"
                      checked={autoGeneration}
                      onCheckedChange={setAutoGeneration}
                    />
                  </div>
                </CardContent>
              </Card>
            </>
          ) : (
            <>
              {/* PASO 2: Servicios y Productos Extras */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Lightbulb className="w-5 h-5 text-blue-600" />
                    Servicios y Productos de Valor Agregado
                  </CardTitle>
                  <CardDescription>
                    Selecciona servicios adicionales para complementar tu propuesta
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {extraServices.map((service) => {
                    let icon;
                    switch(service.id) {
                      case 'ems': icon = <Zap className="w-6 h-6" />; break;
                      case 'consulting': icon = <TrendingUp className="w-6 h-6" />; break;
                      case 'chargers': icon = <Car className="w-6 h-6" />; break;
                      case 'solar': icon = <Sun className="w-6 h-6" />; break;
                      case 'bess': icon = <Battery className="w-6 h-6" />; break;
                      default: icon = <Lightbulb className="w-6 h-6" />;
                    }
                    
                    return (
                      <div
                        key={service.id}
                        className={`p-6 border-2 rounded-lg cursor-pointer transition-all ${
                          service.selected
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                        }`}
                        onClick={() => toggleExtraService(service.id)}
                      >
                        <div className="flex items-start gap-4">
                          <Checkbox
                            checked={service.selected}
                            onCheckedChange={() => toggleExtraService(service.id)}
                          />
                          <div className="text-blue-600">
                            {icon}
                          </div>
                          <div className="flex-1">
                            <h4 className="font-semibold text-lg mb-1">{service.name}</h4>
                            <p className="text-sm text-gray-600 mb-2">
                              {service.id === 'ems' && 'Sistema de gestión energética para optimizar consumo'}
                              {service.id === 'consulting' && 'Asesoría especializada en eficiencia energética'}
                              {service.id === 'chargers' && 'Infraestructura de carga para vehículos eléctricos'}
                              {service.id === 'solar' && 'Instalación de paneles solares fotovoltaicos'}
                              {service.id === 'bess' && 'Sistema de almacenamiento de energía con baterías'}
                            </p>
                            <p className="text-xl font-bold text-blue-600">
                              {formatCurrency(service.price)}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>

              {/* Resumen de sucursales agregadas */}
              <Card className="bg-blue-50 border-2 border-blue-200">
                <CardHeader>
                  <CardTitle className="text-sm">
                    📦 Sucursales en el Carrito ({branches.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {branches.map((branch, index) => (
                      <div key={branch.id} className="flex items-center justify-between text-sm p-2 bg-white rounded">
                        <span className="font-medium">
                          {branch.name || `Sucursal ${index + 1}`}
                        </span>
                        <span className="text-gray-600">
                          {(calculateBranchSavings(branch).annualConsumption / 1000000).toFixed(3)} GWh
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </div>

        {/* COLUMNA DERECHA - Preview de Ahorro y Acciones */}
        <div className="space-y-6">
          {/* Previsualización de Ahorro Total */}
          <Card className="bg-gradient-to-br from-green-50 to-blue-50 border-2 border-green-300 shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-green-800">
                <TrendingDown className="w-5 h-5" />
                Ahorro Energético Proyectado
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center p-4 bg-white rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Costo Actual Total</p>
                <p className="text-2xl font-bold text-red-600">
                  {formatCurrency(totals.totalCurrentCost)}
                </p>
                <p className="text-xs text-gray-500 mt-1">por año</p>
              </div>

              <div className="text-center p-4 bg-white rounded-lg">
                <p className="text-sm text-gray-600 mb-1">Costo Propuesto Total</p>
                <p className="text-2xl font-bold text-blue-600">
                  {formatCurrency(totals.finalProposedCost)}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Energía: {formatCurrency(totals.totalProposedCost)} + 
                  Extras: {formatCurrency(totals.extrasTotal)}
                </p>
              </div>

              <div className="text-center p-4 bg-gradient-to-r from-green-600 to-green-500 text-white rounded-lg">
                <p className="text-sm mb-1">💰 AHORRO ANUAL</p>
                <p className="text-3xl font-bold">
                  {formatCurrency(totals.finalSavings)}
                </p>
                <p className="text-lg font-semibold mt-1">
                  {totals.finalSavingsPercent > 0 ? '-' : '+'}{Math.abs(totals.finalSavingsPercent).toFixed(1)}%
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="p-3 bg-white rounded text-center">
                  <p className="text-gray-600 mb-1">Total GWh</p>
                  <p className="font-bold text-blue-600">{totals.totalGwh.toFixed(2)}</p>
                </div>
                <div className="p-3 bg-white rounded text-center">
                  <p className="text-gray-600 mb-1">Sucursales</p>
                  <p className="font-bold text-blue-600">{branches.length}</p>
                </div>
              </div>

              {currentStep === 2 && extraServices.filter(s => s.selected).length > 0 && (
                <div className="p-3 bg-white rounded">
                  <p className="text-xs text-gray-600 mb-2">Servicios Seleccionados:</p>
                  <div className="space-y-1">
                    {extraServices.filter(s => s.selected).map(s => (
                      <p key={s.id} className="text-xs text-blue-600">• {s.name}</p>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Panel de Acciones */}
          <Card className="mt-4 shadow-xl">
            <CardHeader>
              <CardTitle>Acciones</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                onClick={handleSaveDraft}
                variant="outline"
                className="w-full"
                size="lg"
                disabled={Boolean(editingProposal)}
              >
                <Save className="w-5 h-5 mr-2" />
                💾 Guardar Borrador
              </Button>

              {currentStep === 1 ? (
                <Button
                  onClick={handleNextStep}
                  className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700"
                  size="lg"
                >
                  Continuar a Servicios Extras
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              ) : (
                <>
                  <Button
                    onClick={handlePreviousStep}
                    variant="outline"
                    className="w-full"
                    size="lg"
                  >
                    Volver a Sucursales
                  </Button>

                  <div className="space-y-2">
                    <Button
                      onClick={() => handleGeneratePreview('pdf')}
                      className="w-full bg-red-600 hover:bg-red-700"
                      size="lg"
                    >
                      <Eye className="w-5 h-5 mr-2" />
                      Vista Previa PDF
                    </Button>

                    <Button
                      onClick={() => handleGeneratePreview('word')}
                      className="w-full bg-blue-600 hover:bg-blue-700"
                      size="lg"
                    >
                      <Eye className="w-5 h-5 mr-2" />
                      Vista Previa Word
                    </Button>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Widget de Control Interno */}
          <Card className="bg-slate-50 mt-4 shadow-xl">
            <CardHeader>
              <CardTitle className="text-sm">Control Interno</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500"></div>
                <span>Conexión Power BI activa</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500"></div>
                <span>TC: USD {usdToClpRate} CLP</span>
              </div>
              <div className="flex items-center gap-2">
                <AlertCircle className="w-3 h-3 text-blue-500" />
                <span className="text-gray-600">Usuario: Daniela</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Dialog de Vista Previa */}
      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              Vista Previa - Propuesta {previewFormat.toUpperCase()}
            </DialogTitle>
            <DialogDescription>
              Revisa la propuesta antes de generar el documento final
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 p-6 bg-white">
            {/* Header del documento */}
            <div className="text-center border-b-2 border-blue-600 pb-6 mb-6">
              <h1 className="text-4xl font-bold text-blue-600 mb-2">SIMUPRO</h1>
              <p className="text-xl text-gray-700 font-semibold">Propuesta de Suministro Eléctrico</p>
              <p className="text-sm text-gray-600 mt-1">En asociación con Enel</p>
            </div>

            {/* Datos del cliente */}
            <div className="grid grid-cols-2 gap-6 p-6 bg-gray-50 rounded-lg border border-gray-200">
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase mb-1">Cliente</p>
                <p className="text-base font-semibold text-gray-900">{clientName}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 uppercase mb-1">RUT</p>
                <p className="text-base font-semibold text-gray-900">{rut}</p>
              </div>
              <div className="col-span-2">
                <p className="text-xs font-medium text-gray-500 uppercase mb-1">Dirección</p>
                <p className="text-base font-semibold text-gray-900">{address}</p>
              </div>
            </div>

            {/* Resumen ejecutivo */}
            <div className="p-6 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-300 rounded-lg">
              <h3 className="font-bold text-xl mb-4 text-green-800 flex items-center gap-2">
                <CheckCircle2 className="w-6 h-6" />
                Resumen Ejecutivo
              </h3>
              <div className="grid grid-cols-3 gap-6 text-center">
                <div className="p-4 bg-white rounded-lg shadow-sm">
                  <p className="text-xs font-medium text-gray-600 uppercase mb-2">Ahorro Anual</p>
                  <p className="text-3xl font-bold text-green-600 mb-1">
                    {formatCurrency(totals.finalSavings)}
                  </p>
                  <p className="text-sm font-semibold text-green-700">
                    ({totals.finalSavingsPercent.toFixed(1)}% ahorro)
                  </p>
                </div>
                <div className="p-4 bg-white rounded-lg shadow-sm">
                  <p className="text-xs font-medium text-gray-600 uppercase mb-2">GWh Totales</p>
                  <p className="text-3xl font-bold text-blue-600 mb-1">{totals.totalGwh.toFixed(2)}</p>
                  <p className="text-sm text-gray-600">GWh/año</p>
                </div>
                <div className="p-4 bg-white rounded-lg shadow-sm">
                  <p className="text-xs font-medium text-gray-600 uppercase mb-2">Duración Contrato</p>
                  <p className="text-3xl font-bold text-blue-600 mb-1">{contractYears[0]}</p>
                  <p className="text-sm text-gray-600">años</p>
                </div>
              </div>
            </div>

            {/* Detalle por Sucursal */}
            <div className="space-y-4">
              <h3 className="font-bold text-xl text-gray-900 flex items-center gap-2 pb-2 border-b-2 border-gray-300">
                <Building2 className="w-5 h-5 text-blue-600" />
                Detalle por Sucursal ({branches.length})
              </h3>
              <div className="space-y-4">
                {branches.map((branch, index) => {
                  const calc = calculateBranchSavings(branch);
                  return (
                    <div key={branch.id} className="p-5 border-2 border-gray-300 rounded-lg bg-white shadow-sm">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h4 className="text-lg font-bold text-gray-900 mb-1">
                            {branch.name || `Sucursal ${index + 1}`}
                          </h4>
                          <p className="text-sm text-gray-600 flex items-center gap-1">
                            <MapPin className="w-4 h-4" />
                            {branch.address}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-gray-500 mb-1">Ahorro Anual</p>
                          <p className="text-xl font-bold text-green-600">{formatCurrency(calc.savings)}</p>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-4 gap-4 pt-3 border-t border-gray-200">
                        <div>
                          <p className="text-xs font-medium text-gray-500 uppercase mb-1">Consumo Anual</p>
                          <p className="text-base font-semibold text-gray-900">
                            {(calc.annualConsumption / 1000000).toFixed(3)} GWh
                          </p>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-gray-500 uppercase mb-1">Tarifa Base</p>
                          <p className="text-base font-semibold text-gray-900">
                            {formatUSD(parseFloat(branch.basePriceUSD))}/MWh
                          </p>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-gray-500 uppercase mb-1">Troncal</p>
                          <p className="text-xs font-semibold text-gray-900 leading-tight">
                            {branch.trunkConnection || 'N/A'}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-gray-500 uppercase mb-1">Subestación</p>
                          <p className="text-xs font-semibold text-gray-900 leading-tight">
                            {branch.substation || 'N/A'}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Servicios adicionales */}
            {extraServices.filter(s => s.selected).length > 0 && (
              <div className="space-y-4">
                <h3 className="font-bold text-xl text-gray-900 flex items-center gap-2 pb-2 border-b-2 border-gray-300">
                  <Plus className="w-5 h-5 text-purple-600" />
                  Servicios Adicionales
                </h3>
                <div className="space-y-3">
                  {extraServices.filter(s => s.selected).map(service => (
                    <div key={service.id} className="flex justify-between items-center p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg border border-blue-200">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{service.icon}</span>
                        <span className="font-semibold text-gray-900">{service.name}</span>
                      </div>
                      <span className="text-lg font-bold text-blue-600">{formatCurrency(service.price)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Total */}
            <div className="p-6 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg text-center shadow-lg">
              <p className="text-sm font-medium uppercase mb-2 opacity-90">Inversión Total Propuesta</p>
              <p className="text-4xl font-bold mb-1">{formatCurrency(totals.finalProposedCost)}</p>
              <p className="text-sm opacity-90">Incluye energía y servicios adicionales</p>
            </div>

            {/* Botones de acción */}
            <div className="flex gap-4 pt-6 border-t-2 border-gray-300">
              <Button
                onClick={() => setShowPreview(false)}
                variant="outline"
                className="flex-1"
                size="lg"
              >
                Cancelar
              </Button>
              <Button
                onClick={handleConfirmGenerate}
                className="flex-1 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700"
                size="lg"
              >
                <Download className="w-5 h-5 mr-2" />
                {editingProposal
                  ? `Actualizar Version y Enviar (${previewFormat.toUpperCase()})`
                  : `Generar ${previewFormat.toUpperCase()} y Enviar a Pipeline`}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}