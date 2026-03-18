'use client';

import { useState, useEffect } from 'react';
import { 
  FileText, 
  DollarSign, 
  TrendingUp, 
  Zap,
  Plus,
} from 'lucide-react';
import { MetricCard } from '@/components/dashboard/MetricCard';
import { ProposalCard } from '@/components/dashboard/ProposalCard';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardBody } from '@/components/ui/Card';
import { ProposalStatus } from '@/types';

/**
 * DashboardPage - View
 * 
 * Main dashboard view with KPI metrics and recent proposals
 * Layout: Metrics grid + Recent proposals list
 * Features: Real-time data, responsive grid
 */
export default function DashboardPage() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate data loading
    setTimeout(() => setIsLoading(false), 1000);
  }, []);

  // Mock data - Replace with real API calls
  const metrics = [
    {
      title: 'Total Propuestas',
      value: '127',
      subtitle: 'En el pipeline',
      icon: FileText,
      trend: { value: 12, isPositive: true },
      variant: 'primary' as const,
    },
    {
      title: 'Pipeline Total',
      value: '$45.2M',
      subtitle: 'Valor estimado',
      icon: DollarSign,
      trend: { value: 8, isPositive: true },
      variant: 'success' as const,
    },
    {
      title: 'Tasa de Cierre',
      value: '32%',
      subtitle: 'Últimos 3 meses',
      icon: TrendingUp,
      trend: { value: 5, isPositive: true },
      variant: 'warning' as const,
    },
    {
      title: 'GWh Ofrecidos',
      value: '1,234',
      subtitle: 'Total acumulado',
      icon: Zap,
      trend: { value: 15, isPositive: true },
      variant: 'default' as const,
    },
  ];

  const recentProposals = [
    {
      proposal_id: '1',
      client_name: 'Empresa ABC S.A.',
      total_amount: 2500000,
      gwh_offered: 125.5,
      status: ProposalStatus.NEGOTIATION,
      created_at: new Date('2024-01-25'),
    },
    {
      proposal_id: '2',
      client_name: 'Industrias XYZ Ltda.',
      total_amount: 1800000,
      gwh_offered: 89.3,
      status: ProposalStatus.PROPOSAL,
      created_at: new Date('2024-01-24'),
    },
    {
      proposal_id: '3',
      client_name: 'Minera Los Andes',
      total_amount: 3200000,
      gwh_offered: 156.2,
      status: ProposalStatus.QUALIFIED,
      created_at: new Date('2024-01-23'),
    },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent mx-auto mb-4" />
          <p className="text-gray-600">Cargando dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Dashboard
          </h1>
          <p className="text-gray-600">
            Resumen general de propuestas y métricas
          </p>
        </div>

        <Button
          variant="primary"
          size="lg"
          leftIcon={<Plus className="w-5 h-5" />}
          onClick={() => window.location.href = '/dashboard/proposals/new'}
        >
          Nueva Propuesta
        </Button>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric, index) => (
          <MetricCard key={index} {...metric} />
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pipeline Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Pipeline por Estado</CardTitle>
          </CardHeader>
          <CardBody>
            <div className="h-64 flex items-center justify-center text-gray-500">
              Gráfico de pipeline (Integrar Recharts)
            </div>
          </CardBody>
        </Card>

        {/* GWh Chart */}
        <Card>
          <CardHeader>
            <CardTitle>GWh Mensuales</CardTitle>
          </CardHeader>
          <CardBody>
            <div className="h-64 flex items-center justify-center text-gray-500">
              Gráfico de GWh (Integrar Recharts)
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Recent Proposals */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">
            Propuestas Recientes
          </h2>
          <Button
            variant="ghost"
            onClick={() => window.location.href = '/dashboard/proposals'}
          >
            Ver todas
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {recentProposals.map((proposal) => (
            <ProposalCard
              key={proposal.proposal_id}
              {...proposal}
              onView={(id) => window.location.href = `/dashboard/proposals/${id}`}
              onEdit={(id) => window.location.href = `/dashboard/proposals/${id}/edit`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}