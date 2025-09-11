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

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false
    }
  }
});

// Service Worker Registration and Update Handling
const registerServiceWorker = async () => {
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
              
              // Show update notification to user
              if (confirm('A new version is available! Click OK to update.')) {
                newWorker.postMessage({ type: 'SKIP_WAITING' });
                window.location.reload();
              }
            }
          });
        }
      });

      // Handle service worker state changes
      let refreshing = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!refreshing) {
          refreshing = true;
          window.location.reload();
        }
      });

    } catch (error) {
      console.error('ServiceWorker registration failed:', error);
    }
  }
};

// Register service worker when page loads
window.addEventListener('load', registerServiceWorker);

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Router>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <TutorialProvider>
            <AppRoutes/>
            <TutorialOverlay />
            <Toaster visibleToasts={1} position="top-right" richColors/>
          </TutorialProvider>
        </AuthProvider>
      </QueryClientProvider>
    </Router>
  </React.StrictMode>,
)
