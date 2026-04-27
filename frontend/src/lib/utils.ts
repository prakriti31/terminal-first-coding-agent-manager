import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { formatDistanceToNow, format } from 'date-fns';

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

export const formatRelativeTime = (date: string | Date) =>
  formatDistanceToNow(new Date(date), { addSuffix: true });

export const formatDate = (date: string | Date, fmt = 'MMM d, yyyy HH:mm') =>
  format(new Date(date), fmt);

export const formatCost = (usd: number) =>
  usd < 0.01 ? `$${usd.toFixed(4)}` : `$${usd.toFixed(2)}`;

export const formatTokens = (n: number) =>
  n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n);

export const formatDuration = (seconds: number | null | undefined): string => {
  if (!seconds) return '—';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
};

export const AGENT_TYPE_LABELS: Record<string, string> = {
  CLAUDE_CODE: 'Claude Code',
  GITHUB_COPILOT: 'GitHub Copilot',
  CURSOR: 'Cursor',
  OPENAI_CODEX: 'OpenAI Codex',
  CUSTOM: 'Custom',
};

export const AGENT_TYPE_COLORS: Record<string, string> = {
  CLAUDE_CODE: 'bg-orange-100 text-orange-700',
  GITHUB_COPILOT: 'bg-gray-100 text-gray-700',
  CURSOR: 'bg-blue-100 text-blue-700',
  OPENAI_CODEX: 'bg-emerald-100 text-emerald-700',
  CUSTOM: 'bg-purple-100 text-purple-700',
};

export const SESSION_STATUS_COLORS: Record<string, string> = {
  RUNNING: 'bg-blue-100 text-blue-700',
  COMPLETED: 'bg-green-100 text-green-700',
  FAILED: 'bg-red-100 text-red-700',
  PAUSED: 'bg-yellow-100 text-yellow-700',
  CANCELLED: 'bg-gray-100 text-gray-500',
};

export const LOG_LEVEL_COLORS: Record<string, string> = {
  DEBUG: 'text-gray-500',
  INFO: 'text-blue-600',
  WARN: 'text-yellow-600',
  ERROR: 'text-red-600',
};
