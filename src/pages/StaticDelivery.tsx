// StaticDelivery.jsx
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Package, Search, ArrowLeft, Home, MapPin, Info } from "lucide-react";
import StaticDeliveryForm from "@/forms/static-delivery-form/StaticDeliveryForm";
import { useCreateStaticOrder } from "@/api/StaticOrderApi";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { z } from "zod";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const formSchema = z.object({
  order: z.string().min(1, "Order is required"),
  name: z.string().min(1, "Name is required"),
  phoneNumber: z.string().min(1, "Phone number is required"),
  location: z.string().optional(),
  deliveryLocation: z.string().min(1, "Delivery Location is required"),
  additionalInfo: z.string().optional(),
});

export default function StaticDelivery() {
  const navigate = useNavigate();
  const { createStaticOrder } = useCreateStaticOrder();
  
  // Tracking state
  const [phone, setPhone] = useState("");
  const [orders, setOrders] = useState<any[]>([]);
  const [isTracking, setIsTracking] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  // Handle order creation with local loading state
  const handleCreateOrder = async (data: z.infer<typeof formSchema>) => {
    setIsCreating(true);
    try {
      await createStaticOrder({
        staticOrder: data.order,
        name: data.name,
        phoneNumber: Number(data.phoneNumber),
        location: data.location || "",
        deliveryLocation: data.deliveryLocation,
        additionalInfo: data.additionalInfo || "",
      });
      toast.success("Order Created Successfully!");
      navigate("/");
    } catch (err) {
      toast.error("Failed to create order. Please try again.");
      console.error("Error creating static order:", err);
    } finally {
      setIsCreating(false);
    }
  };

  // Handle order tracking
  const handleTrackOrder = async () => {
    if (!phone.trim()) {
      toast.error("Please enter a phone number");
      return;
    }
    
    setIsTracking(true);
    try {
      const res = await fetch(
        `${API_BASE_URL}/api/make-request/track?phoneNumber=${encodeURIComponent(phone)}`
      );
      
      if (!res.ok) throw new Error("Failed to fetch orders");
      
      const data = await res.json();
      setOrders(Array.isArray(data) ? data : []);
      
      if (!Array.isArray(data) || data.length === 0) {
        toast.info("No orders found for this phone number");
      }
    } catch (error) {
      toast.error("Failed to track orders. Please try again.");
      console.error("Error tracking orders:", error);
    } finally {
      setIsTracking(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50">
      {/* Beautiful Navigation Bar */}
      <div className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-orange-100">
        <div className="container mx-auto px-4 py-4 max-w-4xl">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate(-1)}
              className="group flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-orange-600 transition-all duration-300"
            >
              <div className="relative">
                <div className="absolute inset-0 bg-orange-400 rounded-full opacity-0 group-hover:opacity-20 scale-0 group-hover:scale-150 transition-all duration-300"></div>
                <ArrowLeft className="h-5 w-5 relative z-10 transform group-hover:-translate-x-1 transition-transform duration-300" />
              </div>
              <span className="font-medium">Back</span>
            </button>
            
            <button
              onClick={() => navigate("/")}
              className="group flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-full hover:from-orange-600 hover:to-amber-600 transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl"
            >
              <Home className="h-4 w-4" />
              <span className="font-medium">Home</span>
            </button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Decorative elements */}
        <div className="relative">
          <div className="absolute -top-10 -left-10 w-32 h-32 bg-orange-200 rounded-full mix-blend-multiply filter blur-xl opacity-40 animate-blob"></div>
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-amber-200 rounded-full mix-blend-multiply filter blur-xl opacity-40 animate-blob animation-delay-2000"></div>
        </div>

        <div className="relative text-center mb-10">
          <h2 className="text-4xl font-bold bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">
            Special Delivery Service
          </h2>
          <p className="text-gray-600 mt-2">Fast, reliable, and personalized delivery solutions</p>
        </div>
        
        <Tabs defaultValue="create" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-8 bg-white/80 backdrop-blur-sm border border-orange-100 h-14">
  <TabsTrigger 
    value="create" 
    className="flex items-center justify-center gap-2 h-full data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-amber-500 data-[state=active]:text-white"
  >
    <Package className="h-4 w-4" />
    <span className="text-sm sm:text-base">Create Order</span>
  </TabsTrigger>
  <TabsTrigger 
    value="track" 
    className="flex items-center justify-center gap-2 h-full data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-amber-500 data-[state=active]:text-white"
  >
    <Search className="h-4 w-4" />
    <span className="text-sm sm:text-base">Track Order</span>
  </TabsTrigger>
</TabsList>
          <TabsContent value="create" className="space-y-4">
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl border border-orange-100 p-4 sm:p-8 transition-all duration-300 hover:shadow-2xl">
              <h2 className="text-xl font-semibold mb-6 text-gray-800 lg:ml-10">Create New Special Order</h2>
              <StaticDeliveryForm onSave={handleCreateOrder} />
              {isCreating && (
                <div className="mt-6 text-center">
                  <div className="inline-flex items-center gap-3 text-orange-600">
                    <div className="w-5 h-5 border-2 border-orange-600 border-t-transparent rounded-full animate-spin"></div>
                    <span className="font-medium">Creating your order...</span>
                  </div>
                </div>
              )}
            </div>
          </TabsContent>
          
          <TabsContent value="track" className="space-y-4">
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl border border-orange-100 p-4 sm:p-8 transition-all duration-300 hover:shadow-2xl">
              <h2 className="text-xl sm:text-2xl font-semibold mb-6 text-gray-800">Track Your Orders</h2>
              
              {/* Responsive input and button for small screens */}
              <div className="flex flex-col sm:flex-row gap-3 mb-8">
                <input
                  type="tel"
                  className="flex-1 px-4 sm:px-5 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-orange-500/20 focus:border-orange-500 transition-all duration-300"
                  placeholder="Enter phone number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleTrackOrder()}
                />
                <button
                  className="w-full sm:w-auto px-6 sm:px-8 py-3 bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-xl hover:from-orange-600 hover:to-amber-600 transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none font-medium"
                  onClick={handleTrackOrder}
                  disabled={isTracking}
                >
                  {isTracking ? (
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Tracking...
                    </div>
                  ) : (
                    "Track"
                  )}
                </button>
              </div>
              
              <OrdersList orders={orders} isLoading={isTracking} />
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

// Enhanced OrdersList component with responsive design
const OrdersList = ({ orders, isLoading }) => {
  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="animate-pulse">
            <div className="h-24 bg-gradient-to-r from-gray-100 to-gray-200 rounded-xl"></div>
          </div>
        ))}
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="text-center py-8 sm:py-12">
        <div className="relative mx-auto w-20 sm:w-24 h-20 sm:h-24 mb-4">
          <div className="absolute inset-0 bg-gradient-to-br from-orange-400 to-amber-500 rounded-full opacity-20"></div>
          <div className="absolute inset-2 bg-white rounded-full flex items-center justify-center">
            <Package className="h-10 sm:h-12 w-10 sm:w-12 text-orange-500" />
          </div>
        </div>
        <p className="text-gray-500 font-medium">No orders found</p>
        <p className="text-gray-400 text-sm mt-1">Try searching with a different phone number</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((order) => (
        <div
          key={order._id}
          className="group relative border-2 border-gray-100 rounded-xl p-4 sm:p-6 hover:border-orange-200 hover:shadow-lg transition-all duration-300 bg-white"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-orange-500/5 to-amber-500/5 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          
          {/* Responsive layout for order items */}
          <div className="relative flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2 sm:gap-0">
            <div className="flex-1">
              <h3 className="font-semibold text-gray-800 text-base sm:text-lg pr-20 sm:pr-0">{order.staticOrder}</h3>
              <p className="text-gray-600 mt-2 flex items-start gap-2 text-sm sm:text-base">
                <MapPin className="h-4 w-4 text-orange-500 mt-0.5 flex-shrink-0" />
                <span>Delivery to: {order.deliveryLocation}</span>
              </p>
            </div>
            
            {/* Status badge - positioned absolutely on mobile */}
            <div className="absolute top-0 right-0 sm:relative sm:top-auto sm:right-auto">
              <StatusBadge status={order.status} />
            </div>
          </div>
          
          {order.additionalInfo && (
            <div className="relative text-sm text-gray-500 mt-3 flex items-start gap-2">
              <Info className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
              <span>{order.additionalInfo}</span>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

const StatusBadge = ({ status }) => {
  const statusConfig = {
    pending: { 
      color: "bg-gradient-to-r from-yellow-100 to-amber-100 text-yellow-800 border-yellow-200", 
      label: "Pending",
      icon: "⏳"
    },
    processing: { 
      color: "bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-800 border-blue-200", 
      label: "Processing",
      icon: "🔄"
    },
    delivered: { 
      color: "bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 border-green-200", 
      label: "Delivered",
      icon: "✅"
    },
    cancelled: { 
      color: "bg-gradient-to-r from-red-100 to-pink-100 text-red-800 border-red-200", 
      label: "Cancelled",
      icon: "❌"
    },
  };

  const config = statusConfig[status?.toLowerCase()] || statusConfig.pending;

  return (
    <span className={`px-2 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs font-semibold ${config.color} border flex items-center gap-1.5 whitespace-nowrap`}>
      <span>{config.icon}</span>
      {config.label}
    </span>
  );
};