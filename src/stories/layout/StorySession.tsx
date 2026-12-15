import type { ReactNode } from 'react';
import { currentUser } from '@/demo/team';
import { AuthContext } from '@/lib/providers/auth-provider';

export function StorySession({ children }: {
  children: ReactNode;
}) {
  return (
    <AuthContext.Provider value={{
      user: currentUser,
      isLoading: false,
      startSession: () => {},
      showJuryWelcome: false,
      startReview: () => {},
      logout: () => {},
    }}>
      {children}
    </AuthContext.Provider>
  );
}
