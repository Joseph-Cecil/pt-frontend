// components/Header.tsx

import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import MobileNav from "./MobileNav";
import MainNav from "./MainNav";
import Logo from "./Logo";
import { usePWA } from "@/contexts/PWAContext";
import { ChevronLeft, Download, WifiOff } from "lucide-react";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";
import { m, AnimatePresence, useReducedMotion } from "framer-motion";
import { PAGE_FRAME } from "@/components/layout/PageContainer";

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const isHomepage = location.pathname === "/";
  const [isScrolled, setIsScrolled] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const reduceMotion = useReducedMotion();
  const { isInstallable, isInstalled, install } = usePWA();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const handleInstallClick = async () => {
    if (isInstallable) {
      await install();
    }
  };

  const headerClasses = cn(
    "sticky top-0 z-50 border-b bg-white/95 pt-[env(safe-area-inset-top)] font-friendly text-ago-ink backdrop-blur-sm transition-[background-color,border-color] duration-200",
    isHomepage && !isScrolled ? "border-transparent" : "border-ago-line"
  );

  return (
    <>
      <AnimatePresence>
        {!isOnline && (
          <m.div
            initial={reduceMotion ? false : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -12 }}
            transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
            className="fixed left-0 right-0 top-0 z-[60] bg-ago-ink px-4 pb-2 pt-[calc(0.5rem+env(safe-area-inset-top))] font-friendly text-white"
            role="status"
          >
            <div className={cn(PAGE_FRAME, "flex items-center justify-center gap-2")}>
              <WifiOff className="size-4 text-ago-sun" aria-hidden />
              <span className="text-sm font-medium">
                You're offline — some features may be limited
              </span>
            </div>
          </m.div>
        )}
      </AnimatePresence>

      <header className={headerClasses}>
        <div className={cn(PAGE_FRAME, "flex items-center justify-between gap-4 py-3")}>
          <div className="flex items-center gap-3">
            {!isHomepage && (
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="flex size-11 items-center justify-center rounded-full bg-ago-sand transition-transform duration-150 hover:bg-ago-green-tint active:scale-[0.96]"
                aria-label="Go back"
              >
                <ChevronLeft className="size-6 text-ago-ink" aria-hidden />
              </button>
            )}
            <Logo />
          </div>

          <div className="hidden md:block">
            <MainNav />
          </div>

          <div className="flex items-center gap-3">
            {!isInstalled && isInstallable && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleInstallClick}
                className="hidden h-10 items-center gap-2 rounded-full border-ago-ink px-4 font-bold text-ago-ink hover:bg-ago-sun hover:text-ago-ink lg:flex"
              >
                <Download className="size-4" aria-hidden />
                <span className="hidden xl:inline">Install app</span>
              </Button>
            )}

            <div className="md:hidden">
              <MobileNav />
            </div>
          </div>
        </div>
      </header>
    </>
  );
};

export default Header;
