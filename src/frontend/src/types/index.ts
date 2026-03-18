export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'admin' | 'manager' | 'user';
  avatar?: string;
  createdAt: Date;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role?: 'admin' | 'manager' | 'user';
}

export interface AuthResponse {
  access_token: string;
  user: User;
}

export enum ProposalStatus {
  LEAD = 'lead',
  QUALIFIED = 'qualified',
  PROPOSAL = 'proposal',
  NEGOTIATION = 'negotiation',
  AWARDED = 'awarded',
  LOST = 'lost',
}

export interface Branch {
  id: string;
  name: string;
  address: string;
  podCode: string;
  gwhBranch: number;
  amount: number;
  distributionCompany?: string;
  meterNumber?: string;
}

export interface ExtraService {
  id: string;
  name: string;
  description: string;
  selected: boolean;
  price?: number;
}

export interface Proposal {
  id: string;
  clientName: string;
  rut: string;
  address: string;
  contactName: string;
  email: string;
  phone: string;
  status: ProposalStatus;
  totalAmount: number;
  contractYears: number;
  gwhOffered?: number;
  gwhAwarded?: number;
  pdfUrl?: string;
  extraServices: ExtraService[];
  version: number;
  notes?: string;
  branches: Branch[];
  createdBy: User;
  createdById: string;
  clientId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateProposalDto {
  clientName: string;
  rut: string;
  address: string;
  contactName: string;
  email: string;
  phone: string;
  contractYears: number;
  branches: Omit<Branch, 'id' | 'proposalId'>[];
  extraServices: ExtraService[];
  notes?: string;
}

export interface UpdateProposalDto extends Partial<CreateProposalDto> {
  status?: ProposalStatus;
}

export interface Client {
  id: string;
  name: string;
  rut: string;
  contactName: string;
  email: string;
  phone: string;
  address?: string;
  status: 'active' | 'inactive' | 'potential';
  industry?: string;
  website?: string;
  notes?: string;
  proposals: Proposal[];
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateClientDto {
  name: string;
  rut: string;
  contactName: string;
  email: string;
  phone: string;
  address?: string;
  status?: 'active' | 'inactive' | 'potential';
  industry?: string;
  website?: string;
  notes?: string;
}

export interface Pricing {
  id: string;
  type: 'energy' | 'power' | 'distribution' | 'transmission';
  value: number;
  unit: string;
  validFrom: Date;
  validTo?: Date;
  zone?: string;
  distributionCompany?: string;
  isActive: boolean;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreatePricingDto {
  type: 'energy' | 'power' | 'distribution' | 'transmission';
  value: number;
  unit: string;
  validFrom: Date;
  validTo?: Date;
  zone?: string;
  distributionCompany?: string;
  notes?: string;
}

export interface DashboardMetrics {
  totalProposals: number;
  totalPipeline: number;
  closureRate: number;
  totalGwhOffered: number;
  totalGwhAwarded: number;
  uniqueCompanies: number;
  proposalsByStatus: Record<ProposalStatus, number>;
  monthlyData: {
    month: string;
    gwh: number;
    propuestas: number;
  }[];
  gwhChartData: {
    name: string;
    cliente: string;
    'GWh Ofrecidos': number;
  }[];
}

export interface ApiError {
  message: string;
  statusCode: number;
  error?: string;
}
