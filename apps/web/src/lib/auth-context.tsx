'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';

export interface User {
  email: string;
  name: string;
  plan: 'free' | 'premium';
  joinedAt: string;
  avatar?: string;
  conversionsToday: number;
  maxConversions: number;
  maxFileSize: number; // in bytes
  batchEnabled: boolean;
  aiToolsEnabled: boolean;
  notifications: boolean;
  newsletter: boolean;
  language: string;
  timezone: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  signIn: (email: string, name?: string) => void;
  signInWithGoogle: () => void;
  signOut: () => void;
  upgradeToPremium: () => void;
  incrementConversion: () => boolean; // returns false if limit reached
  updateProfile: (updates: Partial<User>) => void;
  canUseFeature: (feature: 'batch' | 'ai' | 'largeFile') => boolean;
  getMaxFileSize: () => number;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: true,
  signIn: () => {},
  signInWithGoogle: () => {},
  signOut: () => {},
  upgradeToPremium: () => {},
  incrementConversion: () => true,
  updateProfile: () => {},
  canUseFeature: () => false,
  getMaxFileSize: () => 25 * 1024 * 1024,
});

const FREE_LIMITS = {
  maxConversions: 5,
  maxFileSize: 25 * 1024 * 1024, // 25MB
  batchEnabled: false,
  aiToolsEnabled: false,
};

const PREMIUM_LIMITS = {
  maxConversions: 9999,
  maxFileSize: 500 * 1024 * 1024, // 500MB
  batchEnabled: true,
  aiToolsEnabled: true,
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('shivarkaa_user');
    if (stored) {
      const parsed = JSON.parse(stored);
      // Reset daily conversions if new day
      const lastDate = localStorage.getItem('shivarkaa_last_date');
      const today = new Date().toDateString();
      if (lastDate !== today) {
        parsed.conversionsToday = 0;
        localStorage.setItem('shivarkaa_last_date', today);
      }
      setUser(parsed);
    }
    setIsLoading(false);
  }, []);

  const persist = (u: User | null) => {
    if (u) localStorage.setItem('shivarkaa_user', JSON.stringify(u));
    else localStorage.removeItem('shivarkaa_user');
    setUser(u);
  };

  const createUser = (email: string, name?: string, avatar?: string): User => ({
    email,
    name: name || email.split('@')[0],
    plan: 'free',
    joinedAt: new Date().toISOString(),
    avatar,
    conversionsToday: 0,
    maxConversions: FREE_LIMITS.maxConversions,
    maxFileSize: FREE_LIMITS.maxFileSize,
    batchEnabled: FREE_LIMITS.batchEnabled,
    aiToolsEnabled: FREE_LIMITS.aiToolsEnabled,
    notifications: true,
    newsletter: false,
    language: 'en',
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  });

  const signIn = (email: string, name?: string) => {
    const stored = localStorage.getItem('shivarkaa_user');
    if (stored) {
      const existing = JSON.parse(stored);
      if (existing.email === email) {
        persist(existing);
        return;
      }
    }
    persist(createUser(email, name));
    localStorage.setItem('shivarkaa_last_date', new Date().toDateString());
  };

  const signInWithGoogle = () => {
    // Simulated Google OAuth - in production use NextAuth/Clerk
    const googleUser = createUser(
      'user@gmail.com',
      'Google User',
      'https://lh3.googleusercontent.com/a/default-user'
    );
    persist(googleUser);
    localStorage.setItem('shivarkaa_last_date', new Date().toDateString());
  };

  const signOut = () => persist(null);

  const upgradeToPremium = () => {
    if (user) {
      persist({
        ...user,
        plan: 'premium',
        maxConversions: PREMIUM_LIMITS.maxConversions,
        maxFileSize: PREMIUM_LIMITS.maxFileSize,
        batchEnabled: PREMIUM_LIMITS.batchEnabled,
        aiToolsEnabled: PREMIUM_LIMITS.aiToolsEnabled,
      });
    }
  };

  const incrementConversion = (): boolean => {
    if (!user) return true; // anonymous users get basic access
    if (user.plan === 'premium') return true;
    if (user.conversionsToday >= user.maxConversions) return false;
    persist({ ...user, conversionsToday: user.conversionsToday + 1 });
    return true;
  };

  const updateProfile = (updates: Partial<User>) => {
    if (user) persist({ ...user, ...updates });
  };

  const canUseFeature = (feature: 'batch' | 'ai' | 'largeFile'): boolean => {
    if (!user) return false;
    if (user.plan === 'premium') return true;
    switch (feature) {
      case 'batch': return user.batchEnabled;
      case 'ai': return user.aiToolsEnabled;
      case 'largeFile': return false;
      default: return false;
    }
  };

  const getMaxFileSize = (): number => {
    if (!user) return FREE_LIMITS.maxFileSize;
    return user.plan === 'premium' ? PREMIUM_LIMITS.maxFileSize : FREE_LIMITS.maxFileSize;
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, signIn, signInWithGoogle, signOut, upgradeToPremium, incrementConversion, updateProfile, canUseFeature, getMaxFileSize }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
