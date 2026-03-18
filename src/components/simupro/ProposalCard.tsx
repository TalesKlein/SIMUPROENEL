import React from 'react';
import { useDrag } from 'react-dnd';
import { Card, CardContent } from '../ui/card';
import { SimuproProposal } from '../../App';
import { Building2, Calendar, DollarSign } from 'lucide-react';

interface ProposalCardProps {
  proposal: SimuproProposal;
}

export function ProposalCard({ proposal }: ProposalCardProps) {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: 'proposal',
    item: { id: proposal.id },
    collect: (monitor) => ({
      isDragging: !!monitor.isDragging(),
    }),
  }));

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('es-CL', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(date);
  };

  return (
    <div
      ref={drag}
      className="bg-white p-3 sm:p-4 rounded-lg border-2 border-gray-200 cursor-move hover:shadow-md transition-all"
      style={{ opacity: isDragging ? 0.5 : 1 }}
    >
      <div className="flex items-start justify-between mb-2">
        <h4 className="font-semibold text-xs sm:text-sm lg:text-base text-gray-900 flex-1 line-clamp-2">
          {proposal.clientName}
        </h4>
        <span className="text-[10px] sm:text-xs text-gray-500 ml-2">#{proposal.id.slice(-4)}</span>
      </div>
      
      <div className="space-y-1 sm:space-y-2 text-xs sm:text-sm">
        <div className="flex items-center justify-between">
          <span className="text-gray-600">Monto:</span>
          <span className="font-semibold text-green-600 text-[10px] sm:text-xs lg:text-sm">
            {new Intl.NumberFormat('es-CL', {
              style: 'currency',
              currency: 'CLP',
              minimumFractionDigits: 0,
            }).format(proposal.totalAmount)}
          </span>
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-gray-600">Contrato:</span>
          <span className="font-medium">{proposal.contractYears} años</span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-gray-600">GWh:</span>
          <span className="font-medium text-blue-600">{(proposal.gwhOffered || 0).toFixed(2)}</span>
        </div>
        
        <div className="pt-1 sm:pt-2 border-t border-gray-100 text-[10px] sm:text-xs text-gray-500">
          {new Date(proposal.createdAt).toLocaleDateString('es-CL')}
        </div>
      </div>
    </div>
  );
}