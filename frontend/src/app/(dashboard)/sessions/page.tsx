'use client';

import { useEffect, useState } from 'react';
import { Header } from '@/components/layout/Header';
import { SessionRow } from '@/components/features/SessionRow';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { sessionApi } from '@/lib/api';
import { Session, SessionStatus } from '@/types';
import { Play, ChevronLeft, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { SESSION_STATUS_COLORS } from '@/lib/utils';

const STATUS_OPTIONS = [
  { value: '', label: 'All statuses' },
  { value: 'RUNNING', label: 'Running' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'FAILED', label: 'Failed' },
  { value: 'PAUSED', label: 'Paused' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

const LIMIT = 20;

export default function SessionsPage() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);

  const fetch = async () => {
    setLoading(true);
    try {
      const { data } = await sessionApi.list({ page, limit: LIMIT, ...(status && { status }) });
      setSessions(data.sessions);
      setTotal(data.total);
    } catch {
      toast.error('Failed to load sessions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetch(); }, [page, status]);

  const totalPages = Math.ceil(total / LIMIT);

  return (
    <div className="flex flex-col flex-1">
      <Header title="Sessions" description={`${total} total sessions`} />

      <div className="p-6 space-y-4 flex-1">
        {/* Filters */}
        <div className="flex items-center gap-3">
          <Select
            options={STATUS_OPTIONS}
            value={status}
            onChange={(e) => { setStatus(e.target.value); setPage(1); }}
            className="w-44"
          />
          <div className="flex gap-1.5">
            {['RUNNING', 'FAILED'].map((s) => (
              <button
                key={s}
                onClick={() => { setStatus(status === s ? '' : s); setPage(1); }}
                className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                  status === s ? SESSION_STATUS_COLORS[s as SessionStatus] : 'bg-surface-muted text-ink-secondary hover:bg-surface-subtle'
                }`}
              >
                {s.toLowerCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <Card padding="none">
          {/* Table header */}
          <div className="flex items-center gap-4 px-4 py-2.5 border-b border-border bg-surface-subtle text-xs font-medium text-ink-tertiary uppercase tracking-wide">
            <span className="flex-1">Session</span>
            <span className="hidden sm:block w-16 text-right">Tokens</span>
            <span className="hidden sm:block w-16 text-right">Cost</span>
            <span className="hidden md:block w-16 text-right">Duration</span>
            <span className="w-20 text-right">Status</span>
          </div>

          {loading ? (
            <div className="p-4 space-y-2">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="h-12 bg-surface-muted rounded animate-pulse-slow" />
              ))}
            </div>
          ) : !sessions.length ? (
            <div className="empty-state py-16">
              <Play className="empty-state-icon" />
              <p className="empty-state-title">No sessions found</p>
              <p className="empty-state-desc">Sessions appear here as agents run</p>
            </div>
          ) : (
            sessions.map((s) => <SessionRow key={s.id} session={s} />)
          )}
        </Card>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between">
            <p className="text-sm text-ink-secondary">
              {(page - 1) * LIMIT + 1}–{Math.min(page * LIMIT, total)} of {total}
            </p>
            <div className="flex gap-1">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                leftIcon={<ChevronLeft className="h-4 w-4" />}
              >
                Prev
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage(page + 1)}
              >
                Next <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
