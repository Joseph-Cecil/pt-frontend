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
        color: "text-ago-green bg-ago-green-tint"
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
          color: "text-ago-green bg-ago-green-tint",
        },
        {
          to: "/super-admin?tab=finance",
          icon: Wallet,
          label: "Finance",
          description: "Platform earnings & rider pay",
          color: "text-ago-sun-deep bg-ago-sun-tint",
        },
        {
          to: "/super-admin?tab=whatsapp",
          icon: MessageCircle,
          label: "WhatsApp",
          description: "Outbound queue & retries",
          color: "text-ago-green-deep bg-ago-green-tint",
        }
      );
    }
    
    // Standard links for all users
    links.push({
      to: "/order-status",
      icon: Package,
      label: "Order Status",
      description: "Track your orders",
      color: "text-ago-green bg-ago-green-tint"
    });
    
    links.push({
      to: "/make-request",
      icon: ShoppingBag,
      label: "Make An Order",
      description: "Browse and order food",
      color: "text-ago-sun-deep bg-ago-sun-tint"
    });
    
    links.push({
      to: "/user-profile",
      icon: User,
      label: "My Profile",
      description: "Manage your account",
      color: "text-ago-green bg-ago-green-tint"
    });
    
    // Shop link - show for all users but with different text based on role
    links.push({
      to: "/manage-shop",
      icon: Store,
      label: isShopOwner ? "My Shop" : "Create Shop",
      description: isShopOwner ? "Manage your Shop and Orders" : "Start your own shop",
      color: "text-ago-green bg-ago-green-tint"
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
            className="group block p-4 bg-white hover:bg-ago-sand rounded-xl border border-ago-line hover:border-ago-line transition-all duration-200"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 ${link.color} rounded-lg flex items-center justify-center`}>
                  <link.icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-semibold text-ago-ink group-hover:text-ago-green-deep transition-colors">
                    {link.label}
                  </p>
                  <p className="text-sm text-ago-muted">{link.description}</p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-ago-muted group-hover:text-ago-muted transition-colors" />
            </div>
          </Link>
        ))}
      </nav>

      {/* Sign Out Button */}
      <div className="pt-4 border-t border-ago-line">
        <button
          onClick={() => {
            logout();
            onNavigate?.();
          }}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-ago-sand hover:bg-ago-line text-ago-ink rounded-xl font-semibold transition-all duration-200 group"
        >
          <LogOut className="w-5 h-5 group-hover:text-ago-red transition-colors" />
          <span className="group-hover:text-ago-red transition-colors">Sign Out</span>
        </button>
      </div>
    </div>
  );
}

export default MobileNavLinks;