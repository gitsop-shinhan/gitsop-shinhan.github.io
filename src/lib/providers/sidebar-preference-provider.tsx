'use client';

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

const SIDEBAR_COLLAPSED_STORAGE_KEY = 'sidebarCollapsed';

interface SidebarPreferenceContextType {
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
}

const SidebarPreferenceContext = createContext<SidebarPreferenceContextType | undefined>(undefined);

export function SidebarPreferenceProvider({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(SIDEBAR_COLLAPSED_STORAGE_KEY);
    if (saved === null) return;

    setCollapsed(saved === 'true');
  }, []);

  useEffect(() => {
    localStorage.setItem(SIDEBAR_COLLAPSED_STORAGE_KEY, String(collapsed));
  }, [collapsed]);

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
