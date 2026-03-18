import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { Checkbox } from '../ui/checkbox';
import { 
  FileText,
  Download,
  Save,
  Plus,
  X,
  Filter,
  BarChart3,
  Table as TableIcon,
  CheckSquare,
  MessageSquare,
  Calendar,
  User,
  Building2,
  DollarSign,
  Zap,
  Eye,
  Trash2,
  ChevronRight,
  Upload,
  CheckCircle,
  Clock,
  AlertCircle,
  Edit
} from 'lucide-react';
import { SimuproProposal } from '../../App';
import { toast } from 'sonner@2.0.3';
import { formatCurrency, formatDate, formatGwh } from '../../utils/formatters';
import { PROPOSAL_STATUS_CONFIG } from '../../utils/constants';

interface Client {
  id: string;
  name: string;
  rut: string;
  contact: string;
  email: string;
  phone: string;
  status: 'active' | 'inactive' | 'potential';
}

interface SavedReport {
  id: string;
  name: string;
  description: string;
  createdAt: Date;
  createdBy: string;
  columns: string[];
  filters: ReportFilters;
}

interface ReportFilters {
  dateFrom?: string;
  dateTo?: string;
  status?: string[];
  minAmount?: number;
  maxAmount?: number;
  clientName?: string;
}

interface SalesforceTicket {
  id: string;
  proposalId: string;
  proposalName: string;
  clientName: string;
  amount: number;
  createdAt: Date;
  status: 'pending' | 'migrated';
  assignedTo: string;
  priority: 'low' | 'medium' | 'high';
  checklist: ChecklistItem[];
  comments: Comment[];
  migratedAt?: Date;
  migratedBy?: string;
}

interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
  completedBy?: string;
  completedAt?: Date;
}

interface Comment {
  id: string;
  text: string;
  author: string;
  createdAt: Date;
}

interface ReportsViewProps {
  proposals: SimuproProposal[];
  clients: Client[];
}

const AVAILABLE_COLUMNS = [
  { id: 'id', label: 'ID Propuesta', category: 'Propuesta' },
  { id: 'clientName', label: 'Cliente', category: 'Cliente' },
  { id: 'rut', label: 'RUT', category: 'Cliente' },
  { id: 'totalAmount', label: 'Monto Total', category: 'Financiero' },
  { id: 'status', label: 'Estado', category: 'Propuesta' },
  { id: 'createdAt', label: 'Fecha Creación', category: 'Propuesta' },
  { id: 'contractYears', label: 'Años Contrato', category: 'Propuesta' },
  { id: 'gwhOffered', label: 'GWh Ofrecidos', category: 'Técnico' },
  { id: 'address', label: 'Dirección', category: 'Cliente' },
  { id: 'extraServices', label: 'Servicios Extra', category: 'Propuesta' },
];

const DEFAULT_CHECKLIST = [
  'Validar datos del cliente en sistema',
  'Revisar monto y condiciones comerciales',
  'Cargar propuesta en Salesforce',
  'Crear oportunidad en pipeline',
  'Asignar ejecutivo comercial',
  'Configurar alertas y seguimiento',
  'Notificar a cliente sobre registro',
  'Archivar documentación en Drive'
];

export function ReportsView({ proposals, clients }: ReportsViewProps) {
  const [activeTab, setActiveTab] = useState<'reports' | 'salesforce'>('reports');
  const [selectedColumns, setSelectedColumns] = useState<string[]>([
    'id', 'clientName', 'totalAmount', 'status', 'createdAt'
  ]);
  const [filters, setFilters] = useState<ReportFilters>({});
  const [savedReports, setSavedReports] = useState<SavedReport[]>([]);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [reportName, setReportName] = useState('');
  const [reportDescription, setReportDescription] = useState('');

  // Salesforce tickets
  const [salesforceTickets, setSalesforceTickets] = useState<SalesforceTicket[]>([
    {
      id: 'SF-001',
      proposalId: 'PROP-2024-001',
      proposalName: 'Propuesta Retail Solutions',
      clientName: 'Retail Solutions SpA',
      amount: 45000000,
      createdAt: new Date('2024-01-15'),
      status: 'pending',
      assignedTo: 'María González',
      priority: 'high',
      checklist: DEFAULT_CHECKLIST.map((text, i) => ({
        id: `check-${i}`,
        text,
        completed: i < 2,
        completedBy: i < 2 ? 'María González' : undefined,
        completedAt: i < 2 ? new Date() : undefined
      })),
      comments: [
        {
          id: 'c1',
          text: 'Cliente requiere inicio urgente, priorizar migración',
          author: 'Carlos Silva',
          createdAt: new Date('2024-01-16')
        }
      ]
    },
    {
      id: 'SF-002',
      proposalId: 'PROP-2024-002',
      proposalName: 'Propuesta Industrial Norte',
      clientName: 'Minera del Norte S.A.',
      amount: 120000000,
      createdAt: new Date('2024-01-18'),
      status: 'migrated',
      assignedTo: 'Juan Pérez',
      priority: 'medium',
      checklist: DEFAULT_CHECKLIST.map((text, i) => ({
        id: `check-${i}`,
        text,
        completed: true,
        completedBy: 'Juan Pérez',
        completedAt: new Date()
      })),
      comments: [],
      migratedAt: new Date('2024-01-20'),
      migratedBy: 'Juan Pérez'
    }
  ]);

  const [selectedTicket, setSelectedTicket] = useState<SalesforceTicket | null>(null);
  const [newComment, setNewComment] = useState('');

  // Filtrar propuestas según filtros
  const filteredProposals = useMemo(() => {
    return proposals.filter(p => {
      if (filters.dateFrom && new Date(p.createdAt) < new Date(filters.dateFrom)) return false;
      if (filters.dateTo && new Date(p.createdAt) > new Date(filters.dateTo)) return false;
      if (filters.status && filters.status.length > 0 && !filters.status.includes(p.status)) return false;
      if (filters.minAmount && p.totalAmount < filters.minAmount) return false;
      if (filters.maxAmount && p.totalAmount > filters.maxAmount) return false;
      if (filters.clientName && !p.clientName.toLowerCase().includes(filters.clientName.toLowerCase())) return false;
      return true;
    });
  }, [proposals, filters]);

  // Toggle columna
  const toggleColumn = (columnId: string) => {
    setSelectedColumns(prev => 
      prev.includes(columnId) 
        ? prev.filter(c => c !== columnId)
        : [...prev, columnId]
    );
  };

  // Exportar a CSV
  const exportToCSV = () => {
    const headers = selectedColumns.map(colId => 
      AVAILABLE_COLUMNS.find(c => c.id === colId)?.label || colId
    );

    const rows = filteredProposals.map(proposal => 
      selectedColumns.map(colId => {
        switch (colId) {
          case 'id':
            return proposal.id;
          case 'clientName':
            return proposal.clientName;
          case 'rut':
            return proposal.rut;
          case 'totalAmount':
            return proposal.totalAmount;
          case 'status':
            return PROPOSAL_STATUS_CONFIG[proposal.status].label;
          case 'createdAt':
            return formatDate(proposal.createdAt);
          case 'contractYears':
            return proposal.contractYears;
          case 'gwhOffered':
            return proposal.gwhOffered || 0;
          case 'address':
            return proposal.address;
          case 'extraServices':
            return proposal.extraServices.filter(s => s.selected).map(s => s.name).join(', ');
          default:
            return '';
        }
      })
    );

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `reporte_simupro_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();

    toast.success('Reporte exportado exitosamente');
  };

  // Guardar reporte
  const handleSaveReport = () => {
    if (!reportName.trim()) {
      toast.error('Por favor ingresa un nombre para el reporte');
      return;
    }

    const newReport: SavedReport = {
      id: `report-${Date.now()}`,
      name: reportName,
      description: reportDescription,
      createdAt: new Date(),
      createdBy: 'Daniela',
      columns: selectedColumns,
      filters
    };

    setSavedReports([...savedReports, newReport]);
    setShowSaveDialog(false);
    setReportName('');
    setReportDescription('');
    toast.success('Reporte guardado exitosamente');
  };

  // Cargar reporte guardado
  const loadReport = (report: SavedReport) => {
    setSelectedColumns(report.columns);
    setFilters(report.filters);
    toast.success(`Reporte "${report.name}" cargado`);
  };

  // Crear nuevo ticket Salesforce
  const createSalesforceTicket = (proposal: SimuproProposal) => {
    const newTicket: SalesforceTicket = {
      id: `SF-${String(salesforceTickets.length + 1).padStart(3, '0')}`,
      proposalId: proposal.id,
      proposalName: `Propuesta ${proposal.clientName}`,
      clientName: proposal.clientName,
      amount: proposal.totalAmount,
      createdAt: new Date(),
      status: 'pending',
      assignedTo: 'Sin asignar',
      priority: 'medium',
      checklist: DEFAULT_CHECKLIST.map((text, i) => ({
        id: `check-${Date.now()}-${i}`,
        text,
        completed: false
      })),
      comments: []
    };

    setSalesforceTickets([newTicket, ...salesforceTickets]);
    toast.success('Ticket de migración creado');
  };

  // Toggle checklist item
  const toggleChecklistItem = (ticketId: string, itemId: string) => {
    setSalesforceTickets(prev => prev.map(ticket => {
      if (ticket.id === ticketId) {
        return {
          ...ticket,
          checklist: ticket.checklist.map(item => {
            if (item.id === itemId) {
              return {
                ...item,
                completed: !item.completed,
                completedBy: !item.completed ? 'Usuario Actual' : undefined,
                completedAt: !item.completed ? new Date() : undefined
              };
            }
            return item;
          })
        };
      }
      return ticket;
    }));
  };

  // Agregar comentario
  const addComment = (ticketId: string) => {
    if (!newComment.trim()) return;

    setSalesforceTickets(prev => prev.map(ticket => {
      if (ticket.id === ticketId) {
        return {
          ...ticket,
          comments: [
            ...ticket.comments,
            {
              id: `comment-${Date.now()}`,
              text: newComment,
              author: 'Usuario Actual',
              createdAt: new Date()
            }
          ]
        };
      }
      return ticket;
    }));

    setNewComment('');
    toast.success('Comentario agregado');
  };

  // Marcar como migrado
  const markAsMigrated = (ticketId: string) => {
    const ticket = salesforceTickets.find(t => t.id === ticketId);
    if (!ticket) return;

    const incompleteTasks = ticket.checklist.filter(item => !item.completed).length;
    if (incompleteTasks > 0) {
      toast.error(`Completa las ${incompleteTasks} tareas pendientes antes de marcar como migrado`);
      return;
    }

    setSalesforceTickets(prev => prev.map(t => {
      if (t.id === ticketId) {
        return {
          ...t,
          status: 'migrated',
          migratedAt: new Date(),
          migratedBy: 'Usuario Actual'
        };
      }
      return t;
    }));

    setSelectedTicket(null);
    toast.success('Propuesta marcada como migrada a Salesforce');
  };

  const pendingTickets = salesforceTickets.filter(t => t.status === 'pending');
  const migratedTickets = salesforceTickets.filter(t => t.status === 'migrated');

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800 border-red-300';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'low': return 'bg-green-100 text-green-800 border-green-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="flex items-center justify-center gap-3 mb-2">
          <BarChart3 className="w-6 h-6 sm:w-8 sm:h-8 text-blue-600" />
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            Reportes e Integración Salesforce
          </h1>
        </div>
        <p className="text-sm sm:text-base text-gray-600">Genera reportes personalizados y gestiona la migración a Salesforce</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200 justify-center">
        <button
          onClick={() => setActiveTab('reports')}
          className={`px-4 sm:px-6 py-2 sm:py-3 font-semibold transition-all flex items-center gap-2 text-sm sm:text-base ${
            activeTab === 'reports'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <FileText className="w-4 h-4 sm:w-5 sm:h-5" />
          Reportes Personalizados
        </button>
        <button
          onClick={() => setActiveTab('salesforce')}
          className={`px-4 sm:px-6 py-2 sm:py-3 font-semibold transition-all flex items-center gap-2 text-sm sm:text-base ${
            activeTab === 'salesforce'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <CheckSquare className="w-4 h-4 sm:w-5 sm:h-5" />
          Migración Salesforce
          {pendingTickets.length > 0 && (
            <Badge className="bg-red-500 text-white">{pendingTickets.length}</Badge>
          )}
        </button>
      </div>

      {/* Tab: Reportes Personalizados */}
      {activeTab === 'reports' && (
        <div className="space-y-6">
          {/* Reportes Guardados */}
          {savedReports.length > 0 && (
            <Card className="border-2 border-blue-200">
              <CardHeader className="bg-gradient-to-r from-blue-50 to-cyan-50">
                <CardTitle className="flex items-center gap-2">
                  <Save className="w-5 h-5 text-blue-600" />
                  Reportes Guardados
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {savedReports.map(report => (
                    <Card key={report.id} className="border border-gray-200 hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-2">
                          <h4 className="font-semibold text-gray-900">{report.name}</h4>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSavedReports(savedReports.filter(r => r.id !== report.id));
                              toast.success('Reporte eliminado');
                            }}
                          >
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </Button>
                        </div>
                        <p className="text-xs text-gray-600 mb-3">{report.description}</p>
                        <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
                          <span>{formatDate(report.createdAt)}</span>
                          <span>Por {report.createdBy}</span>
                        </div>
                        <Button
                          onClick={() => loadReport(report)}
                          size="sm"
                          className="w-full bg-blue-600 hover:bg-blue-700"
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          Cargar Reporte
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Configuración de Columnas y Filtros */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Selección de Columnas */}
            <Card className="lg:col-span-1">
              <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <TableIcon className="w-5 h-5 text-purple-600" />
                  Columnas del Reporte
                </CardTitle>
                <CardDescription>Selecciona las columnas a mostrar</CardDescription>
              </CardHeader>
              <CardContent className="p-4 max-h-[500px] overflow-y-auto">
                {Object.entries(
                  AVAILABLE_COLUMNS.reduce((acc, col) => {
                    if (!acc[col.category]) acc[col.category] = [];
                    acc[col.category].push(col);
                    return acc;
                  }, {} as Record<string, typeof AVAILABLE_COLUMNS>)
                ).map(([category, columns]) => (
                  <div key={category} className="mb-4">
                    <h4 className="font-semibold text-sm text-gray-700 mb-2">{category}</h4>
                    <div className="space-y-2">
                      {columns.map(col => (
                        <div key={col.id} className="flex items-center gap-2">
                          <Checkbox
                            id={col.id}
                            checked={selectedColumns.includes(col.id)}
                            onCheckedChange={() => toggleColumn(col.id)}
                          />
                          <Label htmlFor={col.id} className="text-sm cursor-pointer">
                            {col.label}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Filtros */}
            <Card className="lg:col-span-2">
              <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Filter className="w-5 h-5 text-green-600" />
                  Filtros Avanzados
                </CardTitle>
                <CardDescription>Filtra los datos del reporte</CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Fecha desde */}
                  <div className="space-y-2">
                    <Label htmlFor="dateFrom" className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-blue-600" />
                      Fecha Desde
                    </Label>
                    <Input
                      id="dateFrom"
                      type="date"
                      value={filters.dateFrom || ''}
                      onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
                    />
                  </div>

                  {/* Fecha hasta */}
                  <div className="space-y-2">
                    <Label htmlFor="dateTo" className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-blue-600" />
                      Fecha Hasta
                    </Label>
                    <Input
                      id="dateTo"
                      type="date"
                      value={filters.dateTo || ''}
                      onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
                    />
                  </div>

                  {/* Nombre cliente */}
                  <div className="space-y-2">
                    <Label htmlFor="clientName" className="flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-blue-600" />
                      Nombre Cliente
                    </Label>
                    <Input
                      id="clientName"
                      placeholder="Buscar por cliente..."
                      value={filters.clientName || ''}
                      onChange={(e) => setFilters({ ...filters, clientName: e.target.value })}
                    />
                  </div>

                  {/* Monto mínimo */}
                  <div className="space-y-2">
                    <Label htmlFor="minAmount" className="flex items-center gap-2">
                      <DollarSign className="w-4 h-4 text-green-600" />
                      Monto Mínimo
                    </Label>
                    <Input
                      id="minAmount"
                      type="number"
                      placeholder="0"
                      value={filters.minAmount || ''}
                      onChange={(e) => setFilters({ ...filters, minAmount: Number(e.target.value) })}
                    />
                  </div>

                  {/* Monto máximo */}
                  <div className="space-y-2">
                    <Label htmlFor="maxAmount" className="flex items-center gap-2">
                      <DollarSign className="w-4 h-4 text-green-600" />
                      Monto Máximo
                    </Label>
                    <Input
                      id="maxAmount"
                      type="number"
                      placeholder="Sin límite"
                      value={filters.maxAmount || ''}
                      onChange={(e) => setFilters({ ...filters, maxAmount: Number(e.target.value) })}
                    />
                  </div>

                  {/* Botón limpiar filtros */}
                  <div className="flex items-end">
                    <Button
                      variant="outline"
                      onClick={() => setFilters({})}
                      className="w-full"
                    >
                      <X className="w-4 h-4 mr-2" />
                      Limpiar Filtros
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Acciones y Vista Previa */}
          <Card className="border-2 border-gray-200">
            <CardHeader className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <TableIcon className="w-6 h-6" />
                  Vista Previa del Reporte
                  <Badge className="bg-white text-blue-600 ml-2">
                    {filteredProposals.length} propuestas
                  </Badge>
                </CardTitle>
                <div className="flex gap-2">
                  <Button
                    onClick={() => setShowSaveDialog(true)}
                    className="bg-white text-blue-600 hover:bg-blue-50"
                    size="sm"
                  >
                    <Save className="w-4 h-4 mr-2" />
                    Guardar Reporte
                  </Button>
                  <Button
                    onClick={exportToCSV}
                    className="bg-green-600 hover:bg-green-700"
                    size="sm"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Exportar CSV
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b-2 border-gray-200">
                    <tr>
                      {selectedColumns.map(colId => {
                        const column = AVAILABLE_COLUMNS.find(c => c.id === colId);
                        return (
                          <th key={colId} className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase">
                            {column?.label}
                          </th>
                        );
                      })}
                      <th className="px-4 py-3 text-center text-xs font-semibold text-gray-700 uppercase">
                        Acciones
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filteredProposals.map(proposal => (
                      <tr key={proposal.id} className="hover:bg-gray-50 transition-colors">
                        {selectedColumns.map(colId => (
                          <td key={colId} className="px-4 py-3 text-sm">
                            {colId === 'id' && (
                              <span className="font-mono text-blue-600">{proposal.id}</span>
                            )}
                            {colId === 'clientName' && (
                              <span className="font-semibold">{proposal.clientName}</span>
                            )}
                            {colId === 'rut' && proposal.rut}
                            {colId === 'totalAmount' && (
                              <span className="font-semibold text-green-600">
                                {formatCurrency(proposal.totalAmount)}
                              </span>
                            )}
                            {colId === 'status' && (
                              <Badge className={PROPOSAL_STATUS_CONFIG[proposal.status].className}>
                                {PROPOSAL_STATUS_CONFIG[proposal.status].label}
                              </Badge>
                            )}
                            {colId === 'createdAt' && formatDate(proposal.createdAt)}
                            {colId === 'contractYears' && `${proposal.contractYears} años`}
                            {colId === 'gwhOffered' && formatGwh(proposal.gwhOffered || 0)}
                            {colId === 'address' && proposal.address}
                            {colId === 'extraServices' && (
                              <span className="text-xs">
                                {proposal.extraServices.filter(s => s.selected).length} servicios
                              </span>
                            )}
                          </td>
                        ))}
                        <td className="px-4 py-3 text-center">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => createSalesforceTicket(proposal)}
                            className="text-xs"
                          >
                            <Upload className="w-3 h-3 mr-1" />
                            Crear Ticket SF
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Dialog Guardar Reporte */}
          {showSaveDialog && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
              <Card className="w-full max-w-md">
                <CardHeader>
                  <CardTitle>Guardar Reporte</CardTitle>
                  <CardDescription>Ingresa un nombre y descripción para tu reporte</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="reportName">Nombre del Reporte *</Label>
                    <Input
                      id="reportName"
                      placeholder="Ej: Propuestas Q1 2024"
                      value={reportName}
                      onChange={(e) => setReportName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="reportDescription">Descripción</Label>
                    <Input
                      id="reportDescription"
                      placeholder="Descripción opcional..."
                      value={reportDescription}
                      onChange={(e) => setReportDescription(e.target.value)}
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={() => setShowSaveDialog(false)}
                      className="flex-1"
                    >
                      Cancelar
                    </Button>
                    <Button
                      onClick={handleSaveReport}
                      className="flex-1 bg-blue-600 hover:bg-blue-700"
                    >
                      <Save className="w-4 h-4 mr-2" />
                      Guardar
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      )}

      {/* Tab: Migración Salesforce */}
      {activeTab === 'salesforce' && (
        <div className="space-y-6">
          {/* Botón para eliminar tickets pendientes */}
          {pendingTickets.length > 0 && (
            <div className="flex justify-center">
              <Button
                onClick={() => {
                  setSalesforceTickets(salesforceTickets.filter(t => t.status === 'migrated'));
                  toast.success('Todos los tickets pendientes han sido eliminados');
                }}
                variant="destructive"
                size="lg"
                className="bg-red-600 hover:bg-red-700"
              >
                <Trash2 className="w-5 h-5 mr-2" />
                Eliminar Todos los Tickets Pendientes ({pendingTickets.length})
              </Button>
            </div>
          )}

          {/* Canvas Kanban */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Columna: Pendientes */}
            <Card className="border-2 border-orange-200">
              <CardHeader className="bg-gradient-to-r from-orange-50 to-amber-50">
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock className="w-5 h-5 text-orange-600" />
                    Pendientes Migración Salesforce
                  </div>
                  <Badge className="bg-orange-500 text-white text-lg px-3">
                    {pendingTickets.length}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-3 max-h-[700px] overflow-y-auto">
                {pendingTickets.map(ticket => {
                  const completedTasks = ticket.checklist.filter(item => item.completed).length;
                  const totalTasks = ticket.checklist.length;
                  const progress = (completedTasks / totalTasks) * 100;

                  return (
                    <Card 
                      key={ticket.id}
                      className="border-2 hover:shadow-lg transition-all cursor-pointer"
                      onClick={() => setSelectedTicket(ticket)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-mono text-xs text-gray-500">{ticket.id}</span>
                              <Badge className={getPriorityColor(ticket.priority)}>
                                {ticket.priority}
                              </Badge>
                            </div>
                            <h4 className="font-semibold text-gray-900">{ticket.proposalName}</h4>
                            <p className="text-sm text-gray-600">{ticket.clientName}</p>
                          </div>
                          <ChevronRight className="w-5 h-5 text-gray-400" />
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-xs text-gray-600">
                            <span>Progreso: {completedTasks}/{totalTasks}</span>
                            <span>{progress.toFixed(0)}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-blue-600 h-2 rounded-full transition-all"
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                        </div>

                        <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-200">
                          <div className="flex items-center gap-1 text-xs text-gray-600">
                            <User className="w-3 h-3" />
                            {ticket.assignedTo}
                          </div>
                          <div className="flex items-center gap-1 text-xs text-gray-600">
                            <DollarSign className="w-3 h-3" />
                            {formatCurrency(ticket.amount)}
                          </div>
                        </div>

                        {ticket.comments.length > 0 && (
                          <div className="flex items-center gap-1 text-xs text-blue-600 mt-2">
                            <MessageSquare className="w-3 h-3" />
                            {ticket.comments.length} comentario{ticket.comments.length > 1 ? 's' : ''}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}

                {pendingTickets.length === 0 && (
                  <div className="text-center py-12 text-gray-400">
                    <CheckCircle className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <p className="font-medium">No hay tickets pendientes</p>
                    <p className="text-sm">Todos los tickets han sido migrados</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Columna: Migrados */}
            <Card className="border-2 border-green-200">
              <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50">
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    Migrados a Salesforce
                  </div>
                  <Badge className="bg-green-500 text-white text-lg px-3">
                    {migratedTickets.length}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-3 max-h-[700px] overflow-y-auto">
                {migratedTickets.map(ticket => (
                  <Card 
                    key={ticket.id}
                    className="border-2 border-green-200 hover:shadow-lg transition-all cursor-pointer bg-green-50/30"
                    onClick={() => setSelectedTicket(ticket)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-mono text-xs text-gray-500">{ticket.id}</span>
                            <Badge className="bg-green-100 text-green-800">
                              ✓ Migrado
                            </Badge>
                          </div>
                          <h4 className="font-semibold text-gray-900">{ticket.proposalName}</h4>
                          <p className="text-sm text-gray-600">{ticket.clientName}</p>
                        </div>
                        <ChevronRight className="w-5 h-5 text-gray-400" />
                      </div>

                      <div className="space-y-1 text-xs text-gray-600">
                        <div className="flex items-center gap-1">
                          <CheckCircle className="w-3 h-3 text-green-600" />
                          Migrado el {ticket.migratedAt ? formatDate(ticket.migratedAt) : ''}
                        </div>
                        <div className="flex items-center gap-1">
                          <User className="w-3 h-3" />
                          Por {ticket.migratedBy}
                        </div>
                      </div>

                      <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-200">
                        <div className="flex items-center gap-1 text-xs text-gray-600">
                          <DollarSign className="w-3 h-3" />
                          {formatCurrency(ticket.amount)}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}

                {migratedTickets.length === 0 && (
                  <div className="text-center py-12 text-gray-400">
                    <AlertCircle className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <p className="font-medium">No hay tickets migrados</p>
                    <p className="text-sm">Los tickets completados aparecerán aquí</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Panel de Detalle de Ticket */}
          {selectedTicket && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
              <Card className="w-full max-w-3xl max-h-[90vh] overflow-y-auto">
                <CardHeader className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white sticky top-0 z-10">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        {selectedTicket.status === 'pending' ? (
                          <Clock className="w-6 h-6" />
                        ) : (
                          <CheckCircle className="w-6 h-6" />
                        )}
                        {selectedTicket.proposalName}
                      </CardTitle>
                      <CardDescription className="text-blue-100">
                        {selectedTicket.id} • {selectedTicket.clientName}
                      </CardDescription>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedTicket(null)}
                      className="text-white hover:bg-white/20"
                    >
                      <X className="w-5 h-5" />
                    </Button>
                  </div>
                </CardHeader>

                <CardContent className="p-6 space-y-6">
                  {/* Información General */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-xs text-gray-500 uppercase">Monto</Label>
                      <p className="font-bold text-lg text-green-600">
                        {formatCurrency(selectedTicket.amount)}
                      </p>
                    </div>
                    <div>
                      <Label className="text-xs text-gray-500 uppercase">Asignado a</Label>
                      <p className="font-semibold">{selectedTicket.assignedTo}</p>
                    </div>
                    <div>
                      <Label className="text-xs text-gray-500 uppercase">Prioridad</Label>
                      <Badge className={getPriorityColor(selectedTicket.priority)}>
                        {selectedTicket.priority}
                      </Badge>
                    </div>
                    <div>
                      <Label className="text-xs text-gray-500 uppercase">Fecha Creación</Label>
                      <p className="font-semibold">{formatDate(selectedTicket.createdAt)}</p>
                    </div>
                  </div>

                  {/* Checklist */}
                  <div>
                    <h4 className="font-bold text-lg mb-3 flex items-center gap-2">
                      <CheckSquare className="w-5 h-5 text-blue-600" />
                      Checklist de Migración
                      <span className="text-sm text-gray-600">
                        ({selectedTicket.checklist.filter(i => i.completed).length}/{selectedTicket.checklist.length})
                      </span>
                    </h4>
                    <div className="space-y-2">
                      {selectedTicket.checklist.map(item => (
                        <div 
                          key={item.id}
                          className={`flex items-start gap-3 p-3 rounded-lg border-2 transition-all ${
                            item.completed 
                              ? 'bg-green-50 border-green-200' 
                              : 'bg-white border-gray-200 hover:border-blue-300'
                          }`}
                        >
                          <Checkbox
                            id={item.id}
                            checked={item.completed}
                            onCheckedChange={() => toggleChecklistItem(selectedTicket.id, item.id)}
                            disabled={selectedTicket.status === 'migrated'}
                          />
                          <div className="flex-1">
                            <Label 
                              htmlFor={item.id}
                              className={`cursor-pointer ${item.completed ? 'line-through text-gray-500' : 'text-gray-900'}`}
                            >
                              {item.text}
                            </Label>
                            {item.completed && item.completedBy && (
                              <p className="text-xs text-gray-500 mt-1">
                                ✓ Completado por {item.completedBy}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Comentarios */}
                  <div>
                    <h4 className="font-bold text-lg mb-3 flex items-center gap-2">
                      <MessageSquare className="w-5 h-5 text-purple-600" />
                      Comentarios y Notas
                    </h4>
                    <div className="space-y-3 mb-4">
                      {selectedTicket.comments.map(comment => (
                        <div key={comment.id} className="bg-gray-50 p-3 rounded-lg border border-gray-200">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-semibold text-sm">{comment.author}</span>
                            <span className="text-xs text-gray-500">{formatDate(comment.createdAt)}</span>
                          </div>
                          <p className="text-sm text-gray-700">{comment.text}</p>
                        </div>
                      ))}
                    </div>

                    {selectedTicket.status === 'pending' && (
                      <div className="flex gap-2">
                        <Input
                          placeholder="Agregar comentario..."
                          value={newComment}
                          onChange={(e) => setNewComment(e.target.value)}
                          onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                              addComment(selectedTicket.id);
                            }
                          }}
                        />
                        <Button onClick={() => addComment(selectedTicket.id)}>
                          <Plus className="w-4 h-4" />
                        </Button>
                      </div>
                    )}
                  </div>

                  {/* Acciones */}
                  {selectedTicket.status === 'pending' && (
                    <div className="flex gap-3 pt-4 border-t-2 border-gray-200">
                      <Button
                        variant="outline"
                        onClick={() => setSelectedTicket(null)}
                        className="flex-1"
                      >
                        Cerrar
                      </Button>
                      <Button
                        onClick={() => markAsMigrated(selectedTicket.id)}
                        className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                      >
                        <CheckCircle className="w-5 h-5 mr-2" />
                        Marcar como Migrado
                      </Button>
                    </div>
                  )}

                  {selectedTicket.status === 'migrated' && (
                    <div className="bg-green-50 border-2 border-green-300 rounded-lg p-4 text-center">
                      <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-2" />
                      <p className="font-bold text-green-800">Propuesta Migrada a Salesforce</p>
                      <p className="text-sm text-green-700">
                        Migrado el {selectedTicket.migratedAt ? formatDate(selectedTicket.migratedAt) : ''} por {selectedTicket.migratedBy}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      )}
    </div>
  );
}