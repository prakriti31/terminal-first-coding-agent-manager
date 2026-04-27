'use client';

import { useEffect, useState } from 'react';
import { Header } from '@/components/layout/Header';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { notificationApi } from '@/lib/api';
import { Notification } from '@/types';
import { Bell, Check, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { formatRelativeTime } from '@/lib/utils';
import { cn } from '@/lib/utils';

const NOTIF_ICONS: Record<string, string> = {
  SESSION_COMPLETE: '✅',
  SESSION_FAILED: '❌',
  BUDGET_ALERT: '⚠️',
  AGENT_DOWN: '🔴',
  SYSTEM: '📢',
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetch = async () => {
    try {
      const { data } = await notificationApi.list({ limit: 50 });
      setNotifications(data.notifications);
      setUnreadCount(data.unreadCount);
    } catch {
      toast.error('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetch(); }, []);

  const markAllRead = async () => {
    await notificationApi.markRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnreadCount(0);
    toast.success('All notifications marked as read');
  };

  const handleDelete = async (id: string) => {
    await notificationApi.delete(id);
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    toast.success('Notification removed');
  };

  return (
    <div className="flex flex-col flex-1">
      <Header
        title="Notifications"
        description={unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
        actions={
          unreadCount > 0 ? (
            <Button variant="secondary" size="sm" leftIcon={<Check className="h-3.5 w-3.5" />} onClick={markAllRead}>
              Mark all read
            </Button>
          ) : undefined
        }
      />

      <div className="p-6 max-w-2xl space-y-2 flex-1">
        {loading ? (
          <div className="space-y-2">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-20 bg-white rounded-lg border border-border animate-pulse-slow" />
            ))}
          </div>
        ) : !notifications.length ? (
          <div className="empty-state pt-16">
            <Bell className="empty-state-icon" />
            <p className="empty-state-title">No notifications</p>
            <p className="empty-state-desc">Session events and alerts will appear here</p>
          </div>
        ) : (
          notifications.map((n) => (
            <div
              key={n.id}
              className={cn(
                'flex items-start gap-3 p-4 bg-white rounded-lg border transition-colors group',
                n.read ? 'border-border' : 'border-brand-200 bg-brand-50/30'
              )}
            >
              <span className="text-xl shrink-0 mt-0.5">{NOTIF_ICONS[n.type] || '📋'}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className={cn('text-sm font-medium', n.read ? 'text-ink' : 'text-ink')}>{n.title}</p>
                  {!n.read && (
                    <span className="w-2 h-2 rounded-full bg-brand-500 shrink-0" />
                  )}
                </div>
                <p className="text-sm text-ink-secondary mt-0.5">{n.message}</p>
                <p className="text-xs text-ink-tertiary mt-1">{formatRelativeTime(n.createdAt)}</p>
              </div>
              <button
                onClick={() => handleDelete(n.id)}
                className="p-1.5 rounded-lg text-ink-tertiary opacity-0 group-hover:opacity-100 hover:bg-surface-muted hover:text-red-500 transition-all"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
