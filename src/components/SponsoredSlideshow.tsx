import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

export type SponsoredSlide = {
  id: string;
  imageUrl: string;
  headline: string;
  href: string;
};

type Props = {
  slides: SponsoredSlide[];
  intervalMs?: number;
};

/** Accept relative paths or full app URLs from seeded banners. */
const toAppPath = (href: string) => {
  if (!href) return "/search/areaName";
  try {
    if (href.startsWith("http://") || href.startsWith("https://")) {
      const url = new URL(href);
      return `${url.pathname}${url.search}${url.hash}` || "/";
    }
  } catch {
    /* fall through */
  }
  return href.startsWith("/") ? href : `/${href}`;
};

const SponsoredSlideshow = ({ slides, intervalMs = 5500 }: Props) => {
  const reduceMotion = useReducedMotion();
  const safeSlides = useMemo(
    () => slides.filter((s) => s.imageUrl),
    [slides]
  );
  const slideKey = useMemo(() => safeSlides.map((s) => s.id).join("|"), [safeSlides]);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    setIndex(0);
  }, [slideKey]);

  useEffect(() => {
    if (safeSlides.length <= 1 || reduceMotion) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % safeSlides.length);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [safeSlides.length, intervalMs, reduceMotion]);

  if (safeSlides.length === 0) {
    return (
      <div className="mt-6">
        <div className="mb-1.5 flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-ink/50">
          <span>Sponsored</span>
          <span>Advertise here</span>
        </div>
        <div className="plate flex aspect-[16/9] min-h-[200px] items-center justify-center text-sm text-ink/45 sm:min-h-[260px]">
          Vendor banner
        </div>
      </div>
    );
  }

  const active = safeSlides[index % safeSlides.length];

  return (
    <div className="mt-6" role="region" aria-roledescription="carousel" aria-label="Sponsored">
      <div className="mb-1.5 flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-ink/50">
        <span>Sponsored</span>
        <span>Advertise here</span>
      </div>

      <Link to={toAppPath(active.href)} className="block no-underline text-ink">
        <div className="plate relative aspect-[16/9] min-h-[200px] overflow-hidden sm:min-h-[280px] md:min-h-[320px]">
          {safeSlides.map((slide, i) => (
            <img
              key={slide.id}
              src={slide.imageUrl}
              alt=""
              decoding={i === index ? "sync" : "async"}
              className={cn(
                "absolute inset-0 size-full object-cover transition-opacity duration-500",
                i === index ? "opacity-100" : "opacity-0"
              )}
            />
          ))}
        </div>
        <div className="mt-1.5 flex items-baseline justify-between gap-3">
          <p className="font-heading text-[17px] font-semibold">{active.headline}</p>
          <p className="text-xs text-gold-deep">Shop →</p>
        </div>
      </Link>

      {safeSlides.length > 1 && (
        <div className="mt-2 flex items-center justify-center gap-1" role="tablist" aria-label="Sponsored slides">
          {safeSlides.map((slide, i) => (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Slide ${i + 1}`}
              onClick={() => setIndex(i)}
              className="flex h-6 w-6 items-center justify-center"
            >
              <span
                className={cn(
                  "block rounded-full transition-[width,background-color] duration-200",
                  i === index ? "h-1 w-4 bg-gold" : "size-1 bg-ink/30"
                )}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default SponsoredSlideshow;
