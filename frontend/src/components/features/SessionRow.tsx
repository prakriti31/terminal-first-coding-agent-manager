import { Session } from '@/types';
import { Badge } from '@/components/ui/Badge';
import {
  SESSION_STATUS_COLORS, AGENT_TYPE_LABELS, formatCost, formatDuration,
  formatRelativeTime, formatTokens,
} from '@/lib/utils';
import { Clock, Coins, Zap } from 'lucide-react';
import Link from 'next/link';

interface SessionRowProps {
  session: Session;
}

export const SessionRow = ({ session }: SessionRowProps) => (
  <Link
    href={`/sessions/${session.id}`}
    className="flex items-center gap-4 px-4 py-3 border-b border-border last:border-0 hover:bg-surface-subtle transition-colors group"
  >
    <div className="flex-1 min-w-0">
      <p className="text-sm font-medium text-ink group-hover:text-brand-600 transition-colors truncate">
        {session.title}
      </p>
      {session.agent && (
        <p className="text-xs text-ink-tertiary mt-0.5">
          {session.agent.name} · {AGENT_TYPE_LABELS[session.agent.type]}
        </p>
      )}
    </div>

    <div className="flex items-center gap-4 shrink-0">
      <span className="hidden sm:flex items-center gap-1 text-xs text-ink-secondary">
        <Zap className="h-3 w-3" />
        {formatTokens(session.tokensUsed)}
      </span>
      <span className="hidden sm:flex items-center gap-1 text-xs text-ink-secondary">
        <Coins className="h-3 w-3" />
        {formatCost(session.cost)}
      </span>
      <span className="hidden md:flex items-center gap-1 text-xs text-ink-secondary">
        <Clock className="h-3 w-3" />
        {formatDuration(session.duration)}
      </span>
      <Badge className={SESSION_STATUS_COLORS[session.status]} dot>
        {session.status.toLowerCase()}
      </Badge>
      <span className="text-xs text-ink-tertiary hidden lg:block">
        {formatRelativeTime(session.createdAt)}
      </span>
    </div>
  </Link>
);
