// components/Layout.tsx

import Footer from "@/components/Footer";
import Header from "@/components/Header";
import PWAInstallPrompt from "@/components/PWAInstallPrompt";
import React, { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

type Props = {
  children: React.ReactNode;
  showHero?: boolean;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';
  noPadding?: boolean;
  className?: string;
  showPWAPrompt?: boolean;
};

const Layout = ({
  children,
  showHero = false,
  maxWidth = 'xl',
  noPadding = false,
  className = '',
  showPWAPrompt = true,
}: Props) => {
  const location = useLocation();

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [location.pathname]);

  // Max width classes
  const maxWidthClasses = {
    sm: 'max-w-screen-sm',
    md: 'max-w-screen-md',
    lg: 'max-w-screen-lg',
    xl: 'max-w-screen-xl',
    '2xl': 'max-w-screen-2xl',
    full: 'max-w-full',
  };

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground transition-colors duration-300"> {/* Premium background */}
      <Header />

      {/* {showHero && <Hero />} */}

      <main className="flex-1 flex flex-col">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname} /* Key forces re-render for transition */
            initial={{ opacity: 0, y: 15, scale: 0.99 }} /* Subtle scale for depth */
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -15, scale: 0.99, transition: { duration: 0.2 } }}
            transition={{ duration: 0.4, ease: [0.32, 0.72, 0, 1] }} /* "Swift" premium easing */
            className={`
              container mx-auto flex-1
              ${maxWidthClasses[maxWidth]}
              ${!noPadding && 'py-8 md:py-12 px-4 md:px-6'} /* Increased padding for breathability */
              ${className}
            `}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer />

      {/* PWA Install Prompt */}
      {showPWAPrompt && <PWAInstallPrompt />}
    </div>
  );
};

export default Layout;