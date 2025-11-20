import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Advert } from "@/api/BannerApi";
import { ArrowRight } from "lucide-react";

interface AdvertCarouselProps {
  adverts: Advert[];
  autoPlayInterval?: number;
}

const AdvertCarousel = ({ adverts, autoPlayInterval = 6000 }: AdvertCarouselProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const slides = useMemo(() => adverts.filter(ad => ad.isActive && ad.imageUrl), [adverts]);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % slides.length);
    }, autoPlayInterval);
    return () => clearInterval(timer);
  }, [slides.length, autoPlayInterval]);

  if (slides.length === 0) {
    return null;
  }

  const activeSlide = slides[currentIndex];

  return (
    <div className="mb-8">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 text-white">
        <div className="absolute inset-0 bg-black/40" aria-hidden />

        <AnimatePresence mode="wait">
          <motion.img
            key={activeSlide._id}
            src={activeSlide.imageUrl}
            alt={activeSlide.title || "Advert"}
            initial={{ opacity: 0.5, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            transition={{ duration: 0.8 }}
            className="absolute inset-0 h-full w-full object-cover"
          />
        </AnimatePresence>

        <div className="relative z-10 p-6 md:p-10 flex flex-col gap-4 max-w-2xl">
          {activeSlide.title && (
            <motion.h2
              key={activeSlide.title}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="text-2xl md:text-4xl font-bold tracking-tight"
            >
              {activeSlide.title}
            </motion.h2>
          )}
          {activeSlide.redirectLink && (
            <a
              href={activeSlide.redirectLink}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 self-start bg-white/10 hover:bg-white/20 text-white px-5 py-2.5 rounded-full text-sm font-semibold backdrop-blur transition-colors"
            >
              Explore Offer <ArrowRight className="w-4 h-4" />
            </a>
          )}
        </div>

        <div className="relative z-10 flex items-center justify-between px-6 pb-6">
          <div className="flex gap-2">
            {slides.map((slide, index) => (
              <button
                key={slide._id}
                onClick={() => setCurrentIndex(index)}
                className={`h-1 rounded-full transition-all ${
                  index === currentIndex ? "w-12 bg-white" : "w-6 bg-white/40"
                }`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
          <div className="text-xs uppercase tracking-widest text-white/70">
            FEATURED SPOTLIGHT
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdvertCarousel;

