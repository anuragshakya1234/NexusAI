export type UserRole = 'admin' | 'viewer';

export interface UserSession {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarInitials: string;
}

export type PlanTier = 'Starter' | 'Growth' | 'Enterprise';
export type WorkspaceStatus = 'Active' | 'Trial' | 'At Risk';

export interface Workspace {
  id: string;
  name: string;
  ownerEmail: string;
  plan: PlanTier;
  status: WorkspaceStatus;
  mrr: number;
  aiTokensUsed: number;
  seats: number;
  lastActive: string;
}

export interface PaginatedWorkspacesResponse {
  data: Workspace[];
  meta: {
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
    summary: {
      totalMrr: number;
      activeCount: number;
      atRiskCount: number;
      totalTokens: number;
    };
  };
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  isStreaming?: boolean;
}
