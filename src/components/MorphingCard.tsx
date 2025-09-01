// src/components/MorphingCard.jsx (or wherever you keep it)

import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Pause, Play } from "lucide-react";

type Shape = "rectangle" | "circle" | "hexagon";

interface MorphingCardProps {
  width?: string;
  height?: string;
  contents: Array<{
    shape: Shape;
    title: string;
    description: string;
  }>;
  colorScheme?: {
    from: string;
    to: string;
  };
  autoPlay?: boolean;
  interval?: number;
}

const shapeVariants = {
  rectangle: { borderRadius: "24px", rotate: 0 },
  circle: { borderRadius: "50%", rotate: 120 },
  // A slightly softer hexagon shape
  hexagon: { borderRadius: "30% 70% 70% 30% / 30% 30% 70% 70%", rotate: 240 },
};

const MorphingCard: React.FC<MorphingCardProps> = ({
  width = "400px",
  height = "400px",
  contents,
  colorScheme = { from: "#4F46E5", to: "#7C3AED" },
  autoPlay = true,
  interval = 4000,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(autoPlay);

  const nextShape = useCallback(() => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % contents.length);
  }, [contents.length]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isPlaying) {
      timer = setInterval(nextShape, interval);
    }
    return () => clearInterval(timer);
  }, [isPlaying, interval, nextShape]);

  const currentContent = contents[currentIndex];

  return (
    <div className="relative" style={{ width, height }}>
      <motion.div
        className="absolute inset-0 cursor-pointer overflow-hidden rounded-2xl"
        style={{
          background: `linear-gradient(135deg, ${colorScheme.from}, ${colorScheme.to})`,
          boxShadow: "0 20px 40px -10px rgba(0, 0, 0, 0.4)",
        }}
        animate={shapeVariants[currentContent.shape]}
        transition={{ duration: 0.9, ease: [0.4, 0, 0.2, 1] }} // Slower, smoother transition
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={nextShape} // Click anywhere on the card to advance
      >
        {/* Shape morphing div */}
      </motion.div>

      <div className="absolute inset-0 flex items-center justify-center p-6 text-white pointer-events-none">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            className="w-full h-full flex flex-col justify-center items-center text-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
          >
            {/* Increased text size for better readability */}
            <h3 className="text-3xl lg:text-4xl font-bold mb-3 drop-shadow-md">
              {currentContent.title}
            </h3>
            <p className="text-lg lg:text-xl font-medium text-white/90">
              {currentContent.description}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 space-x-2">
        {contents.map((_, index) => (
          <motion.div
            key={index}
            className="h-2 w-4 rounded-full bg-white cursor-pointer"
            initial={{ opacity: 0.4 }}
            animate={{ opacity: index === currentIndex ? 1 : 0.4 }}
            transition={{ duration: 0.3 }}
            onClick={(e) => {
                e.stopPropagation();
                setCurrentIndex(index);
            }}
          />
        ))}
      </div>

      <button
        aria-label={isPlaying ? "Pause animation" : "Play animation"}
        className="absolute top-4 right-4 rounded-full bg-white/20 p-2 text-white transition-colors hover:bg-white/30"
        onClick={(e) => {
          e.stopPropagation();
          setIsPlaying(!isPlaying);
        }}
      >
        {isPlaying ? <Pause size={16} /> : <Play size={16} />}
      </button>
    </div>
  );
};

export default MorphingCard;