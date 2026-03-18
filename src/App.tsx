import React, { useState, useEffect } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { Toaster } from './components/ui/sonner';
import { SimuproLogin } from './components/simupro/SimuproLogin';
import { SimuproLayout } from './components/simupro/SimuproLayout';
import { SimuproDashboard } from './components/simupro/SimuproDashboard';
import { NewProposalForm } from './components/simupro/NewProposalForm';
import { ClientsView } from './components/simupro/ClientsView';
import { SettingsView } from './components/simupro/SettingsView';
import { PricingView, PricingData, ProposalPricing } from './components/simupro/PricingView';
import { ReportsView } from './components/simupro/ReportsView';
import { toast } from 'sonner';
import { Zap } from 'lucide-react';
import { createPhpProposal, createPhpProposalVersion, fetchPhpProposals, updatePhpProposal, updatePhpProposalStatus } from './utils/phpApi';

// Tipos para SIMUPRO
export type ProposalStatus = 'internal-review' | 'sent-to-client' | 'accepted' | 'lost' | 'won';

export type ExtraService = {
  id: string;
  name: string;
  icon: string;
  price: number;
  selected: boolean;
};

export type SimuproProposal = {
  id: string;
  clientName: string;
  rut: string;
  address: string;
  contractYears: number;
  autoGeneration: boolean;
  extraServices: ExtraService[];
  totalAmount: number;
  status: ProposalStatus;
  createdAt: Date;
  isDraft: boolean;
  gwhOffered?: number;
  branches?: BranchData[];
  version?: number;
  previousVersionId?: string;
  updatedBy?: string;
  updatedAt?: Date;
};

export type BranchData = {
  id: string;
  name: string;
  address: string;
  basePrice: string;
  trunkPrice: string;
  power: string;
  trunkAddress?: string;
  substation?: string;
  currentConsumption?: number;
  proposedConsumption?: number;
  savings?: number;
  intervalCurveFile?: File;
  gwhBranch?: number;
  tariffPrice?: number;
};

// Datos de ejemplo para modo demo
const MOCK_PROPOSALS: SimuproProposal[] = [
  {
    id: '1',
    clientName: 'Empresa Demo S.A.',
    rut: '76.123.456-7',
    address: 'Av. Providencia 1234, Santiago',
    contractYears: 3,
    autoGeneration: false,
    extraServices: [],
    totalAmount: 15000000,
    status: 'sent-to-client',
    createdAt: new Date('2026-01-15'),
    isDraft: false,
    gwhOffered: 12.5,
    branches: [
      {
        id: 'b1',
        name: 'Sucursal Principal',
        address: 'Av. Providencia 1234',
        basePrice: '120.50',
        trunkPrice: '118.30',
        power: '500 kW',
        trunkAddress: 'Troncal Central - Av. Providencia',
        substation: 'SE Providencia 220kV',
        currentConsumption: 450000,
        proposedConsumption: 480000,
        savings: 125000,
        gwhBranch: 5.2,
        tariffPrice: 115.80
      }
    ],
    version: 1
  },
  {
    id: '2',
    clientName: 'Comercial XYZ Ltda.',
    rut: '77.987.654-3',
    address: 'Las Condes 5678, Santiago',
    contractYears: 2,
    autoGeneration: true,
    extraServices: [],
    totalAmount: 8500000,
    status: 'internal-review',
    createdAt: new Date('2026-01-20'),
    isDraft: false,
    gwhOffered: 8.3,
    version: 1
  },
  {
    id: '3',
    clientName: 'Industrias ABC',
    rut: '78.555.666-9',
    address: 'Gran Avenida 9876, Santiago',
    contractYears: 5,
    autoGeneration: false,
    extraServices: [],
    totalAmount: 0,
    status: 'internal-review',
    createdAt: new Date('2026-01-25'),
    isDraft: true,
    gwhOffered: 0,
    version: 1
  }
];

const MOCK_PRICING: PricingData[] = [
  {
    id: '1',
    trunkLine: 'Troncal Central - Av. Providencia',
    substation: 'SE Providencia 220kV',
    region: 'RM',
    basePrice: 120.50,
    coordinates: { lat: -33.4194, lng: -70.6052 },
    lastUpdated: new Date('2026-01-20'),
    source: 'Power BI'
  },
  {
    id: '2',
    trunkLine: 'Troncal Oriente - Las Condes',
    substation: 'SE Las Condes 110kV',
    region: 'RM',
    basePrice: 118.30,
    coordinates: { lat: -33.4125, lng: -70.5755 },
    lastUpdated: new Date('2026-01-20'),
    source: 'Power BI'
  },
  {
    id: '3',
    trunkLine: 'Troncal Sur - Gran Avenida',
    substation: 'SE La Cisterna 220kV',
    region: 'RM',
    basePrice: 115.80,
    coordinates: { lat: -33.5254, lng: -70.6667 },
    lastUpdated: new Date('2026-01-20'),
    source: 'Power BI'
  },
  {
    id: '4',
    trunkLine: 'Troncal Norte - Conchalí',
    substation: 'SE Cerro Navia 110kV',
    region: 'RM',
    basePrice: 114.20,
    coordinates: { lat: -33.3800, lng: -70.6800 },
    lastUpdated: new Date('2026-01-20'),
    source: 'Power BI'
  },
  {
    id: '5',
    trunkLine: 'Troncal Poniente - Maipú',
    substation: 'SE Maipú 220kV',
    region: 'RM',
    basePrice: 113.50,
    coordinates: { lat: -33.5150, lng: -70.7580 },
    lastUpdated: new Date('2026-01-20'),
    source: 'Power BI'
  }
];

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [currentProfile, setCurrentProfile] = useState<any>(null);
  const [currentView, setCurrentView] = useState<'dashboard' | 'new-proposal' | 'clients' | 'settings' | 'pricing' | 'reports'>('dashboard');
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [editingProposal, setEditingProposal] = useState<SimuproProposal | null>(null);
  
  // Estado de precios base
  const [pricingData, setPricingData] = useState<PricingData[]>(MOCK_PRICING);

  const [proposals, setProposals] = useState<SimuproProposal[]>(MOCK_PROPOSALS);

  useEffect(() => {
    const loadProposals = async () => {
      setIsLoading(true);
      try {
        const items = await fetchPhpProposals();
        if (!items.length) {
          return;
        }

        const mapped: SimuproProposal[] = items.map((item) => ({
          id: String(item.id),
          clientName: item.client_name,
          rut: item.rut,
          address: item.address || 'Direccion no especificada',
          contractYears: Number(item.contract_years) || 1,
          autoGeneration: item.auto_generation === 1,
          extraServices: [],
          totalAmount: Number(item.total_amount) || 0,
          status: normalizeStatus(item.status),
          createdAt: new Date(item.created_at),
          isDraft: item.is_draft === 1,
          gwhOffered: Number(item.gwh_offered) || 0,
          version: Number(item.version) || 1,
          previousVersionId: item.previous_version_id ? String(item.previous_version_id) : undefined,
          updatedBy: item.updated_by || undefined,
          updatedAt: item.updated_at ? new Date(item.updated_at) : undefined,
        }));

        setProposals(mapped);
      } catch (error) {
        console.warn('No se pudo cargar propuestas desde API PHP', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadProposals();
  }, []);

  const handleLogin = (user: any, profile: any) => {
    setCurrentUser(user);
    setCurrentProfile(profile);
    setIsAdmin(profile?.role === 'admin');
    setIsLoggedIn(true);
  };

  const handleLogout = async () => {
    setIsLoggedIn(false);
    setCurrentUser(null);
    setCurrentProfile(null);
    setIsAdmin(false);
    setEditingProposal(null);
    setCurrentView('dashboard');
    toast.success('Sesión cerrada exitosamente');
  };

  const handleCreateProposal = async (proposal: Omit<SimuproProposal, 'id' | 'createdAt' | 'status'>) => {
    try {
      const item = await createPhpProposal({
        client_name: proposal.clientName,
        rut: proposal.rut,
        address: proposal.address,
        contract_years: proposal.contractYears,
        auto_generation: proposal.autoGeneration,
        gwh_offered: proposal.gwhOffered || 0,
        total_amount: proposal.totalAmount,
        status: 'internal-review',
        is_draft: false,
        edited_by: currentUser?.email,
      });

      const newProposal: SimuproProposal = {
        ...proposal,
        id: String(item.id),
        createdAt: new Date(item.created_at),
        status: normalizeStatus(item.status),
        isDraft: item.is_draft === 1,
        gwhOffered: Number(item.gwh_offered) || 0,
        version: Number(item.version) || 1,
        previousVersionId: item.previous_version_id ? String(item.previous_version_id) : undefined,
        updatedBy: item.updated_by || undefined,
        updatedAt: item.updated_at ? new Date(item.updated_at) : undefined,
      };

      setProposals((prev) => [newProposal, ...prev]);
      setEditingProposal(null);
      setCurrentView('dashboard');
      toast.success('Propuesta creada exitosamente');
    } catch (error) {
      toast.error('No se pudo crear la propuesta', {
        description: error instanceof Error ? error.message : 'Error desconocido',
      });
    }
  };

  const handleSaveDraft = async (proposal: Omit<SimuproProposal, 'id' | 'createdAt' | 'status'>) => {
    try {
      const item = await createPhpProposal({
        client_name: proposal.clientName,
        rut: proposal.rut,
        address: proposal.address,
        contract_years: proposal.contractYears,
        auto_generation: proposal.autoGeneration,
        gwh_offered: proposal.gwhOffered || 0,
        total_amount: proposal.totalAmount,
        status: 'internal-review',
        is_draft: true,
        edited_by: currentUser?.email,
      });

      const draftProposal: SimuproProposal = {
        ...proposal,
        id: String(item.id),
        createdAt: new Date(item.created_at),
        status: normalizeStatus(item.status),
        isDraft: item.is_draft === 1,
        gwhOffered: Number(item.gwh_offered) || 0,
        version: Number(item.version) || 1,
        previousVersionId: item.previous_version_id ? String(item.previous_version_id) : undefined,
        updatedBy: item.updated_by || undefined,
        updatedAt: item.updated_at ? new Date(item.updated_at) : undefined,
      };

      setProposals((prev) => [draftProposal, ...prev]);
      toast.success('Borrador guardado exitosamente');
    } catch (error) {
      toast.error('No se pudo guardar el borrador', {
        description: error instanceof Error ? error.message : 'Error desconocido',
      });
    }
  };

  const handleUpdateProposalStatus = async (id: string, status: ProposalStatus) => {
    try {
      const item = await updatePhpProposalStatus(Number(id), status, currentUser?.email);
      setProposals((prev) => prev.map((p) => p.id === String(item.id)
        ? {
          ...p,
          status: normalizeStatus(item.status),
          isDraft: item.is_draft === 1,
          updatedBy: item.updated_by || undefined,
          updatedAt: item.updated_at ? new Date(item.updated_at) : p.updatedAt,
        }
        : p));
      toast.success('Estado actualizado');
    } catch (error) {
      toast.error('No se pudo actualizar el estado', {
        description: error instanceof Error ? error.message : 'Error desconocido',
      });
    }
  };

  const handleUpdateProposalDetails = async (proposal: SimuproProposal) => {
    try {
      const item = await updatePhpProposal({
        id: Number(proposal.id),
        client_name: proposal.clientName,
        rut: proposal.rut,
        address: proposal.address,
        contract_years: proposal.contractYears,
        auto_generation: proposal.autoGeneration,
        gwh_offered: proposal.gwhOffered || 0,
        total_amount: proposal.totalAmount,
        edited_by: currentUser?.email,
      });

      setProposals((prev) => prev.map((p) => p.id === String(item.id)
        ? {
          ...p,
          clientName: item.client_name,
          rut: item.rut,
          address: item.address,
          contractYears: Number(item.contract_years) || 1,
          autoGeneration: item.auto_generation === 1,
          gwhOffered: Number(item.gwh_offered) || 0,
          totalAmount: Number(item.total_amount) || 0,
          updatedBy: item.updated_by || undefined,
          updatedAt: item.updated_at ? new Date(item.updated_at) : p.updatedAt,
        }
        : p));

      setEditingProposal(null);
      setCurrentView('dashboard');
      toast.success('Propuesta actualizada');
    } catch (error) {
      toast.error('No se pudo actualizar la propuesta', {
        description: error instanceof Error ? error.message : 'Error desconocido',
      });
    }
  };

  // Calcular datos de propuestas para la vista de precios
  const proposalPricing: ProposalPricing[] = proposals
    .filter(p => !p.isDraft && p.branches)
    .flatMap(p => 
      (p.branches || []).map(b => ({
        trunkLine: b.trunkAddress || '',
        substation: b.substation || '',
        basePriceUsed: parseFloat(b.basePrice) || 0,
        proposedPrice: parseFloat(b.trunkPrice) || parseFloat(b.basePrice) || 0,
        clientName: p.clientName,
        date: p.createdAt
      }))
    ).filter(pp => pp.trunkLine && pp.substation);

  // Pantalla de carga (no necesaria en modo demo, pero la dejamos por consistencia)
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-cyan-900 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center mx-auto animate-pulse">
            <Zap className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-white">SIMUPRO</h2>
          <p className="text-cyan-200">Cargando...</p>
        </div>
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <>
        <SimuproLogin onLogin={handleLogin} />
        <Toaster position="top-right" />
      </>
    );
  }

  return (
    <DndProvider backend={HTML5Backend}>
      <SimuproLayout
        currentView={currentView}
        onNavigate={(view) => {
          if (view === 'new-proposal') {
            setEditingProposal(null);
          }
          setCurrentView(view);
        }}
        onLogout={handleLogout}
      >
        {currentView === 'dashboard' && (
          <SimuproDashboard
            proposals={proposals}
            onNavigate={setCurrentView}
            onUpdateStatus={handleUpdateProposalStatus}
          />
        )}
        {currentView === 'new-proposal' && (
          <NewProposalForm
            onSubmit={handleCreateProposal}
            onSaveDraft={handleSaveDraft}
            editingProposal={editingProposal}
            onUpdateExisting={handleUpdateProposalDetails}
          />
        )}
        {currentView === 'clients' && <ClientsView 
          proposals={proposals} 
          onEditProposal={async (proposal) => {
            try {
              const item = await createPhpProposalVersion(Number(proposal.id), currentUser?.email);
              const newVersion: SimuproProposal = {
                ...proposal,
                id: String(item.id),
                address: item.address || proposal.address,
                contractYears: Number(item.contract_years) || proposal.contractYears,
                autoGeneration: item.auto_generation === 1,
                gwhOffered: Number(item.gwh_offered) || proposal.gwhOffered,
                createdAt: new Date(item.created_at),
                status: normalizeStatus(item.status),
                isDraft: item.is_draft === 1,
                version: Number(item.version) || 1,
                previousVersionId: item.previous_version_id ? String(item.previous_version_id) : undefined,
                updatedBy: item.updated_by || undefined,
                updatedAt: item.updated_at ? new Date(item.updated_at) : undefined,
              };

              setProposals((prev) => [newVersion, ...prev]);
              setEditingProposal(newVersion);
              setCurrentView('new-proposal');
              toast.success('Nueva version de propuesta creada');
            } catch (error) {
              toast.error('No se pudo crear la version', {
                description: error instanceof Error ? error.message : 'Error desconocido',
              });
            }
          }}
          onUpdateProposal={handleUpdateProposalDetails}
          onExportProposal={(proposal, versionChanges) => {
            const printWindow = window.open('', '_blank', 'width=900,height=700');
            if (!printWindow) {
              toast.error('No se pudo abrir la ventana de impresion');
              return;
            }

            const changesHtml = versionChanges.length
              ? `<ul>${versionChanges.map((change) => `<li>${change}</li>`).join('')}</ul>`
              : '<p>Sin cambios detectados respecto a la version anterior.</p>';

            const auditLine = proposal.updatedAt
              ? `<p><strong>Ultima edicion:</strong> ${proposal.updatedAt.toLocaleString()}${proposal.updatedBy ? ` por ${proposal.updatedBy}` : ''}</p>`
              : '<p><strong>Ultima edicion:</strong> sin registro</p>';

            printWindow.document.write(`
              <html>
                <head>
                  <title>Propuesta ${proposal.id}</title>
                  <style>
                    body { font-family: Arial, sans-serif; padding: 24px; line-height: 1.4; }
                    h1, h2 { margin-bottom: 8px; }
                    .box { border: 1px solid #ddd; border-radius: 8px; padding: 12px; margin-bottom: 12px; }
                  </style>
                </head>
                <body>
                  <h1>Propuesta #${proposal.id.slice(-6)}</h1>
                  <div class="box">
                    <p><strong>Cliente:</strong> ${proposal.clientName}</p>
                    <p><strong>RUT:</strong> ${proposal.rut}</p>
                    <p><strong>Direccion:</strong> ${proposal.address}</p>
                    <p><strong>Estado:</strong> ${proposal.status}</p>
                    <p><strong>Monto:</strong> ${proposal.totalAmount.toLocaleString('es-CL')}</p>
                    ${auditLine}
                  </div>
                  <h2>Historial de Cambios de Version</h2>
                  <div class="box">${changesHtml}</div>
                </body>
              </html>
            `);
            printWindow.document.close();
            printWindow.focus();
            printWindow.print();
          }}
          onUpdateStatus={handleUpdateProposalStatus}
        />}
        {currentView === 'settings' && <SettingsView />}
        {currentView === 'pricing' && <PricingView 
          isAdmin={isAdmin}
          pricingData={pricingData}
          proposalPricing={proposalPricing}
          onUpdatePricing={setPricingData}
        />}
        {currentView === 'reports' && <ReportsView 
          proposals={proposals}
          clients={[
            {
              id: '1',
              name: 'Empresa Demo S.A.',
              rut: '76.123.456-7',
              contact: 'Juan Pérez',
              email: 'jperez@demo.cl',
              phone: '+56 9 1234 5678',
              status: 'active'
            },
            {
              id: '2',
              name: 'Comercial XYZ Ltda.',
              rut: '77.987.654-3',
              contact: 'María González',
              email: 'mgonzalez@xyz.cl',
              phone: '+56 9 8765 4321',
              status: 'active'
            },
            {
              id: '3',
              name: 'Industrias ABC',
              rut: '78.555.666-9',
              contact: 'Carlos Silva',
              email: 'csilva@abc.cl',
              phone: '+56 9 5555 6666',
              status: 'potential'
            }
          ]}
        />}
      </SimuproLayout>
      <Toaster position="top-right" />
    </DndProvider>
  );
}

function normalizeStatus(value: string): ProposalStatus {
  const validStatuses: ProposalStatus[] = ['internal-review', 'sent-to-client', 'accepted', 'lost', 'won'];
  if (validStatuses.includes(value as ProposalStatus)) {
    return value as ProposalStatus;
  }
  return 'internal-review';
}
