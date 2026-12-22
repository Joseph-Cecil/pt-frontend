import { Loader2 } from "lucide-react";
import { m } from "framer-motion";

type LoadingScreenProps = {
  message?: string;
  subtext?: string;
};

const LoadingScreen = ({
  message = "Preparing your AGO Deliver experience…",
  subtext = "This only takes a moment.",
}: LoadingScreenProps) => {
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

