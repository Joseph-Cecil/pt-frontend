// components/Header.tsx

import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import MobileNav from "./MobileNav";
import MainNav from "./MainNav";
import Logo from "./Logo";
import TutorialTrigger from "./TutorialTrigger";
import { usePWA } from "@/contexts/PWAContext";
import { ChevronLeft, Download, Wifi, WifiOff } from "lucide-react";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

const Header = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const isHomepage = location.pathname === "/";
    const [isScrolled, setIsScrolled] = useState(false);
    const [isOnline, setIsOnline] = useState(navigator.onLine);

    const { isInstallable, isInstalled, install } = usePWA();

    // Handle scroll
    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 10);
        };
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    // Handle online/offline status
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
        "sticky top-0 z-50 transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)]", // Premium easing
        isHomepage && !isScrolled
            ? "bg-transparent border-b border-transparent"
            : "glass-panel border-b border-white/20 dark:border-white/10" // Use glass utility
    );

    return (
        <>
            {/* Offline Indicator */}
            <AnimatePresence>
                {!isOnline && (
                    <motion.div
                        initial={{ opacity: 0, y: -50 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -50 }}
                        className="fixed top-0 left-0 right-0 z-[60] bg-yellow-500 text-white py-2 px-4"
                    >
                        <div className="container mx-auto flex items-center justify-center gap-2">
                            <WifiOff className="h-4 w-4" />
                            <span className="text-sm font-medium">
                                You're offline - Some features may be limited
                            </span>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <header className={headerClasses} data-tutorial="header">
                <div className="container mx-auto flex justify-between items-center py-4 px-4">
                    {/* Left Section */}
                    <div className="flex items-center gap-3">
                        {!isHomepage && (
                            <button
                                onClick={() => navigate(-1)}
                                className="p-2 rounded-full hover:bg-orange-100 transition-colors group"
                                aria-label="Go back"
                            >
                                <ChevronLeft className="h-6 w-6 text-orange-500 group-hover:text-orange-600" />
                            </button>
                        )}
                        <Logo />
                    </div>

                    {/* Center Section - Desktop Nav */}
                    <div className="hidden md:block">
                        <MainNav />
                    </div>

                    {/* Right Section */}
                    <div className="flex items-center gap-3">
                        {/* Install App Button - Desktop Only */}
                        {!isInstalled && isInstallable && (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleInstallClick}
                                className="hidden lg:flex items-center gap-2 border-orange-300 text-orange-600 hover:bg-orange-50"
                            >
                                <Download className="h-4 w-4" />
                                <span className="hidden xl:inline">Install App</span>
                            </Button>
                        )}

                        {/* Mobile Nav */}
                        <div className="md:hidden">
                            <MobileNav />
                        </div>
                    </div>
                </div>

                {/* Online Status Indicator (subtle) */}
                {isOnline && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-green-400 via-green-500 to-green-400 opacity-50"></div>
                )}
            </header>
        </>
    );
};

export default Header;