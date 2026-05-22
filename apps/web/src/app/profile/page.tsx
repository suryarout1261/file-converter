'use client';

import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Crown, Mail, Calendar, FileText, Zap, LogOut, Settings, Star } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { getActivity, formatRelativeTime, type ActivityRecord } from '@/lib/activity';
import { useState, useEffect } from 'react';

export default function ProfilePage() {
  const { user, signOut } = useAuth();
  const router = useRouter();
  const [activity, setActivity] = useState<ActivityRecord[]>([]);

  useEffect(() => {
    setActivity(getActivity().slice(0, 8));
  }, []);

  if (!user) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold font-display mb-4">Not Signed In</h1>
          <p className="text-muted-foreground mb-6">Please sign in to view your profile.</p>
          <Link href="/signin"><Button variant="gold">Sign In</Button></Link>
        </div>
      </div>
    );
  }

  const isPremium = user.plan === 'premium';

  return (
    <div className="min-h-[80vh] px-4 py-16">
      <div className="mx-auto max-w-3xl">
        {/* Profile Header */}
        <div className="rounded-2xl border border-border bg-card p-8 mb-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
            <div className="w-20 h-20 rounded-full bg-brand-indigo flex items-center justify-center text-white text-2xl font-bold font-display">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold font-display">{user.name}</h1>
              <div className="flex items-center gap-2 mt-1 text-muted-foreground text-sm">
                <Mail className="h-3.5 w-3.5" />
                {user.email}
              </div>
              <div className="flex items-center gap-2 mt-1 text-muted-foreground text-sm">
                <Calendar className="h-3.5 w-3.5" />
                Joined {new Date(user.joinedAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </div>
            </div>
            <div className={`px-4 py-2 rounded-full text-sm font-semibold flex items-center gap-2 ${isPremium ? 'bg-brand-gold/20 text-brand-gold border border-brand-gold/30' : 'bg-muted text-muted-foreground border border-border'}`}>
              {isPremium ? <Crown className="h-4 w-4" /> : <Star className="h-4 w-4" />}
              {isPremium ? 'Premium' : 'Free Plan'}
            </div>
          </div>
        </div>

        {/* Plan Details */}
        <div className="grid sm:grid-cols-2 gap-6 mb-6">
          <div className="rounded-2xl border border-border bg-card p-6">
            <h3 className="font-semibold flex items-center gap-2 mb-4">
              <Zap className="h-4 w-4 text-brand-gold" /> Usage Today
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Conversions</span>
                <span className="font-medium">{user.conversionsToday} / {isPremium ? '∞' : user.maxConversions}</span>
              </div>
              <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-brand-gold rounded-full transition-all" style={{ width: isPremium ? '10%' : `${(user.conversionsToday / user.maxConversions) * 100}%` }} />
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Max File Size</span>
                <span className="font-medium">{isPremium ? '500 MB' : '25 MB'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">AI Tools</span>
                <span className="font-medium">{isPremium ? 'Unlimited' : 'Limited'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Batch Processing</span>
                <span className="font-medium">{isPremium ? 'Yes' : 'No'}</span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6">
            <h3 className="font-semibold flex items-center gap-2 mb-4">
              <FileText className="h-4 w-4 text-brand-gold" /> Recent Activity
            </h3>
            {activity.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No conversions yet. Try a tool to see activity here.</p>
            ) : (
              <ul className="space-y-3 text-sm">
                {activity.map(record => (
                  <li key={record.id} className="flex justify-between items-center">
                    <span className="text-muted-foreground flex items-center gap-2">
                      <span className={`w-1.5 h-1.5 rounded-full ${record.status === 'completed' ? 'bg-green-500' : 'bg-red-500'}`} />
                      {record.toolTitle}
                      {record.fileCount > 1 && <span className="text-xs opacity-60">({record.fileCount} files)</span>}
                    </span>
                    <span className="text-xs">{formatRelativeTime(record.timestamp)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Upgrade CTA or Premium Features */}
        {!isPremium ? (
          <div className="rounded-2xl border border-brand-gold/30 bg-brand-gold/5 p-8 text-center mb-6">
            <Crown className="h-10 w-10 text-brand-gold mx-auto mb-4" />
            <h2 className="text-xl font-bold font-display mb-2">Upgrade to Premium</h2>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">Unlock unlimited conversions, AI tools, batch processing, and 500MB file uploads.</p>
            <Link href="/checkout"><Button variant="gold" size="lg">Upgrade for $9/month</Button></Link>
          </div>
        ) : (
          <div className="rounded-2xl border border-green-500/30 bg-green-500/5 p-6 mb-6">
            <div className="flex items-center gap-3">
              <Crown className="h-6 w-6 text-brand-gold" />
              <div>
                <h3 className="font-semibold">Premium Active</h3>
                <p className="text-sm text-muted-foreground">You have full access to all features including AI tools, batch processing, and priority support.</p>
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-wrap gap-3">
          <Link href="/settings">
            <Button variant="outline" size="sm" className="gap-2">
              <Settings className="h-4 w-4" /> Account Settings
            </Button>
          </Link>
          <Button variant="outline" size="sm" className="gap-2 text-red-500 hover:text-red-600 hover:border-red-300" onClick={() => { signOut(); router.push('/'); }}>
            <LogOut className="h-4 w-4" /> Sign Out
          </Button>
        </div>
      </div>
    </div>
  );
}


