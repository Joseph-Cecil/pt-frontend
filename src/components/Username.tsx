import { CircleUserRound, Store, Menu, Package, Truck, Shield, User, LogOut } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "./ui/dropdown-menu";
import { useAuth } from "@/auth/AuthProvider";
import { Link } from "react-router-dom";
import { Button } from "./ui/button";
import { useState } from "react";
import { motion } from "framer-motion";

const UsernameMenu = () => {
  const { logout, user } = useAuth();
  const userRole = user?.role || "customer";
  const [open, setOpen] = useState(false);

  const menuItems = {
    customer: [
      { 
        icon: <Package className="w-4 h-4" />, 
        label: "Make An Order", 
        path: "/make-request" 
      },
      { 
        icon: <CircleUserRound className="w-4 h-4" />, 
        label: "Order Status", 
        path: "/order-status" 
      },
    ],
    shop_owner: [
      { 
        icon: <Store className="w-4 h-4" />, 
        label: "Create/Manage Shop", 
        path: "/manage-shop" 
      },
    ],
    delivery: [
      { 
        icon: <Truck className="w-4 h-4" />, 
        label: "Delivery Dashboard", 
        path: "/delivery-dashboard" 
      },
    ],
    superadmin: [
      { 
        icon: <Shield className="w-4 h-4" />, 
        label: "Super Admin", 
        path: "/super-admin" 
      },
    ],
  };

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="ghost" 
          className="flex items-center gap-2 px-2 sm:px-3 py-2 font-semibold text-gray-700 dark:text-gray-200 hover:text-orange-500 dark:hover:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-all duration-200 rounded-lg"
        >
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-gradient-to-br from-orange-400 to-orange-600 rounded-full">
              <CircleUserRound className="w-4 h-4 text-white" />
            </div>
            <span className="hidden sm:inline-block max-w-[150px] truncate">
              {user?.name || "Account"}
            </span>
            <Menu className="w-4 h-4 sm:hidden" />
          </div>
        </Button>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent 
        align="end" 
        className="w-[280px] sm:w-[320px] p-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 shadow-xl rounded-xl"
      >
        <DropdownMenuLabel className="px-3 py-2">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-orange-400 to-orange-600 rounded-full">
              <User className="w-5 h-5 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-semibold text-gray-900 dark:text-gray-100">
                {user?.name || "Guest User"}
              </span>
              <span className="text-xs text-gray-500 dark:text-gray-400 capitalize">
                {userRole.replace('_', ' ')}
              </span>
            </div>
          </div>
        </DropdownMenuLabel>
        
        <DropdownMenuSeparator className="my-2 bg-gray-200 dark:bg-gray-700" />

        {/* Customer Menu Items */}
        {userRole === "customer" && menuItems.customer.map((item, index) => (
          <DropdownMenuItem key={index} asChild>
            <Link 
              to={item.path} 
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-all duration-200 cursor-pointer group"
              onClick={() => setOpen(false)}
            >
              <span className="text-orange-500 dark:text-orange-400 group-hover:text-orange-600 dark:group-hover:text-orange-300 transition-colors">
                {item.icon}
              </span>
              <span className="font-medium text-gray-700 dark:text-gray-200 group-hover:text-orange-600 dark:group-hover:text-orange-400">
                {item.label}
              </span>
            </Link>
          </DropdownMenuItem>
        ))}

        {/* Shop Management - Available to multiple roles */}
        {(userRole === "shop_owner" || userRole === "customer" || userRole === "delivery") && (
          <DropdownMenuItem asChild>
            <Link 
              to="/manage-shop" 
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-all duration-200 cursor-pointer group"
              onClick={() => setOpen(false)}
            >
              <Store className="w-4 h-4 text-orange-500 dark:text-orange-400 group-hover:text-orange-600 dark:group-hover:text-orange-300 transition-colors" />
              <span className="font-medium text-gray-700 dark:text-gray-200 group-hover:text-orange-600 dark:group-hover:text-orange-400">
                Create/Manage Shop
              </span>
            </Link>
          </DropdownMenuItem>
        )}

        {/* Delivery Dashboard */}
        {userRole === "delivery" && menuItems.delivery.map((item, index) => (
          <DropdownMenuItem key={index} asChild>
            <Link 
              to={item.path} 
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-all duration-200 cursor-pointer group"
              onClick={() => setOpen(false)}
            >
              <span className="text-orange-500 dark:text-orange-400 group-hover:text-orange-600 dark:group-hover:text-orange-300 transition-colors">
                {item.icon}
              </span>
              <span className="font-medium text-gray-700 dark:text-gray-200 group-hover:text-orange-600 dark:group-hover:text-orange-400">
                {item.label}
              </span>
            </Link>
          </DropdownMenuItem>
        ))}

        {/* Super Admin */}
        {userRole === "superadmin" && menuItems.superadmin.map((item, index) => (
          <DropdownMenuItem key={index} asChild>
            <Link 
              to={item.path} 
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-all duration-200 cursor-pointer group"
              onClick={() => setOpen(false)}
            >
              <span className="text-orange-500 dark:text-orange-400 group-hover:text-orange-600 dark:group-hover:text-orange-300 transition-colors">
                {item.icon}
              </span>
              <span className="font-medium text-gray-700 dark:text-gray-200 group-hover:text-orange-600 dark:group-hover:text-orange-400">
                {item.label}
              </span>
            </Link>
          </DropdownMenuItem>
        ))}

        {/* User Profile - Always visible */}
        <DropdownMenuItem asChild>
          <Link 
            to="/user-profile" 
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-all duration-200 cursor-pointer group"
            onClick={() => setOpen(false)}
          >
            <User className="w-4 h-4 text-orange-500 dark:text-orange-400 group-hover:text-orange-600 dark:group-hover:text-orange-300 transition-colors" />
            <span className="font-medium text-gray-700 dark:text-gray-200 group-hover:text-orange-600 dark:group-hover:text-orange-400">
              User Profile
            </span>
          </Link>
        </DropdownMenuItem>

        <DropdownMenuSeparator className="my-2 bg-gray-200 dark:bg-gray-700" />

        {/* Sign Out Button */}
        <DropdownMenuItem asChild>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              setOpen(false);
              logout();
            }}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white transition-all duration-200 cursor-pointer shadow-md hover:shadow-lg"
          >
            <LogOut className="w-4 h-4" />
            <span className="font-medium">Sign Out</span>
          </motion.button>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default UsernameMenu;