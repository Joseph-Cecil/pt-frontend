import { Loader2 } from "lucide-react";
import { m } from "framer-motion";
import { isPwaStandalone } from "@/lib/pwaDisplay";

type LoadingScreenProps = {
  message?: string;
  subtext?: string;
  /**
   * "brand": the green launch look (logo, no text), so an installed app goes
   * splash → loading → app without ever showing a white page.
   * "auto" picks "brand" when running as an installed app; the boot screen
   * in main.tsx uses it. "plain" (default) is for in-app waits such as route
   * guards, where a full-screen green flash would be jarring.
   */
  variant?: "auto" | "brand" | "plain";
};

const LoadingScreen = ({
  message = "Preparing your AgoDeliver experience…",
  subtext = "This only takes a moment.",
  variant = "plain",
}: LoadingScreenProps) => {
  const brand = variant === "brand" || (variant === "auto" && isPwaStandalone());

  if (brand) {
    return (
      <div
        role="status"
        className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-ago-green"
      >
        <img
          src="/brand/agodeliver-logo-stacked-on-green.svg?v=2"
          alt=""
          className="block h-auto w-[min(56vw,240px)]"
        />
        <Loader2 className="absolute bottom-[calc(3rem+env(safe-area-inset-bottom))] size-6 animate-spin text-white/80" aria-hidden />
        <span className="sr-only">{message}</span>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen-safe items-center justify-center bg-white px-6 py-12">
      <m.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, ease: [0.2, 0, 0, 1] }}
        className="w-full max-w-sm space-y-4 text-center"
      >
        <div className="relative inline-flex size-16 items-center justify-center">
          <div className="absolute inset-0 rounded-full border border-ago-line" />
          <Loader2 className="size-10 animate-spin text-ago-green" />
        </div>

        <div>
          <p className="font-heading text-lg font-semibold text-ago-ink">{message}</p>
          {subtext && <p className="mt-1 text-pretty text-sm text-ago-ink/60">{subtext}</p>}
        </div>
      </m.div>
    </div>
  );
};

export default LoadingScreen;
