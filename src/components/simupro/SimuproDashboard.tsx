import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { SimuproProposal, ProposalStatus } from '../../App';
import { Plus, FileText, DollarSign, TrendingUp, CheckCircle, Zap, Building2 } from 'lucide-react';
import { KanbanBoard } from './KanbanBoard';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import enelLogo from 'figma:asset/d9061d8b1a02766f69b602a3626acd533c2bacc2.png';
import { formatCurrency, formatGwh, truncateText } from '../../utils/formatters';

interface SimuproDashboardProps {
  proposals: SimuproProposal[];
  onNavigate: (view: 'new-proposal') => void;
  onUpdateStatus: (id: string, status: ProposalStatus) => void;
}

export function SimuproDashboard({ proposals, onNavigate, onUpdateStatus }: SimuproDashboardProps) {
  // Calcular métricas
  const totalProposals = proposals.filter(p => !p.isDraft).length;
  const totalPipeline = proposals
    .filter(p => !p.isDraft)
    .reduce((sum, p) => sum + p.totalAmount, 0);
  
  const acceptedProposals = proposals.filter(p => p.status === 'accepted' || p.status === 'won').length;
  const closureRate = totalProposals > 0 ? (acceptedProposals / totalProposals) * 100 : 0;
  
  const pendingActions = proposals.filter(
    p => p.status === 'internal-review' || p.status === 'sent-to-client'
  ).length;

  // Nuevas métricas de GWh
  const totalGwhOffered = proposals
    .filter(p => !p.isDraft)
    .reduce((sum, p) => sum + (p.gwhOffered || 0), 0);
  
  const totalGwhAwarded = proposals
    .filter(p => p.status === 'accepted' || p.status === 'won')
    .reduce((sum, p) => sum + (p.gwhOffered || 0), 0);

  // Contar empresas únicas
  const uniqueCompanies = new Set(proposals.filter(p => !p.isDraft).map(p => p.clientName)).size;

  // Datos para el gráfico de GWh
  const gwhChartData = proposals
    .filter(p => !p.isDraft)
    .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
    .slice(-6) // Últimas 6 propuestas
    .map(p => ({
      name: `#${p.id.slice(-4)}`,
      cliente: truncateText(p.clientName, 15),
      'GWh Ofrecidos': parseFloat((p.gwhOffered || 0).toFixed(2)),
      'Estado': p.status === 'accepted' || p.status === 'won' ? 'Ganado' : 'En Proceso',
      fill: p.status === 'accepted' || p.status === 'won' ? '#10b981' : '#3b82f6'
    }));

  // Datos para gráfico de pipeline mensual
  const monthlyData = proposals
    .filter(p => !p.isDraft)
    .reduce((acc, p) => {
      const month = new Intl.DateTimeFormat('es', { month: 'short' }).format(p.createdAt);
      const existing = acc.find(item => item.month === month);
      if (existing) {
        existing.gwh += p.gwhOffered || 0;
        existing.propuestas += 1;
      } else {
        acc.push({
          month,
          gwh: p.gwhOffered || 0,
          propuestas: 1
        });
      }
      return acc;
    }, [] as Array<{ month: string; gwh: number; propuestas: number }>);

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-4 sm:space-y-6 lg:space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Dashboard CRM</h1>
          <p className="text-sm sm:text-base text-gray-600 mt-1">Gestión de propuestas y pipeline de ventas</p>
        </div>
        <Button 
          onClick={() => onNavigate('new-proposal')}
          className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 shadow-lg w-full sm:w-auto"
          size="lg"
        >
          <Plus className="w-5 h-5 mr-2" />
          Nueva Propuesta
        </Button>
      </div>

      {/* Gráficos lado a lado */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mb-4 sm:mb-6 lg:mb-8">
        {/* Gráfico de GWh por Propuesta */}
        <Card className="border-2 border-blue-200 overflow-hidden">
          <CardHeader className="bg-gradient-to-r from-blue-50 to-cyan-50 p-3 sm:p-4">
            <CardTitle className="flex items-center gap-2 text-sm sm:text-base">
              <Zap className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
              GWh por Propuesta (Últimas 6)
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 lg:p-6">
            <ResponsiveContainer width="100%" height={200} className="sm:hidden">
              <BarChart data={gwhChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip 
                  contentStyle={{ fontSize: '11px' }}
                  formatter={(value, name) => {
                    if (name === 'GWh Ofrecidos') return [value, 'GWh'];
                    return [value, name];
                  }}
                  labelFormatter={(label) => {
                    const item = gwhChartData.find(d => d.name === label);
                    return item ? `${item.name} - ${item.cliente}` : label;
                  }}
                />
                <Bar dataKey="GWh Ofrecidos" fill="#3b82f6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
            <ResponsiveContainer width="100%" height={250} className="hidden sm:block">
              <BarChart data={gwhChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip 
                  contentStyle={{ fontSize: '12px' }}
                  formatter={(value, name) => {
                    if (name === 'GWh Ofrecidos') return [value, 'GWh'];
                    return [value, name];
                  }}
                  labelFormatter={(label) => {
                    const item = gwhChartData.find(d => d.name === label);
                    return item ? `${item.name} - ${item.cliente}` : label;
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="GWh Ofrecidos" fill="#3b82f6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Gráfico de Pipeline Mensual */}
        <Card className="border-2 border-purple-200 overflow-hidden">
          <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50 p-3 sm:p-4">
            <CardTitle className="flex items-center gap-2 text-sm sm:text-base">
              <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-purple-600" />
              Pipeline Mensual
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 sm:p-4 lg:p-6">
            <ResponsiveContainer width="100%" height={200} className="sm:hidden">
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                <YAxis yAxisId="left" tick={{ fontSize: 10 }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10 }} />
                <Tooltip contentStyle={{ fontSize: '11px' }} />
                <Line yAxisId="left" type="monotone" dataKey="gwh" stroke="#8b5cf6" strokeWidth={2} name="GWh" />
                <Line yAxisId="right" type="monotone" dataKey="propuestas" stroke="#ec4899" strokeWidth={2} name="Propuestas" />
              </LineChart>
            </ResponsiveContainer>
            <ResponsiveContainer width="100%" height={250} className="hidden sm:block">
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis yAxisId="left" tick={{ fontSize: 12 }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12 }} />
                <Tooltip contentStyle={{ fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line yAxisId="left" type="monotone" dataKey="gwh" stroke="#8b5cf6" strokeWidth={2} name="GWh" />
                <Line yAxisId="right" type="monotone" dataKey="propuestas" stroke="#ec4899" strokeWidth={2} name="Propuestas" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-3 lg:gap-4">
        {/* Total Propuestas */}
        <Card className="border-l-4 border-l-blue-500 hover:shadow-lg transition-shadow">
          <CardContent className="p-3 sm:p-4">
            <div className="text-center">
              <FileText className="w-6 h-6 sm:w-8 sm:h-8 text-blue-500 opacity-50 mx-auto mb-1 sm:mb-2" />
              <p className="text-[10px] sm:text-xs text-gray-600 mb-1">Total Propuestas</p>
              <p className="text-lg sm:text-xl lg:text-2xl font-bold text-blue-600">{totalProposals}</p>
            </div>
          </CardContent>
        </Card>

        {/* Valor Pipeline */}
        <Card className="border-l-4 border-l-green-500 hover:shadow-lg transition-shadow">
          <CardContent className="p-3 sm:p-4">
            <div className="text-center">
              <DollarSign className="w-6 h-6 sm:w-8 sm:h-8 text-green-500 opacity-50 mx-auto mb-1 sm:mb-2" />
              <p className="text-[10px] sm:text-xs text-gray-600 mb-1">Valor Pipeline</p>
              <p className="text-xs sm:text-sm lg:text-lg font-bold text-green-600 leading-tight">
                {formatCurrency(totalPipeline).replace(/\s/g, '')}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Tasa de Cierre */}
        <Card className="border-l-4 border-l-purple-500 hover:shadow-lg transition-shadow">
          <CardContent className="p-3 sm:p-4">
            <div className="text-center">
              <CheckCircle className="w-6 h-6 sm:w-8 sm:h-8 text-purple-500 opacity-50 mx-auto mb-1 sm:mb-2" />
              <p className="text-[10px] sm:text-xs text-gray-600 mb-1">Tasa de Cierre</p>
              <p className="text-lg sm:text-xl lg:text-2xl font-bold text-purple-600">{closureRate.toFixed(0)}%</p>
            </div>
          </CardContent>
        </Card>

        {/* GWh Ofrecidos */}
        <Card className="border-l-4 border-l-cyan-500 hover:shadow-lg transition-shadow">
          <CardContent className="p-3 sm:p-4">
            <div className="text-center">
              <Zap className="w-6 h-6 sm:w-8 sm:h-8 text-cyan-500 opacity-50 mx-auto mb-1 sm:mb-2" />
              <p className="text-[10px] sm:text-xs text-gray-600 mb-1">GWh Ofrecidos</p>
              <p className="text-lg sm:text-xl lg:text-2xl font-bold text-cyan-600">{formatGwh(totalGwhOffered)}</p>
            </div>
          </CardContent>
        </Card>

        {/* GWh Adjudicados */}
        <Card className="border-l-4 border-l-emerald-500 hover:shadow-lg transition-shadow">
          <CardContent className="p-3 sm:p-4">
            <div className="text-center">
              <TrendingUp className="w-6 h-6 sm:w-8 sm:h-8 text-emerald-500 opacity-50 mx-auto mb-1 sm:mb-2" />
              <p className="text-[10px] sm:text-xs text-gray-600 mb-1">GWh Adjudicados</p>
              <p className="text-lg sm:text-xl lg:text-2xl font-bold text-emerald-600">{formatGwh(totalGwhAwarded)}</p>
            </div>
          </CardContent>
        </Card>

        {/* Empresas Únicas */}
        <Card className="border-l-4 border-l-orange-500 hover:shadow-lg transition-shadow">
          <CardContent className="p-3 sm:p-4">
            <div className="text-center">
              <Building2 className="w-6 h-6 sm:w-8 sm:h-8 text-orange-500 opacity-50 mx-auto mb-1 sm:mb-2" />
              <p className="text-[10px] sm:text-xs text-gray-600 mb-1">Empresas Únicas</p>
              <p className="text-lg sm:text-xl lg:text-2xl font-bold text-orange-600">{uniqueCompanies}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pipeline de Ventas (Kanban) - Tamaño ajustado */}
      <Card className="border-2 border-blue-200 shadow-lg overflow-hidden">
        <CardHeader className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-t-lg">
          <div className="text-center">
            <CardTitle className="flex items-center justify-center gap-3 text-xl">
              <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
              Pipeline de Ventas
            </CardTitle>
            <p className="text-blue-50 text-sm mt-1">Gestiona el estado de tus propuestas con drag & drop</p>
          </div>
        </CardHeader>
        <CardContent className="p-4 pipeline-container">
          <KanbanBoard 
            proposals={proposals.filter(p => !p.isDraft)} 
            onUpdateStatus={onUpdateStatus}
          />
        </CardContent>
      </Card>
    </div>
  );
}