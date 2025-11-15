// components/Footer.tsx

import { Link } from "react-router-dom";
import { 
  Facebook, 
  Twitter, 
  Instagram, 
  Youtube,
  Heart,
  BikeIcon,
  Shield,
  CreditCard,
  Headphones,
  ArrowUp,
  Sparkles
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { usePWA } from "@/contexts/PWAContext";
import { useTutorial } from "@/contexts/TutorialContext";
import TutorialTrigger from "./TutorialTrigger";

function Footer() {
  const [email, setEmail] = useState("");
  const currentYear = new Date().getFullYear();
  const { isInstalled, metrics } = usePWA();
  const { resetAllTutorials } = useTutorial();

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle newsletter signup
    console.log("Newsletter signup:", email);
    setEmail("");
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative bg-white text-gray-700 border-t border-gray-100 mt-20">
      {/* Decorative top border */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-orange-400 via-orange-500 to-orange-400"></div>

      {/* Trust badges section */}
      <div className="border-b border-gray-100 bg-gray-50/50">
        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="flex flex-col items-center text-center group">
              <div className="mb-3 p-3 rounded-full bg-orange-50 group-hover:bg-orange-100 transition-colors">
                <BikeIcon className="h-6 w-6 text-orange-500" />
              </div>
              <h4 className="font-semibold text-sm text-gray-800">Fast Delivery</h4>
              <p className="text-xs text-gray-500 mt-1">Quick Response Time</p>
            </div>
            <div className="flex flex-col items-center text-center group">
              <div className="mb-3 p-3 rounded-full bg-orange-50 group-hover:bg-orange-100 transition-colors">
                <Shield className="h-6 w-6 text-orange-500" />
              </div>
              <h4 className="font-semibold text-sm text-gray-800">Secure Shopping</h4>
              <p className="text-xs text-gray-500 mt-1">100% Protected</p>
            </div>
            <div className="flex flex-col items-center text-center group">
              <div className="mb-3 p-3 rounded-full bg-orange-50 group-hover:bg-orange-100 transition-colors">
                <CreditCard className="h-6 w-6 text-orange-500" />
              </div>
              <h4 className="font-semibold text-sm text-gray-800">Easy Payment</h4>
              <p className="text-xs text-gray-500 mt-1">Cash On Delivery</p>
            </div>
            <div className="flex flex-col items-center text-center group">
              <div className="mb-3 p-3 rounded-full bg-orange-50 group-hover:bg-orange-100 transition-colors">
                <Headphones className="h-6 w-6 text-orange-500" />
              </div>
              <h4 className="font-semibold text-sm text-gray-800">24/7 Support</h4>
              <p className="text-xs text-gray-500 mt-1">Always here to help</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main footer content */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          {/* Company Info */}
          <div>
            <h3 className="font-bold text-lg mb-4 text-gray-800">Sprall-Buy</h3>
            <p className="text-sm text-gray-600 mb-4">
              Your neighborhood delivery service. We bring everything you need straight to your doorstep.
            </p>
            <div className="flex gap-3">
              <a 
                href="https://facebook.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="p-2 rounded-full bg-orange-50 hover:bg-orange-100 text-orange-500 transition-colors"
                aria-label="Facebook"
              >
                <Facebook className="h-4 w-4" />
              </a>
              <a 
                href="https://twitter.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="p-2 rounded-full bg-orange-50 hover:bg-orange-100 text-orange-500 transition-colors"
                aria-label="Twitter"
              >
                <Twitter className="h-4 w-4" />
              </a>
              <a 
                href="https://instagram.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="p-2 rounded-full bg-orange-50 hover:bg-orange-100 text-orange-500 transition-colors"
                aria-label="Instagram"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a 
                href="https://youtube.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="p-2 rounded-full bg-orange-50 hover:bg-orange-100 text-orange-500 transition-colors"
                aria-label="YouTube"
              >
                <Youtube className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-bold text-lg mb-4 text-gray-800">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/about" className="text-gray-600 hover:text-orange-500 transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/how-it-works" className="text-gray-600 hover:text-orange-500 transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-gray-600 hover:text-orange-500 transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/faq" className="text-gray-600 hover:text-orange-500 transition-colors">
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          {/* For Vendors */}
          <div>
            <h3 className="font-bold text-lg mb-4 text-gray-800">For Vendors</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/vendor/register" className="text-gray-600 hover:text-orange-500 transition-colors">
                  Become a Partner
                </Link>
              </li>
              <li>
                <Link to="/vendor/login" className="text-gray-600 hover:text-orange-500 transition-colors">
                  Vendor Login
                </Link>
              </li>
              <li>
                <Link to="/delivery/register" className="text-gray-600 hover:text-orange-500 transition-colors">
                  Become a Rider
                </Link>
              </li>
              <li>
                <button 
                  onClick={resetAllTutorials}
                  className="text-gray-600 hover:text-orange-500 transition-colors flex items-center gap-1"
                >
                  <Sparkles className="h-3 w-3" />
                  Reset Tutorials
                </button>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="font-bold text-lg mb-4 text-gray-800">Stay Updated</h3>
            <p className="text-sm text-gray-600 mb-4">
              Subscribe to get special offers and updates
            </p>
            <form onSubmit={handleNewsletterSubmit} className="space-y-2">
              <Input
                type="email"
                placeholder="Your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full"
                required
              />
              <Button 
                type="submit" 
                className="w-full bg-orange-500 hover:bg-orange-600 text-white"
              >
                Subscribe
              </Button>
            </form>

            {/* App Status */}
            {isInstalled && (
              <div className="mt-4 p-3 bg-green-50 rounded-lg border border-green-200">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-xs text-green-700 font-medium">
                    App Installed
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-200 my-8"></div>

        {/* Bottom section */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex flex-col md:flex-row items-center gap-4 text-sm text-gray-600">
            <p>© {currentYear} Sprall-Buy. All rights reserved.</p>
            <div className="flex items-center gap-4">
              <Link to="/privacy" className="hover:text-orange-500 transition-colors">
                Privacy Policy
              </Link>
              <span className="text-gray-400">•</span>
              <Link to="/terms" className="hover:text-orange-500 transition-colors">
                Terms of Service
              </Link>
              <span className="text-gray-400">•</span>
              <Link to="/cookies" className="hover:text-orange-500 transition-colors">
                Cookie Policy
              </Link>
            </div>
          </div>
          
          {/* Made with love */}
          <div className="flex items-center gap-1 text-sm text-gray-600">
            <span>Made with</span>
            <Heart className="h-4 w-4 text-orange-500 fill-orange-500 animate-pulse" />
            <span>by the Sprall-Inc team</span>
          </div>
        </div>

        {/* Dev Info (only in development) */}
        {import.meta.env.DEV && (
          <div className="mt-6 p-4 bg-gray-100 rounded-lg">
            <p className="text-xs text-gray-500 font-mono">
              🔧 Dev Mode | 
              {isInstalled ? ' ✅ PWA Installed' : ' ⚠️ PWA Not Installed'} | 
              Page Views: {metrics.pageViews || 0} | 
              Time: {Math.round((metrics.timeOnSite || 0) / 60)}min
            </p>
          </div>
        )}
      </div>

      {/* Background decoration */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-orange-300 to-transparent"></div>

      {/* Scroll to Top Button */}
      <button
        onClick={scrollToTop}
        className="fixed bottom-6 right-6 p-3 bg-orange-500 hover:bg-orange-600 text-white rounded-full shadow-lg hover:shadow-xl transition-all z-40 group"
        aria-label="Scroll to top"
      >
        <ArrowUp className="h-5 w-5 group-hover:-translate-y-1 transition-transform" />
      </button>
    </footer>
  );
}

export default Footer;