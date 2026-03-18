'use client';

import { Calendar, DollarSign, FileText, MoreVertical } from 'lucide-react';
import { Card, CardBody } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { formatCurrency, formatDate } from '@/lib/utils';
import { ProposalStatus } from '@/types';

interface ProposalCardProps {
  proposal_id: string;
  client_name: string;
  total_amount: number;
  gwh_offered: number;
  status: ProposalStatus;
  created_at: Date | string;
  onEdit?: (id: string) => void;
  onView?: (id: string) => void;
}

const statusConfig = {
  [ProposalStatus.LEAD]: { label: 'Lead', variant: 'neutral' as const },
  [ProposalStatus.QUALIFIED]: { label: 'Calificado', variant: 'primary' as const },
  [ProposalStatus.PROPOSAL]: { label: 'Propuesta', variant: 'warning' as const },
  [ProposalStatus.NEGOTIATION]: { label: 'Negociación', variant: 'warning' as const },
  [ProposalStatus.AWARDED]: { label: 'Ganado', variant: 'success' as const },
  [ProposalStatus.LOST]: { label: 'Perdido', variant: 'error' as const },
};

/**
 * ProposalCard - Component
 * 
 * Proposal item card for dashboard and list views
 * Features: Status badge, actions menu, formatted data
 * Used in: Dashboard pipeline, Proposals list
 */
export function ProposalCard({
  proposal_id,
  client_name,
  total_amount,
  gwh_offered,
  status,
  created_at,
  onEdit,
  onView,
}: ProposalCardProps) {
  const statusInfo = statusConfig[status];

  return (
    <Card className="group cursor-pointer hover:shadow-md transition-all duration-200">
      <CardBody>
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900 mb-1 group-hover:text-blue-600 transition-colors">
              {client_name}
            </h3>
            <Badge variant={statusInfo.variant}>
              {statusInfo.label}
            </Badge>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              // Open menu
            }}
            className="p-1 hover:bg-gray-100 rounded transition-colors opacity-0 group-hover:opacity-100"
          >
            <MoreVertical className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <DollarSign className="w-4 h-4" />
            <span className="font-medium text-gray-900">
              {formatCurrency(total_amount)}
            </span>
          </div>

          <div className="flex items-center gap-2 text-sm text-gray-600">
            <FileText className="w-4 h-4" />
            <span>{gwh_offered.toFixed(2)} GWh ofrecidos</span>
          </div>

          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Calendar className="w-4 h-4" />
            <span>{formatDate(created_at)}</span>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-gray-200 flex gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onView?.(proposal_id);
            }}
            className="flex-1 px-3 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
          >
            Ver Detalles
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit?.(proposal_id);
            }}
            className="flex-1 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            Editar
          </button>
        </div>
      </CardBody>
    </Card>
  );
}