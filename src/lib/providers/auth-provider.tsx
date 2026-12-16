'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { currentUser } from '@/demo/team';

const SESSION_KEY = 'gitsop.awards.signedIn';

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
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [reviewStarted, setReviewStarted] = useState(false);

  useEffect(() => {
    const restore = () => {
      const saved = sessionStorage.getItem(SESSION_KEY);
      // Older sessions also stored the guide step in the sign-in flag.
      setSignedIn(saved === '1' || saved === 'welcome' || saved === 'reviewing');
    };
    restore();
    window.addEventListener('pageshow', restore);
    return () => window.removeEventListener('pageshow', restore);
  }, []);

  const startSession = () => {
    sessionStorage.setItem(SESSION_KEY, '1');
    setSignedIn(true);
    setReviewStarted(false);
  };

  const logout = () => {
    sessionStorage.removeItem(SESSION_KEY);
    setSignedIn(false);
    router.replace('/login');
  };

  return (
    <AuthContext.Provider value={{
      user: signedIn ? currentUser : null,
      isLoading: signedIn === null,
      startSession,
      showJuryWelcome: signedIn === true && !reviewStarted,
      startReview: () => setReviewStarted(true),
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
