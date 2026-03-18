import React from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { FileText, TrendingUp, Clock, CheckCircle, AlertCircle, LogOut, Zap, Plus } from 'lucide-react';
import { Proposal } from '../App';

interface DashboardProps {
  proposals: Proposal[];
  onNavigate: (view: 'dashboard' | 'new-proposal' | 'proposals') => void;
  onLogout: () => void;
}

export function Dashboard({ proposals, onNavigate, onLogout }: DashboardProps) {
  const stats = {
    total: proposals.length,
    pending: proposals.filter(p => p.status === 'pending').length,
    inReview: proposals.filter(p => p.status === 'in-review').length,
    approved: proposals.filter(p => p.status === 'approved').length,
    totalSavings: proposals.reduce((sum, p) => sum + (p.estimatedSavings || 0), 0)
  };

  const recentProposals = proposals.slice(0, 5);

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
                <p className="text-xs text-gray-500">Portal de Propuestas</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button
                onClick={() => onNavigate('new-proposal')}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Nueva Propuesta
              </Button>
              <Button variant="outline" onClick={onLogout}>
                <LogOut className="w-4 h-4 mr-2" />
                Cerrar Sesión
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900">Panel de Control</h2>
          <p className="text-gray-600 mt-1">Gestiona tus propuestas comerciales para clientes libres</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Propuestas</CardTitle>
              <FileText className="h-4 w-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
              <p className="text-xs text-gray-600 mt-1">Propuestas creadas</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">En Revisión</CardTitle>
              <Clock className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{stats.inReview + stats.pending}</div>
              <p className="text-xs text-gray-600 mt-1">Pendientes de aprobación</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Aprobadas</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats.approved}</div>
              <p className="text-xs text-gray-600 mt-1">Propuestas aceptadas</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Ahorro Estimado</CardTitle>
              <TrendingUp className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">€{stats.totalSavings.toLocaleString()}</div>
              <p className="text-xs text-gray-600 mt-1">Ahorro total anual</p>
            </CardContent>
          </Card>
        </div>

        {/* Recent Proposals */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Propuestas Recientes</CardTitle>
                <CardDescription>Últimas propuestas creadas en el sistema</CardDescription>
              </div>
              <Button variant="outline" onClick={() => onNavigate('proposals')}>
                Ver Todas
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentProposals.length === 0 ? (
                <div className="text-center py-12">
                  <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No hay propuestas</h3>
                  <p className="text-gray-600 mb-4">Comienza creando tu primera propuesta comercial</p>
                  <Button onClick={() => onNavigate('new-proposal')} className="bg-green-600 hover:bg-green-700">
                    <Plus className="w-4 h-4 mr-2" />
                    Nueva Propuesta
                  </Button>
                </div>
              ) : (
                recentProposals.map((proposal) => (
                  <div
                    key={proposal.id}
                    className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <h4 className="font-medium text-gray-900">{proposal.companyName}</h4>
                        <StatusBadge status={proposal.status} />
                      </div>
                      <div className="flex items-center gap-4 mt-1 text-sm text-gray-600">
                        <span>{proposal.contactName}</span>
                        <span>•</span>
                        <span>{proposal.estimatedConsumption} kWh/año</span>
                        {proposal.estimatedSavings && (
                          <>
                            <span>•</span>
                            <span className="text-green-600 font-medium">
                              Ahorro: €{proposal.estimatedSavings.toLocaleString()}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="text-sm text-gray-500">
                      {proposal.createdAt.toLocaleDateString()}
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </main>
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