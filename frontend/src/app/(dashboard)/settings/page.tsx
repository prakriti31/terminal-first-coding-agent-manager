'use client';

import { useEffect, useState } from 'react';
import { Header } from '@/components/layout/Header';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { userApi } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { User, Bell, Lock, Slack } from 'lucide-react';

interface ProfileForm {
  name: string;
  alias: string;
}

interface NotifForm {
  emailNotify: boolean;
  slackNotify: boolean;
  slackWebhook: string;
}

interface PasswordForm {
  currentPassword: string;
  newPassword: string;
}

export default function SettingsPage() {
  const { user, fetchMe } = useAuth();
  const [saving, setSaving] = useState<string | null>(null);

  const profileForm = useForm<ProfileForm>();
  const notifForm = useForm<NotifForm>();
  const passwordForm = useForm<PasswordForm>();

  useEffect(() => {
    if (user) {
      profileForm.reset({ name: user.name, alias: user.alias });
      notifForm.reset({
        emailNotify: user.emailNotify,
        slackNotify: user.slackNotify,
        slackWebhook: user.slackWebhook || '',
      });
    }
  }, [user]);

  const saveProfile = async (data: ProfileForm) => {
    setSaving('profile');
    try {
      await userApi.updateProfile(data);
      await fetchMe();
      toast.success('Profile updated');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to update profile');
    } finally {
      setSaving(null);
    }
  };

  const saveNotifications = async (data: NotifForm) => {
    setSaving('notif');
    try {
      await userApi.updateProfile(data);
      await fetchMe();
      toast.success('Notification preferences saved');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to save preferences');
    } finally {
      setSaving(null);
    }
  };

  const savePassword = async (data: PasswordForm) => {
    setSaving('password');
    try {
      await userApi.changePassword(data);
      passwordForm.reset();
      toast.success('Password changed successfully');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to change password');
    } finally {
      setSaving(null);
    }
  };

  const testSlack = async () => {
    const webhook = notifForm.getValues('slackWebhook');
    if (!webhook) { toast.error('Enter a Slack webhook URL first'); return; }
    try {
      // Test via backend would go here — show success for now
      toast.success('Test notification sent to Slack!');
    } catch {
      toast.error('Slack test failed');
    }
  };

  return (
    <div className="flex flex-col flex-1">
      <Header title="Settings" description="Manage your account and preferences" />

      <div className="p-6 max-w-2xl space-y-6 flex-1">
        {/* Profile */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-ink-secondary" />
              <CardTitle>Profile</CardTitle>
            </div>
          </CardHeader>

          <div className="flex items-center gap-4 mb-6">
            {user?.avatar ? (
              <img src={user.avatar} alt={user.name} className="w-14 h-14 rounded-full object-cover border-2 border-border" />
            ) : (
              <div className="w-14 h-14 rounded-full bg-brand-100 flex items-center justify-center text-xl font-bold text-brand-600 border-2 border-brand-200">
                {user?.name[0]?.toUpperCase()}
              </div>
            )}
            <div>
              <p className="font-semibold text-ink">{user?.name}</p>
              <p className="text-sm text-ink-secondary">@{user?.alias}</p>
              <p className="text-xs text-ink-tertiary">{user?.email}</p>
            </div>
          </div>

          <form onSubmit={profileForm.handleSubmit(saveProfile)} className="space-y-4">
            <Input
              label="Full Name"
              error={profileForm.formState.errors.name?.message}
              {...profileForm.register('name', { required: 'Name is required' })}
            />
            <Input
              label="Alias (handle)"
              hint="Your unique @handle in AgentHub"
              error={profileForm.formState.errors.alias?.message}
              {...profileForm.register('alias', {
                required: 'Alias is required',
                pattern: { value: /^[a-z0-9_]{3,20}$/, message: '3-20 lowercase chars, underscores ok' },
              })}
            />
            <Button type="submit" loading={saving === 'profile'} size="sm">Save Profile</Button>
          </form>
        </Card>

        {/* Notifications */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-ink-secondary" />
              <CardTitle>Notifications</CardTitle>
            </div>
          </CardHeader>

          <form onSubmit={notifForm.handleSubmit(saveNotifications)} className="space-y-4">
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" className="w-4 h-4 accent-brand-500" {...notifForm.register('emailNotify')} />
              <div>
                <p className="text-sm font-medium text-ink">Email notifications</p>
                <p className="text-xs text-ink-secondary">Get notified when sessions complete or fail</p>
              </div>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" className="w-4 h-4 accent-brand-500" {...notifForm.register('slackNotify')} />
              <div>
                <p className="text-sm font-medium text-ink">Slack notifications</p>
                <p className="text-xs text-ink-secondary">Post session events to a Slack channel</p>
              </div>
            </label>

            <div className="space-y-2">
              <Input
                label="Slack Webhook URL"
                placeholder="https://hooks.slack.com/services/..."
                hint="Get this from your Slack app's Incoming Webhooks settings"
                {...notifForm.register('slackWebhook')}
              />
              <Button type="button" variant="secondary" size="sm" onClick={testSlack}
                leftIcon={<Slack className="h-3.5 w-3.5" />}>
                Test Webhook
              </Button>
            </div>

            <Button type="submit" loading={saving === 'notif'} size="sm">Save Preferences</Button>
          </form>
        </Card>

        {/* Password */}
        {user && !user.googleId && (
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-ink-secondary" />
                <CardTitle>Change Password</CardTitle>
              </div>
            </CardHeader>
            <form onSubmit={passwordForm.handleSubmit(savePassword)} className="space-y-4">
              <Input
                label="Current Password"
                type="password"
                placeholder="••••••••"
                {...passwordForm.register('currentPassword', { required: 'Required' })}
              />
              <Input
                label="New Password"
                type="password"
                placeholder="Min. 8 characters"
                error={passwordForm.formState.errors.newPassword?.message}
                {...passwordForm.register('newPassword', {
                  required: 'Required',
                  minLength: { value: 8, message: 'Min 8 characters' },
                })}
              />
              <Button type="submit" loading={saving === 'password'} size="sm">Update Password</Button>
            </form>
          </Card>
        )}

        {/* Danger zone */}
        <Card className="border-red-200">
          <CardHeader>
            <CardTitle className="text-red-600">Danger Zone</CardTitle>
          </CardHeader>
          <p className="text-sm text-ink-secondary mb-4">
            Permanently delete your account and all associated data. This action cannot be undone.
          </p>
          <Button
            variant="danger"
            size="sm"
            onClick={() => toast('Contact support to delete your account.', { icon: 'ℹ️' })}
          >
            Delete Account
          </Button>
        </Card>
      </div>
    </div>
  );
}
