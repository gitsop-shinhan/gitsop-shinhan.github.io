'use client';

import { createContext } from 'react';

export const MergeRequestTitleContext = createContext<((title: string) => void) | null>(null);
