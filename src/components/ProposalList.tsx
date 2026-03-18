import React, { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { 
  ArrowLeft, 
  Search, 
  Filter, 
  Eye, 
  Download, 
  CheckCircle, 
  XCircle, 
  Clock,
  Zap,
  LogOut,
  Mail,
  Phone,
  Building2,
  TrendingUp,
  Calendar
} from 'lucide-react';
import { Proposal } from '../App';

interface ProposalListProps {
  proposals: Proposal[];
  onNavigate: (view: 'dashboard' | 'new-proposal' | 'proposals') => void;
  onUpdateStatus: (id: string, status: Proposal['status']) => void;
  onLogout: () => void;
}

export function ProposalList({ proposals, onNavigate, onUpdateStatus, onLogout }: ProposalListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedProposal, setSelectedProposal] = useState<Proposal | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const filteredProposals = proposals.filter(proposal => {
    const matchesSearch = 
      proposal.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      proposal.contactName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      proposal.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || proposal.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const handleViewDetails = (proposal: Proposal) => {
    setSelectedProposal(proposal);
    setDetailsOpen(true);
  };

  const handleStatusChange = (status: Proposal['status']) => {
    if (selectedProposal) {
      onUpdateStatus(selectedProposal.id, status);
      setSelectedProposal({ ...selectedProposal, status });
    }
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
                <p className="text-xs text-gray-500">Todas las Propuestas</p>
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
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Button variant="ghost" onClick={() => onNavigate('dashboard')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver al Panel
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Gestión de Propuestas</CardTitle>
            <CardDescription>
              Visualiza y gestiona todas las propuestas comerciales
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* Filters */}
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Buscar por empresa, contacto o email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <div className="w-full md:w-48">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger>
                    <Filter className="w-4 h-4 mr-2" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos los Estados</SelectItem>
                    <SelectItem value="pending">Pendiente</SelectItem>
                    <SelectItem value="in-review">En Revisión</SelectItem>
                    <SelectItem value="approved">Aprobada</SelectItem>
                    <SelectItem value="rejected">Rechazada</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Results Count */}
            <div className="mb-4">
              <p className="text-sm text-gray-600">
                Mostrando <span className="font-medium">{filteredProposals.length}</span> de{' '}
                <span className="font-medium">{proposals.length}</span> propuestas
              </p>
            </div>

            {/* Proposals List */}
            <div className="space-y-4">
              {filteredProposals.length === 0 ? (
                <div className="text-center py-12">
                  <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No se encontraron propuestas</h3>
                  <p className="text-gray-600">
                    {searchTerm || statusFilter !== 'all'
                      ? 'Intenta ajustar los filtros de búsqueda'
                      : 'No hay propuestas creadas todavía'}
                  </p>
                </div>
              ) : (
                filteredProposals.map((proposal) => (
                  <div
                    key={proposal.id}
                    className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <h3 className="text-lg font-semibold text-gray-900">
                            {proposal.companyName}
                          </h3>
                          <StatusBadge status={proposal.status} />
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                          <div className="flex items-center gap-2 text-gray-600">
                            <Building2 className="w-4 h-4" />
                            <span>{proposal.contactName}</span>
                          </div>
                          <div className="flex items-center gap-2 text-gray-600">
                            <Mail className="w-4 h-4" />
                            <span>{proposal.email}</span>
                          </div>
                          <div className="flex items-center gap-2 text-gray-600">
                            <Phone className="w-4 h-4" />
                            <span>{proposal.phone}</span>
                          </div>
                          <div className="flex items-center gap-2 text-gray-600">
                            <TrendingUp className="w-4 h-4" />
                            <span>{parseInt(proposal.estimatedConsumption).toLocaleString()} kWh/año</span>
                          </div>
                          {proposal.estimatedSavings && (
                            <div className="flex items-center gap-2 text-green-600 font-medium">
                              <TrendingUp className="w-4 h-4" />
                              <span>Ahorro: €{proposal.estimatedSavings.toLocaleString()}</span>
                            </div>
                          )}
                          <div className="flex items-center gap-2 text-gray-600">
                            <Calendar className="w-4 h-4" />
                            <span>{proposal.createdAt.toLocaleDateString()}</span>
                          </div>
                        </div>

                        {proposal.additionalServices.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-2">
                            {proposal.additionalServices.map(service => (
                              <Badge key={service} variant="secondary">
                                {getServiceLabel(service)}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="ml-4 flex flex-col gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleViewDetails(proposal)}
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          Ver Detalles
                        </Button>
                        <Button size="sm" variant="outline">
                          <Download className="w-4 h-4 mr-2" />
                          Exportar
                        </Button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </main>

      {/* Details Dialog */}
      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl">Detalles de la Propuesta</DialogTitle>
            <DialogDescription>
              Información completa de la propuesta comercial
            </DialogDescription>
          </DialogHeader>

          {selectedProposal && (
            <div className="space-y-6 mt-4">
              {/* Status Update */}
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-1">Estado Actual</p>
                  <StatusBadge status={selectedProposal.status} />
                </div>
                <div className="flex gap-2">
                  {selectedProposal.status !== 'approved' && (
                    <Button
                      size="sm"
                      onClick={() => handleStatusChange('approved')}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Aprobar
                    </Button>
                  )}
                  {selectedProposal.status !== 'rejected' && (
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleStatusChange('rejected')}
                    >
                      <XCircle className="w-4 h-4 mr-2" />
                      Rechazar
                    </Button>
                  )}
                  {selectedProposal.status !== 'in-review' && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleStatusChange('in-review')}
                    >
                      <Clock className="w-4 h-4 mr-2" />
                      En Revisión
                    </Button>
                  )}
                </div>
              </div>

              {/* Client Information */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Información del Cliente</h4>
                <div className="grid grid-cols-2 gap-4">
                  <InfoItem label="Empresa" value={selectedProposal.companyName} />
                  <InfoItem label="Contacto" value={selectedProposal.contactName} />
                  <InfoItem label="Email" value={selectedProposal.email} />
                  <InfoItem label="Teléfono" value={selectedProposal.phone} />
                </div>
              </div>

              {/* Energy Information */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Información Energética</h4>
                <div className="grid grid-cols-2 gap-4">
                  <InfoItem label="Proveedor Actual" value={selectedProposal.currentSupplier} />
                  <InfoItem 
                    label="Consumo Anual" 
                    value={`${parseInt(selectedProposal.estimatedConsumption).toLocaleString()} kWh`} 
                  />
                  <InfoItem label="Tipo de Consumo" value={getConsumptionTypeLabel(selectedProposal.consumptionType)} />
                  <InfoItem label="Tipo de Contrato" value={getContractTypeLabel(selectedProposal.contractType)} />
                  <InfoItem label="Puntos de Suministro" value={selectedProposal.points} />
                  {selectedProposal.estimatedSavings && (
                    <InfoItem 
                      label="Ahorro Estimado Anual" 
                      value={`€${selectedProposal.estimatedSavings.toLocaleString()}`}
                      highlight
                    />
                  )}
                </div>
              </div>

              {/* Additional Services */}
              {selectedProposal.additionalServices.length > 0 && (
                <div>
                  <h4 className="font-semibold text-gray-900 mb-3">Servicios Adicionales Solicitados</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedProposal.additionalServices.map(service => (
                      <Badge key={service} variant="secondary" className="text-sm">
                        {getServiceLabel(service)}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Timeline */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Información Adicional</h4>
                <InfoItem 
                  label="Fecha de Creación" 
                  value={selectedProposal.createdAt.toLocaleDateString('es-ES', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })} 
                />
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-3 pt-4 border-t">
                <Button variant="outline" onClick={() => setDetailsOpen(false)}>
                  Cerrar
                </Button>
                <Button className="bg-blue-600 hover:bg-blue-700">
                  <Download className="w-4 h-4 mr-2" />
                  Exportar PDF
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function StatusBadge({ status }: { status: Proposal['status'] }) {
  const config = {
    pending: { label: 'Pendiente', className: 'bg-yellow-100 text-yellow-800' },
    'in-review': { label: 'En Revisión', className: 'bg-blue-100 text-blue-800' },
    approved: { label: 'Aprobada', className: 'bg-green-100 text-green-800' },
    rejected: { label: 'Rechazada', className: 'bg-red-100 text-red-800' }
  };

  const { label, className } = config[status];

  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${className}`}>
      {label}
    </span>
  );
}

function InfoItem({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div>
      <p className="text-sm text-gray-600 mb-1">{label}</p>
      <p className={`font-medium ${highlight ? 'text-green-600 text-lg' : 'text-gray-900'}`}>
        {value}
      </p>
    </div>
  );
}

function getServiceLabel(service: string): string {
  const labels: Record<string, string> = {
    solar: 'Solar Fotovoltaica',
    monitoring: 'Monitorización',
    consulting: 'Consultoría',
    efficiency: 'Auditoría de Eficiencia',
    batteries: 'Almacenamiento',
    evcharging: 'Recarga VE'
  };
  return labels[service] || service;
}

function getConsumptionTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    industrial: 'Industrial',
    commercial: 'Comercial',
    residential: 'Residencial',
    office: 'Oficinas'
  };
  return labels[type] || type;
}

function getContractTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    fixed: 'Precio Fijo',
    variable: 'Precio Variable',
    indexed: 'Precio Indexado'
  };
  return labels[type] || type;
}