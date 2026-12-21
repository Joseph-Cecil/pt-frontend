import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/auth/AuthProvider";
import { 
  ShoppingBag, 
  ClipboardList, 
  User, 
  Store, 
  LogOut,
  ChevronRight,
  Package,
  Heart,
  Settings,
  HelpCircle,
  Truck,
  Shield,
  Wallet,
  MessageCircle,
} from "lucide-react";

type MobileNavLinksProps = {
  onNavigate?: () => void;
};

function MobileNavLinks({ onNavigate }: MobileNavLinksProps) {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  
  // Determine user roles for conditional rendering
  const isDelivery = user?.role === "delivery";
  const isSuperAdmin = user?.role === "superadmin";
  const isShopOwner = user?.role === "shop_owner";

  // Build the links array based on user roles
  const getLinksForUser = () => {
    const links = [];
    
    // Delivery Dashboard - ONLY for delivery personnel
    if (isDelivery) {
      links.push({
        to: "/delivery-dashboard",
        icon: Truck,
        label: "Delivery Dashboard",
        description: "Manage deliveries & earnings",
        color: "text-emerald-600 bg-emerald-50"
      });
    }
    
    // Super Admin Dashboard - ONLY for superadmin
    if (isSuperAdmin) {
      links.push(
        {
          to: "/super-admin",
          icon: Shield,
          label: "Admin Dashboard",
          description: "System management",
          color: "text-indigo-600 bg-indigo-50",
        },
        {
          to: "/super-admin?tab=finance",
          icon: Wallet,
          label: "Finance",
          description: "Platform earnings & rider pay",
          color: "text-amber-700 bg-amber-50",
        },
        {
          to: "/super-admin?tab=whatsapp",
          icon: MessageCircle,
          label: "WhatsApp",
          description: "Outbound queue & retries",
          color: "text-emerald-700 bg-emerald-50",
        }
      );
    }
    
    // Standard links for all users
    links.push({
      to: "/order-status",
      icon: Package,
      label: "Order Status",
      description: "Track your orders",
      color: "text-blue-600 bg-blue-50"
    });
    
    links.push({
      to: "/make-request",
      icon: ShoppingBag,
      label: "Make An Order",
      description: "Browse and order food",
      color: "text-gold-deep bg-paper"
    });
    
    links.push({
      to: "/user-profile",
      icon: User,
      label: "My Profile",
      description: "Manage your account",
      color: "text-green-600 bg-green-50"
    });
    
    // Shop link - show for all users but with different text based on role
    links.push({
      to: "/manage-shop",
      icon: Store,
      label: isShopOwner ? "My Shop" : "Create Shop",
      description: isShopOwner ? "Manage your Shop and Orders" : "Start your own shop",
      color: "text-purple-600 bg-purple-50"
    });
    
    return links;
  };

  const mainLinks = getLinksForUser();

  return (
    <div className="space-y-6">
      {/* Main Navigation Links */}
      <nav className="space-y-2">
        {mainLinks.map((link) => (
          <Link
            key={link.to}
            to={link.to}
            onClick={(e) => {
              e.preventDefault();
              navigate(link.to);
              onNavigate?.();
            }}
            className="group block p-4 bg-white hover:bg-gray-50 rounded-xl border border-gray-100 hover:border-gray-200 transition-all duration-200"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 ${link.color} rounded-lg flex items-center justify-center`}>
                  <link.icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900 group-hover:text-gold-deep transition-colors">
                    {link.label}
                  </p>
                  <p className="text-sm text-gray-500">{link.description}</p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-gray-600 transition-colors" />
            </div>
          </Link>
        ))}
      </nav>

      {/* Sign Out Button */}
      <div className="pt-4 border-t border-gray-100">
        <button
          onClick={() => {
            logout();
            onNavigate?.();
          }}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-semibold transition-all duration-200 group"
        >
          <LogOut className="w-5 h-5 group-hover:text-red-600 transition-colors" />
          <span className="group-hover:text-red-600 transition-colors">Sign Out</span>
        </button>
      </div>
    </div>
  );
}

export default MobileNavLinks;