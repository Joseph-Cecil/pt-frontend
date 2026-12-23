// main.tsx

import "@fontsource/bricolage-grotesque/latin-600.css"
import "@fontsource/bricolage-grotesque/latin-800.css"
import "@fontsource/dm-sans/latin-400.css"
import "@fontsource/dm-sans/latin-500.css"
import "@fontsource/dm-sans/latin-700.css"
import "./fonts/cedi.css"
// Must run before React mounts: Chrome fires beforeinstallprompt only once.
import "./lib/installPrompt"
import { recordLanding } from "./lib/landing"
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
import NotificationClickBridge from './components/pwa/NotificationClickBridge'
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
      // Polls pause while the app is in the background (react-query's focus
      // manager tracks visibilitychange); live queries opt back in to a
      // foreground refetch via liveQuery() in utils/livePoll.
      refetchIntervalInBackground: false,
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
  if (!isUpdateAvailable && !isReloading) {
    return null;
  }

  // Sits above the customer tab bar and the staff bottom nav on phones, and
  // above any open modal (whose body-level pointer-events lock it opts out of).
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-auto fixed inset-x-4 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-[100] mx-auto flex max-w-sm items-center gap-3 rounded-2xl bg-ago-ink py-3 pl-4 pr-3 font-friendly text-white shadow-xl animate-slide-up lg:bottom-6 lg:left-auto lg:right-6 lg:mx-0"
    >
      {isReloading ? (
        <>
          <span className="h-5 w-5 flex-shrink-0 animate-spin rounded-full border-2 border-white/30 border-t-white" aria-hidden="true" />
          <p className="text-sm font-semibold">Updating AgoDeliver…</p>
        </>
      ) : (
        <>
          <p className="min-w-0 flex-1 text-sm leading-snug">
            <span className="block font-semibold">Update available</span>
            <span className="text-white/70">Reload when you're ready.</span>
          </p>
          <button
            type="button"
            onClick={onDismiss}
            className="min-h-[44px] rounded-full px-3 text-sm font-medium text-white/80 hover:text-white"
          >
            Later
          </button>
          <button
            type="button"
            onClick={onUpdate}
            className="min-h-[44px] rounded-full bg-ago-sun px-4 text-sm font-bold text-ago-ink hover:bg-ago-sun/90"
          >
            Reload
          </button>
        </>
      )}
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

  return (
    <>
      <PWASplash ready={isInitialized} />

      {isInitialized ? (
        <PWAProvider>
          <AppRoutes />
        </PWAProvider>
      ) : (
        <LoadingScreen
          variant="auto"
          message="Loading AgoDeliver..."
          subtext="Hang tight while we verify your session."
        />
      )}

      <Toaster visibleToasts={1} position="top-right" richColors />

      <NotificationClickBridge />

      <ServiceWorkerUpdater
        isUpdateAvailable={!!updateInfo?.available}
        onUpdate={applyUpdate}
        onDismiss={dismissUpdate}
        isReloading={isReloading}
      />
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
    // Off: they fetched files no screen uses and prefetched routes that
    // don't exist, costing data on every launch.
    enablePreloading: false,
    enableImageOptimization: true,
    enableCodeSplitting: false,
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
recordLanding();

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