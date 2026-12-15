'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { currentUser } from '@/demo/team';

const SESSION_KEY = 'gitsop.awards.signedIn';
type SessionState = 'signedOut' | 'welcome' | 'reviewing';

type DemoSession = {
  user: typeof currentUser | null;
  isLoading: boolean;
  startSession: () => void;
  showJuryWelcome: boolean;
  startReview: () => void;
  logout: () => void;
};

export const AuthContext = createContext<DemoSession | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [session, setSession] = useState<SessionState | null>(null);

  useEffect(() => {
    const restore = () => {
      const saved = sessionStorage.getItem(SESSION_KEY);
      if (saved === '1' || saved === 'welcome') setSession('welcome');
      else if (saved === 'reviewing') setSession('reviewing');
      else setSession('signedOut');
    };
    restore();
    window.addEventListener('pageshow', restore);
    return () => window.removeEventListener('pageshow', restore);
  }, []);

  const saveSession = (state: 'welcome' | 'reviewing') => {
    sessionStorage.setItem(SESSION_KEY, state);
    setSession(state);
  };

  const logout = () => {
    sessionStorage.removeItem(SESSION_KEY);
    setSession('signedOut');
    router.replace('/login');
  };

  return (
    <AuthContext.Provider value={{
      user: session === 'welcome' || session === 'reviewing' ? currentUser : null,
      isLoading: session === null,
      startSession: () => saveSession('welcome'),
      showJuryWelcome: session === 'welcome',
      startReview: () => saveSession('reviewing'),
      logout,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}
