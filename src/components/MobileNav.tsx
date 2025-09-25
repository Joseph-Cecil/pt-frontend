import { CircleUserRound, Menu, X, LogIn, Home, ShoppingBag, User, Settings, LogOut, Clock, Star } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
  SheetHeader,
  SheetClose,
} from "./ui/sheet";
import { Separator } from "./ui/separator";
import { Button } from "./ui/button";
import { useAuth } from "@/auth/AuthProvider";
import { useNavigate } from "react-router-dom";
import MobileNavLinks from "./MobileNavLinks";
import { useState } from "react";

const MobileNav = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const handleNavigation = (path: string) => {
    navigate(path);
    setIsOpen(false);
  };

  const handleLogout = () => {
    logout();
    setIsOpen(false);
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <button className="p-2 hover:bg-orange-50 rounded-lg transition-colors">
          <Menu className="w-6 h-6 text-orange-500" />
        </button>
      </SheetTrigger>
      <SheetContent className="w-[300px] sm:w-[400px] p-0 flex flex-col">
        {/* Header */}
        <SheetHeader className="p-6 pb-0">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-xl font-bold">
              {isAuthenticated ? (
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                    {user?.profilePicture ? (
                      <img 
                        src={user.profilePicture} 
                        alt={user.name} 
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      <CircleUserRound className="w-6 h-6 text-orange-500" />
                    )}
                  </div>
                  <div className="text-left">
                    <p className="text-base font-semibold text-gray-900">{user?.name}</p>
                    <p className="text-sm text-gray-500">{user?.email}</p>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                    <span className="text-xl">🍔</span>
                  </div>
                  <span className="text-gray-900">AgoDeliver</span>
                </div>
              )}
            </SheetTitle>
            <SheetClose asChild>
              <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </SheetClose>
          </div>
        </SheetHeader>

        <div className="px-6 py-4">
          <Separator />
        </div>

        {/* Content */}
        <SheetDescription asChild>
          <div className="flex-1 px-6 pb-6 overflow-y-auto">
            {isAuthenticated ? (
              <div className="space-y-6">
                {/* Quick Info Cards - Updated without numbers */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-orange-50 p-4 rounded-xl flex items-center gap-3">
                    <Clock className="w-5 h-5 text-orange-600" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">Active</p>
                      <p className="text-xs text-gray-600">Orders</p>
                    </div>
                  </div>
                  <div className="bg-blue-50 p-4 rounded-xl flex items-center gap-3">
                    <Star className="w-5 h-5 text-blue-600" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">Your</p>
                      <p className="text-xs text-gray-600">Favorites</p>
                    </div>
                  </div>
                </div>

                {/* Navigation Links */}
                <MobileNavLinks onNavigate={() => setIsOpen(false)} />
              </div>
            ) : (
              <div className="space-y-6">
                {/* Welcome Message */}
                <div className="text-center py-8">
                  <div className="w-24 h-24 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-5xl">👋</span>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    Welcome to Sprall-Buy!
                  </h3>
                  <p className="text-gray-600 text-sm">
                    Sign in to track orders, save favorites, and more
                  </p>
                </div>

                {/* Sign In Button */}
                <Button
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-6 rounded-xl flex items-center justify-center gap-2"
                  onClick={() => handleNavigation("/login")}
                >
                  <LogIn className="w-5 h-5" />
                  Sign In
                </Button>

                {/* Create Account Link */}
                <div className="text-center">
                  <p className="text-sm text-gray-600">
                    Don't have an account?{" "}
                    <button
                      onClick={() => handleNavigation("/register")}
                      className="text-orange-500 font-semibold hover:underline"
                    >
                      Create one
                    </button>
                  </p>
                </div>

                {/* Guest Options */}
                <div className="pt-4 space-y-3">
                  <Separator />
                  <p className="text-xs text-gray-500 text-center">Continue as guest</p>
                  <nav className="space-y-2">
                    <button
                      onClick={() => handleNavigation("/")}
                      className="w-full flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                    >
                      <Home className="w-5 h-5" />
                      <span className="font-medium">Browse Restaurants</span>
                    </button>
                    <button
                      onClick={() => handleNavigation("/search")}
                      className="w-full flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                    >
                      <ShoppingBag className="w-5 h-5" />
                      <span className="font-medium">View Menu</span>
                    </button>
                  </nav>
                </div>
              </div>
            )}
          </div>
        </SheetDescription>
      </SheetContent>
    </Sheet>
  );
};

export default MobileNav;