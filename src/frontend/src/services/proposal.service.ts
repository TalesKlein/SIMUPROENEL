import { apiClient } from '@/lib/api';
import { Proposal, CreateProposalDto, UpdateProposalDto, ProposalStatus } from '@/types';

export class ProposalService {
  async getAll(): Promise<Proposal[]> {
    return await apiClient.get<Proposal[]>('/proposals');
  }

  async getById(id: string): Promise<Proposal> {
    return await apiClient.get<Proposal>(`/proposals/${id}`);
  }

  async create(data: CreateProposalDto): Promise<Proposal> {
    return await apiClient.post<Proposal>('/proposals', data);
  }

  async update(id: string, data: UpdateProposalDto): Promise<Proposal> {
    return await apiClient.patch<Proposal>(`/proposals/${id}`, data);
  }

  async updateStatus(id: string, status: ProposalStatus): Promise<Proposal> {
    return await apiClient.patch<Proposal>(`/proposals/${id}/status`, { status });
  }

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/proposals/${id}`);
  }

  async createVersion(id: string, changes: Partial<CreateProposalDto>): Promise<Proposal> {
    return await apiClient.post<Proposal>(`/proposals/${id}/version`, changes);
  }

  async downloadPdf(id: string): Promise<Blob> {
    return await apiClient.get(`/proposals/${id}/pdf`, {
      responseType: 'blob',
    });
  }

  async getByClient(clientId: string): Promise<Proposal[]> {
    return await apiClient.get<Proposal[]>(`/proposals/client/${clientId}`);
  }

  async getDashboardMetrics() {
    return await apiClient.get('/proposals/metrics/dashboard');
  }
}

export const proposalService = new ProposalService();
