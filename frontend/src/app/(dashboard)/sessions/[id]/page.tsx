'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { sessionApi } from '@/lib/api';
import { Session } from '@/types';
import { ArrowLeft, Clock, DollarSign, Zap, Terminal } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  SESSION_STATUS_COLORS, AGENT_TYPE_LABELS, formatCost,
  formatDuration, formatDate, LOG_LEVEL_COLORS, formatTokens,
} from '@/lib/utils';
import { cn } from '@/lib/utils';
import Link from 'next/link';

export default function SessionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    sessionApi
      .get(id)
      .then(({ data }) => setSession(data.session))
      .catch(() => { toast.error('Session not found'); router.push('/sessions'); })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-col flex-1">
        <div className="p-6 space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-32 bg-white rounded-lg border border-border animate-pulse-slow" />
          ))}
        </div>
      </div>
    );
  }

  if (!session) return null;

  return (
    <div className="flex flex-col flex-1">
      <Header
        title={session.title}
        description={session.agent ? `${session.agent.name} · ${AGENT_TYPE_LABELS[session.agent.type]}` : undefined}
        actions={
          <Link href="/sessions">
            <Button variant="secondary" size="sm" leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}>
              Back
            </Button>
          </Link>
        }
      />

      <div className="p-6 space-y-5 max-w-4xl flex-1">
        {/* Status + Meta */}
        <div className="flex items-center gap-3 flex-wrap">
          <Badge className={SESSION_STATUS_COLORS[session.status]} dot>
            {session.status.toLowerCase()}
          </Badge>
          <span className="text-sm text-ink-secondary">{formatDate(session.startedAt)}</span>
          {session.endedAt && (
            <span className="text-sm text-ink-secondary">→ {formatDate(session.endedAt)}</span>
          )}
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-4">
          <Card className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center">
              <Clock className="h-4 w-4 text-blue-600" />
            </div>
            <div>
              <p className="text-xs text-ink-secondary">Duration</p>
              <p className="text-sm font-bold text-ink">{formatDuration(session.duration)}</p>
            </div>
          </Card>
          <Card className="flex items-center gap-3">
            <div className="w-8 h-8 bg-amber-50 rounded-lg flex items-center justify-center">
              <Zap className="h-4 w-4 text-amber-600" />
            </div>
            <div>
              <p className="text-xs text-ink-secondary">Tokens</p>
              <p className="text-sm font-bold text-ink">{formatTokens(session.tokensUsed)}</p>
            </div>
          </Card>
          <Card className="flex items-center gap-3">
            <div className="w-8 h-8 bg-emerald-50 rounded-lg flex items-center justify-center">
              <DollarSign className="h-4 w-4 text-emerald-600" />
            </div>
            <div>
              <p className="text-xs text-ink-secondary">Cost</p>
              <p className="text-sm font-bold text-ink">{formatCost(session.cost)}</p>
            </div>
          </Card>
        </div>

        {/* Prompt */}
        {session.prompt && (
          <Card>
            <CardHeader><CardTitle>Prompt</CardTitle></CardHeader>
            <pre className="text-sm text-ink-secondary whitespace-pre-wrap font-mono bg-surface-subtle rounded-lg p-3">
              {session.prompt}
            </pre>
          </Card>
        )}

        {/* Output */}
        {session.output && (
          <Card>
            <CardHeader><CardTitle>Output</CardTitle></CardHeader>
            <pre className="text-sm text-ink-secondary whitespace-pre-wrap font-mono bg-surface-subtle rounded-lg p-3 max-h-80 overflow-auto">
              {session.output}
            </pre>
          </Card>
        )}

        {/* Logs */}
        {session.logs && session.logs.length > 0 && (
          <Card padding="none">
            <CardHeader className="px-5 pt-5 pb-4">
              <div className="flex items-center gap-2">
                <Terminal className="h-4 w-4 text-ink-secondary" />
                <CardTitle>Session Logs</CardTitle>
              </div>
            </CardHeader>
            <div className="bg-zinc-950 rounded-b-lg font-mono text-xs">
              <div className="p-2 max-h-96 overflow-auto">
                {session.logs.map((log) => (
                  <div key={log.id} className="flex items-start gap-3 px-2 py-1 hover:bg-zinc-900 rounded">
                    <span className="text-zinc-600 tabular-nums shrink-0">
                      {formatDate(log.createdAt, 'HH:mm:ss')}
                    </span>
                    <span className={cn('w-10 shrink-0 font-semibold', LOG_LEVEL_COLORS[log.level])}>
                      {log.level.slice(0, 4)}
                    </span>
                    {log.source && <span className="text-zinc-500 shrink-0">[{log.source}]</span>}
                    <span className="text-zinc-300">{log.message}</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
