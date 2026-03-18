import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { 
  DollarSign, 
  Upload, 
  Download, 
  Edit, 
  Trash2, 
  Plus,
  Lock,
  MapPin,
  TrendingUp,
  AlertTriangle,
  Info
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { formatUSD } from '../../utils/formatters';
import { ChileElectricMap } from './ChileElectricMap';

export interface PricingData {
  id: string;
  trunkLine: string;
  substation: string;
  region: string;
  basePrice: number; // USD/MWh
  coordinates: { lat: number; lng: number };
  lastUpdated: Date;
  source: string;
}

export interface ProposalPricing {
  trunkLine: string;
  substation: string;
  basePriceUsed: number;
  proposedPrice: number;
  clientName: string;
  date: Date;
}

interface PricingViewProps {
  isAdmin: boolean;
  pricingData: PricingData[];
  proposalPricing: ProposalPricing[];
  onUpdatePricing: (data: PricingData[]) => void;
}

export function PricingView({ isAdmin, pricingData, proposalPricing, onUpdatePricing }: PricingViewProps) {
  const [selectedPricing, setSelectedPricing] = useState<PricingData | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<Partial<PricingData>>({});
  const [hoveredPoint, setHoveredPoint] = useState<string | null>(null);
  const [view, setView] = useState<'table' | 'map'>('table');

  const handleEdit = (pricing: PricingData) => {
    setSelectedPricing(pricing);
    setEditForm(pricing);
    setIsEditing(true);
  };

  const handleSave = () => {
    if (!editForm.trunkLine || !editForm.substation || !editForm.basePrice) {
      toast.error('Complete todos los campos requeridos');
      return;
    }

    const updatedData = pricingData.map(p => 
      p.id === selectedPricing?.id 
        ? { ...p, ...editForm, lastUpdated: new Date() } 
        : p
    );

    onUpdatePricing(updatedData);
    setIsEditing(false);
    setSelectedPricing(null);
    toast.success('Precio actualizado correctamente');
  };

  const handleAdd = () => {
    const newPricing: PricingData = {
      id: Date.now().toString(),
      trunkLine: editForm.trunkLine || '',
      substation: editForm.substation || '',
      region: editForm.region || 'RM',
      basePrice: editForm.basePrice || 0,
      coordinates: editForm.coordinates || { lat: -33.4489, lng: -70.6693 },
      lastUpdated: new Date(),
      source: 'Manual'
    };

    onUpdatePricing([...pricingData, newPricing]);
    setIsEditing(false);
    setEditForm({});
    toast.success('Precio agregado correctamente');
  };

  const handleDelete = (id: string) => {
    if (confirm('¿Está seguro de eliminar este precio base?')) {
      onUpdatePricing(pricingData.filter(p => p.id !== id));
      toast.success('Precio eliminado');
    }
  };

  const handleImportCSV = () => {
    toast.info('Funcionalidad de importación CSV disponible próximamente');
  };

  const handleExportCSV = () => {
    const csv = [
      'Troncal,Subestación,Región,Precio Base (USD/MWh),Última Actualización',
      ...pricingData.map(p => 
        `"${p.trunkLine}","${p.substation}","${p.region}",${p.basePrice},"${p.lastUpdated.toLocaleDateString()}"`
      )
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'precios-energia-simupro.csv';
    a.click();
    toast.success('Archivo exportado');
  };

  // Agrupar propuestas por troncal/subestación
  const proposalsByLocation = proposalPricing.reduce((acc, proposal) => {
    const key = `${proposal.trunkLine}-${proposal.substation}`;
    if (!acc[key]) {
      acc[key] = [];
    }
    acc[key].push(proposal);
    return acc;
  }, {} as Record<string, ProposalPricing[]>);

  // Obtener estadísticas por ubicación
  const getLocationStats = (trunkLine: string, substation: string) => {
    const key = `${trunkLine}-${substation}`;
    const proposals = proposalsByLocation[key] || [];
    
    if (proposals.length === 0) return null;

    const avgProposed = proposals.reduce((sum, p) => sum + p.proposedPrice, 0) / proposals.length;
    const basePrice = pricingData.find(p => p.trunkLine === trunkLine && p.substation === substation)?.basePrice || 0;
    const variance = avgProposed - basePrice;
    const variancePercent = basePrice > 0 ? (variance / basePrice) * 100 : 0;

    return {
      count: proposals.length,
      avgProposed,
      basePrice,
      variance,
      variancePercent
    };
  };

  if (!isAdmin) {
    return (
      <div className="p-8">
        <Card className="border-2 border-red-200 bg-red-50">
          <CardContent className="py-12 text-center">
            <Lock className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Acceso Restringido</h3>
            <p className="text-gray-600">
              Solo los Super Administradores tienen acceso a la gestión de precios de energía.
            </p>
            <p className="text-sm text-red-600 mt-2">
              Esta información es confidencial y requiere permisos especiales.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">
          ⚡ Energía - Gestión de Precios Base
        </h1>
        <p className="text-gray-600 text-lg">
          Precios base por troncal y subestación • Información confidencial
        </p>
      </div>

      <div className="flex justify-center gap-3 mb-6">
        <Button
          variant="outline"
          onClick={() => setView(view === 'table' ? 'map' : 'table')}
          className="shadow-sm hover:shadow-md transition-shadow"
        >
          <MapPin className="w-4 h-4 mr-2" />
          {view === 'table' ? 'Ver Mapa' : 'Ver Tabla'}
        </Button>
        <Button 
          variant="outline" 
          onClick={handleExportCSV}
          className="shadow-sm hover:shadow-md transition-shadow"
        >
          <Download className="w-4 h-4 mr-2" />
          Exportar CSV
        </Button>
        <Button 
          variant="outline" 
          onClick={handleImportCSV}
          className="shadow-sm hover:shadow-md transition-shadow"
        >
          <Upload className="w-4 h-4 mr-2" />
          Importar CSV
        </Button>
        <Button
          className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 shadow-md hover:shadow-lg transition-all"
          onClick={() => {
            setIsEditing(true);
            setSelectedPricing(null);
            setEditForm({});
          }}
        >
          <Plus className="w-4 h-4 mr-2" />
          Nuevo Precio
        </Button>
      </div>

      {/* Alert de Confidencialidad */}
      <Card className="border-2 border-amber-300 bg-amber-50 shadow-md">
        <CardContent className="py-4">
          <div className="flex items-center gap-3 justify-center">
            <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0" />
            <div className="text-center">
              <p className="font-semibold text-amber-900 text-lg">Información Confidencial</p>
              <p className="text-sm text-amber-700 mt-1">
                Los precios base son estratégicos y confidenciales. Solo personal autorizado puede acceder y modificar esta información.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Vista de Tabla */}
      {view === 'table' && (
        <>
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="border-l-4 border-l-blue-500">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm text-gray-600">Total Ubicaciones</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-gray-900">{pricingData.length}</p>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-green-500">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm text-gray-600">Precio Promedio</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-green-600">
                  {pricingData.length > 0
                    ? formatUSD(pricingData.reduce((sum, p) => sum + p.basePrice, 0) / pricingData.length)
                    : '$0'}
                </p>
                <p className="text-xs text-gray-600 mt-1">USD/MWh</p>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-purple-500">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm text-gray-600">Propuestas Generadas</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-purple-600">{proposalPricing.length}</p>
                <p className="text-xs text-gray-600 mt-1">usando estos precios</p>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-cyan-500">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm text-gray-600">Última Actualización</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-lg font-bold text-gray-900">
                  {pricingData.length > 0
                    ? new Date(Math.max(...pricingData.map(p => p.lastUpdated.getTime()))).toLocaleDateString('es-CL')
                    : 'N/A'}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Tabla de Precios */}
          <Card>
            <CardHeader>
              <CardTitle>Precios Base por Ubicación</CardTitle>
              <CardDescription>
                Gestiona los precios base que se auto-completarán en las propuestas
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto scrollbar-hide">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Troncal
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Subestación
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Región
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Precio Base
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Propuestas
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Última Act.
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Acciones
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {pricingData.map((pricing) => {
                      const stats = getLocationStats(pricing.trunkLine, pricing.substation);
                      return (
                        <tr key={pricing.id} className="hover:bg-gray-50">
                          <td className="px-4 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{pricing.trunkLine}</div>
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">{pricing.substation}</div>
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap">
                            <Badge variant="outline">{pricing.region}</Badge>
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap">
                            <div className="text-sm font-semibold text-green-600">
                              {formatUSD(pricing.basePrice)}
                            </div>
                            <div className="text-xs text-gray-500">USD/MWh</div>
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap">
                            {stats ? (
                              <div className="space-y-1">
                                <div className="text-sm font-medium text-gray-900">{stats.count} propuestas</div>
                                <div className="text-xs text-gray-600">
                                  Prom: {formatUSD(stats.avgProposed)}
                                </div>
                                <div className={`text-xs font-semibold ${stats.variance > 0 ? 'text-red-600' : 'text-green-600'}`}>
                                  {stats.variance > 0 ? '+' : ''}{formatUSD(stats.variance)} 
                                  ({stats.variancePercent.toFixed(1)}%)
                                </div>
                              </div>
                            ) : (
                              <div className="text-sm text-gray-400">Sin propuestas</div>
                            )}
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                            {pricing.lastUpdated.toLocaleDateString('es-CL')}
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap text-sm">
                            <div className="flex gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleEdit(pricing)}
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDelete(pricing.id)}
                              >
                                <Trash2 className="w-4 h-4 text-red-600" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {/* Vista de Mapa */}
      {view === 'map' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-blue-600" />
              Mapa Interactivo de Precios y Propuestas
            </CardTitle>
            <CardDescription>
              Pasa el cursor sobre los puntos para ver precio base vs precio ofertado
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChileElectricMap
              pricingData={pricingData}
              proposalPricing={proposalPricing}
              hoveredPoint={hoveredPoint}
              setHoveredPoint={setHoveredPoint}
            />
          </CardContent>
        </Card>
      )}

      {/* Modal de Edición/Creación */}
      {isEditing && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-full max-w-2xl m-4">
            <CardHeader>
              <CardTitle>
                {selectedPricing ? 'Editar Precio Base' : 'Nuevo Precio Base'}
              </CardTitle>
              <CardDescription>
                Los cambios se reflejarán en futuras propuestas
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="trunkLine">Troncal *</Label>
                  <Input
                    id="trunkLine"
                    value={editForm.trunkLine || ''}
                    onChange={(e) => setEditForm({ ...editForm, trunkLine: e.target.value })}
                    placeholder="Ej: Troncal Central - Av. Providencia"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="substation">Subestación *</Label>
                  <Input
                    id="substation"
                    value={editForm.substation || ''}
                    onChange={(e) => setEditForm({ ...editForm, substation: e.target.value })}
                    placeholder="Ej: SE Providencia 220kV"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="region">Región</Label>
                  <Input
                    id="region"
                    value={editForm.region || ''}
                    onChange={(e) => setEditForm({ ...editForm, region: e.target.value })}
                    placeholder="Ej: RM"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="basePrice">Precio Base (USD/MWh) *</Label>
                  <Input
                    id="basePrice"
                    type="number"
                    step="0.01"
                    value={editForm.basePrice || ''}
                    onChange={(e) => setEditForm({ ...editForm, basePrice: parseFloat(e.target.value) })}
                    placeholder="120.00"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="lat">Latitud</Label>
                  <Input
                    id="lat"
                    type="number"
                    step="0.0001"
                    value={editForm.coordinates?.lat || ''}
                    onChange={(e) => setEditForm({ 
                      ...editForm, 
                      coordinates: { 
                        ...editForm.coordinates, 
                        lat: parseFloat(e.target.value),
                        lng: editForm.coordinates?.lng || 0
                      } 
                    })}
                    placeholder="-33.4489"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="lng">Longitud</Label>
                  <Input
                    id="lng"
                    type="number"
                    step="0.0001"
                    value={editForm.coordinates?.lng || ''}
                    onChange={(e) => setEditForm({ 
                      ...editForm, 
                      coordinates: { 
                        lat: editForm.coordinates?.lat || 0,
                        lng: parseFloat(e.target.value)
                      } 
                    })}
                    placeholder="-70.6693"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  variant="outline"
                  onClick={() => {
                    setIsEditing(false);
                    setSelectedPricing(null);
                    setEditForm({});
                  }}
                  className="flex-1"
                >
                  Cancelar
                </Button>
                <Button
                  onClick={selectedPricing ? handleSave : handleAdd}
                  className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                >
                  {selectedPricing ? 'Guardar Cambios' : 'Agregar Precio'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}