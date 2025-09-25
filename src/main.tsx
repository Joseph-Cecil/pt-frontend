import React from 'react'
import ReactDOM from 'react-dom/client'
import './styles.css';
import './pmndrs.css';
import './global.css'
import { BrowserRouter as Router } from 'react-router-dom'
import AppRoutes from './AppRoutes'
import { AuthProvider } from './auth/AuthProvider'
import { QueryClient, QueryClientProvider } from 'react-query'
import { Toaster } from './components/ui/sonner'
import { TutorialProvider } from './contexts/TutorialContext'
import TutorialOverlay from './components/TutorialOverlay'
import { usePerformanceOptimization } from './hooks/usePerformanceOptimization'

// Optimized query client with better caching and performance
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
      retry: (failureCount, error: any) => {
        // Don't retry on 4xx errors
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

// Performance optimization component
const PerformanceOptimizer = () => {
  usePerformanceOptimization({
    enablePreloading: true,
    enableImageOptimization: true,
    enableCodeSplitting: true,
    enableServiceWorker: false // Set to false since we handle it separately
  });

  return null;
};

// Service Worker Registration and Update Handling
const registerServiceWorker = async () => {
  // Register service worker in all environments to support dev testing
  if ('serviceWorker' in navigator) {
    try {
      const registration = await navigator.serviceWorker.register('/service-worker.js');
      console.log('ServiceWorker registration successful with scope:', registration.scope);

      // Handle service worker updates
      registration.addEventListener('updatefound', () => {
        const newWorker = registration.installing;
        if (newWorker) {
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              // New service worker available
              console.log('New service worker available');
              
              // Show custom update notification
              showUpdateNotification(newWorker);
            }
          });
        }
      });

      // Handle service worker state changes
      // Replace auto-reload with a gentle banner prompting the user once
      let prompted = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!prompted) {
          prompted = true;
          const banner = document.createElement('div');
          banner.className = 'update-notification';
          banner.innerHTML = `
            <div class="fixed bottom-4 right-4 bg-orange-600 text-white p-4 rounded-lg shadow-lg z-50 max-w-sm animate-slide-up">
              <p class="font-semibold mb-2">App updated</p>
              <p class="text-sm mb-3">Reload to see the latest version.</p>
              <div class="flex gap-2">
                <button id="reload-now" class="px-4 py-2 bg-white text-orange-600 rounded hover:bg-gray-100 transition-colors">Reload</button>
                <button id="reload-later" class="px-4 py-2 bg-orange-700 rounded hover:bg-orange-800 transition-colors">Later</button>
              </div>
            </div>`;
          document.body.appendChild(banner);
          document.getElementById('reload-now')?.addEventListener('click', () => {
            window.location.reload();
          });
          document.getElementById('reload-later')?.addEventListener('click', () => {
            banner.remove();
          });
        }
      });

    } catch (error) {
      console.error('ServiceWorker registration failed:', error);
    }
  }
};

// Custom update notification
const showUpdateNotification = (worker: ServiceWorker) => {
  const updateBanner = document.createElement('div');
  updateBanner.className = 'update-notification';
  updateBanner.innerHTML = `
    <div class="fixed bottom-4 right-4 bg-orange-600 text-white p-4 rounded-lg shadow-lg z-50 max-w-sm animate-slide-up">
      <p class="font-semibold mb-2">New version available!</p>
      <p class="text-sm mb-3">Update to get the latest features and improvements.</p>
      <div class="flex gap-2">
        <button id="update-now" class="px-4 py-2 bg-white text-orange-600 rounded hover:bg-gray-100 transition-colors">
          Update Now
        </button>
        <button id="update-later" class="px-4 py-2 bg-orange-700 rounded hover:bg-orange-800 transition-colors">
          Later
        </button>
      </div>
    </div>
  `;
  
  document.body.appendChild(updateBanner);
  
  document.getElementById('update-now')?.addEventListener('click', () => {
    worker.postMessage({ type: 'SKIP_WAITING' });
    updateBanner.remove();
  });
  
  document.getElementById('update-later')?.addEventListener('click', () => {
    updateBanner.remove();
  });
};

// Register service worker when page loads
window.addEventListener('load', registerServiceWorker);

// Error Boundary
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
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="text-center p-8">
            <h1 className="text-2xl font-bold text-gray-800 mb-4">
              Oops! Something went wrong
            </h1>
            <p className="text-gray-600 mb-6">
              We're sorry for the inconvenience. Please refresh the page to continue.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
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

// Get root element
const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Failed to find the root element');
}

// Render app
ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <ErrorBoundary>
      <Router>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <TutorialProvider>
              <PerformanceOptimizer />
              <AppRoutes/>
              <TutorialOverlay />
              <Toaster visibleToasts={1} position="top-right" richColors/>
            </TutorialProvider>
          </AuthProvider>
        </QueryClientProvider>
      </Router>
    </ErrorBoundary>
  </React.StrictMode>
);