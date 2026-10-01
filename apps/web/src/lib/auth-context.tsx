'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';

export interface User {
  email: string;
  name: string;
  plan: 'free';
  joinedAt: string;
  avatar?: string;
  conversionsToday: number;
  maxConversions: number;
  maxFileSize: number;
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
  signIn: (email?: string, name?: string) => void;
  signInWithGoogle: () => void;
  signOut: () => void;
  upgradeToPremium: () => void;
  incrementConversion: () => boolean;
  updateProfile: (updates: Partial<User>) => void;
  canUseFeature: (feature: 'batch' | 'ai' | 'largeFile') => boolean;
  getMaxFileSize: () => number;
}

const UNLIMITED_LIMITS = {
  maxConversions: 999999,
  maxFileSize: 500 * 1024 * 1024, // 500MB free
  batchEnabled: true,
  aiToolsEnabled: true,
};

const defaultGuestUser: User = {
  email: 'guest@filetofile365.com',
  name: 'Free User',
  plan: 'free',
  joinedAt: new Date().toISOString(),
  conversionsToday: 0,
  maxConversions: UNLIMITED_LIMITS.maxConversions,
  maxFileSize: UNLIMITED_LIMITS.maxFileSize,
  batchEnabled: true,
  aiToolsEnabled: true,
  notifications: true,
  newsletter: false,
  language: 'en',
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
};

const AuthContext = createContext<AuthContextType>({
  user: defaultGuestUser,
  isLoading: false,
  signIn: () => {},
  signInWithGoogle: () => {},
  signOut: () => {},
  upgradeToPremium: () => {},
  incrementConversion: () => true,
  updateProfile: () => {},
  canUseFeature: () => true,
  getMaxFileSize: () => UNLIMITED_LIMITS.maxFileSize,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(defaultGuestUser);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('filetofile365_user');
      if (stored) {
        setUser(JSON.parse(stored));
      } else {
        setUser(defaultGuestUser);
      }
    } catch {
      setUser(defaultGuestUser);
    }
    setIsLoading(false);
  }, []);

  const persist = (u: User | null) => {
    if (u) localStorage.setItem('filetofile365_user', JSON.stringify(u));
    else localStorage.removeItem('filetofile365_user');
    setUser(u || defaultGuestUser);
  };

  const signIn = (email?: string, name?: string) => {
    const newUser: User = {
      ...defaultGuestUser,
      email: email || 'guest@filetofile365.com',
      name: name || 'Free User',
    };
    persist(newUser);
  };

  const signInWithGoogle = () => {
    signIn('google-user@gmail.com', 'Google User');
  };

  const signOut = () => persist(defaultGuestUser);

  const upgradeToPremium = () => {
    // Already 100% free with unlimited features
  };

  const incrementConversion = (): boolean => {
    if (user) {
      persist({ ...user, conversionsToday: (user.conversionsToday || 0) + 1 });
    }
    return true;
  };

  const updateProfile = (updates: Partial<User>) => {
    if (user) persist({ ...user, ...updates });
  };

  const canUseFeature = (): boolean => true; // All features 100% free & open

  const getMaxFileSize = (): number => UNLIMITED_LIMITS.maxFileSize;

  return (
    <AuthContext.Provider value={{ user, isLoading, signIn, signInWithGoogle, signOut, upgradeToPremium, incrementConversion, updateProfile, canUseFeature, getMaxFileSize }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

