import { useEffect, useRef, useState } from "react";
import { Check, Clock, Copy, X } from "lucide-react";
import type { PromoService } from "@/components/PromoCodeField";
import { cn } from "@/lib/utils";

export type BannerPromo = {
  _id: string;
  name: string;
  code: string;
  discountPct: number;
  appliesTo: PromoService[];
  endsAt: string | null;
  bannerMode: "template" | "image";
  bannerImageUrl: string | null;
  bannerHeadline: string;
  bannerMessage: string;
  updatedAt: string;
};

const SERVICE_WORDS: [PromoService, string][] = [
  ["shop", "food"],
  ["gas", "gas"],
  ["wellness", "wellness"],
  ["static", "errands"],
  ["bin", "bin pickups"],
];

const defaultMessage = (appliesTo: PromoService[]) => {
  const words = SERVICE_WORDS.filter(([id]) => appliesTo.includes(id)).map(([, word]) => word);
  if (words.length === 0) return "On delivery & booking fees.";
  if (words.length === SERVICE_WORDS.length) return "On delivery & booking fees — everything on Ago.";
  const list =
    words.length === 1 ? words[0] : `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`;
  return `On delivery & booking fees — ${list}.`;
};

const endsLabel = (endsAt: string | null) => {
  if (!endsAt) return null;
  const date = new Date(endsAt);
  if (Number.isNaN(date.getTime())) return null;
  return `Ends ${date.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}`;
};

const CodeTicket = ({ code }: { code: string }) => {
  const codeRef = useRef<HTMLSpanElement>(null);
  const [status, setStatus] = useState<"idle" | "copied" | "selected">("idle");

  useEffect(() => {
    if (status === "idle") return;
    const timer = window.setTimeout(() => setStatus("idle"), 2000);
    return () => window.clearTimeout(timer);
  }, [status]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setStatus("copied");
    } catch {
      if (codeRef.current) window.getSelection()?.selectAllChildren(codeRef.current);
      setStatus("selected");
    }
  };

  return (
    <div className="flex items-center gap-2 rounded-2xl border-2 border-dashed border-ago-green bg-ago-sun-tint p-1.5 pl-4 text-ago-ink">
      <span
        ref={codeRef}
        className={cn(
          "min-w-0 flex-1 select-all break-all text-left font-mono font-bold uppercase leading-tight tracking-[0.06em]",
          code.length > 12 ? "text-base" : "text-xl"
        )}
      >
        {code}
      </span>
      <button
        type="button"
        onClick={() => void copy()}
        className="inline-flex h-11 min-w-[104px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-ago-ink px-3.5 py-0 text-sm font-bold text-white transition-transform hover:bg-ago-ink-soft active:scale-[0.97]"
      >
        {status === "copied" ? (
          <Check className="size-4" strokeWidth={3} aria-hidden />
        ) : (
          <Copy className="size-4" aria-hidden />
        )}
        {status === "copied" ? "Copied" : "Copy"}
        <span className="sr-only"> code</span>
      </button>
      <span className="sr-only" aria-live="polite">
        {status === "copied" && `Code ${code} copied`}
        {status === "selected" && "Couldn't copy. The code is selected, copy it by hand."}
      </span>
    </div>
  );
};

/** Yellow stays in the top-right corner; only the deep green sits behind text. */
const Decorations = () => (
  <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
    <span className="absolute -bottom-24 -left-24 size-72 rounded-full bg-ago-green-deep" />
    <svg viewBox="0 0 200 200" className="absolute right-0 top-0 h-auto w-[200px] max-w-[61%]" fill="none">
      <circle cx="200" cy="0" r="71" className="fill-ago-sun" />
      <path
        d="M118 7l-12 1M127 37l-11 6M146 62l-8 9"
        className="stroke-ago-sun"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path d="M187 104c1 7 3 9 10 10-7 1-9 3-10 10-1-7-3-9-10-10 7-1 9-3 10-10Z" className="fill-ago-sun" />
      <path d="M62 12c1 6 3 8 9 9-6 1-8 3-9 9-1-6-3-8-9-9 6-1 8-3 9-9Z" className="fill-white" />
    </svg>
  </div>
);

type Props = {
  promo: BannerPromo;
  onClose?: () => void;
  /** Admin preview: "Order now" only closes, it never scrolls the page. */
  preview?: boolean;
  /** Id for the headline, so a dialog can point aria-labelledby at it. */
  headlineId?: string;
};

const PromoBannerCard = ({ promo, onClose, preview, headlineId }: Props) => {
  const [failedImage, setFailedImage] = useState<string | null>(null);
  const image =
    promo.bannerMode === "image" && promo.bannerImageUrl !== failedImage ? promo.bannerImageUrl : null;
  const headline = promo.bannerHeadline.trim() || promo.name;
  const ends = endsLabel(promo.endsAt);

  const orderNow = () => {
    onClose?.();
    if (preview) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    requestAnimationFrame(() =>
      document
        .getElementById("services")
        ?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" })
    );
  };

  return (
    <div
      className={cn(
        "relative flex w-full max-w-[440px] flex-col overflow-hidden rounded-[28px] font-friendly",
        image ? "bg-white text-ago-ink" : "bg-ago-green text-white",
        onClose && "max-h-[calc(100dvh-2rem)] shadow-xl"
      )}
    >
      {onClose && (
        <button
          type="button"
          aria-label="Close promo"
          onClick={onClose}
          className="absolute right-3 top-3 z-10 flex size-11 items-center justify-center rounded-full bg-white p-0 text-ago-ink shadow-md transition-transform hover:bg-ago-sand focus-visible:outline-ago-ink active:scale-[0.94]"
        >
          <X className="size-5" strokeWidth={2.4} aria-hidden />
        </button>
      )}

      <div className="min-h-0 overflow-y-auto overscroll-contain">
        {image ? (
          <div className="p-3">
            <h2 id={headlineId} className="sr-only">
              {headline}
            </h2>
            <img
              src={image}
              alt={`${promo.name} — ${promo.code}`}
              onError={() => setFailedImage(image)}
              className="max-h-[70vh] min-h-40 w-full rounded-[20px] bg-ago-sand object-contain"
            />
            <div className="mt-3">
              <CodeTicket code={promo.code} />
            </div>
          </div>
        ) : (
          <div className="relative isolate [container-type:inline-size]">
            <Decorations />
            <div className="px-6 pb-5 pt-11 sm:px-8 sm:pt-12">
              <p className="flex items-baseline gap-2.5 font-display font-extrabold leading-[0.8] tracking-[-0.05em]">
                <span
                  className={cn(
                    "tabular-nums text-ago-sun",
                    String(promo.discountPct).length > 2
                      ? "text-[64px] supports-[width:1cqw]:text-[20cqw]"
                      : "text-[92px] supports-[width:1cqw]:text-[28cqw]"
                  )}
                >
                  {promo.discountPct}%
                </span>{" "}
                <span className="text-[36px] tracking-[-0.03em] supports-[width:1cqw]:text-[11cqw]">OFF</span>
              </p>
              <h2
                id={headlineId}
                className="mt-6 text-balance break-words font-display text-[28px] font-extrabold leading-[1.05] tracking-[-0.02em] sm:text-[32px]"
              >
                {headline}
              </h2>
              <p className="mt-2 text-pretty break-words text-[15px] leading-relaxed sm:text-base">
                {promo.bannerMessage.trim() || defaultMessage(promo.appliesTo)}
              </p>
            </div>

            <div className="mx-3 mb-3 rounded-[20px] bg-white p-4 text-ago-ink">
              <CodeTicket code={promo.code} />
              {ends && (
                <p className="mt-2.5 flex items-center justify-center gap-1.5 text-sm font-bold">
                  <Clock className="size-4 text-ago-green" aria-hidden />
                  {ends}
                </p>
              )}
              <button
                type="button"
                onClick={orderNow}
                className="mt-3 h-[52px] w-full rounded-[14px] bg-ago-red px-5 py-0 text-base font-bold text-white transition-transform hover:bg-ago-red-deep active:scale-[0.97]"
              >
                Order now
              </button>
              <p className="mt-2.5 text-balance text-center text-[13px] leading-snug text-ago-muted">
                Off delivery/booking fees only. Enter the code at checkout.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PromoBannerCard;
