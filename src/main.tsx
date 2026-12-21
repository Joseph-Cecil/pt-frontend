// main.tsx

import "@fontsource/cormorant-garamond/latin-400.css"
import "@fontsource/cormorant-garamond/latin-600.css"
import "@fontsource/lora/latin-400.css"
import "@fontsource/lora/latin-600.css"
import "@fontsource/bricolage-grotesque/latin-600.css"
import "@fontsource/bricolage-grotesque/latin-800.css"
import "@fontsource/dm-sans/latin-400.css"
import "@fontsource/dm-sans/latin-500.css"
import "@fontsource/dm-sans/latin-700.css"
import React, { useEffect } from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter as Router } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from 'react-query'
import { LazyMotion } from 'framer-motion'

// Styles
import './styles.css'
import './pmndrs.css'
import './global.css'

// Motion features (layout projection, gestures) load as their own chunk so the
// initial bundle carries only the LazyMotion core. The import is kicked off at
// module scope so it downloads in parallel with app startup rather than waiting
// for the first animated component to mount.
const motionFeatures = import('./lib/motion-features').then((mod) => mod.default)
const loadMotionFeatures = () => motionFeatures

// Core Components
import AppRoutes from './AppRoutes'
import { AuthProvider, useAuth } from './auth/AuthProvider'
import { PWAProvider } from './contexts/PWAContext' // ✅ Import PWAProvider
import { Toaster } from './components/ui/sonner'
import LoadingScreen from './components/loading/LoadingScreen'
import PWASplash from './components/pwa/PWASplash'
import { toast } from 'sonner'
import { ErrorBoundary } from './components/ErrorBoundary'
import { useDeliveryConfig } from './api/DeliveryConfigApi'

// Performance
import { usePerformanceOptimization } from './hooks/usePerformanceOptimization'

// ============================================
// Query Client Configuration
// ============================================
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000,
      cacheTime: 10 * 60 * 1000,
      retry: (failureCount, error: any) => {
        if (error?.response?.status >= 400 && error?.response?.status < 500) {
          return false;
        }
        return failureCount < 3;
      },
    },
    mutations: {
      retry: false,
    },
  },
});

// ============================================
// Service Worker Update Notification
// ============================================
interface ServiceWorkerUpdaterProps {
  isUpdateAvailable: boolean;
  onUpdate: () => void;
  onDismiss: () => void;
  isReloading: boolean;
}

const ServiceWorkerUpdater: React.FC<ServiceWorkerUpdaterProps> = ({
  isUpdateAvailable,
  onUpdate,
  onDismiss,
  isReloading
}) => {
  if (isReloading) {
    return (
      <div className="fixed bottom-4 right-4 bg-gray-800 text-white p-4 rounded-lg shadow-lg z-50 max-w-sm">
        <div className="flex items-center gap-3">
          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
          <p className="font-semibold">Applying update...</p>
        </div>
      </div>
    );
  }

  if (!isUpdateAvailable) {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 bg-gold-deep text-white p-4 rounded-lg shadow-lg z-50 max-w-sm animate-slide-up">
      <p className="font-semibold mb-2">New version available!</p>
      <p className="text-sm mb-3">Update to get the latest features and improvements.</p>
      <div className="flex gap-2">
        <button
          onClick={onUpdate}
          className="px-4 py-2 bg-white text-gold-deep rounded hover:bg-gray-100 transition-colors font-medium"
        >
          Update Now
        </button>
        <button
          onClick={onDismiss}
          className="px-4 py-2 bg-gold-deep rounded hover:bg-gold-deep transition-colors"
        >
          Later
        </button>
      </div>
    </div>
  );
};

// ============================================
// Error Boundary
// ============================================
// Imported ErrorBoundary to replace inline class

// ============================================
// Main App Component
// ============================================
type AppShellProps = {
  updateInfo: ReturnType<typeof usePerformanceOptimization>["updateInfo"];
  isReloading: boolean;
  applyUpdate: () => void;
  dismissUpdate: () => void;
};

const AppShell: React.FC<AppShellProps> = ({
  updateInfo,
  isReloading,
  applyUpdate,
  dismissUpdate,
}) => {
  const { isInitialized } = useAuth();

  /* useEffect(() => {
    if (updateInfo?.available) {
      toast.info("Update available", {
        description: "Reload to get the latest fixes and features.",
        action: {
          label: "Update",
          onClick: () => applyUpdate(),
        },
        duration: 10000,
      });
    }
  }, [updateInfo, applyUpdate]); */

  return (
    <>
      <PWASplash ready={isInitialized} />

      {isInitialized ? (
        <PWAProvider>
          <AppRoutes />
        </PWAProvider>
      ) : (
        <LoadingScreen
          message="Loading AGO Deliver..."
          subtext="Hang tight while we verify your session."
        />
      )}

      <Toaster visibleToasts={1} position="top-right" richColors />

      {/* <ServiceWorkerUpdater
        isUpdateAvailable={!!updateInfo?.available}
        onUpdate={applyUpdate}
        onDismiss={dismissUpdate}
        isReloading={isReloading}
      /> */}
    </>
  );
};

const DeliveryConfigBootstrap = () => {
  useDeliveryConfig();
  return null;
};

const App = () => {
  const {
    updateInfo,
    isReloading,
    applyUpdate,
    dismissUpdate,
  } = usePerformanceOptimization({
    enablePreloading: true,
    enableImageOptimization: true,
    enableCodeSplitting: true,
    enableServiceWorker: true,
    enableWebVitals: true,
    enableResourceHints: true,
    logToConsole: import.meta.env.DEV,
    sendToAnalytics: import.meta.env.PROD,
  });

  return (
    <Router>
      <QueryClientProvider client={queryClient}>
        <DeliveryConfigBootstrap />
        <AuthProvider>
          <AppShell
            updateInfo={updateInfo}
            isReloading={isReloading}
            applyUpdate={applyUpdate}
            dismissUpdate={dismissUpdate}
          />
        </AuthProvider>
      </QueryClientProvider>
    </Router>
  );
};

// ============================================
// Root Rendering
// ============================================
const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Failed to find the root element');
}

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <ErrorBoundary>
      <LazyMotion features={loadMotionFeatures} strict>
        <App />
      </LazyMotion>
    </ErrorBoundary>
  </React.StrictMode>
);