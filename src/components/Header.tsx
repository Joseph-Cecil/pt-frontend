import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import MobileNav from "./MobileNav";
import MainNav from "./MainNav";
import Logo from "./Logo"; // <--- 1. IMPORT YOUR NEW LOGO
import { ChevronLeft } from "lucide-react";

const Header = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const isHomepage = location.pathname === "/";
    const [isScrolled, setIsScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 10) {
                setIsScrolled(true);
            } else {
                setIsScrolled(false);
            }
        };
        window.addEventListener("scroll", handleScroll);
        return () => {
            window.removeEventListener("scroll", handleScroll);
        };
    }, []);

    const headerClasses = `
        sticky top-0 z-50 transition-all duration-300 ease-in-out
        ${isHomepage && !isScrolled
            ? 'bg-transparent'
            : 'bg-white/40 backdrop-blur-lg shadow-md'
        }
    `;

    return (
        <header className={headerClasses} data-tour="header">
            <div className="container mx-auto flex justify-between items-center py-4">
                <div className="flex items-center gap-3">
                    {!isHomepage && (
                        <button
                            onClick={() => navigate(-1)}
                            className="p-2 rounded-full hover:bg-orange-100 transition-colors"
                            aria-label="Go back"
                        >
                            <ChevronLeft className="h-6 w-6 text-orange-500" />
                        </button>
                    )}

                    {/* 2. REPLACE THE OLD LINK WITH THE LOGO COMPONENT */}
                    <Logo />

                </div>

                <div className="hidden md:block">
                    <MainNav />
                </div>

                <div className="md/hidden">
                    <MobileNav />
                </div>
            </div>
        </header>
    );
};

export default Header;