export type Role = 'USER' | 'ADMIN';
export type AgentType = 'CLAUDE_CODE' | 'GITHUB_COPILOT' | 'CURSOR' | 'OPENAI_CODEX' | 'CUSTOM';
export type AgentStatus = 'ACTIVE' | 'INACTIVE' | 'DEPRECATED';
export type SessionStatus = 'RUNNING' | 'COMPLETED' | 'FAILED' | 'PAUSED' | 'CANCELLED';
export type LogLevel = 'DEBUG' | 'INFO' | 'WARN' | 'ERROR';
export type NotificationType =
  | 'SESSION_COMPLETE'
  | 'SESSION_FAILED'
  | 'BUDGET_ALERT'
  | 'AGENT_DOWN'
  | 'SYSTEM';

export interface User {
  id: string;
  email: string;
  alias: string;
  name: string;
  avatar: string | null;
  role: Role;
  slackWebhook: string | null;
  emailNotify: boolean;
  slackNotify: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Agent {
  id: string;
  userId: string;
  name: string;
  description: string | null;
  type: AgentType;
  status: AgentStatus;
  config: Record<string, unknown>;
  apiKey: string | null;
  endpoint: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: { sessions: number };
}

export interface Session {
  id: string;
  agentId: string;
  userId: string;
  title: string;
  status: SessionStatus;
  prompt: string | null;
  output: string | null;
  tokensUsed: number;
  cost: number;
  duration: number | null;
  startedAt: string;
  endedAt: string | null;
  metadata: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
  agent?: Pick<Agent, 'id' | 'name' | 'type'>;
  logs?: Log[];
}

export interface Log {
  id: string;
  sessionId: string | null;
  userId: string;
  level: LogLevel;
  message: string;
  metadata: Record<string, unknown>;
  source: string | null;
  createdAt: string;
  session?: Pick<Session, 'id' | 'title'> | null;
}

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface DashboardStats {
  totalAgents: number;
  totalSessions: number;
  activeSessions: number;
  totalCost: number;
  totalTokens: number;
  recentSessions: Session[];
}

export interface PaginatedResponse<T> {
  total: number;
  page: number;
  limit: number;
  data: T[];
}

export interface ApiError {
  error: string;
  details?: Array<{ field: string; message: string }>;
}
