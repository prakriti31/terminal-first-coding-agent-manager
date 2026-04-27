'use client';

import { Bell, Search } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { notificationApi } from '@/lib/api';

interface HeaderProps {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}

export const Header = ({ title, description, actions }: HeaderProps) => {
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    notificationApi
      .list({ unreadOnly: 'true', limit: 1 })
      .then(({ data }) => setUnread(data.unreadCount || 0))
      .catch(() => {});
  }, []);

  return (
    <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-sm border-b border-border px-6 py-3.5 flex items-center justify-between">
      <div>
        <h1 className="text-xl font-semibold text-ink">{title}</h1>
        {description && <p className="text-sm text-ink-secondary mt-0.5">{description}</p>}
      </div>
      <div className="flex items-center gap-2">
        {actions}
        <Link
          href="/notifications"
          className="relative p-2 rounded-lg text-ink-secondary hover:bg-surface-muted hover:text-ink transition-colors"
        >
          <Bell className="h-4 w-4" />
          {unread > 0 && (
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
          )}
        </Link>
      </div>
    </header>
  );
};
