import { useEffect, useState } from "react";

const LoadingBar = ({ isLoading, isComplete }: { isLoading: boolean; isComplete: boolean }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isLoading) {
      // Start increasing progress little by little
      interval = setInterval(() => {
        setProgress((prevProgress) => {
          // Only increment progress until it reaches 90% while loading
          if (prevProgress < 90) {
            return prevProgress + 2; // Adjust the increment speed if needed
          }
          return prevProgress;
        });
      }, 300); // Increment every 300ms
    }

    // Once the form submission is complete, fill the bar completely
    if (isComplete) {
      setProgress(100);
    }

    return () => {
      clearInterval(interval); // Clear the interval when loading is stopped
    };
  }, [isLoading, isComplete]);

  return (
    <div className="loader">
      <div className="loading-text">
        Ordering Please Wait<span className="dot">.</span><span className="dot">.</span><span className="dot">.</span>
      </div>
      <div className="loading-bar-background">
        <div
          className="loading-bar"
          style={{ width: `${progress}%` }} // Dynamically set the width based on progress
        >
          <div className="white-bars-container">
            <div className="white-bar"></div>
            <div className="white-bar"></div>
            <div className="white-bar"></div>
            <div className="white-bar"></div>
            <div className="white-bar"></div>
            <div className="white-bar"></div>
            <div className="white-bar"></div>
            <div className="white-bar"></div>
            <div className="white-bar"></div>
            <div className="white-bar"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoadingBar;
