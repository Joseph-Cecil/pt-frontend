// components/TutorialOverlay.tsx

import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useTutorial } from '@/contexts/TutorialContext';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { 
  X, 
  ChevronLeft, 
  ChevronRight, 
  SkipForward, 
  CheckCircle2,
  Lightbulb,
  Pause,
  Play
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

const TutorialOverlay: React.FC = () => {
  const {
    isActive,
    currentStep,
    currentTutorial,
    nextStep,
    prevStep,
    skipTutorial,
    completeTutorial,
    pauseTutorial,
    resumeTutorial,
  } = useTutorial();

  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 });
  const [isPaused, setIsPaused] = useState(false);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const highlightRef = useRef<HTMLDivElement>(null);

  const currentStepConfig = currentTutorial?.steps[currentStep];

  // Calculate tooltip position based on target element
  const calculatePosition = useCallback(() => {
    if (!currentStepConfig || !isActive) return;

    const targetElement = document.querySelector(currentStepConfig.target);
    if (!targetElement) {
      console.warn(`Target element not found: ${currentStepConfig.target}`);
      return;
    }

    const rect = targetElement.getBoundingClientRect();
    const tooltipRect = tooltipRef.current?.getBoundingClientRect();
    
    if (!tooltipRect) return;

    let top = 0;
    let left = 0;

    const offset = 20;
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    switch (currentStepConfig.position) {
      case 'top':
        top = rect.top - tooltipRect.height - offset;
        left = rect.left + (rect.width / 2) - (tooltipRect.width / 2);
        break;
      case 'bottom':
        top = rect.bottom + offset;
        left = rect.left + (rect.width / 2) - (tooltipRect.width / 2);
        break;
      case 'left':
        top = rect.top + (rect.height / 2) - (tooltipRect.height / 2);
        left = rect.left - tooltipRect.width - offset;
        break;
      case 'right':
        top = rect.top + (rect.height / 2) - (tooltipRect.height / 2);
        left = rect.right + offset;
        break;
    }

    // Keep tooltip within viewport
    if (left < 10) left = 10;
    if (left + tooltipRect.width > viewportWidth - 10) {
      left = viewportWidth - tooltipRect.width - 10;
    }
    if (top < 10) top = 10;
    if (top + tooltipRect.height > viewportHeight - 10) {
      top = viewportHeight - tooltipRect.height - 10;
    }

    setTooltipPosition({ top, left });

    // Update highlight position
    if (highlightRef.current && currentStepConfig.highlight) {
      highlightRef.current.style.top = `${rect.top - 4}px`;
      highlightRef.current.style.left = `${rect.left - 4}px`;
      highlightRef.current.style.width = `${rect.width + 8}px`;
      highlightRef.current.style.height = `${rect.height + 8}px`;
    }
  }, [currentStepConfig, isActive]);

  // Recalculate position on step change or window resize
  useEffect(() => {
    if (isActive) {
      calculatePosition();
      window.addEventListener('resize', calculatePosition);
      window.addEventListener('scroll', calculatePosition, true);

      return () => {
        window.removeEventListener('resize', calculatePosition);
        window.removeEventListener('scroll', calculatePosition, true);
      };
    }
  }, [isActive, calculatePosition]);

  // Keyboard navigation
  useEffect(() => {
    if (!isActive || isPaused) return;

    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        skipTutorial();
      } else if (e.key === 'ArrowRight' || e.key === 'Enter') {
        nextStep();
      } else if (e.key === 'ArrowLeft') {
        if (currentStep > 0) prevStep();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [isActive, isPaused, currentStep, nextStep, prevStep, skipTutorial]);

  const handlePauseResume = () => {
    if (isPaused) {
      resumeTutorial();
    } else {
      pauseTutorial();
    }
    setIsPaused(!isPaused);
  };

  if (!isActive || !currentTutorial || !currentStepConfig) {
    return null;
  }

  const progress = ((currentStep + 1) / currentTutorial.steps.length) * 100;
  const isFirstStep = currentStep === 0;
  const isLastStep = currentStep === currentTutorial.steps.length - 1;

  return (
    <AnimatePresence>
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[9998]"
        onClick={skipTutorial}
      />

      {/* Highlight */}
      {currentStepConfig.highlight && (
        <motion.div
          ref={highlightRef}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          className="fixed pointer-events-none z-[9999]"
          style={{
            boxShadow: '0 0 0 4px rgba(59, 130, 246, 0.5), 0 0 0 9999px rgba(0, 0, 0, 0.6)',
            borderRadius: '8px',
            transition: 'all 0.3s ease',
          }}
        />
      )}

      {/* Tooltip */}
      <motion.div
        ref={tooltipRef}
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="fixed z-[10000] max-w-md"
        style={{
          top: `${tooltipPosition.top}px`,
          left: `${tooltipPosition.left}px`,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2 text-white">
              <Lightbulb className="w-5 h-5" />
              <span className="font-semibold text-sm">
                Step {currentStep + 1} of {currentTutorial.steps.length}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handlePauseResume}
                className="text-white/80 hover:text-white transition-colors p-1"
                title={isPaused ? 'Resume' : 'Pause'}
              >
                {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
              </button>
              <button
                onClick={skipTutorial}
                className="text-white/80 hover:text-white transition-colors p-1"
                title="Skip tutorial"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="px-4 pt-3">
            <Progress value={progress} className="h-1" />
          </div>

          {/* Content */}
          <div className="p-4">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
              {currentStepConfig.title}
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
              {currentStepConfig.content}
            </p>
          </div>

          {/* Footer */}
          <div className="px-4 pb-4 flex items-center justify-between gap-3">
            <div className="flex gap-2">
              {!isFirstStep && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={prevStep}
                  disabled={isPaused}
                  className="flex items-center gap-1"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Back
                </Button>
              )}
            </div>

            <div className="flex gap-2">
              {currentStepConfig.skipable && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={skipTutorial}
                  className="flex items-center gap-1"
                >
                  <SkipForward className="w-4 h-4" />
                  Skip
                </Button>
              )}
              <Button
                size="sm"
                onClick={isLastStep ? completeTutorial : nextStep}
                disabled={isPaused}
                className={cn(
                  "flex items-center gap-1",
                  isLastStep && "bg-green-600 hover:bg-green-700"
                )}
              >
                {isLastStep ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    Finish
                  </>
                ) : (
                  <>
                    Next
                    <ChevronRight className="w-4 h-4" />
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Keyboard Hints */}
          <div className="px-4 pb-3 flex items-center justify-center gap-4 text-xs text-gray-400">
            <span>← Prev</span>
            <span>→ Next</span>
            <span>Esc Skip</span>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default TutorialOverlay;