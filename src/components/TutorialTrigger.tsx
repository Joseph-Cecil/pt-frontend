import React, { useEffect, useRef, useCallback } from 'react';
import { useTutorial } from '@/contexts/TutorialContext';
import { useLocation } from 'react-router-dom';
import { Button } from './ui/button';
import { Sparkles, X, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TutorialTriggerProps {
  page: string;
  className?: string;
  showButton?: boolean;
  autoStart?: boolean;
  delay?: number;
  forceShow?: boolean;
  variant?: 'default' | 'floating' | 'inline';
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
  onTutorialStart?: () => void;
  onTutorialComplete?: () => void;
}

const TutorialTrigger: React.FC<TutorialTriggerProps> = ({ 
  page, 
  className = '', 
  showButton = true,
  autoStart = true,
  delay = 1000,
  forceShow = false,
  variant = 'default',
  position = 'bottom-right',
  onTutorialStart,
  onTutorialComplete
}) => {
  const { 
    startTutorial, 
    hasSeenTutorial, 
    hasSeenAnyTutorial,
    canShowTutorialAgain,
    isActive, 
    currentTutorial,
    skipTutorial,
    resetTutorial 
  } = useTutorial();
  
  const location = useLocation();
  const hasStartedRef = useRef(false);
  const timeoutRef = useRef<NodeJS.Timeout>();

  // Reset tutorial for this page
  const handleResetTutorial = useCallback(() => {
    resetTutorial(page);
    hasStartedRef.current = false;
  }, [page, resetTutorial]);

  // Start tutorial with callback
  const handleStartTutorial = useCallback(() => {
    startTutorial(page);
    onTutorialStart?.();
  }, [page, startTutorial, onTutorialStart]);

  // Auto-start tutorial logic
  useEffect(() => {
    // Clear any existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Check if we should auto-start (only if no tutorial has been seen globally)
    const shouldAutoStart = 
      autoStart && 
      !hasSeenAnyTutorial() && 
      !hasStartedRef.current &&
      !isActive;

    if (shouldAutoStart) {
      hasStartedRef.current = true;
      timeoutRef.current = setTimeout(() => {
        handleStartTutorial();
      }, delay);
    }

    // Cleanup
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [page, autoStart, hasSeenTutorial, delay, isActive, handleStartTutorial]);

  // Reset when location changes
  useEffect(() => {
    hasStartedRef.current = false;
  }, [location.pathname]);

  // Handle tutorial completion
  useEffect(() => {
    if (!isActive && currentTutorial?.page === page && hasStartedRef.current) {
      onTutorialComplete?.();
    }
  }, [isActive, currentTutorial, page, onTutorialComplete]);

  // Don't render if conditions aren't met
  if (!forceShow && hasSeenAnyTutorial() && !showButton) {
    return null;
  }

  // Floating variant with dismiss button
  if (variant === 'floating' && !hasSeenAnyTutorial()) {
    const positionClasses = {
      'top-right': 'top-4 right-4',
      'top-left': 'top-4 left-4',
      'bottom-right': 'bottom-4 right-4',
      'bottom-left': 'bottom-4 left-4'
    };

    return (
      <div 
        className={cn(
          'fixed z-50 animate-in fade-in slide-in-from-bottom-2',
          positionClasses[position],
          className
        )}
      >
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-4 max-w-sm">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1">
              <h4 className="font-semibold text-sm mb-1">Need help getting started?</h4>
              <p className="text-xs text-gray-600 dark:text-gray-400 mb-3">
                Take a quick tour to learn how to use this page
              </p>
              <Button
                size="sm"
                onClick={handleStartTutorial}
                className="w-full"
              >
                <Sparkles className="w-4 h-4 mr-2" />
                Start Tour
              </Button>
            </div>
            <button
              onClick={() => skipTutorial()}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Default button variant
  if (showButton) {
    const hasSeenAny = hasSeenAnyTutorial();
    const canShowAgain = canShowTutorialAgain();
    
    // Don't show button if tutorial has been seen and 20 minutes have passed
    if (hasSeenAny && !canShowAgain) {
      return null;
    }
    
    return (
      <div className={cn('inline-flex items-center gap-2', className)}>
        <Button
          variant="outline"
          size="sm"
          onClick={handleStartTutorial}
          disabled={isActive}
          className={cn(
            'flex items-center gap-2 transition-all',
            hasSeenAny 
              ? 'bg-gray-50 hover:bg-gray-100 dark:bg-gray-900/20 dark:hover:bg-gray-900/40 border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-400'
              : 'bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/20 dark:hover:bg-blue-900/40 border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400 animate-pulse'
          )}
        >
          <Sparkles className="w-4 h-4" />
          {isActive ? 'Tutorial Active' : hasSeenAny ? 'Show Tutorial Again' : 'Take a Tour'}
        </Button>
        
        {hasSeenAny && canShowAgain && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleResetTutorial}
            title="Reset tutorial"
            className="p-2"
          >
            <RotateCcw className="w-4 h-4" />
          </Button>
        )}
      </div>
    );
  }

  return null;
};

export default TutorialTrigger;