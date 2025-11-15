import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter as Router } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from 'react-query'

// Styles
import './styles.css'
import './pmndrs.css'
import './global.css'

// Core Components
import AppRoutes from './AppRoutes'
import { AuthProvider } from './auth/AuthProvider'
import { TutorialProvider } from './contexts/TutorialContext'
import TutorialOverlay from './components/TutorialOverlay'
import { Toaster } from './components/ui/sonner'

// Performance
import { usePerformanceOptimization } from './hooks/usePerformanceOptimization'

// ============================================
// Query Client Configuration
// ============================================
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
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
  // Show reloading state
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

  // Show update notification
  if (!isUpdateAvailable) {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 bg-orange-600 text-white p-4 rounded-lg shadow-lg z-50 max-w-sm animate-slide-up">
      <p className="font-semibold mb-2">New version available!</p>
      <p className="text-sm mb-3">Update to get the latest features and improvements.</p>
      <div className="flex gap-2">
        <button
          onClick={onUpdate}
          className="px-4 py-2 bg-white text-orange-600 rounded hover:bg-gray-100 transition-colors font-medium"
        >
          Update Now
        </button>
        <button
          onClick={onDismiss}
          className="px-4 py-2 bg-orange-700 rounded hover:bg-orange-800 transition-colors"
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
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Application error:', error, errorInfo);
    
    // Send to error tracking service (e.g., Sentry)
    if (import.meta.env.PROD) {
      // window.Sentry?.captureException(error, { extra: errorInfo });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="text-center p-8 max-w-md">
            <div className="text-6xl mb-4">⚠️</div>
            <h1 className="text-2xl font-bold text-gray-800 mb-4">
              Oops! Something went wrong
            </h1>
            <p className="text-gray-600 mb-6">
              We're sorry for the inconvenience. Please refresh the page to continue.
            </p>
            {import.meta.env.DEV && this.state.error && (
              <pre className="text-left text-xs bg-gray-100 p-4 rounded mb-4 overflow-auto max-h-40">
                {this.state.error.toString()}
              </pre>
            )}
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors font-medium"
            >
              Refresh Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// ============================================
// Main App Component
// ============================================
const App = () => {
  const { 
    updateInfo, 
    isReloading, 
    applyUpdate, 
    dismissUpdate,
    metrics,
    isOptimized
  } = usePerformanceOptimization({
    enablePreloading: true,
    enableImageOptimization: true,
    enableCodeSplitting: true,
    enableServiceWorker: true, // ✅ Now enabled!
    enableWebVitals: true,
    enableResourceHints: true,
    logToConsole: import.meta.env.DEV, // Only log in development
    sendToAnalytics: import.meta.env.PROD, // Only send analytics in production
  });

  // Optional: Log optimization status in dev mode
  React.useEffect(() => {
    if (import.meta.env.DEV && isOptimized) {
      console.log('📊 Performance Metrics:', metrics);
    }
  }, [isOptimized, metrics]);

  return (
    <Router>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <TutorialProvider>
            <AppRoutes />
            <TutorialOverlay />
            <Toaster 
              visibleToasts={1} 
              position="top-right" 
              richColors 
            />
            <ServiceWorkerUpdater 
              isUpdateAvailable={!!updateInfo?.available}
              onUpdate={applyUpdate}
              onDismiss={dismissUpdate}
              isReloading={isReloading}
            />
          </TutorialProvider>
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
  throw new Error('Failed to find the root element. Make sure you have <div id="root"></div> in your HTML.');
}

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);