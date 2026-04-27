'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Terminal, Eye, EyeOff, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { authApi } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';

interface SignupForm {
  name: string;
  email: string;
  alias: string;
  password: string;
}

export default function SignupPage() {
  const router = useRouter();
  const { setAuth } = useAuth();
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupForm>();

  const onSubmit = async (data: SignupForm) => {
    setLoading(true);
    try {
      const res = await authApi.signup(data);
      setAuth(res.data.user, res.data.token);
      toast.success('Account created! Welcome to AgentHub 🚀');
      router.push('/dashboard');
    } catch (err: any) {
      const msg = err.response?.data?.error || 'Signup failed';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-subtle flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Brand */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 bg-brand-500 rounded-xl flex items-center justify-center mb-3 shadow-elevated">
            <Terminal className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-ink">Create your account</h1>
          <p className="text-sm text-ink-secondary mt-1">Start managing your coding agents</p>
        </div>

        <div className="bg-white rounded-xl border border-border shadow-card p-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Full Name"
              placeholder="Jane Doe"
              error={errors.name?.message}
              {...register('name', { required: 'Name is required' })}
            />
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
            <Input
              label="Alias (handle)"
              placeholder="jane_dev"
              hint="3-20 chars: letters, numbers, underscores"
              error={errors.alias?.message}
              {...register('alias', {
                required: 'Alias is required',
                pattern: {
                  value: /^[a-z0-9_]{3,20}$/,
                  message: '3-20 lowercase alphanumeric or underscores',
                },
              })}
            />
            <div>
              <Input
                label="Password"
                type={showPw ? 'text' : 'password'}
                placeholder="Min. 8 characters"
                error={errors.password?.message}
                {...register('password', {
                  required: 'Password is required',
                  minLength: { value: 8, message: 'Min 8 characters' },
                })}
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

            <Button
              type="submit"
              loading={loading}
              className="w-full"
              leftIcon={<UserPlus className="h-4 w-4" />}
            >
              Create account
            </Button>
          </form>
        </div>

        <p className="text-center text-sm text-ink-secondary mt-4">
          Already have an account?{' '}
          <Link href="/login" className="text-brand-600 font-medium hover:underline">
            Sign in
          </Link>
        </p>

        <p className="text-center text-xs text-ink-tertiary mt-3">
          By creating an account you agree to our Terms of Service
        </p>
      </div>
    </div>
  );
}
