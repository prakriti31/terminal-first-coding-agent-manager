'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard, Bot, Play, FileText, Bell, Settings, LogOut, Terminal, ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { authApi } from '@/lib/api';
import toast from 'react-hot-toast';

const NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/agents', label: 'Agents', icon: Bot },
  { href: '/sessions', label: 'Sessions', icon: Play },
  { href: '/logs', label: 'Logs', icon: FileText },
  { href: '/notifications', label: 'Notifications', icon: Bell },
];

const NavItem = ({ href, label, icon: Icon }: { href: string; label: string; icon: React.ElementType }) => {
  const pathname = usePathname();
  const active = pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      className={cn(
        'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors group',
        active
          ? 'bg-brand-50 text-brand-600'
          : 'text-ink-secondary hover:bg-surface-muted hover:text-ink'
      )}
    >
      <Icon className={cn('h-4 w-4 shrink-0', active ? 'text-brand-500' : 'text-ink-tertiary group-hover:text-ink-secondary')} />
      {label}
      {active && <ChevronRight className="h-3 w-3 ml-auto text-brand-400" />}
    </Link>
  );
};

export const Sidebar = () => {
  const { user, clearAuth } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch {}
    clearAuth();
    toast.success('Logged out');
    router.push('/login');
  };

  return (
    <aside className="fixed inset-y-0 left-0 w-60 bg-white border-r border-border flex flex-col z-30">
      {/* Brand */}
      <div className="flex items-center gap-2.5 px-5 py-4 border-b border-border">
        <div className="w-7 h-7 bg-brand-500 rounded-lg flex items-center justify-center">
          <Terminal className="h-4 w-4 text-white" />
        </div>
        <span className="font-bold text-ink text-sm tracking-tight">AgentHub</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {NAV.map((item) => (
          <NavItem key={item.href} {...item} />
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-border p-3 space-y-1">
        <Link
          href="/settings"
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-ink-secondary hover:bg-surface-muted hover:text-ink transition-colors"
        >
          <Settings className="h-4 w-4 text-ink-tertiary" />
          Settings
        </Link>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-ink-secondary hover:bg-red-50 hover:text-red-600 transition-colors"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>

        {/* User pill */}
        {user && (
          <div className="flex items-center gap-2.5 px-3 py-2 mt-1">
            {user.avatar ? (
              <img src={user.avatar} alt={user.name} className="w-7 h-7 rounded-full object-cover" />
            ) : (
              <div className="w-7 h-7 rounded-full bg-brand-100 flex items-center justify-center text-xs font-bold text-brand-600">
                {user.name[0].toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-xs font-medium text-ink truncate">{user.name}</p>
              <p className="text-xs text-ink-tertiary truncate">@{user.alias}</p>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
