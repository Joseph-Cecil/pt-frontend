import { useEffect, useMemo, useRef, useState } from "react";
import { m, AnimatePresence, useInView, useReducedMotion } from "framer-motion";
import { Advert } from "@/api/BannerApi";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface AdvertCarouselProps {
  adverts: Advert[];
  autoPlayInterval?: number;
}

const AdvertCarousel = ({ adverts, autoPlayInterval = 6000 }: AdvertCarouselProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const slides = useMemo(
    () => adverts.filter((ad) => ad.isActive && ad.imageUrl),
    [adverts]
  );
  const reduceMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(rootRef, { amount: 0.4 });

  useEffect(() => {
    if (slides.length <= 1 || !isInView || reduceMotion) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, autoPlayInterval);
    return () => clearInterval(timer);
  }, [slides.length, autoPlayInterval, isInView, reduceMotion]);

  if (slides.length === 0) {
    return null;
  }

  const activeSlide = slides[currentIndex % slides.length];

  return (
    <div
      ref={rootRef}
      className="mb-6"
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured adverts"
    >
      <div className="relative aspect-[5/3] overflow-hidden rounded-[1.75rem] bg-stone-900 sm:aspect-[21/9]">
        <AnimatePresence mode="wait" initial={false}>
          <m.img
            key={activeSlide._id}
            src={activeSlide.imageUrl}
            alt={activeSlide.title || "Advert"}
            decoding="async"
            ref={(node) => {
              if (node && currentIndex === 0) {
                node.setAttribute("fetchpriority", "high");
              }
            }}
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0.6 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.35, ease: [0.2, 0, 0, 1] }}
            className="absolute inset-0 size-full object-cover outline outline-1 outline-black/10"
          />
        </AnimatePresence>

        <div className="absolute inset-0 bg-stone-950/40" aria-hidden />

        <div className="relative z-10 flex h-full flex-col justify-between p-5 sm:p-8">
          <div className="flex max-w-xl flex-col gap-3">
            {activeSlide.title && (
              <h2 className="text-balance text-2xl font-semibold text-white md:text-4xl">
                {activeSlide.title}
              </h2>
            )}
            {activeSlide.redirectLink && (
              <a
                href={activeSlide.redirectLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center gap-2 self-start rounded-full bg-white/15 px-5 py-2.5 text-sm font-semibold text-white outline outline-1 outline-white/20 transition-colors duration-150 hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-stone-900"
              >
                Explore offer <ArrowRight className="size-4" aria-hidden />
              </a>
            )}
          </div>

          <div className="flex items-end justify-between gap-4">
            <div className="flex gap-1" role="tablist" aria-label="Advert slides">
              {slides.map((slide, index) => (
                <button
                  key={slide._id}
                  type="button"
                  role="tab"
                  aria-selected={index === currentIndex}
                  onClick={() => setCurrentIndex(index)}
                  className="flex size-11 items-center justify-center"
                  aria-label={`Go to slide ${index + 1}`}
                >
                  <span
                    className={cn(
                      "block h-1 rounded-full transition-[width,background-color] duration-150",
                      index === currentIndex ? "w-10 bg-white" : "w-5 bg-white/40"
                    )}
                  />
                </button>
              ))}
            </div>
            <p className="text-xs font-medium text-white/70">Featured spotlight</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdvertCarousel;
