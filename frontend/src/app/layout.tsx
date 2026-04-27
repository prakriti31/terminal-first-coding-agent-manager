import type { Metadata } from 'next';
import { Toaster } from 'react-hot-toast';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'AgentHub', template: '%s | AgentHub' },
  description: 'Terminal-first coding agent manager. Track, monitor, and orchestrate your AI coding agents.',
  keywords: ['AI agents', 'Claude Code', 'coding agent', 'agent manager', 'developer tools'],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            className: 'text-sm font-medium',
            style: { borderRadius: '10px', background: '#0f172a', color: '#f8fafc' },
            success: { iconTheme: { primary: '#6366f1', secondary: '#fff' } },
          }}
        />
      </body>
    </html>
  );
}
