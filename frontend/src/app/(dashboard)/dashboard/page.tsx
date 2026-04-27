'use client';

import { useEffect, useState } from 'react';
import { Header } from '@/components/layout/Header';
import { StatsCard } from '@/components/features/StatsCard';
import { SessionRow } from '@/components/features/SessionRow';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { userApi } from '@/lib/api';
import { DashboardStats } from '@/types';
import { Bot, DollarSign, Play, Zap, Plus, ArrowRight } from 'lucide-react';
import { formatCost, formatTokens } from '@/lib/utils';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    userApi
      .getStats()
      .then(({ data }) => setStats(data))
      .catch(() => toast.error('Failed to load stats'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="flex flex-col flex-1">
      <Header
        title="Dashboard"
        description="Overview of your coding agents and sessions"
        actions={
          <Link href="/agents">
            <Button size="sm" leftIcon={<Plus className="h-3.5 w-3.5" />}>
              New Agent
            </Button>
          </Link>
        }
      />

      <div className="p-6 space-y-6 flex-1">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard
            title="Total Agents"
            value={loading ? '—' : stats?.totalAgents ?? 0}
            icon={Bot}
            iconColor="text-brand-600"
            iconBg="bg-brand-50"
          />
          <StatsCard
            title="Total Sessions"
            value={loading ? '—' : stats?.totalSessions ?? 0}
            subtitle={`${stats?.activeSessions ?? 0} running`}
            icon={Play}
            iconColor="text-blue-600"
            iconBg="bg-blue-50"
          />
          <StatsCard
            title="Total Cost"
            value={loading ? '—' : formatCost(stats?.totalCost ?? 0)}
            icon={DollarSign}
            iconColor="text-emerald-600"
            iconBg="bg-emerald-50"
          />
          <StatsCard
            title="Tokens Used"
            value={loading ? '—' : formatTokens(stats?.totalTokens ?? 0)}
            icon={Zap}
            iconColor="text-amber-600"
            iconBg="bg-amber-50"
          />
        </div>

        {/* Recent Sessions */}
        <Card padding="none">
          <CardHeader className="px-5 pt-5 pb-4">
            <CardTitle>Recent Sessions</CardTitle>
            <Link href="/sessions">
              <Button variant="ghost" size="sm" className="gap-1">
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </CardHeader>

          {loading ? (
            <div className="space-y-1 px-4 pb-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-14 bg-surface-muted rounded-lg animate-pulse-slow" />
              ))}
            </div>
          ) : !stats?.recentSessions?.length ? (
            <div className="empty-state pb-8">
              <Play className="empty-state-icon" />
              <p className="empty-state-title">No sessions yet</p>
              <p className="empty-state-desc">Create an agent and start your first session</p>
            </div>
          ) : (
            <div>
              {stats.recentSessions.map((session) => (
                <SessionRow key={session.id} session={session} />
              ))}
            </div>
          )}
        </Card>

        {/* Quick Start */}
        {!loading && stats?.totalAgents === 0 && (
          <Card className="border-brand-200 bg-gradient-to-br from-brand-50 to-white">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-brand-500 rounded-lg flex items-center justify-center shrink-0">
                <Bot className="h-5 w-5 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-ink">Get started with AgentHub</h3>
                <p className="text-sm text-ink-secondary mt-0.5">
                  Add your first coding agent to start tracking sessions, costs, and logs.
                </p>
              </div>
              <Link href="/agents">
                <Button leftIcon={<Plus className="h-4 w-4" />}>Add Agent</Button>
              </Link>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
