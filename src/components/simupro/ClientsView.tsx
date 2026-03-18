import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { 
  Search, 
  Building2, 
  Mail, 
  Phone, 
  MapPin,
  TrendingUp,
  FileText,
  Plus,
  Eye,
  Edit,
  History,
  ArrowLeft,
  Download,
  CheckCircle,
  Activity
} from 'lucide-react';
import { SimuproProposal, ProposalStatus } from '../../App';
import { toast } from 'sonner@2.0.3';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { PROPOSAL_STATUS_CONFIG, CLIENT_STATUS_CONFIG } from '../../utils/constants';
import { fetchPhpProposalAuditLog, PhpProposalAuditLogItem } from '../../utils/phpApi';

interface Client {
  id: string;
  name: string;
  rut: string;
  email: string;
  phone: string;
  address: string;
  totalProposals: number;
  totalValue: number;
  status: 'active' | 'inactive' | 'potential';
}

interface ClientsViewProps {
  proposals: SimuproProposal[];
  onEditProposal: (proposal: SimuproProposal) => void;
  onUpdateProposal: (proposal: SimuproProposal) => void;
  onExportProposal: (proposal: SimuproProposal, versionChanges: string[]) => void;
  onUpdateStatus: (id: string, status: ProposalStatus) => void;
}

export function ClientsView({ proposals, onEditProposal, onUpdateProposal, onExportProposal, onUpdateStatus }: ClientsViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ProposalStatus>('all');
  const [versionFilter, setVersionFilter] = useState<'all' | 'latest' | 'with-history'>('all');
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [selectedProposal, setSelectedProposal] = useState<SimuproProposal | null>(null);
  const [editAddress, setEditAddress] = useState('');
  const [editContractYears, setEditContractYears] = useState('1');
  const [editGwhOffered, setEditGwhOffered] = useState('0');
  const [editTotalAmount, setEditTotalAmount] = useState('0');
  const [editAutoGeneration, setEditAutoGeneration] = useState(false);
  const [auditLogs, setAuditLogs] = useState<PhpProposalAuditLogItem[]>([]);
  const [isLoadingAudit, setIsLoadingAudit] = useState(false);
  const [auditEventFilter, setAuditEventFilter] = useState<'all' | 'proposal_created' | 'draft_saved' | 'version_created' | 'proposal_updated' | 'status_changed'>('all');
  const [auditDateFrom, setAuditDateFrom] = useState('');
  const [auditDateTo, setAuditDateTo] = useState('');

  const latestProposalIds = new Set(
    proposals
      .filter((proposal) => !proposals.some((other) => other.previousVersionId === proposal.id))
      .map((proposal) => proposal.id)
  );

  const filteredProposals = proposals.filter((proposal) => {
    const statusOk = statusFilter === 'all' || proposal.status === statusFilter;
    const versionOk = versionFilter === 'all'
      || (versionFilter === 'latest' && latestProposalIds.has(proposal.id))
      || (versionFilter === 'with-history' && (proposal.version || 1) > 1);

    return statusOk && versionOk;
  });

  // Agregar clientes desde propuestas
  const clientsFromProposals = filteredProposals.reduce((acc, proposal) => {
    const existingClient = acc.find(c => c.rut === proposal.rut);
    if (existingClient) {
      existingClient.totalProposals += 1;
      existingClient.totalValue += proposal.totalAmount;
    } else {
      acc.push({
        id: proposal.rut,
        name: proposal.clientName,
        rut: proposal.rut,
        email: `contacto@${proposal.clientName.toLowerCase().replace(/\s/g, '')}.cl`,
        phone: '+56 2 2345 6789',
        address: proposal.address,
        totalProposals: 1,
        totalValue: proposal.totalAmount,
        status: proposal.status === 'accepted' || proposal.status === 'won' ? 'active' : 'potential'
      });
    }
    return acc;
  }, [] as Client[]);

  const filteredClients = clientsFromProposals.filter(client =>
    client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.rut.includes(searchTerm)
  );

  const getStatusBadge = (status: Client['status']) => {
    const { label, className } = CLIENT_STATUS_CONFIG[status];
    return <Badge className={className}>{label}</Badge>;
  };

  const getProposalStatusBadge = (status: SimuproProposal['status']) => {
    const { label, className } = PROPOSAL_STATUS_CONFIG[status];
    return <Badge className={className}>{label}</Badge>;
  };

  const getClientProposals = (rut: string) => {
    return filteredProposals.filter(p => p.rut === rut);
  };

  const handleViewDetails = (client: Client) => {
    setSelectedClient(client);
    setSelectedProposal(null);
  };

  const handleBackToList = () => {
    setSelectedClient(null);
    setSelectedProposal(null);
  };

  const handleViewProposal = (proposal: SimuproProposal) => {
    setSelectedProposal(proposal);
  };

  useEffect(() => {
    if (!selectedProposal) {
      return;
    }

    setEditAddress(selectedProposal.address || '');
    setEditContractYears(String(selectedProposal.contractYears || 1));
    setEditGwhOffered(String(selectedProposal.gwhOffered || 0));
    setEditTotalAmount(String(selectedProposal.totalAmount || 0));
    setEditAutoGeneration(Boolean(selectedProposal.autoGeneration));
  }, [selectedProposal]);

  useEffect(() => {
    if (!selectedProposal) {
      setAuditLogs([]);
      setAuditEventFilter('all');
      setAuditDateFrom('');
      setAuditDateTo('');
      return;
    }

    const loadAudit = async () => {
      setIsLoadingAudit(true);
      try {
        const items = await fetchPhpProposalAuditLog(Number(selectedProposal.id));
        setAuditLogs(items);
      } catch (error) {
        console.warn('No se pudo cargar auditoria', error);
        setAuditLogs([]);
      } finally {
        setIsLoadingAudit(false);
      }
    };

    loadAudit();
  }, [selectedProposal]);

  const filteredAuditLogs = auditLogs.filter((log) => {
    const eventOk = auditEventFilter === 'all' || log.event_type === auditEventFilter;

    const logDate = new Date(log.created_at);
    const fromOk = !auditDateFrom || logDate >= new Date(`${auditDateFrom}T00:00:00`);
    const toOk = !auditDateTo || logDate <= new Date(`${auditDateTo}T23:59:59`);

    return eventOk && fromOk && toOk;
  });

  const handleSaveProposalEdits = () => {
    if (!selectedProposal) {
      return;
    }

    const updatedProposal: SimuproProposal = {
      ...selectedProposal,
      address: editAddress,
      contractYears: Math.max(1, Number(editContractYears) || 1),
      gwhOffered: Number(editGwhOffered) || 0,
      totalAmount: Number(editTotalAmount) || 0,
      autoGeneration: editAutoGeneration,
    };

    onUpdateProposal(updatedProposal);
  };

  const handleBackToClient = () => {
    setSelectedProposal(null);
  };

  const handleEditProposal = (proposal: SimuproProposal) => {
    onEditProposal(proposal);
    toast.success('Nueva versión de la propuesta creada');
  };

  const handleMarkAsAccepted = (proposal: SimuproProposal) => {
    onUpdateStatus(proposal.id, 'won');
    toast.success('Propuesta marcada como Ganada');
  };

  const handleChangeStatus = (proposal: SimuproProposal, newStatus: ProposalStatus) => {
    onUpdateStatus(proposal.id, newStatus);
    toast.success(`Estado cambiado a ${getStatusLabel(newStatus)}`);
  };

  const getStatusLabel = (status: ProposalStatus): string => {
    const labels = {
      'internal-review': 'Revisión Interna',
      'sent-to-client': 'Enviado al Cliente',
      'accepted': 'Aceptado',
      'won': 'Ganado',
      'lost': 'Perdido'
    };
    return labels[status];
  };

  const getProposalVersions = (proposal: SimuproProposal) => {
    const versions: SimuproProposal[] = [];
    let current: SimuproProposal | undefined = proposal;
    
    while (current) {
      versions.push(current);
      current = proposals.find(p => p.id === current?.previousVersionId);
    }
    
    return versions.reverse();
  };

  const getVersionChanges = (proposal: SimuproProposal) => {
    if (!proposal.previousVersionId) {
      return [] as string[];
    }

    const previous = proposals.find((p) => p.id === proposal.previousVersionId);
    if (!previous) {
      return [] as string[];
    }

    const changes: string[] = [];

    if (proposal.clientName !== previous.clientName) {
      changes.push(`Cliente: ${previous.clientName} -> ${proposal.clientName}`);
    }
    if (proposal.address !== previous.address) {
      changes.push(`Direccion: ${previous.address} -> ${proposal.address}`);
    }
    if (proposal.contractYears !== previous.contractYears) {
      changes.push(`Contrato: ${previous.contractYears} anios -> ${proposal.contractYears} anios`);
    }
    if ((proposal.gwhOffered || 0) !== (previous.gwhOffered || 0)) {
      changes.push(`GWh ofrecido: ${(previous.gwhOffered || 0).toFixed(3)} -> ${(proposal.gwhOffered || 0).toFixed(3)}`);
    }
    if (proposal.totalAmount !== previous.totalAmount) {
      changes.push(`Monto total: ${formatCurrency(previous.totalAmount)} -> ${formatCurrency(proposal.totalAmount)}`);
    }
    if (proposal.autoGeneration !== previous.autoGeneration) {
      changes.push(`Autogeneracion: ${previous.autoGeneration ? 'Si' : 'No'} -> ${proposal.autoGeneration ? 'Si' : 'No'}`);
    }
    if (proposal.status !== previous.status) {
      changes.push(`Estado: ${getStatusLabel(previous.status)} -> ${getStatusLabel(proposal.status)}`);
    }

    return changes;
  };

  // Vista de detalle de propuesta
  if (selectedProposal) {
    return (
      <div className="p-8 space-y-6">
        {/* Header con botón de volver */}
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={handleBackToClient}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver al Cliente
          </Button>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold text-gray-900">
                Propuesta #{selectedProposal.id.slice(-6)}
              </h1>
              {getProposalStatusBadge(selectedProposal.status)}
              {selectedProposal.version && selectedProposal.version > 1 && (
                <Badge className="bg-purple-100 text-purple-800">
                  Versión {selectedProposal.version}
                </Badge>
              )}
            </div>
            <p className="text-gray-600 mt-1">
              {selectedProposal.clientName} • {formatDate(selectedProposal.createdAt)}
            </p>
            <p className="text-sm text-gray-500 mt-1">
              Ultima edicion: {selectedProposal.updatedAt ? formatDate(selectedProposal.updatedAt) : 'Sin registro'}
              {selectedProposal.updatedBy ? ` por ${selectedProposal.updatedBy}` : ''}
            </p>
          </div>
        </div>

        {/* Version History */}
        {getProposalVersions(selectedProposal).length > 1 && (
          <Card className="bg-purple-50 border-purple-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm">
                <History className="w-4 h-4" />
                Historial de Versiones
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {getProposalVersions(selectedProposal).map((version) => (
                <div 
                  key={version.id} 
                  className={`flex items-center justify-between text-sm p-3 rounded cursor-pointer transition-colors ${
                    version.id === selectedProposal.id 
                      ? 'bg-purple-200 font-semibold' 
                      : 'bg-white hover:bg-purple-100'
                  }`}
                  onClick={() => handleViewProposal(version)}
                >
                  <span>Versión {version.version}</span>
                  <span className="text-gray-600">{formatDate(version.createdAt)}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {selectedProposal.version && selectedProposal.version > 1 && (
          <Card className="bg-amber-50 border-amber-200">
            <CardHeader>
              <CardTitle className="text-sm">Cambios de esta Version</CardTitle>
            </CardHeader>
            <CardContent>
              {getVersionChanges(selectedProposal).length > 0 ? (
                <div className="space-y-2">
                  {getVersionChanges(selectedProposal).map((change, index) => (
                    <div key={index} className="text-sm p-2 rounded bg-white border border-amber-200">
                      {change}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-600">No se detectaron diferencias con la version anterior.</p>
              )}
            </CardContent>
          </Card>
        )}

        <Card className="bg-slate-50 border-slate-200">
          <CardHeader>
            <CardTitle className="text-sm">Timeline de Auditoria</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
              <div>
                <label className="text-xs text-gray-600">Tipo de evento</label>
                <select
                  value={auditEventFilter}
                  onChange={(e) => setAuditEventFilter(e.target.value as 'all' | 'proposal_created' | 'draft_saved' | 'version_created' | 'proposal_updated' | 'status_changed')}
                  className="w-full mt-1 px-3 py-2 border rounded bg-white"
                >
                  <option value="all">Todos</option>
                  <option value="proposal_created">Creacion</option>
                  <option value="draft_saved">Borrador</option>
                  <option value="version_created">Nueva version</option>
                  <option value="proposal_updated">Edicion</option>
                  <option value="status_changed">Cambio de estado</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-gray-600">Desde</label>
                <Input type="date" value={auditDateFrom} onChange={(e) => setAuditDateFrom(e.target.value)} className="mt-1 bg-white" />
              </div>
              <div>
                <label className="text-xs text-gray-600">Hasta</label>
                <Input type="date" value={auditDateTo} onChange={(e) => setAuditDateTo(e.target.value)} className="mt-1 bg-white" />
              </div>
            </div>

            {isLoadingAudit ? (
              <p className="text-sm text-gray-500">Cargando auditoria...</p>
            ) : filteredAuditLogs.length === 0 ? (
              <p className="text-sm text-gray-500">Sin eventos de auditoria registrados.</p>
            ) : (
              <div className="space-y-2">
                {filteredAuditLogs.map((log) => (
                  <div key={log.id} className="p-3 rounded border bg-white">
                    <p className="text-sm font-medium text-gray-900">{log.description}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {formatDate(new Date(log.created_at))}
                      {log.actor ? ` • ${log.actor}` : ''}
                      {` • ${log.event_type}`}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Proposal Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Información General</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div>
                <p className="text-gray-600">Contrato</p>
                <p className="font-medium text-lg">{selectedProposal.contractYears} años</p>
              </div>
              <div>
                <p className="text-gray-600">GWh Ofrecido</p>
                <p className="font-medium text-lg">{selectedProposal.gwhOffered?.toFixed(2) || 'N/A'} GWh</p>
              </div>
              <div>
                <p className="text-gray-600">Autogeneración</p>
                <p className="font-medium">{selectedProposal.autoGeneration ? 'Sí' : 'No'}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-50 to-cyan-50">
            <CardHeader>
              <CardTitle className="text-sm">Valor Total de la Propuesta</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-bold text-blue-600">
                {formatCurrency(selectedProposal.totalAmount)}
              </p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Edicion Rapida de Propuesta</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-gray-600 text-sm mb-1">Direccion</p>
              <Input value={editAddress} onChange={(e) => setEditAddress(e.target.value)} />
            </div>
            <div>
              <p className="text-gray-600 text-sm mb-1">Anios de Contrato</p>
              <Input type="number" min={1} value={editContractYears} onChange={(e) => setEditContractYears(e.target.value)} />
            </div>
            <div>
              <p className="text-gray-600 text-sm mb-1">GWh Ofrecido</p>
              <Input type="number" step="0.001" value={editGwhOffered} onChange={(e) => setEditGwhOffered(e.target.value)} />
            </div>
            <div>
              <p className="text-gray-600 text-sm mb-1">Monto Total CLP</p>
              <Input type="number" min={0} value={editTotalAmount} onChange={(e) => setEditTotalAmount(e.target.value)} />
            </div>
            <div className="md:col-span-2 flex items-center justify-between border rounded p-3">
              <span className="text-sm text-gray-700">Autogeneracion</span>
              <Button
                type="button"
                variant={editAutoGeneration ? 'default' : 'outline'}
                size="sm"
                onClick={() => setEditAutoGeneration((prev) => !prev)}
              >
                {editAutoGeneration ? 'Si' : 'No'}
              </Button>
            </div>
            <div className="md:col-span-2">
              <Button onClick={handleSaveProposalEdits} className="w-full">
                Guardar Cambios
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* PODs/Branches */}
        {selectedProposal.branches && selectedProposal.branches.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>PODs Incluidos ({selectedProposal.branches.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {selectedProposal.branches.map((branch) => (
                <div key={branch.id} className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold text-lg">{branch.name}</h4>
                    <Badge variant="outline">{branch.gwhBranch?.toFixed(3) || 'N/A'} GWh</Badge>
                  </div>
                  <p className="text-sm text-gray-600 mb-3 flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    {branch.address}
                  </p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600">Precio Tarifa</p>
                      <p className="font-medium">{branch.tariffPrice ? formatCurrency(branch.tariffPrice) : 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Potencia</p>
                      <p className="font-medium">{branch.power} kW</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Troncal</p>
                      <p className="font-medium text-xs">{branch.trunkAddress || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Subestación</p>
                      <p className="font-medium text-xs">{branch.substation || 'N/A'}</p>
                    </div>
                  </div>
                  {branch.savings && (
                    <div className="mt-3 p-2 bg-green-50 border border-green-200 rounded">
                      <p className="text-sm text-green-700 font-semibold">
                        💰 Ahorro Proyectado: {formatCurrency(branch.savings)}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Extra Services */}
        {selectedProposal.extraServices.filter(s => s.selected).length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Servicios Adicionales</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {selectedProposal.extraServices
                  .filter(s => s.selected)
                  .map(service => (
                    <div key={service.id} className="flex items-center justify-between p-3 bg-blue-50 rounded border border-blue-200">
                      <span className="font-medium">
                        {service.icon} {service.name}
                      </span>
                      <span className="font-semibold text-blue-600">{formatCurrency(service.price)}</span>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Estado del Pipeline */}
        <Card className="border-2 border-blue-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-blue-600" />
              Estado del Pipeline de Ventas
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-600 font-medium w-32">Estado Actual:</span>
              {getProposalStatusBadge(selectedProposal.status)}
            </div>
            
            <div>
              <p className="text-sm text-gray-600 font-medium mb-2">Cambiar Estado:</p>
              <div className="flex flex-wrap gap-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handleChangeStatus(selectedProposal, 'internal-review')}
                  className="hover:bg-yellow-50"
                  disabled={selectedProposal.status === 'internal-review'}
                >
                  En Revisión
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handleChangeStatus(selectedProposal, 'sent-to-client')}
                  className="hover:bg-blue-50"
                  disabled={selectedProposal.status === 'sent-to-client'}
                >
                  Enviado al Cliente
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handleChangeStatus(selectedProposal, 'won')}
                  className="hover:bg-green-50"
                  disabled={selectedProposal.status === 'won'}
                >
                  Ganado
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handleChangeStatus(selectedProposal, 'lost')}
                  className="hover:bg-red-50"
                  disabled={selectedProposal.status === 'lost'}
                >
                  Perdido
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <Button
            onClick={() => handleMarkAsAccepted(selectedProposal)}
            className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
            size="lg"
            disabled={selectedProposal.status === 'won'}
          >
            <CheckCircle className="w-5 h-5 mr-2" />
            Marcar como Ganada
          </Button>
          <Button
            onClick={() => handleEditProposal(selectedProposal)}
            className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700"
            size="lg"
          >
            <Edit className="w-5 h-5 mr-2" />
            Editar (Nueva Versión)
          </Button>
          <Button
            variant="outline"
            size="lg"
            onClick={() => onExportProposal(selectedProposal, getVersionChanges(selectedProposal))}
          >
            <Download className="w-5 h-5 mr-2" />
            Exportar PDF
          </Button>
        </div>
      </div>
    );
  }

  // Vista de detalle de cliente
  if (selectedClient) {
    return (
      <div className="p-8 space-y-6">
        {/* Header con botón de volver */}
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={handleBackToList}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver a Clientes
          </Button>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold text-gray-900">{selectedClient.name}</h1>
              {getStatusBadge(selectedClient.status)}
            </div>
            <p className="text-gray-600 mt-1">RUT: {selectedClient.rut}</p>
          </div>
        </div>

        {/* Client Info */}
        <Card>
          <CardHeader>
            <CardTitle>Información del Cliente</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
            <div className="flex items-center gap-3">
              <Mail className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-gray-600">Email</p>
                <p className="font-medium">{selectedClient.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-gray-600">Teléfono</p>
                <p className="font-medium">{selectedClient.phone}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <MapPin className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-gray-600">Dirección</p>
                <p className="font-medium">{selectedClient.address}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <TrendingUp className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-gray-600">Valor Total</p>
                <p className="font-medium">{formatCurrency(selectedClient.totalValue)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Proposals List */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Propuestas Generadas ({getClientProposals(selectedClient.rut).length})</CardTitle>
              <div className="text-sm text-gray-600">
                Cada propuesta representa un PDF único generado
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {getClientProposals(selectedClient.rut).map((proposal) => (
              <div
                key={proposal.id}
                className="p-5 border-2 border-gray-200 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-all"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 cursor-pointer" onClick={() => handleViewProposal(proposal)}>
                    <div className="flex items-center gap-3 mb-3">
                      <FileText className="w-5 h-5 text-blue-600" />
                      <h4 className="font-semibold text-lg">
                        Propuesta #{proposal.id.slice(-6)}
                      </h4>
                      {getProposalStatusBadge(proposal.status)}
                      {proposal.version && proposal.version > 1 && (
                        <Badge className="bg-purple-100 text-purple-800">
                          v{proposal.version}
                        </Badge>
                      )}
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600 text-xs">Fecha</p>
                        <p className="font-medium">{formatDate(proposal.createdAt)}</p>
                      </div>
                      <div>
                        <p className="text-gray-600 text-xs">GWh</p>
                        <p className="font-medium text-purple-600">{proposal.gwhOffered?.toFixed(2) || 'N/A'} GWh</p>
                      </div>
                      <div>
                        <p className="text-gray-600 text-xs">PODs</p>
                        <p className="font-medium">{proposal.branches?.length || 0} puntos</p>
                      </div>
                      <div>
                        <p className="text-gray-600 text-xs">Valor Total</p>
                        <p className="font-medium text-blue-600">{formatCurrency(proposal.totalAmount)}</p>
                      </div>
                    </div>
                    {proposal.branches && proposal.branches.length > 0 && (
                      <div className="mt-3">
                        <p className="text-xs text-gray-600 mb-1">PODs incluidos:</p>
                        <div className="flex flex-wrap gap-2">
                          {proposal.branches.map(branch => (
                            <Badge key={branch.id} variant="outline" className="text-xs">
                              {branch.name} • {branch.gwhBranch?.toFixed(2) || 'N/A'} GWh
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col gap-2 ml-3">
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => handleViewProposal(proposal)}
                      className="hover:bg-blue-100"
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEditProposal(proposal);
                      }}
                      className="hover:bg-orange-100"
                    >
                      <Edit className="w-4 h-4 text-orange-600" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    );
  }

  // Vista principal de lista de clientes
  if (!selectedClient) {
    return (
      <div className="p-4 sm:p-6 lg:p-8 space-y-4 sm:space-y-6 lg:space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-2">
            👥 Gestión de Clientes
          </h1>
          <p className="text-sm sm:text-base lg:text-lg text-gray-600">
            Administra tu cartera de clientes y propuestas
          </p>
        </div>

        {/* Search Bar */}
        <div className="flex justify-center mb-4 sm:mb-6">
          <div className="relative max-w-2xl w-full">
            <Search className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 sm:w-5 sm:h-5" />
            <Input
              type="text"
              placeholder="Buscar por nombre o RUT..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 sm:pl-12 py-4 sm:py-5 lg:py-6 text-sm sm:text-base lg:text-lg shadow-md border-2 border-gray-200 focus:border-blue-500 transition-all"
            />
          </div>
        </div>

        {/* Advanced Filters */}
        <Card className="shadow-sm">
          <CardContent className="py-4 flex flex-col md:flex-row gap-3 md:items-center">
            <div className="flex-1">
              <label className="text-xs text-gray-600">Filtro por estado</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'all' | ProposalStatus)}
                className="w-full mt-1 px-3 py-2 border rounded"
              >
                <option value="all">Todos</option>
                <option value="internal-review">Revision interna</option>
                <option value="sent-to-client">Enviado al cliente</option>
                <option value="accepted">Aceptado</option>
                <option value="won">Ganado</option>
                <option value="lost">Perdido</option>
              </select>
            </div>
            <div className="flex-1">
              <label className="text-xs text-gray-600">Filtro por version</label>
              <select
                value={versionFilter}
                onChange={(e) => setVersionFilter(e.target.value as 'all' | 'latest' | 'with-history')}
                className="w-full mt-1 px-3 py-2 border rounded"
              >
                <option value="all">Todas las versiones</option>
                <option value="latest">Solo version vigente</option>
                <option value="with-history">Solo con historial</option>
              </select>
            </div>
          </CardContent>
        </Card>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 lg:gap-6 mb-4 sm:mb-6 lg:mb-8">
          <Card className="border-l-4 border-l-blue-500 shadow-md hover:shadow-lg transition-shadow">
            <CardHeader className="pb-2 sm:pb-3">
              <CardTitle className="text-xs sm:text-sm text-gray-600 flex items-center gap-2">
                <Building2 className="w-3 h-3 sm:w-4 sm:h-4" />
                Total Clientes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900">{filteredClients.length}</p>
              <p className="text-[10px] sm:text-xs text-gray-600 mt-1">
                {clientsFromProposals.filter(c => c.status === 'active').length} activos
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-500 shadow-md hover:shadow-lg transition-shadow">
            <CardHeader className="pb-2 sm:pb-3">
              <CardTitle className="text-xs sm:text-sm text-gray-600 flex items-center gap-2">
                <TrendingUp className="w-3 h-3 sm:w-4 sm:h-4" />
                Valor Total
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xl sm:text-2xl lg:text-4xl font-bold text-green-600">
                {formatCurrency(clientsFromProposals.reduce((sum, c) => sum + c.totalValue, 0))}
              </p>
              <p className="text-[10px] sm:text-xs text-gray-600 mt-1">en propuestas</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-purple-500 shadow-md hover:shadow-lg transition-shadow">
            <CardHeader className="pb-2 sm:pb-3">
              <CardTitle className="text-xs sm:text-sm text-gray-600 flex items-center gap-2">
                <FileText className="w-3 h-3 sm:w-4 sm:h-4" />
                Propuestas Totales
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl sm:text-3xl lg:text-4xl font-bold text-purple-600">
                {clientsFromProposals.reduce((sum, c) => sum + c.totalProposals, 0)}
              </p>
              <p className="text-[10px] sm:text-xs text-gray-600 mt-1">generadas</p>
            </CardContent>
          </Card>
        </div>

        {/* Clients Table/Cards */}
        <Card className="shadow-lg">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-t-lg py-3 sm:py-4 lg:py-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <CardTitle className="text-base sm:text-lg lg:text-xl flex items-center">Listado de Clientes</CardTitle>
              <Button 
                className="bg-white text-blue-600 hover:bg-blue-50 flex items-center justify-center w-full sm:w-auto"
                size="sm"
              >
                <Plus className="w-4 h-4 mr-2" />
                Nuevo Cliente
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {/* Vista Desktop - Tabla */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b-2 border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Cliente
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Contacto
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Propuestas
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Valor Total
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Estado
                    </th>
                    <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredClients.map((client) => (
                    <tr 
                      key={client.id} 
                      className="hover:bg-blue-50 transition-colors cursor-pointer"
                      onClick={() => setSelectedClient(client)}
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
                            {client.name.charAt(0)}
                          </div>
                          <div>
                            <div className="text-sm font-semibold text-gray-900">{client.name}</div>
                            <div className="text-xs text-gray-500">{client.rut}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Mail className="w-4 h-4" />
                            <span>{client.email}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Phone className="w-4 h-4" />
                            <span>{client.phone}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-blue-600" />
                          <span className="text-sm font-semibold text-gray-900">{client.totalProposals}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-bold text-green-600">
                          {formatCurrency(client.totalValue)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(client.status)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedClient(client);
                          }}
                          className="hover:bg-blue-100 hover:text-blue-600"
                        >
                          <Eye className="w-4 h-4 mr-1" />
                          Ver
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Vista Mobile/Tablet - Cards */}
            <div className="lg:hidden p-3 sm:p-4 space-y-3">
              {filteredClients.map((client) => (
                <Card 
                  key={client.id}
                  className="border-2 hover:border-blue-400 hover:shadow-lg transition-all cursor-pointer"
                  onClick={() => setSelectedClient(client)}
                >
                  <CardContent className="p-3 sm:p-4">
                    <div className="flex items-start gap-3 mb-3">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center text-white font-bold text-lg sm:text-xl flex-shrink-0">
                        {client.name.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-sm sm:text-base text-gray-900 truncate">{client.name}</h3>
                        <p className="text-xs text-gray-500">{client.rut}</p>
                        <div className="mt-1">
                          {getStatusBadge(client.status)}
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-2 text-xs sm:text-sm">
                      <div className="flex items-center gap-2 text-gray-600">
                        <Mail className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                        <span className="truncate">{client.email}</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600">
                        <Phone className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                        <span>{client.phone}</span>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-3 pt-2 mt-2 border-t border-gray-200">
                        <div>
                          <p className="text-[10px] sm:text-xs text-gray-600">Propuestas</p>
                          <p className="font-semibold text-blue-600 text-sm sm:text-base">{client.totalProposals}</p>
                        </div>
                        <div>
                          <p className="text-[10px] sm:text-xs text-gray-600">Valor Total</p>
                          <p className="font-semibold text-green-600 text-xs sm:text-sm">
                            {formatCurrency(client.totalValue)}
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    <Button
                      className="w-full mt-3"
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedClient(client);
                      }}
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      Ver Detalles
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }
}