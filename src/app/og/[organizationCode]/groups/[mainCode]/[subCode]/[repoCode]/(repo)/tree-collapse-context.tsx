'use client';

import { createContext, useContext } from 'react';

interface TreeCollapseContextValue {
  isTreeCollapsed: boolean;
  toggleTreeCollapse: () => void;
}

const TreeCollapseContext = createContext<TreeCollapseContextValue>({
  isTreeCollapsed: false,
  toggleTreeCollapse: () => {},
});

export const TreeCollapseProvider = TreeCollapseContext.Provider;

export function useTreeCollapse() {
  return useContext(TreeCollapseContext);
}
