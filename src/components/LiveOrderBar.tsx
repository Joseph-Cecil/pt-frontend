import { Link } from "react-router-dom";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import { liveHeadline, type JobSummary } from "@/lib/jobs";
import { cn } from "@/lib/utils";

/**
 * Pages whose content ends in their own sticky action bar (shop, checkout,
 * wellness basket) or that already show the order skip the live bar.
 */
const LIVE_BAR_PATHS = [
  /^\/$/,
  /^\/search(\/|$)/,
  /^\/user-profile$/,
  /^\/settings$/,
  /^\/places$/,
  /^\/notifications$/,
  /^\/referral$/,
  /^\/scheduled$/,
  /^\/help$/,
  /^\/group(\/|$)/,
];

export const showsLiveBar = (pathname: string) => LIVE_BAR_PATHS.some((re) => re.test(pathname));

/** Floating "your order is moving" card above the tab bar, like a ride app. */
const LiveOrderBar = ({ jobs, className }: { jobs: JobSummary[]; className?: string }) => {
  const reduceMotion = useReducedMotion();
  const latest = jobs[0];
  const many = jobs.length > 1;

  return (
    <AnimatePresence>
      {latest && (
        <m.div
          key="live-order"
          initial={reduceMotion ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? undefined : { opacity: 0, y: 24 }}
          transition={{ duration: 0.3, ease: [0.2, 0, 0, 1] }}
          className={cn("fixed inset-x-3 z-30 mx-auto max-w-lg lg:hidden", className)}
        >
          <Link
            to={many ? "/order-status" : latest.to}
            className="flex min-h-14 items-center gap-3 rounded-2xl bg-ago-ink px-4 py-2.5 text-white no-underline shadow-[0_10px_30px_-10px_rgba(20,24,20,0.55)] transition-transform active:scale-[0.98] hover:text-white"
          >
            <span className="relative flex size-3 shrink-0" aria-hidden>
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-ago-sun opacity-70 motion-reduce:animate-none" />
              <span className="relative inline-flex size-3 rounded-full bg-ago-sun" />
            </span>
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block truncate text-[15px] font-bold">
                {many ? `${jobs.length} orders happening now` : liveHeadline(latest.status)}
              </span>
              <span className="block truncate text-[13px] text-white/75">
                {many ? `Latest: ${latest.title}` : latest.title}
              </span>
            </span>
            <span className="flex shrink-0 items-center gap-0.5 rounded-full bg-ago-sun px-3 py-1.5 text-sm font-bold text-ago-ink">
              {many ? "See all" : "Track"}
              <ChevronRight className="size-4" aria-hidden />
            </span>
          </Link>
        </m.div>
      )}
    </AnimatePresence>
  );
};

export default LiveOrderBar;
