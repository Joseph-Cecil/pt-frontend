// components/Layout.tsx

import Footer from "@/components/Footer";
import Header from "@/components/Header";
import TabBar from "@/components/TabBar";
import PWAInstallPrompt from "@/components/PWAInstallPrompt";
import LiveOrderBar, { showsLiveBar } from "@/components/LiveOrderBar";
import { useActiveJobs } from "@/hooks/useActiveJobs";
import React from "react";
import { useLocation } from "react-router-dom";
import { m, AnimatePresence, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { isStaffDashboardPath } from "@/lib/chrome";

type Props = {
  children: React.ReactNode;
  showHero?: boolean;
  className?: string;
  showPWAPrompt?: boolean;
};

const Layout = ({
  children,
  className = '',
  showPWAPrompt = true,
}: Props) => {
  const location = useLocation();
  const reduceMotion = useReducedMotion();
  const showTabBar = !isStaffDashboardPath(location.pathname);
  const activeJobs = useActiveJobs(showTabBar);
  const showLive = showTabBar && activeJobs.length > 0 && showsLiveBar(location.pathname);

  return (
    <div
      className={cn(
        "flex min-h-screen-safe flex-col bg-white font-friendly text-ago-ink",
        showTabBar && "pb-[calc(3.75rem+env(safe-area-inset-bottom))] lg:pb-0",
        showLive && "pb-[calc(8rem+env(safe-area-inset-bottom))]"
      )}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-xl focus:bg-ago-sun focus:px-4 focus:py-2 focus:font-bold focus:text-ago-ink"
      >
        Skip to content
      </a>
      <Header />

      <main id="main-content" className="flex flex-1 flex-col" tabIndex={-1}>
        <AnimatePresence mode="wait">
          <m.div
            key={location.pathname}
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={
              reduceMotion
                ? undefined
                : { opacity: 0, y: -12, transition: { duration: 0.2 } }
            }
            transition={{
              duration: reduceMotion ? 0 : 0.3,
              ease: [0.2, 0, 0, 1],
            }}
            // Pages own their width and spacing via PageContainer.
            className={cn("flex w-full flex-1 flex-col", className)}
          >
            {children}
          </m.div>
        </AnimatePresence>
      </main>

      <div className="hidden lg:block">
        <Footer />
      </div>

      {showTabBar && (
        <LiveOrderBar
          jobs={showLive ? activeJobs : []}
          className="bottom-[calc(4.5rem+env(safe-area-inset-bottom))]"
        />
      )}

      {showTabBar && <TabBar activeOrders={activeJobs.length} />}

      {showPWAPrompt && (
        <PWAInstallPrompt
          className={cn(
            showTabBar && "max-lg:bottom-[calc(4.75rem+env(safe-area-inset-bottom))]",
            showLive && "max-lg:bottom-[calc(9rem+env(safe-area-inset-bottom))]"
          )}
        />
      )}
    </div>
  );
};

export default Layout;
