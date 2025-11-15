// components/Layout.tsx

import Footer from "@/components/Footer";
import Header from "@/components/Header";
import PWAInstallPrompt from "@/components/PWAInstallPrompt";
import React, { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { motion } from "framer-motion";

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
    <div className="flex flex-col min-h-screen bg-gray-50">
      <Header />
      
      {/* {showHero && <Hero />} */}
      
      <main className="flex-1">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
          className={`
            container mx-auto 
            ${maxWidthClasses[maxWidth]}
            ${!noPadding && 'py-6 md:py-10 px-4'}
            ${className}
          `}
        >
          {children}
        </motion.div>
      </main>
      
      <Footer />
      
      {/* PWA Install Prompt */}
      {showPWAPrompt && <PWAInstallPrompt />}
    </div>
  );
};

export default Layout;