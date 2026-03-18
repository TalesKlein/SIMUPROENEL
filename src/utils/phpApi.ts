export type PhpLoginResponse = {
  token: string;
  user: {
    id: number;
    email: string;
    full_name: string;
    role: string;
  };
};

export type PhpProposalItem = {
  id: number;
  client_name: string;
  rut: string;
  address: string;
  contract_years: number;
  auto_generation: number;
  gwh_offered: string;
  total_amount: string;
  status: string;
  is_draft: number;
  version: number;
  previous_version_id: number | null;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
};

export type PhpProposalAuditLogItem = {
  id: number;
  proposal_id: number;
  event_type: string;
  actor: string | null;
  description: string;
  created_at: string;
};

type CreateProposalPayload = {
  client_name: string;
  rut: string;
  address: string;
  contract_years: number;
  auto_generation: boolean;
  gwh_offered: number;
  total_amount: number;
  status: string;
  is_draft: boolean;
  edited_by?: string;
};

function resolveApiBase(): string {
  const configuredBase = import.meta.env.VITE_PHP_API_BASE;
  if (configuredBase) {
    return configuredBase.replace(/\/$/, '');
  }

  if (typeof window !== 'undefined') {
    if (window.location.port === '5173') {
      return 'http://localhost/SimuProEnel/php/api';
    }

    return `${window.location.origin}/php/api`;
  }

  return 'http://localhost/SimuProEnel/php/api';
}

const API_BASE = resolveApiBase();

async function parseJson<T>(response: Response): Promise<T> {
  const data = await response.json();

  if (!response.ok) {
    const message = (data && (data.error || data.message)) || 'Error en API PHP';
    throw new Error(message);
  }

  return data as T;
}

export async function phpLogin(email: string, password: string): Promise<PhpLoginResponse> {
  const response = await fetch(`${API_BASE}/auth/login.php`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });

  return parseJson<PhpLoginResponse>(response);
}

export async function fetchPhpProposals(): Promise<PhpProposalItem[]> {
  const response = await fetch(`${API_BASE}/proposals/index.php`);
  const data = await parseJson<{ items: PhpProposalItem[] }>(response);
  return data.items || [];
}

export async function createPhpProposal(payload: CreateProposalPayload): Promise<PhpProposalItem> {
  const response = await fetch(`${API_BASE}/proposals/create.php`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const data = await parseJson<{ item: PhpProposalItem }>(response);
  return data.item;
}

export async function updatePhpProposalStatus(id: number, status: string, editedBy?: string): Promise<PhpProposalItem> {
  const response = await fetch(`${API_BASE}/proposals/update-status.php`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ id, status, edited_by: editedBy || '' }),
  });

  const data = await parseJson<{ item: PhpProposalItem }>(response);
  return data.item;
}

export async function createPhpProposalVersion(sourceId: number, editedBy?: string): Promise<PhpProposalItem> {
  const response = await fetch(`${API_BASE}/proposals/create-version.php`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ source_id: sourceId, edited_by: editedBy || '' }),
  });

  const data = await parseJson<{ item: PhpProposalItem }>(response);
  return data.item;
}

export async function fetchPhpProposalAuditLog(proposalId: number): Promise<PhpProposalAuditLogItem[]> {
  const response = await fetch(`${API_BASE}/proposals/audit-log.php?proposal_id=${proposalId}`);
  const data = await parseJson<{ items: PhpProposalAuditLogItem[] }>(response);
  return data.items || [];
}

export async function updatePhpProposal(payload: {
  id: number;
  client_name: string;
  rut: string;
  address: string;
  contract_years: number;
  auto_generation: boolean;
  gwh_offered: number;
  total_amount: number;
  edited_by?: string;
}): Promise<PhpProposalItem> {
  const response = await fetch(`${API_BASE}/proposals/update.php`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const data = await parseJson<{ item: PhpProposalItem }>(response);
  return data.item;
}
