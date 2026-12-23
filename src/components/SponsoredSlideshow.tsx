import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

export type SponsoredSlide = {
  id: string;
  imageUrl: string;
  /** Describes the picture when it adds something the headline doesn't say. */
  imageAlt?: string;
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
  // Slides whose image fails (dead URL, offline) drop out instead of leaving a
  // broken-image box; if every one fails we show the "advertise here" tile.
  const [failed, setFailed] = useState<string[]>([]);
  const safeSlides = useMemo(
    () => slides.filter((s) => s.imageUrl && !failed.includes(s.imageUrl)),
    [slides, failed]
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
      <div className="mt-8 lg:mt-14">
        <div className="mb-2 flex items-center justify-between text-xs font-bold uppercase tracking-[0.08em] text-ago-muted">
          <span>Sponsored</span>
          <span>Advertise here</span>
        </div>
        <div className="flex min-h-[120px] items-center justify-center rounded-[22px] border-2 border-dashed border-ago-line bg-ago-sand px-4 text-center text-sm font-medium text-ago-muted">
          Your shop banner could be here
        </div>
      </div>
    );
  }

  const active = safeSlides[index % safeSlides.length];

  return (
    <div className="mt-8 lg:mt-14" role="region" aria-roledescription="carousel" aria-label="Sponsored">
      <div className="mb-2 flex items-center justify-between text-xs font-bold uppercase tracking-[0.08em] text-ago-muted">
        <span>Sponsored</span>
        <span>Advertise here</span>
      </div>

      <Link to={toAppPath(active.href)} className="block no-underline text-ago-ink">
        {/* No min-height on the media box: aspect-ratio + min-height widens the
            box beyond its parent below ~388px viewports (Galaxy widths),
            overflowing the page and eating the right margin. */}
        <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[22px] bg-ago-sand lg:aspect-[3/1] lg:rounded-3xl">
          {safeSlides.map((slide, i) => (
            <img
              key={slide.id}
              src={slide.imageUrl}
              alt={i === index ? slide.imageAlt || "" : ""}
              decoding={i === index ? "sync" : "async"}
              onError={() =>
                setFailed((f) => (f.includes(slide.imageUrl) ? f : [...f, slide.imageUrl]))
              }
              className={cn(
                "absolute inset-0 size-full object-cover transition-opacity duration-500",
                i === index ? "opacity-100" : "opacity-0"
              )}
            />
          ))}
        </div>
        <div className="mt-1.5 flex items-baseline justify-between gap-3">
          <p className="font-display text-lg font-extrabold">{active.headline}</p>
          <p className="shrink-0 whitespace-nowrap text-sm font-bold text-ago-green">Shop →</p>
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
                  i === index ? "h-1.5 w-5 bg-ago-green" : "size-1.5 bg-ago-ink/25"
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
