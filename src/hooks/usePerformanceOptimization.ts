// hooks/usePerformanceOptimization.ts
import { useEffect, useCallback, useRef } from 'react';

interface PerformanceOptimizationOptions {
  enablePreloading?: boolean;
  enableImageOptimization?: boolean;
  enableCodeSplitting?: boolean;
  enableServiceWorker?: boolean;
}

interface PerformanceMetric {
  name: string;
  value: number;
  id?: string;
  delta?: number;
}

export const usePerformanceOptimization = (options: PerformanceOptimizationOptions = {}) => {
  const {
    enablePreloading = true,
    enableImageOptimization = true,
    enableCodeSplitting = true,
    enableServiceWorker = true
  } = options;

  // Keep track of observers for cleanup
  const observersRef = useRef<IntersectionObserver[]>([]);

  // Preload critical resources
  const preloadCriticalResources = useCallback(() => {
    if (!enablePreloading) return;

    // Preload critical fonts
    const fontLink = document.createElement('link');
    fontLink.rel = 'preload';
    fontLink.href = '/fonts/inter-var.woff2';
    fontLink.as = 'font';
    fontLink.type = 'font/woff2';
    fontLink.crossOrigin = 'anonymous';
    document.head.appendChild(fontLink);

    // Preload critical images
    const criticalImages = [
      '/logo.jpg',
      '/back.webp'
    ];

    criticalImages.forEach(src => {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.href = src;
      link.as = 'image';
      document.head.appendChild(link);
    });
  }, [enablePreloading]);

  // Optimize images
  const optimizeImages = useCallback(() => {
    if (!enableImageOptimization) return;

    // Add loading="lazy" to all images that don't have it
    const images = document.querySelectorAll('img:not([loading])');
    images.forEach(img => {
      img.setAttribute('loading', 'lazy');
    });

    // Add intersection observer for better image loading
    if ('IntersectionObserver' in window) {
      const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const img = entry.target as HTMLImageElement;
            if (img.dataset.src) {
              img.src = img.dataset.src;
              img.removeAttribute('data-src');
              imageObserver.unobserve(img);
            }
          }
        });
      });

      const lazyImages = document.querySelectorAll('img[data-src]');
      lazyImages.forEach(img => imageObserver.observe(img));
      
      // Store observer for cleanup
      observersRef.current.push(imageObserver);
    }
  }, [enableImageOptimization]);

  // Register service worker
  const registerServiceWorker = useCallback(() => {
    if (!enableServiceWorker || !('serviceWorker' in navigator)) return;

    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/service-worker.js')
        .then(registration => {
          console.log('SW registered: ', registration);
        })
        .catch(registrationError => {
          console.log('SW registration failed: ', registrationError);
        });
    });
  }, [enableServiceWorker]);

  // Optimize bundle loading
  const optimizeBundleLoading = useCallback(() => {
    if (!enableCodeSplitting) return;

    // Add resource hints for better loading
    const addResourceHints = () => {
      const hints = [
        { rel: 'dns-prefetch', href: 'https://fonts.googleapis.com' },
        { rel: 'dns-prefetch', href: 'https://fonts.gstatic.com' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: 'anonymous' }
      ];

      hints.forEach(hint => {
        const link = document.createElement('link');
        link.rel = hint.rel;
        link.href = hint.href;
        if (hint.crossorigin) {
          link.crossOrigin = hint.crossorigin;
        }
        document.head.appendChild(link);
      });
    };

    addResourceHints();
  }, [enableCodeSplitting]);

  // Performance measurement utility
  const measurePerformance = useCallback((name: string, fn: () => void) => {
    if ('performance' in window) {
      performance.mark(`${name}-start`);
      fn();
      performance.mark(`${name}-end`);
      performance.measure(name, `${name}-start`, `${name}-end`);
      const measure = performance.getEntriesByName(name)[0];
      console.log(`${name} took ${measure.duration}ms`);
    } else {
      fn();
    }
  }, []);

  // Report performance metrics
  const reportMetric = useCallback((metric: PerformanceMetric) => {
    // Log to console
    console.log(`[Performance] ${metric.name}:`, metric.value);

    // Send to analytics if available
    if (typeof gtag !== 'undefined') {
      gtag('event', 'performance', {
        event_category: 'Web Vitals',
        event_label: metric.name,
        value: Math.round(metric.value),
        non_interaction: true,
      });
    }
  }, []);

  // Initialize all optimizations
  useEffect(() => {
    preloadCriticalResources();
    optimizeImages();
    registerServiceWorker();
    optimizeBundleLoading();

    // Cleanup
    return () => {
      observersRef.current.forEach(observer => observer.disconnect());
      observersRef.current = [];
    };
  }, [preloadCriticalResources, optimizeImages, registerServiceWorker, optimizeBundleLoading]);

  // Return optimization utilities INCLUDING reportMetric
  return {
    preloadCriticalResources,
    optimizeImages,
    registerServiceWorker,
    optimizeBundleLoading,
    measurePerformance,
    reportMetric // <-- This was missing!
  };
};

function gtag(arg0: string, arg1: string, arg2: { event_category: string; event_label: string; value: number; non_interaction: boolean; }) {
  throw new Error('Function not implemented.');
}
