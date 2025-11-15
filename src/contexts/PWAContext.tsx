// contexts/PWAContext.tsx

import React, { createContext, useContext, ReactNode } from 'react';
import { usePWAInstall } from '@/hooks/usePWAInstall';

interface PWAContextValue extends ReturnType<typeof usePWAInstall> {}

const PWAContext = createContext<PWAContextValue | undefined>(undefined);

export const PWAProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const pwaState = usePWAInstall({
    minPageViews: 2,
    minTimeOnSite: 30, // 30 seconds
    promptTiming: 'engagement',
    enableAnalytics: true,
    enableLogging: import.meta.env.DEV,
  });

  return <PWAContext.Provider value={pwaState}>{children}</PWAContext.Provider>;
};

export const usePWA = () => {
  const context = useContext(PWAContext);
  if (!context) {
    throw new Error('usePWA must be used within PWAProvider');
  }
  return context;
};