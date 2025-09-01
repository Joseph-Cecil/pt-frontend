import { Link } from "react-router-dom";
import { 
  Facebook, 
  Twitter, 
  Instagram, 
  Youtube,
  Sparkles,
  Heart,
  ShoppingBag,
  Shield,
  CreditCard,
  Headphones,
  BikeIcon
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useState } from "react";

function Footer() {
  const [email, setEmail] = useState("");
  const currentYear = new Date().getFullYear();

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle newsletter signup
    console.log("Newsletter signup:", email);
    setEmail("");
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
            </div>
          </div>
          
          {/* Made with love */}
          <div className="flex items-center gap-1 text-sm text-gray-600">
            <span>Made with</span>
            <Heart className="h-4 w-4 text-orange-500 fill-orange-500 animate-pulse" />
            <span>by the Sprall-Inc team</span>
          </div>
        </div>
      </div>

      {/* Background decoration */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-orange-300 to-transparent"></div>
    </footer>
  );
}

export default Footer;