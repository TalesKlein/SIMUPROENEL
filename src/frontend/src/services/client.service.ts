import { apiClient } from '@/lib/api';
import { Client, CreateClientDto } from '@/types';

export class ClientService {
  async getAll(): Promise<Client[]> {
    return await apiClient.get<Client[]>('/clients');
  }

  async getById(id: string): Promise<Client> {
    return await apiClient.get<Client>(`/clients/${id}`);
  }

  async create(data: CreateClientDto): Promise<Client> {
    return await apiClient.post<Client>('/clients', data);
  }

  async update(id: string, data: Partial<CreateClientDto>): Promise<Client> {
    return await apiClient.patch<Client>(`/clients/${id}`, data);
  }

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/clients/${id}`);
  }

  async getByRut(rut: string): Promise<Client | null> {
    try {
      return await apiClient.get<Client>(`/clients/rut/${rut}`);
    } catch (error) {
      return null;
    }
  }
}

export const clientService = new ClientService();
