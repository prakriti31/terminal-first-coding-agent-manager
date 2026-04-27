'use client';

import { Agent } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { AGENT_TYPE_COLORS, AGENT_TYPE_LABELS, formatRelativeTime } from '@/lib/utils';
import { MoreHorizontal, Play, Trash2, Zap } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

interface AgentCardProps {
  agent: Agent;
  onEdit: (agent: Agent) => void;
  onDelete: (agent: Agent) => void;
  onNewSession: (agent: Agent) => void;
}

export const AgentCard = ({ agent, onEdit, onDelete, onNewSession }: AgentCardProps) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const statusColor = agent.status === 'ACTIVE'
    ? 'bg-green-100 text-green-700'
    : agent.status === 'INACTIVE'
      ? 'bg-yellow-100 text-yellow-700'
      : 'bg-gray-100 text-gray-500';

  return (
    <div className="bg-white rounded-lg border border-border shadow-card p-5 flex flex-col gap-3 hover:shadow-elevated transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold text-ink text-sm truncate">{agent.name}</h3>
            <Badge className={AGENT_TYPE_COLORS[agent.type]}>
              {AGENT_TYPE_LABELS[agent.type]}
            </Badge>
          </div>
          {agent.description && (
            <p className="text-xs text-ink-secondary mt-1 line-clamp-2">{agent.description}</p>
          )}
        </div>
        <div className="relative ml-2" ref={menuRef}>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="p-1.5 rounded-lg text-ink-tertiary hover:bg-surface-muted hover:text-ink transition-colors"
          >
            <MoreHorizontal className="h-4 w-4" />
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-8 bg-white border border-border rounded-lg shadow-elevated w-36 py-1 z-10 animate-fade-in">
              <button
                onClick={() => { onEdit(agent); setMenuOpen(false); }}
                className="w-full text-left px-3 py-1.5 text-sm text-ink hover:bg-surface-muted"
              >
                Edit agent
              </button>
              <button
                onClick={() => { onDelete(agent); setMenuOpen(false); }}
                className="w-full text-left px-3 py-1.5 text-sm text-red-500 hover:bg-red-50"
              >
                Delete
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3 text-xs text-ink-secondary">
        <Badge className={statusColor} dot>{agent.status.toLowerCase()}</Badge>
        <span>{agent._count?.sessions ?? 0} sessions</span>
        <span className="ml-auto">{formatRelativeTime(agent.createdAt)}</span>
      </div>

      <Button
        variant="secondary"
        size="sm"
        leftIcon={<Play className="h-3.5 w-3.5" />}
        onClick={() => onNewSession(agent)}
        className="w-full"
      >
        New Session
      </Button>
    </div>
  );
};
