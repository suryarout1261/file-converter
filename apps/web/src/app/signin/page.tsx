'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Sparkles, Mail, Lock, Eye, EyeOff, Github, Chrome } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth-context';

export default function SignInPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const { signIn, signInWithGoogle } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    await new Promise(resolve => setTimeout(resolve, 1500));

    if (email && password.length >= 6) {
      signIn(email);
      setSuccess(true);
      setTimeout(() => {
        window.location.href = '/profile';
      }, 1000);
    } else {
      setError('Please enter a valid email and password (min 6 characters).');
    }
    setIsLoading(false);
  };

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    signInWithGoogle();
    setSuccess(true);
    setTimeout(() => {
      window.location.href = '/profile';
    }, 1000);
  };

  const handleGithubSignIn = async () => {
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    signIn('github-user@github.com', 'GitHub User');
    setSuccess(true);
    setTimeout(() => {
      window.location.href = '/profile';
    }, 1000);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2.5 mb-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-indigo">
              <Sparkles className="h-5 w-5 text-brand-gold" />
            </div>
            <div className="flex flex-col">
              <span className="text-base font-bold leading-tight tracking-tight font-display">SHIVARKAA</span>
              <span className="text-[10px] font-medium leading-tight tracking-widest text-brand-gold uppercase">Convert</span>
            </div>
          </Link>
          <h1 className="text-2xl font-bold font-display">Welcome back</h1>
          <p className="text-muted-foreground mt-2">Sign in to access your account and premium features</p>
        </div>

        {/* Success State */}
        {success && (
          <div className="rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-center text-green-600 dark:text-green-400 mb-4">
            ✓ Signed in successfully! Redirecting...
          </div>
        )}

        {/* Sign In Form */}
        <div className="rounded-2xl border border-border bg-card p-8 shadow-xl">
          {/* Social Login */}
          <div className="flex flex-col gap-3 mb-6">
            <button onClick={handleGoogleSignIn} disabled={isLoading} className="flex items-center justify-center gap-3 w-full rounded-lg border border-border py-2.5 px-4 text-sm font-medium hover:bg-muted transition-colors disabled:opacity-50">
              <Chrome className="h-5 w-5" />
              Continue with Google
            </button>
            <button onClick={handleGithubSignIn} disabled={isLoading} className="flex items-center justify-center gap-3 w-full rounded-lg border border-border py-2.5 px-4 text-sm font-medium hover:bg-muted transition-colors disabled:opacity-50">
              <Github className="h-5 w-5" />
              Continue with GitHub
            </button>
          </div>

          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border" /></div>
            <div className="relative flex justify-center text-xs"><span className="bg-card px-3 text-muted-foreground">or continue with email</span></div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-lg bg-red-500/10 border border-red-500/30 p-3 text-sm text-red-600 dark:text-red-400">
                {error}
              </div>
            )}

            <div>
              <label className="text-sm font-medium mb-1.5 block">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-lg border border-border bg-background py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-brand-gold/50 focus:border-brand-gold transition-colors"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium mb-1.5 block">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-border bg-background py-2.5 pl-10 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-brand-gold/50 focus:border-brand-gold transition-colors"
                  required
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" className="rounded border-border" />
                Remember me
              </label>
              <Link href="#" className="text-sm text-brand-gold hover:underline">Forgot password?</Link>
            </div>

            <Button type="submit" variant="gold" size="lg" className="w-full" disabled={isLoading}>
              {isLoading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-6">
            Don&apos;t have an account?{' '}
            <Link href="/signup" className="text-brand-gold font-medium hover:underline">Sign up free</Link>
          </p>
        </div>

        {/* Demo credentials */}
        <div className="mt-4 rounded-xl border border-brand-gold/20 bg-brand-gold/5 p-4 text-center">
          <p className="text-xs font-medium text-brand-gold mb-1">Demo Credentials</p>
          <p className="text-xs text-muted-foreground">Email: demo@shivarkaa.com | Password: demo123</p>
        </div>
      </div>
    </div>
  );
}

