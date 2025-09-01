import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/auth/AuthProvider";

// UI Components from shadcn/ui
import { Button, buttonVariants } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";

// Icons from lucide-react
import {
  Store,
  ShoppingCart,
  MapPin,
  Star,
  Menu,
  UtensilsCrossed, // A nice placeholder icon for a logo
} from "lucide-react";

// Other Components
import UsernameMenu from "./Username";

const MainNav = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Data-driven navigation links for easier maintenance
  const navLinks = [
    {
      href: "/search/areaName",
      icon: <MapPin className="w-4 h-4" />,
      label: "Find Shop",
      auth: false, // Visible to everyone
    },
    {
      href: "/order-status",
      icon: <ShoppingCart className="w-4 h-4" />,
      label: "My Orders",
      auth: true, // Only visible if authenticated
    },
    {
      href: "/make-request",
      icon: <Star className="w-4 h-4" />,
      label: "Special Request",
      auth: true,
    },
    {
      href: "/manage-shop",
      icon: <Store className="w-4 h-4" />,
      label: "Create/Manage Shop",
      auth: true,
    },
  ];

  const filteredNavLinks = navLinks.filter(link => !link.auth || isAuthenticated);

  return (
    <header className="sticky top-0 z-50 border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-2 md:flex">
          {filteredNavLinks.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              className={buttonVariants({ variant: "ghost", className: "flex items-center gap-2" })}
            >
              {link.icon}
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Auth Buttons & Mobile Menu */}
        <div className="flex items-center gap-2">
          {/* Desktop Auth */}
          <div className="hidden md:block">
            {!isAuthenticated ? (
              <Button 
                onClick={() => navigate("/login")} 
                className="bg-orange-500 hover:bg-orange-600 text-white"
              >
                Sign In
              </Button>
            ) : (
              <UsernameMenu />
            )}
          </div>

          {/* Mobile Menu Trigger */}
          <div className="md:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon">
                  <Menu className="h-5 w-5" />
                  <span className="sr-only">Open navigation menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent className="w-full sm:w-[320px]">
                <SheetHeader>
                  <SheetTitle className="text-left text-orange-500">Menu</SheetTitle>
                </SheetHeader>
                <div className="flex flex-col gap-4 py-6">
                  {/* Mobile Navigation Links */}
                  {filteredNavLinks.map((link) => (
                    <Link
                      key={link.href}
                      to={link.href}
                      className="flex items-center gap-3 rounded-md p-2 text-md font-medium text-slate-700 hover:bg-slate-100"
                    >
                      {link.icon}
                      <span>{link.label}</span>
                    </Link>
                  ))}
                  
                  <Separator className="my-2" />

                  {/* Mobile Auth Section */}
                  {!isAuthenticated ? (
                    <Button 
                      onClick={() => navigate("/login")} 
                      className="w-full bg-orange-500 hover:bg-orange-600 text-white"
                    >
                      Sign In
                    </Button>
                  ) : (
                     // If you want the username menu in the sheet, you can place it here.
                     // For simplicity, a sign out button might be better.
                     // This is just a placeholder example.
                    <div className="text-center">
                        <UsernameMenu />
                    </div>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
};

export default MainNav;