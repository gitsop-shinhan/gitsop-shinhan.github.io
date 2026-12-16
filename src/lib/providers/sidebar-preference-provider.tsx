'use client';

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

interface SidebarPreferenceContextType {
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
}

const SidebarPreferenceContext = createContext<SidebarPreferenceContextType | undefined>(undefined);

export function SidebarPreferenceProvider({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);

  const value = useMemo<SidebarPreferenceContextType>(() => ({
    collapsed,
    setCollapsed,
  }), [collapsed]);

  return (
    <SidebarPreferenceContext.Provider value={value}>
      {children}
    </SidebarPreferenceContext.Provider>
  );
}

export function useSidebarPreference() {
  const context = useContext(SidebarPreferenceContext);
  if (context === undefined) {
    throw new Error('useSidebarPreference must be used within a SidebarPreferenceProvider');
  }
  return context;
}
