// components/Layout.tsx

import Footer from "@/components/Footer";
import Header from "@/components/Header";
import TabBar from "@/components/TabBar";
import PWAInstallPrompt from "@/components/PWAInstallPrompt";
import React, { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { m, AnimatePresence, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { isStaffDashboardPath } from "@/lib/chrome";

type Props = {
  children: React.ReactNode;
  showHero?: boolean;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';
  noPadding?: boolean;
  contained?: boolean;
  className?: string;
  showPWAPrompt?: boolean;
};

const Layout = ({
  children,
  maxWidth = 'xl',
  noPadding = false,
  contained = true,
  className = '',
  showPWAPrompt = true,
}: Props) => {
  const location = useLocation();
  const reduceMotion = useReducedMotion();
  const showTabBar = !isStaffDashboardPath(location.pathname);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [location.pathname]);

  const maxWidthClasses = {
    sm: 'max-w-screen-sm',
    md: 'max-w-screen-md',
    lg: 'max-w-screen-lg',
    xl: 'max-w-screen-xl',
    '2xl': 'max-w-screen-2xl',
    full: 'max-w-full',
  };

  return (
    <div
      className={cn(
        "flex min-h-screen-safe flex-col bg-paper text-ink",
        showTabBar && "pb-[calc(3.75rem+env(safe-area-inset-bottom))] lg:pb-0"
      )}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-[4px] focus:border focus:border-gold focus:bg-paper focus:px-3 focus:py-2 focus:text-gold-deep"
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
            className={cn(
              "flex flex-1 flex-col",
              contained && "container mx-auto",
              contained && maxWidthClasses[maxWidth],
              contained && !noPadding && "px-4 py-8 md:px-6 md:py-12",
              !contained && "w-full",
              className
            )}
          >
            {children}
          </m.div>
        </AnimatePresence>
      </main>

      <div className={cn(showTabBar && "hidden lg:block")}>
        <Footer />
      </div>

      {showTabBar && <TabBar />}

      {showPWAPrompt && <PWAInstallPrompt />}
    </div>
  );
};

export default Layout;
