'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Script from 'next/script';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Terminal, Eye, EyeOff, LogIn } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { authApi } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';

interface LoginForm {
  email: string;
  password: string;
}

declare global {
  interface Window {
    google: any;
  }
}

export default function LoginPage() {
  const router = useRouter();
  const { setAuth } = useAuth();
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleReady, setGoogleReady] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>();

  const onSubmit = async (data: LoginForm) => {
    setLoading(true);
    try {
      const res = await authApi.login(data);
      setAuth(res.data.user, res.data.token);
      toast.success(`Welcome back, ${res.data.user.name}!`);
      router.push('/dashboard');
    } catch (err: any) {
      if (!err.response) {
        toast.error('Cannot reach server. Is the backend running on port 4000?');
      } else {
        toast.error(err.response?.data?.error || 'Login failed');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLoad = () => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    if (!clientId || !window.google) return;

    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: async (response: { credential: string }) => {
        try {
          const res = await authApi.googleAuth(response.credential);
          setAuth(res.data.user, res.data.token);
          toast.success(`Welcome, ${res.data.user.name}!`);
          router.push('/dashboard');
        } catch (err: any) {
          toast.error(err.response?.data?.error || 'Google sign-in failed');
        }
      },
    });

    // Render Google's official button into our container
    window.google.accounts.id.renderButton(
      document.getElementById('google-signin-container'),
      {
        type: 'standard',
        theme: 'outline',
        size: 'large',
        text: 'continue_with',
        shape: 'rectangular',
        width: 368,
      }
    );

    setGoogleReady(true);
  };

  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  return (
    <>
      {clientId && (
        <Script
          src="https://accounts.google.com/gsi/client"
          strategy="afterInteractive"
          onLoad={handleGoogleLoad}
        />
      )}

      <div className="min-h-screen bg-surface-subtle flex items-center justify-center p-4">
        <div className="w-full max-w-sm">
          {/* Brand */}
          <div className="flex flex-col items-center mb-8">
            <div className="w-12 h-12 bg-brand-500 rounded-xl flex items-center justify-center mb-3 shadow-elevated">
              <Terminal className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-ink">AgentHub</h1>
            <p className="text-sm text-ink-secondary mt-1">Sign in to your account</p>
          </div>

          <div className="bg-white rounded-xl border border-border shadow-card p-6">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Input
                label="Email"
                type="email"
                placeholder="you@company.com"
                error={errors.email?.message}
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value: /\S+@\S+\.\S+/, message: 'Valid email required' },
                })}
              />
              <div>
                <Input
                  label="Password"
                  type={showPw ? 'text' : 'password'}
                  placeholder="••••••••"
                  error={errors.password?.message}
                  {...register('password', { required: 'Password is required' })}
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="mt-1 text-xs text-ink-tertiary hover:text-ink-secondary flex items-center gap-1"
                >
                  {showPw ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                  {showPw ? 'Hide' : 'Show'} password
                </button>
              </div>

              <Button type="submit" loading={loading} className="w-full" leftIcon={<LogIn className="h-4 w-4" />}>
                Sign in
              </Button>
            </form>

            {/* Google Sign-In */}
            <div className="relative my-5">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center">
                <span className="px-3 bg-white text-xs text-ink-tertiary">or</span>
              </div>
            </div>

            {clientId ? (
              /* Google renders its official button here */
              <div
                id="google-signin-container"
                className="flex justify-center min-h-[44px]"
              />
            ) : (
              <div className="text-center text-xs text-ink-tertiary py-2 px-3 bg-surface-subtle rounded-lg">
                Google sign-in is not configured.{' '}
                <span className="font-medium">Add <code>NEXT_PUBLIC_GOOGLE_CLIENT_ID</code> to <code>frontend/.env.local</code></span>
              </div>
            )}
          </div>

          <p className="text-center text-sm text-ink-secondary mt-4">
            Don&apos;t have an account?{' '}
            <Link href="/signup" className="text-brand-600 font-medium hover:underline">
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}
