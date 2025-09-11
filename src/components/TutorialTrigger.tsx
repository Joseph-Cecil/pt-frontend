import React, { useEffect } from 'react';
import { useTutorial } from '@/contexts/TutorialContext';
import { useLocation } from 'react-router-dom';
import { Button } from './ui/button';
import { HelpCircle, Sparkles } from 'lucide-react';

interface TutorialTriggerProps {
  page: string;
  className?: string;
  showButton?: boolean;
  autoStart?: boolean;
}

const TutorialTrigger: React.FC<TutorialTriggerProps> = ({ 
  page, 
  className = '', 
  showButton = true,
  autoStart = true 
}) => {
  const { startTutorial, hasSeenTutorial } = useTutorial();
  const location = useLocation();

  // Auto-start tutorial when page loads (if not seen before)
  useEffect(() => {
    if (autoStart && !hasSeenTutorial(page)) {
      // Small delay to ensure page is fully loaded
      const timer = setTimeout(() => {
        startTutorial(page);
      }, 1000);
      
      return () => clearTimeout(timer);
    }
  }, [page, autoStart, hasSeenTutorial, startTutorial, location.pathname]);

  // Don't render if tutorial already seen and no button requested
  if (hasSeenTutorial(page) && !showButton) {
    return null;
  }

  return (
    <div className={className}>
      {showButton && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => startTutorial(page)}
          className="flex items-center gap-2 bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/20 dark:hover:bg-blue-900/40 border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400"
        >
          <Sparkles className="w-4 h-4" />
          {hasSeenTutorial(page) ? 'Show Tutorial Again' : 'Take a Tour'}
        </Button>
      )}
    </div>
  );
};

export default TutorialTrigger;
