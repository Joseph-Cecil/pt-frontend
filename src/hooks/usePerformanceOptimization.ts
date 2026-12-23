// hooks/usePerformanceOptimization.ts

import { useEffect, useCallback, useRef, useState } from 'react';

// ============================================
// Types & Interfaces
// ============================================

interface PerformanceOptimizationOptions {
  enablePreloading?: boolean;
  enableImageOptimization?: boolean;
  enableCodeSplitting?: boolean;
  enableServiceWorker?: boolean;
  enableWebVitals?: boolean;
  enableResourceHints?: boolean;
  enablePrefetch?: boolean;
  logToConsole?: boolean;
  sendToAnalytics?: boolean;
}

interface PerformanceMetric {
  name: string;
  value: number;
  id?: string;
  delta?: number;
  rating?: 'good' | 'needs-improvement' | 'poor';
}

interface WebVitalsMetrics {
  LCP: number | null;
  INP: number | null;
  CLS: number | null;
  FCP: number | null;
  TTFB: number | null;
}

interface ServiceWorkerUpdateInfo {
  worker: ServiceWorker;
  available: boolean;
}

// ============================================
// Main Hook
// ============================================

export const usePerformanceOptimization = (
  options: PerformanceOptimizationOptions = {}
) => {
  const {
    enablePreloading = true,
    enableImageOptimization = true,
    enableCodeSplitting = true,
    enableServiceWorker = true,
    enableWebVitals = true,
    enableResourceHints = true,
    enablePrefetch = true,
    logToConsole = true,
    sendToAnalytics = false
  } = options;

  // State
  const [metrics, setMetrics] = useState<WebVitalsMetrics>({
    LCP: null,
    INP: null,
    CLS: null,
    FCP: null,
    TTFB: null
  });

  const [isOptimized, setIsOptimized] = useState(false);
  const [updateInfo, setUpdateInfo] = useState<ServiceWorkerUpdateInfo | null>(null);
  const [isReloading, setIsReloading] = useState(false);

  // Refs for cleanup
  const observersRef = useRef<IntersectionObserver[]>([]);
  const performanceObserverRef = useRef<PerformanceObserver | null>(null);
  const swRegistrationRef = useRef<ServiceWorkerRegistration | null>(null);
  const shouldReloadRef = useRef(false);

  // ============================================
  // Logging Utility
  // ============================================

  const log = useCallback((message: string, data?: any) => {
    if (logToConsole) {
      console.log(`[Performance] ${message}`, data || '');
    }
  }, [logToConsole]);

  // ============================================
  // Analytics Integration
  // ============================================

  const sendToAnalyticsService = useCallback((metric: PerformanceMetric) => {
    if (!sendToAnalytics) return;

    // Google Analytics (gtag.js)
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', metric.name, {
        event_category: 'Web Vitals',
        event_label: metric.id || 'unknown',
        value: Math.round(metric.value),
        metric_rating: metric.rating,
        non_interaction: true,
      });
    }

    // Google Analytics (ga.js - legacy)
    if (typeof window !== 'undefined' && (window as any).ga) {
      (window as any).ga('send', 'event', {
        eventCategory: 'Web Vitals',
        eventAction: metric.name,
        eventValue: Math.round(metric.value),
        eventLabel: metric.rating,
        nonInteraction: true,
      });
    }

    // Custom analytics endpoint
    if (typeof window !== 'undefined') {
      fetch('/api/analytics/performance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          metric: metric.name,
          value: metric.value,
          rating: metric.rating,
          timestamp: Date.now(),
          url: window.location.href,
          userAgent: navigator.userAgent
        })
      }).catch(() => {
        // Silent fail
      });
    }
  }, [sendToAnalytics]);

  // ============================================
  // Web Vitals Monitoring
  // ============================================

  const getRating = (name: string, value: number): 'good' | 'needs-improvement' | 'poor' => {
    const thresholds: Record<string, [number, number]> = {
      LCP: [2500, 4000],
      INP: [200, 500],
      CLS: [0.1, 0.25],
      FCP: [1800, 3000],
      TTFB: [800, 1800]
    };

    const [good, poor] = thresholds[name] || [0, 0];
    if (value <= good) return 'good';
    if (value <= poor) return 'needs-improvement';
    return 'poor';
  };

  const reportMetric = useCallback((metric: PerformanceMetric) => {
    const rating = metric.rating || getRating(metric.name, metric.value);
    const fullMetric = { ...metric, rating };

    log(`${metric.name}: ${metric.value.toFixed(2)}ms (${rating})`, fullMetric);

    setMetrics(prev => ({
      ...prev,
      [metric.name]: metric.value
    }));

    sendToAnalyticsService(fullMetric);
  }, [log, sendToAnalyticsService]);

  const measureWebVitals = useCallback(() => {
    if (!enableWebVitals || typeof window === 'undefined') return;

    try {
      import('web-vitals').then(({ onCLS, onINP, onFCP, onLCP, onTTFB }) => {
        onCLS((metric) => reportMetric({ 
          name: 'CLS', 
          value: metric.value,
          id: metric.id,
          delta: metric.delta,
          rating: metric.rating
        }));
        
        onINP((metric) => reportMetric({ 
          name: 'INP', 
          value: metric.value,
          id: metric.id,
          delta: metric.delta,
          rating: metric.rating
        }));
        
        onFCP((metric) => reportMetric({ 
          name: 'FCP', 
          value: metric.value,
          id: metric.id,
          delta: metric.delta,
          rating: metric.rating
        }));
        
        onLCP((metric) => reportMetric({ 
          name: 'LCP', 
          value: metric.value,
          id: metric.id,
          delta: metric.delta,
          rating: metric.rating
        }));
        
        onTTFB((metric) => reportMetric({ 
          name: 'TTFB', 
          value: metric.value,
          id: metric.id,
          delta: metric.delta,
          rating: metric.rating
        }));

        log('✅ Web Vitals monitoring initialized (LCP, INP, CLS, FCP, TTFB)');
      }).catch(error => {
        log('⚠️ Failed to load web-vitals library. Install: npm install web-vitals', error);
        measureBasicPerformance();
      });
    } catch (error) {
      log('❌ Error initializing Web Vitals', error);
    }
  }, [enableWebVitals, reportMetric, log]);

  const measureBasicPerformance = useCallback(() => {
    if (typeof window === 'undefined' || !window.performance) return;

    const measure = () => {
      try {
        const perfData = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
        
        if (perfData) {
          const ttfb = perfData.responseStart - perfData.requestStart;
          reportMetric({ name: 'TTFB', value: ttfb });

          const dcl = perfData.domContentLoadedEventEnd - perfData.domContentLoadedEventStart;
          reportMetric({ name: 'DCL', value: dcl });

          const loadComplete = perfData.loadEventEnd - perfData.loadEventStart;
          reportMetric({ name: 'Load', value: loadComplete });
        }

        const fcp = performance.getEntriesByName('first-contentful-paint')[0];
        if (fcp) {
          reportMetric({ name: 'FCP', value: fcp.startTime });
        }

        if ('PerformanceObserver' in window) {
          try {
            const lcpObserver = new PerformanceObserver((list) => {
              const entries = list.getEntries();
              const lastEntry = entries[entries.length - 1] as any;
              reportMetric({ 
                name: 'LCP', 
                value: lastEntry.renderTime || lastEntry.loadTime 
              });
            });
            
            lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
            performanceObserverRef.current = lcpObserver;
          } catch (e) {
            // LCP not supported
          }
        }
      } catch (error) {
        console.error('Error measuring performance:', error);
      }
    };

    if ('requestIdleCallback' in window) {
      requestIdleCallback(measure);
    } else {
      setTimeout(measure, 0);
    }
  }, [reportMetric]);

  // ============================================
  // Resource Preloading
  // ============================================

  const preloadCriticalResources = useCallback(() => {
    if (!enablePreloading || typeof document === 'undefined') return;

    const addPreload = (href: string, as: string, type?: string, crossorigin?: string) => {
      if (document.querySelector(`link[href="${href}"]`)) return;

      const link = document.createElement('link');
      link.rel = 'preload';
      link.href = href;
      link.as = as;
      if (type) link.type = type;
      if (crossorigin) link.crossOrigin = crossorigin;
      
      link.onerror = () => log(`Failed to preload: ${href}`);
      
      document.head.appendChild(link);
    };

    // Fonts are bundled by @fontsource and pages preload their own hero
    // images, so only the app icon used by the install prompt is warmed here.
    addPreload('/brand/agodeliver-app-icon-192.png?v=2', 'image');

    log('Critical resources preloaded');
  }, [enablePreloading, log]);

  // ============================================
  // Resource Hints
  // ============================================

  const addResourceHints = useCallback(() => {
    if (!enableResourceHints || typeof document === 'undefined') return;

    // Fonts are self-hosted, so no Google Fonts connections: each unused
    // preconnect wakes the phone's radio for nothing.
    const hints = [
      { rel: 'dns-prefetch', href: 'https://res.cloudinary.com' },
    ];

    const apiUrl = import.meta.env.VITE_API_BASE_URL;
    if (apiUrl) {
      hints.push({ rel: 'preconnect', href: apiUrl });
    }

    hints.forEach(hint => {
      if (document.querySelector(`link[href="${hint.href}"][rel="${hint.rel}"]`)) return;

      const link = document.createElement('link');
      link.rel = hint.rel;
      link.href = hint.href;
      if ((hint as any).crossorigin) {
        link.crossOrigin = (hint as any).crossorigin;
      }
      document.head.appendChild(link);
    });

    log('Resource hints added');
  }, [enableResourceHints, log]);

  // ============================================
  // Image Optimization
  // ============================================

  const optimizeImages = useCallback(() => {
    if (!enableImageOptimization || typeof window === 'undefined') return;

    const images = document.querySelectorAll('img:not([loading])');
    images.forEach(img => {
      img.setAttribute('loading', 'lazy');
      img.setAttribute('decoding', 'async');
    });

    if ('IntersectionObserver' in window) {
      const imageObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              const img = entry.target as HTMLImageElement;
              
              if (img.dataset.src) {
                img.src = img.dataset.src;
                img.removeAttribute('data-src');
              }

              if (img.dataset.srcset) {
                img.srcset = img.dataset.srcset;
                img.removeAttribute('data-srcset');
              }

              imageObserver.unobserve(img);
            }
          });
        },
        {
          rootMargin: '50px',
          threshold: 0.01
        }
      );

      const lazyImages = document.querySelectorAll('img[data-src]');
      lazyImages.forEach(img => imageObserver.observe(img));
      
      observersRef.current.push(imageObserver);
      
      if (lazyImages.length > 0) {
        log(`Lazy loading ${lazyImages.length} images`);
      }
    }
  }, [enableImageOptimization, log]);

  // ============================================
  // Service Worker Registration & Update Handling
  // ============================================

  useEffect(() => {
    if (!enableServiceWorker || typeof window === 'undefined' || !('serviceWorker' in navigator)) {
      return;
    }

    let isMounted = true;
    let loadHandler: (() => void) | null = null;
    const swUrl = '/service-worker.js';

    const controllerChangeHandler = () => {
      if (!shouldReloadRef.current) {
        log('ℹ️ Service worker controller changed without manual update – skipping auto reload');
        return;
      }

      shouldReloadRef.current = false;
      log('🔄 Applying service worker update (manual trigger)');
      window.location.reload();
    };

    navigator.serviceWorker.addEventListener('controllerchange', controllerChangeHandler);

    const register = async () => {
      if (swRegistrationRef.current) return;

      try {
        const registration = await navigator.serviceWorker.register(swUrl);
        if (!isMounted) return;

        swRegistrationRef.current = registration;
        log('✅ Service Worker registered', registration.scope);

        // An update that finished installing in an earlier visit is still
        // waiting for the user's go-ahead.
        if (registration.waiting && navigator.serviceWorker.controller) {
          setUpdateInfo({ worker: registration.waiting, available: true });
        }

        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          if (!newWorker) return;

          newWorker.addEventListener('statechange', () => {
            if (
              newWorker.state === 'installed' &&
              navigator.serviceWorker.controller
            ) {
              log('✨ New service worker update detected');
              setUpdateInfo((prev) => {
                if (prev?.worker === newWorker && prev.available) {
                  return prev;
                }
                return { worker: newWorker, available: true };
              });
            }
          });
        });
      } catch (error) {
        log('❌ Service Worker registration failed', error);
      }
    };

    if (document.readyState === 'complete') {
      register();
    } else {
      loadHandler = () => register();
      window.addEventListener('load', loadHandler);
    }

    // Installed apps can stay open for days. Look for a new version when the
    // app comes back to the foreground, at most every 30 minutes.
    let lastUpdateCheck = Date.now();
    const visibilityHandler = () => {
      if (document.hidden || !swRegistrationRef.current) return;
      if (Date.now() - lastUpdateCheck < 30 * 60 * 1000) return;
      lastUpdateCheck = Date.now();
      swRegistrationRef.current.update().catch(() => undefined);
    };
    document.addEventListener('visibilitychange', visibilityHandler);

    return () => {
      isMounted = false;
      document.removeEventListener('visibilitychange', visibilityHandler);
      navigator.serviceWorker.removeEventListener('controllerchange', controllerChangeHandler);
      if (loadHandler) {
        window.removeEventListener('load', loadHandler);
      }
    };
  }, [enableServiceWorker, log]);

  // ============================================
  // Service Worker Update Actions (NEW)
  // ============================================

  const applyUpdate = useCallback(() => {
    if (updateInfo?.worker) {
      log('🚀 Applying service worker update...');
      shouldReloadRef.current = true;
      setIsReloading(true);
      updateInfo.worker.postMessage({ type: 'SKIP_WAITING' });
      setUpdateInfo(null);
    }
  }, [updateInfo, log]);

  const dismissUpdate = useCallback(() => {
    log('👍 Service worker update dismissed');
    setUpdateInfo(null);
  }, [log]);

  // ============================================
  // Code Splitting & Bundle Optimization
  // ============================================

  const optimizeBundleLoading = useCallback(() => {
    if (!enableCodeSplitting || typeof window === 'undefined') return;

    const prefetchRoute = (route: string) => {
      if (document.querySelector(`link[href="${route}"]`)) return;
      
      const link = document.createElement('link');
      link.rel = 'prefetch';
      link.href = route;
      link.as = 'document';
      document.head.appendChild(link);
    };

    if ('requestIdleCallback' in window) {
      requestIdleCallback(() => {
        const commonRoutes = ['/orders', '/dashboard', '/settings'];
        commonRoutes.forEach(route => prefetchRoute(route));
        log('Prefetched common routes');
      });
    }
  }, [enableCodeSplitting, log]);

  // ============================================
  // Performance Measurement Utility
  // ============================================

  const measurePerformance = useCallback((name: string, fn: () => void | Promise<void>) => {
    if (typeof window === 'undefined' || !window.performance) {
      fn();
      return;
    }

    const startMark = `${name}-start`;
    const endMark = `${name}-end`;

    performance.mark(startMark);
    
    const complete = () => {
      performance.mark(endMark);
      performance.measure(name, startMark, endMark);
      const measure = performance.getEntriesByName(name)[0];
      log(`⏱️ ${name} took ${measure.duration.toFixed(2)}ms`);
      
      performance.clearMarks(startMark);
      performance.clearMarks(endMark);
      performance.clearMeasures(name);
    };

    const result = fn();
    
    if (result instanceof Promise) {
      result.then(complete).catch(complete);
    } else {
      complete();
    }
  }, [log]);

  // ============================================
  // Memory Monitoring
  // ============================================

  const monitorMemory = useCallback(() => {
    if (typeof window === 'undefined') return;

    const memory = (performance as any).memory;
    if (memory) {
      const usedMB = (memory.usedJSHeapSize / 1048576).toFixed(2);
      const totalMB = (memory.jsHeapSizeLimit / 1048576).toFixed(2);
      log(`💾 Memory: ${usedMB}MB / ${totalMB}MB`);
    }
  }, [log]);

  // ============================================
  // Initialize All Optimizations
  // ============================================

  useEffect(() => {
    if (isOptimized) return;

    log('🚀 Initializing performance optimizations...');

    addResourceHints();
    preloadCriticalResources();
    optimizeImages();
    optimizeBundleLoading();
    measureWebVitals();

    if (import.meta.env.DEV) {
      const memoryInterval = setInterval(monitorMemory, 30000);
      return () => clearInterval(memoryInterval);
    }

    setIsOptimized(true);
    log('✅ Performance optimizations complete');

    return () => {
      observersRef.current.forEach(observer => observer.disconnect());
      observersRef.current = [];
      performanceObserverRef.current?.disconnect();
    };
  }, [
    isOptimized,
    addResourceHints,
    preloadCriticalResources,
    optimizeImages,
    optimizeBundleLoading,
    measureWebVitals,
    monitorMemory,
    log
  ]);

  return {
    metrics,
    isOptimized,
    updateInfo,
    isReloading,
    applyUpdate,
    dismissUpdate,
    preloadCriticalResources,
    optimizeImages,
    optimizeBundleLoading,
    measurePerformance,
    reportMetric,
    monitorMemory,
    log
  };
};

// ============================================
// Standalone Web Vitals Reporter
// ============================================

export const reportWebVitals = (onPerfEntry?: (metric: PerformanceMetric) => void) => {
  if (onPerfEntry && typeof window !== 'undefined') {
    import('web-vitals').then(({ onCLS, onINP, onFCP, onLCP, onTTFB }) => {
      onCLS(onPerfEntry as any);
      onINP(onPerfEntry as any);
      onFCP(onPerfEntry as any);
      onLCP(onPerfEntry as any);
      onTTFB(onPerfEntry as any);
    }).catch(() => {
      console.warn('web-vitals library not found. Install: npm install web-vitals');
    });
  }
};