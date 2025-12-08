// components/TutorialTrigger.tsx

import React, { useEffect, useRef, useCallback, useState } from 'react';
import { useTutorial } from '@/contexts/TutorialContext';
import { Button } from './ui/button';
import { Sparkles, X, RotateCcw, Info, Award } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TutorialTriggerProps {
  page: string;
  className?: string;
  showButton?: boolean;
  autoStart?: boolean;
  delay?: number;
  forceShow?: boolean;
  variant?: 'default' | 'floating' | 'inline' | 'badge';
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
    hasCompletedTutorial,
    isActive,
    currentTutorial,
    skipTutorial,
    resetTutorial,
    getTutorialProgress,
  } = useTutorial();

  const [showFloating, setShowFloating] = useState(false);
  const sessionKeyRef = useRef(`tutorial_${page}_session_shown`);
  const globalKeyRef = useRef('tutorial_global_dismissed');

  const hasBeenShownInSession = useCallback(() => {
    return sessionStorage.getItem(sessionKeyRef.current) === 'true';
  }, []);

  const areAllTutorialsDismissed = useCallback(() => {
    return localStorage.getItem(globalKeyRef.current) === 'true';
  }, []);

  const markAsShownInSession = useCallback(() => {
    sessionStorage.setItem(sessionKeyRef.current, 'true');
  }, []);

  const dismissAllTutorials = useCallback(() => {
    localStorage.setItem(globalKeyRef.current, 'true');
  }, []);

  const handleStartTutorial = useCallback(() => {
    markAsShownInSession();
    startTutorial(page);
    onTutorialStart?.();
    setShowFloating(false);
  }, [page, startTutorial, onTutorialStart, markAsShownInSession]);

  const handleDismissFloating = useCallback(() => {
    setShowFloating(false);
    skipTutorial();
    markAsShownInSession();
    dismissAllTutorials();  // Global dismissal - don't auto-show tutorials anymore
  }, [skipTutorial, markAsShownInSession, dismissAllTutorials]);

  const handleDismissTemporary = useCallback(() => {
    setShowFloating(false);
    markAsShownInSession();  // Just for this session
  }, [markAsShownInSession]);

  // Auto-start logic - IMPROVED to be less annoying
  useEffect(() => {
    const hasSeen = hasSeenTutorial(page);
    const hasCompleted = hasCompletedTutorial(page);
    const hasShownInSession = hasBeenShownInSession();
    const globallyDismissed = areAllTutorialsDismissed();

    let timeoutId: NodeJS.Timeout | null = null;

    // ONLY auto-show if:
    // 1. User explicitly wants it (forceShow) OR
    // 2. Tutorial hasn't been seen/completed AND not dismissed AND autoStart enabled
    const shouldShowTutorial =
      forceShow || (
        autoStart &&
        !hasSeen &&
        !hasCompleted &&
        !hasShownInSession &&
        !globallyDismissed &&
        !isActive
      );

    if (shouldShowTutorial) {
      markAsShownInSession();

      if (variant === 'floating') {
        timeoutId = setTimeout(() => setShowFloating(true), delay);
      } else if (autoStart || forceShow) {
        timeoutId = setTimeout(handleStartTutorial, delay);
      }
    }

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [
    page,
    autoStart,
    forceShow,
    delay,
    isActive,
    variant,
    hasSeenTutorial,
    hasCompletedTutorial,
    hasBeenShownInSession,
    areAllTutorialsDismissed,
    markAsShownInSession,
    handleStartTutorial
  ]);

  // Completion callback
  useEffect(() => {
    if (!isActive && currentTutorial?.page === page && onTutorialComplete) {
      onTutorialComplete();
    }
  }, [isActive, currentTutorial, page, onTutorialComplete]);

  if (!forceShow && hasSeenTutorial(page) && !showButton) {
    return null;
  }

  const positionClasses = {
    'top-right': 'top-4 right-4',
    'top-left': 'top-4 left-4',
    'bottom-right': 'bottom-4 right-4',
    'bottom-left': 'bottom-4 left-4'
  };

  // Floating variant
  if (variant === 'floating' && showFloating) {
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
              <h4 className="font-semibold text-sm mb-1 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-blue-500" />
                Need help getting started?
              </h4>
              <p className="text-xs text-gray-600 dark:text-gray-400 mb-3">
                Take a quick tour to learn how to use this page
              </p>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={handleStartTutorial}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  Start Tour
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleDismissTemporary}
                  className="flex-shrink-0"
                >
                  Not now
                </Button>
              </div>
            </div>
            <button
              onClick={handleDismissFloating}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 p-1"
              aria-label="Dismiss tutorial prompt permanently"
              title="Don't show tutorials automatically anymore"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Badge variant (completion indicator)
  if (variant === 'badge') {
    const progress = getTutorialProgress(page);
    const isCompleted = hasCompletedTutorial(page);

    return (
      <button
        onClick={handleStartTutorial}
        className={cn(
          "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all",
          isCompleted
            ? "bg-green-100 text-green-700 hover:bg-green-200"
            : "bg-blue-100 text-blue-700 hover:bg-blue-200",
          className
        )}
        title={isCompleted ? "Tutorial completed" : "Start tutorial"}
      >
        {isCompleted ? <Award className="w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5" />}
        {isCompleted ? 'Completed' : 'Take Tour'}
      </button>
    );
  }

  // Default button variant
  if (showButton) {
    const hasSeen = hasSeenTutorial(page);
    const isCompleted = hasCompletedTutorial(page);

    return (
      <div className={cn('inline-flex items-center gap-2', className)}>
        <Button
          variant="outline"
          size="sm"
          onClick={handleStartTutorial}
          disabled={isActive}
          className={cn(
            'flex items-center gap-2 transition-all',
            isCompleted
              ? 'bg-green-50 hover:bg-green-100 border-green-200 text-green-600'
              : hasSeen
                ? 'bg-gray-50 hover:bg-gray-100 border-gray-200 text-gray-600'
                : 'bg-blue-50 hover:bg-blue-100 border-blue-200 text-blue-600'
          )}
        >
          {isCompleted ? <Award className="w-4 h-4" /> : hasSeen ? <Info className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
          {isActive ? 'Tutorial Active' : isCompleted ? 'Review Tutorial' : hasSeen ? 'Show Tutorial' : 'Take a Tour'}
        </Button>

        {hasSeen && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => resetTutorial(page)}
            title="Reset tutorial for this page"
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