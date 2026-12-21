import { 
    Package, 
    ShoppingBag, 
    Truck, 
    CheckCircle2 
  } from "lucide-react";
  
  export type OrderStatus = 'pending' | 'processing' | 'delivering' | 'delivered' | 'cancelled';
  
  export const ORDER_STATUS_CONFIG = {
    pending: { 
      color: "bg-gradient-to-r from-ago-sun to-ago-sun border-ago-sun-deep", 
      textColor: "text-white",
      label: "Pending",
      icon: "⏳",
      estimate: "60-90 minutes"
    },
    processing: { 
      color: "bg-gradient-to-r from-ago-green to-ago-green border-ago-green", 
      textColor: "text-white",
      label: "Processing",
      icon: "🔄",
      estimate: "30-45 minutes"
    },
    delivering: {
      color: "bg-gradient-to-r from-ago-green to-ago-green border-ago-green",
      textColor: "text-white",
      label: "Out for Delivery",
      icon: "🚚",
      estimate: "15-30 minutes"
    },
    delivered: { 
      color: "bg-gradient-to-r from-ago-green to-ago-green border-ago-green", 
      textColor: "text-white",
      label: "Delivered",
      icon: "✅",
      estimate: "Delivered"
    },
    cancelled: { 
      color: "bg-gradient-to-r from-ago-red to-ago-red border-ago-red", 
      textColor: "text-white",
      label: "Cancelled",
      icon: "❌",
      estimate: "Cancelled"
    },
  } as const;
  
  export const DELIVERY_STEPS = [
    { 
      id: 'pending' as const, 
      label: 'Order Received', 
      icon: Package,
      description: "We've received your order and will start processing it soon."
    },
    { 
      id: 'processing' as const, 
      label: 'Processing Order', 
      icon: ShoppingBag,
      description: "Your order is being prepared for delivery."
    },
    { 
      id: 'delivering' as const, 
      label: 'Out for Delivery', 
      icon: Truck,
      description: "Your delivery is on the way!"
    },
    { 
      id: 'delivered' as const, 
      label: 'Delivered', 
      icon: CheckCircle2,
      description: "Your order has been delivered successfully."
    }
  ] as const;
  
  export const STATUS_STEP_MAP: Record<OrderStatus, number> = {
    'pending': 0,
    'processing': 1,
    'delivering': 2,
    'delivered': 3,
    'cancelled': -1
  };