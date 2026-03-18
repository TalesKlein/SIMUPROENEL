'use client';

import { useState, useEffect } from 'react';
import { proposalService } from '@/services/proposal.service';
import { Proposal, CreateProposalDto, UpdateProposalDto, ProposalStatus } from '@/types';

export function useProposals() {
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProposals = async () => {
    try {
      setLoading(true);
      const data = await proposalService.getAll();
      setProposals(data);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Error loading proposals');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProposals();
  }, []);

  const createProposal = async (data: CreateProposalDto) => {
    try {
      const newProposal = await proposalService.create(data);
      setProposals([newProposal, ...proposals]);
      return newProposal;
    } catch (err: any) {
      throw new Error(err.message || 'Error creating proposal');
    }
  };

  const updateProposal = async (id: string, data: UpdateProposalDto) => {
    try {
      const updated = await proposalService.update(id, data);
      setProposals(proposals.map(p => p.id === id ? updated : p));
      return updated;
    } catch (err: any) {
      throw new Error(err.message || 'Error updating proposal');
    }
  };

  const updateStatus = async (id: string, status: ProposalStatus) => {
    try {
      const updated = await proposalService.updateStatus(id, status);
      setProposals(proposals.map(p => p.id === id ? updated : p));
      return updated;
    } catch (err: any) {
      throw new Error(err.message || 'Error updating status');
    }
  };

  const deleteProposal = async (id: string) => {
    try {
      await proposalService.delete(id);
      setProposals(proposals.filter(p => p.id !== id));
    } catch (err: any) {
      throw new Error(err.message || 'Error deleting proposal');
    }
  };

  return {
    proposals,
    loading,
    error,
    fetchProposals,
    createProposal,
    updateProposal,
    updateStatus,
    deleteProposal,
  };
}
