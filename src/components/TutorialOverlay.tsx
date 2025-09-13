// TutorialOverlay.tsx
import React, { useEffect, useState, useRef } from 'react';
import { useTutorial } from '@/contexts/TutorialContext';
import { Button } from '@/components/ui/button';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

const TutorialOverlay: React.FC = () => {
  const {
    isActive,
    currentStep,
    currentTutorial,
    nextStep,
    prevStep,
    skipTutorial,
  } = useTutorial();

  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isActive || !currentTutorial) return;

    const updateTargetPosition = () => {
      const step = currentTutorial.steps[currentStep];
      const targetElement = document.querySelector(step.target);

      if (targetElement) {
        const rect = targetElement.getBoundingClientRect();
        setTargetRect(rect);
        
        // Add highlight class to target element
        targetElement.classList.add('tutorial-highlight');
        
        // Ensure target element is visible above overlay
        (targetElement as HTMLElement).style.position = 'relative';
        (targetElement as HTMLElement).style.zIndex = '10001';
      }
    };

    // Initial position
    updateTargetPosition();

    // Update on scroll/resize
    window.addEventListener('scroll', updateTargetPosition);
    window.addEventListener('resize', updateTargetPosition);

    // Cleanup
    return () => {
      // Remove highlight from all elements
      document.querySelectorAll('.tutorial-highlight').forEach(el => {
        el.classList.remove('tutorial-highlight');
        (el as HTMLElement).style.position = '';
        (el as HTMLElement).style.zIndex = '';
      });
      
      window.removeEventListener('scroll', updateTargetPosition);
      window.removeEventListener('resize', updateTargetPosition);
    };
  }, [isActive, currentStep, currentTutorial]);

  // Handle step transitions
  useEffect(() => {
    if (isActive) {
      setIsTransitioning(true);
      const timer = setTimeout(() => setIsTransitioning(false), 300);
      return () => clearTimeout(timer);
    }
  }, [currentStep, isActive]);

  if (!isActive || !currentTutorial || !targetRect) return null;

  const step = currentTutorial.steps[currentStep];
  const isFirstStep = currentStep === 0;
  const isLastStep = currentStep === currentTutorial.steps.length - 1;

  // Calculate tooltip position
  const getTooltipPosition = () => {
    const padding = 20;
    const isMobile = window.innerWidth < 768;
    const tooltipWidth = isMobile ? Math.min(320, window.innerWidth - 40) : 320;
    const tooltipHeight = 200; // Approximate height

    let top = 0;
    let left = 0;

    switch (step.position) {
      case 'top':
        top = targetRect.top - tooltipHeight - padding;
        left = targetRect.left + (targetRect.width / 2) - (tooltipWidth / 2);
        break;
      case 'bottom':
        top = targetRect.bottom + padding;
        left = targetRect.left + (targetRect.width / 2) - (tooltipWidth / 2);
        break;
      case 'left':
        top = targetRect.top + (targetRect.height / 2) - (tooltipHeight / 2);
        left = targetRect.left - tooltipWidth - padding;
        break;
      case 'right':
        top = targetRect.top + (targetRect.height / 2) - (tooltipHeight / 2);
        left = targetRect.right + padding;
        break;
    }

    // Keep tooltip within viewport
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    if (left < padding) left = padding;
    if (left + tooltipWidth > viewportWidth - padding) {
      left = viewportWidth - tooltipWidth - padding;
    }
    if (top < padding) top = padding;
    if (top + tooltipHeight > viewportHeight - padding) {
      top = viewportHeight - tooltipHeight - padding;
    }

    // On mobile, center the tooltip horizontally if it would go off screen
    if (isMobile) {
      left = Math.max(padding, Math.min(left, viewportWidth - tooltipWidth - padding));
    }

    return { top, left };
  };

  const tooltipPosition = getTooltipPosition();

  return (
    <>
      {/* Dark overlay with cutout */}
      <div
        ref={overlayRef}
        className="fixed inset-0 z-[9999] pointer-events-none"
        style={{ isolation: 'isolate' }}
      >
        {/* Background overlay */}
        <div className="absolute inset-0 bg-black/60 pointer-events-auto" />
        
        {/* Cutout for highlighted element */}
        <div
          className={cn(
            "absolute bg-transparent transition-all duration-300",
            isTransitioning && "opacity-0"
          )}
          style={{
            top: targetRect.top - 8,
            left: targetRect.left - 8,
            width: targetRect.width + 16,
            height: targetRect.height + 16,
            boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.6)',
            borderRadius: '8px',
          }}
        />
      </div>

      {/* Tooltip */}
      <div
        className={cn(
          "fixed z-[10002] bg-white dark:bg-gray-800 rounded-lg shadow-2xl p-4 sm:p-6 w-80 max-w-[calc(100vw-2rem)] pointer-events-auto",
          "transition-all duration-300 transform",
          isTransitioning ? "opacity-0 scale-95" : "opacity-100 scale-100"
        )}
        style={{
          top: `${tooltipPosition.top}px`,
          left: `${tooltipPosition.left}px`,
          width: window.innerWidth < 768 ? 'calc(100vw - 2rem)' : '320px',
        }}
      >
        {/* Close button */}
        <button
          onClick={skipTutorial}
          className="absolute top-2 right-2 p-1 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        >
          <X className="w-4 h-4 text-gray-500 dark:text-gray-400" />
        </button>

        {/* Content */}
        <div className="mb-4">
          <h3 className="text-lg font-semibold mb-2">{step.title}</h3>
          <p className="text-sm text-gray-600 dark:text-gray-300">
            {step.content}
          </p>
        </div>

        {/* Progress indicator */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex gap-1">
            {currentTutorial.steps.map((_, index) => (
              <div
                key={index}
                className={cn(
                  "h-1.5 w-8 rounded-full transition-colors",
                  index === currentStep
                    ? "bg-blue-500"
                    : index < currentStep
                    ? "bg-blue-300"
                    : "bg-gray-300 dark:bg-gray-600"
                )}
              />
            ))}
          </div>
          <span className="text-xs text-gray-500 dark:text-gray-400">
            {currentStep + 1} of {currentTutorial.steps.length}
          </span>
        </div>

        {/* Navigation buttons */}
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={prevStep}
            disabled={isFirstStep}
            className="flex items-center gap-1"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </Button>

          <div className="flex gap-2">
            {step.skipable !== false && (
              <Button
                variant="ghost"
                size="sm"
                onClick={skipTutorial}
              >
                Skip Tour
              </Button>
            )}
            
            <Button
              size="sm"
              onClick={nextStep}
              className="flex items-center gap-1"
            >
              {isLastStep ? 'Finish' : 'Next'}
              {!isLastStep && <ChevronRight className="w-4 h-4" />}
            </Button>
          </div>
        </div>
      </div>
    </>
  );
};

export default TutorialOverlay;