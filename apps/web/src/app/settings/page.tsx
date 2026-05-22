'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { User, Bell, Globe, Shield, Trash2, Crown, Save, Check } from 'lucide-react';

export default function SettingsPage() {
  const { user, updateProfile, signOut } = useAuth();
  const router = useRouter();
  const [saved, setSaved] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [notifications, setNotifications] = useState(true);
  const [newsletter, setNewsletter] = useState(false);
  const [language, setLanguage] = useState('en');
  const [deleteConfirm, setDeleteConfirm] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
      setNotifications(user.notifications);
      setNewsletter(user.newsletter);
      setLanguage(user.language);
    }
  }, [user]);

  if (!user) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold font-display mb-4">Not Signed In</h1>
          <p className="text-muted-foreground mb-6">Please sign in to access settings.</p>
          <Link href="/signin"><Button variant="gold">Sign In</Button></Link>
        </div>
      </div>
    );
  }

  const handleSave = () => {
    updateProfile({ name, notifications, newsletter, language });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleDelete = () => {
    signOut();
    localStorage.removeItem('shivarkaa_user');
    localStorage.removeItem('shivarkaa_last_date');
    router.push('/');
  };

  const isPremium = user.plan === 'premium';

  return (
    <div className="min-h-[80vh] px-4 py-16">
      <div className="mx-auto max-w-2xl">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold font-display">Account Settings</h1>
          <Link href="/profile"><Button variant="ghost" size="sm">← Back to Profile</Button></Link>
        </div>

        {/* Profile Section */}
        <div className="rounded-2xl border border-border bg-card p-6 mb-6">
          <h2 className="font-semibold flex items-center gap-2 mb-6">
            <User className="h-4 w-4 text-brand-gold" /> Profile Information
          </h2>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Display Name</label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full rounded-lg border border-border bg-background py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-brand-gold/50"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Email Address</label>
              <input
                type="email"
                value={email}
                disabled
                className="w-full rounded-lg border border-border bg-muted py-2.5 px-4 text-sm text-muted-foreground cursor-not-allowed"
              />
              <p className="text-xs text-muted-foreground mt-1">Email cannot be changed in demo mode.</p>
            </div>
          </div>
        </div>

        {/* Plan Section */}
        <div className="rounded-2xl border border-border bg-card p-6 mb-6">
          <h2 className="font-semibold flex items-center gap-2 mb-4">
            <Crown className="h-4 w-4 text-brand-gold" /> Subscription Plan
          </h2>
          <div className="flex items-center justify-between p-4 rounded-xl bg-muted/50">
            <div>
              <p className="font-medium">{isPremium ? 'Premium Plan' : 'Free Plan'}</p>
              <p className="text-sm text-muted-foreground">
                {isPremium ? '$9/month • Unlimited conversions • 500MB • AI Tools • Batch' : '5 conversions/day • 25MB limit • No AI tools'}
              </p>
            </div>
            {!isPremium && (
              <Link href="/checkout"><Button variant="gold" size="sm">Upgrade</Button></Link>
            )}
            {isPremium && (
              <span className="text-xs font-semibold text-brand-gold bg-brand-gold/10 px-3 py-1 rounded-full">Active</span>
            )}
          </div>
          {isPremium && (
            <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div className="flex justify-between p-3 rounded-lg bg-green-500/5 border border-green-500/10">
                <span className="text-muted-foreground">File Size Limit</span>
                <span className="font-medium text-green-600">500 MB</span>
              </div>
              <div className="flex justify-between p-3 rounded-lg bg-green-500/5 border border-green-500/10">
                <span className="text-muted-foreground">Conversions</span>
                <span className="font-medium text-green-600">Unlimited</span>
              </div>
              <div className="flex justify-between p-3 rounded-lg bg-green-500/5 border border-green-500/10">
                <span className="text-muted-foreground">Batch Processing</span>
                <span className="font-medium text-green-600">Enabled</span>
              </div>
              <div className="flex justify-between p-3 rounded-lg bg-green-500/5 border border-green-500/10">
                <span className="text-muted-foreground">AI Tools</span>
                <span className="font-medium text-green-600">All Access</span>
              </div>
            </div>
          )}
        </div>

        {/* Notifications */}
        <div className="rounded-2xl border border-border bg-card p-6 mb-6">
          <h2 className="font-semibold flex items-center gap-2 mb-6">
            <Bell className="h-4 w-4 text-brand-gold" /> Notifications
          </h2>
          <div className="space-y-4">
            <label className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Push Notifications</p>
                <p className="text-xs text-muted-foreground">Receive alerts when conversions complete</p>
              </div>
              <button
                onClick={() => setNotifications(!notifications)}
                className={`relative w-11 h-6 rounded-full transition-colors ${notifications ? 'bg-brand-gold' : 'bg-muted'}`}
              >
                <div className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${notifications ? 'translate-x-5' : ''}`} />
              </button>
            </label>
            <label className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Newsletter</p>
                <p className="text-xs text-muted-foreground">Product updates and tips</p>
              </div>
              <button
                onClick={() => setNewsletter(!newsletter)}
                className={`relative w-11 h-6 rounded-full transition-colors ${newsletter ? 'bg-brand-gold' : 'bg-muted'}`}
              >
                <div className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${newsletter ? 'translate-x-5' : ''}`} />
              </button>
            </label>
          </div>
        </div>

        {/* Language */}
        <div className="rounded-2xl border border-border bg-card p-6 mb-6">
          <h2 className="font-semibold flex items-center gap-2 mb-6">
            <Globe className="h-4 w-4 text-brand-gold" /> Language & Region
          </h2>
          <div>
            <label className="text-sm font-medium mb-1.5 block">Language</label>
            <select
              value={language}
              onChange={e => setLanguage(e.target.value)}
              className="w-full rounded-lg border border-border bg-background py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-brand-gold/50"
            >
              <option value="en">English</option>
              <option value="es">Español</option>
              <option value="fr">Français</option>
              <option value="de">Deutsch</option>
              <option value="hi">हिन्दी</option>
              <option value="ja">日本語</option>
              <option value="zh">中文</option>
            </select>
          </div>
        </div>

        {/* Security */}
        <div className="rounded-2xl border border-border bg-card p-6 mb-6">
          <h2 className="font-semibold flex items-center gap-2 mb-6">
            <Shield className="h-4 w-4 text-brand-gold" /> Security
          </h2>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-1.5 block">Change Password</label>
              <input
                type="password"
                placeholder="New password"
                className="w-full rounded-lg border border-border bg-background py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-brand-gold/50"
              />
              <p className="text-xs text-muted-foreground mt-1">Leave blank to keep current password.</p>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
              <div>
                <p className="text-sm font-medium">Two-Factor Authentication</p>
                <p className="text-xs text-muted-foreground">Add extra security to your account</p>
              </div>
              <Button variant="outline" size="sm">Enable</Button>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex items-center gap-3 mb-8">
          <Button variant="gold" onClick={handleSave} className="gap-2">
            {saved ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}
            {saved ? 'Saved!' : 'Save Changes'}
          </Button>
        </div>

        {/* Danger Zone */}
        <div className="rounded-2xl border border-red-500/30 bg-red-500/5 p-6">
          <h2 className="font-semibold flex items-center gap-2 mb-4 text-red-600 dark:text-red-400">
            <Trash2 className="h-4 w-4" /> Danger Zone
          </h2>
          <p className="text-sm text-muted-foreground mb-4">Permanently delete your account and all associated data. This action cannot be undone.</p>
          {!deleteConfirm ? (
            <Button variant="outline" size="sm" className="text-red-500 border-red-500/30 hover:bg-red-500/10" onClick={() => setDeleteConfirm(true)}>
              Delete Account
            </Button>
          ) : (
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm" className="bg-red-500 text-white hover:bg-red-600 border-red-500" onClick={handleDelete}>
                Confirm Delete
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setDeleteConfirm(false)}>Cancel</Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

