import React from 'react';
import { useDrop } from 'react-dnd';
import { ProposalCard } from './ProposalCard';
import { SimuproProposal, ProposalStatus } from '../../App';

interface KanbanBoardProps {
  proposals: SimuproProposal[];
  onUpdateStatus: (id: string, status: ProposalStatus) => void;
}

interface KanbanColumnProps {
  title: string;
  status: ProposalStatus;
  proposals: SimuproProposal[];
  count: number;
  color: string;
  onUpdateStatus: (id: string, status: ProposalStatus) => void;
}

function KanbanColumn({ title, status, proposals, count, color, onUpdateStatus }: KanbanColumnProps) {
  const [{ isOver }, drop] = useDrop(() => ({
    accept: 'proposal',
    drop: (item: { id: string }) => {
      onUpdateStatus(item.id, status);
    },
    collect: (monitor) => ({
      isOver: !!monitor.isOver(),
    }),
  }));

  return (
    <div className="flex-1 min-w-[200px] sm:min-w-[240px] lg:min-w-[260px]">
      <div className={`mb-2 sm:mb-3 px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg ${color}`}>
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-xs sm:text-sm text-gray-900">{title}</h3>
          <span className="text-[10px] sm:text-xs font-medium bg-white px-1.5 sm:px-2 py-0.5 rounded-full">
            {count}
          </span>
        </div>
      </div>
      
      <div
        ref={drop}
        className={`space-y-2 min-h-[250px] sm:min-h-[300px] p-2 sm:p-3 rounded-lg transition-colors ${
          isOver ? 'bg-blue-50 border-2 border-dashed border-blue-400' : 'bg-gray-50'
        }`}
      >
        {proposals.map((proposal) => (
          <ProposalCard key={proposal.id} proposal={proposal} />
        ))}
        
        {proposals.length === 0 && (
          <div className="flex items-center justify-center h-24 text-gray-400 text-xs">
            {isOver ? 'Suelta aquí para cambiar estado' : 'No hay propuestas'}
          </div>
        )}
      </div>
    </div>
  );
}

export function KanbanBoard({ proposals, onUpdateStatus }: KanbanBoardProps) {
  const columns: Array<{ title: string; status: ProposalStatus; color: string }> = [
    { 
      title: 'En Revisión Interna', 
      status: 'internal-review', 
      color: 'bg-yellow-100 border border-yellow-300' 
    },
    { 
      title: 'Enviado al Cliente', 
      status: 'sent-to-client', 
      color: 'bg-blue-100 border border-blue-300' 
    },
    { 
      title: 'Ganado', 
      status: 'won', 
      color: 'bg-green-100 border border-green-300' 
    },
    { 
      title: 'Perdido', 
      status: 'lost', 
      color: 'bg-red-100 border border-red-300' 
    },
  ];

  return (
    <div className="flex gap-6 overflow-x-auto pb-4">
      {columns.map((column) => {
        const columnProposals = proposals.filter(p => p.status === column.status);
        return (
          <KanbanColumn
            key={column.status}
            title={column.title}
            status={column.status}
            proposals={columnProposals}
            count={columnProposals.length}
            color={column.color}
            onUpdateStatus={onUpdateStatus}
          />
        );
      })}
    </div>
  );
}