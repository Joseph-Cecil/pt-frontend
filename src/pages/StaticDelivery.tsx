import { useState, useEffect, useRef } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Package, Search, ArrowLeft, Home, MapPin, Info, 
  Sparkles, Share2, Copy, AlertCircle, Clock, CheckCircle2,
  Truck, CalendarClock, ShoppingBag, ArrowRight, Smartphone
} from "lucide-react";
import StaticDeliveryForm from "@/forms/static-delivery-form/StaticDeliveryForm";
import { useCreateStaticOrder } from "@/api/StaticOrderApi";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "sonner";
import { z } from "zod";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import TutorialTrigger from "@/components/TutorialTrigger";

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
  const location = useLocation();
  const { createStaticOrder } = useCreateStaticOrder();
  
  // Tracking state
  const [phone, setPhone] = useState("");
  const [orders, setOrders] = useState([]);
  const [isTracking, setIsTracking] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [showOrderSuccess, setShowOrderSuccess] = useState(false);
  const [createdOrderId, setCreatedOrderId] = useState(null);
  const [activeTab, setActiveTab] = useState("create");
  const [hasPhoneParam, setHasPhoneParam] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  
  // Scroll to top ref
  const pageTopRef = useRef(null);
  
  // Check for mobile viewport
  useEffect(() => {
    const checkIfMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkIfMobile();
    window.addEventListener('resize', checkIfMobile);
    
    return () => window.removeEventListener('resize', checkIfMobile);
  }, []);
  
  // Check URL query params for phone number
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const phoneParam = params.get('phone');
    
    if (phoneParam) {
      setPhone(phoneParam);
      setActiveTab("track");
      setHasPhoneParam(true);
      
      // Auto-track order if phone number is in URL
      const trackOrderWithParam = async () => {
        await handleTrackOrder(phoneParam);
      };
      
      trackOrderWithParam();
    }
  }, [location.search]);
  
  // Handle tab change
  const handleTabChange = (value) => {
    setActiveTab(value);
    
    // Scroll to top when changing tabs
    if (pageTopRef.current) {
      pageTopRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };
  
  // Handle order creation with local loading state
  const handleCreateOrder = async (data) => {
    setIsCreating(true);
    try {
      const response = await createStaticOrder({
        staticOrder: data.order,
        name: data.name,
        phoneNumber: Number(data.phoneNumber),
        location: data.location || "",
        deliveryLocation: data.deliveryLocation,
        additionalInfo: data.additionalInfo || "",
      });
      
      // Store order ID for success screen
      if (response && response._id) {
        setCreatedOrderId(response._id);
      }
      
      // Show success screen
      setShowOrderSuccess(true);
      
      // Reset tracking phone to the one just used for order
      setPhone(data.phoneNumber);
      
    } catch (err) {
      toast.error("Failed to create order. Please try again.");
      console.error("Error creating static order:", err);
    } finally {
      setIsCreating(false);
    }
  };

  // Handle order tracking
  const handleTrackOrder = async (phoneNumber = phone) => {
    if (!phoneNumber.trim()) {
      toast.error("Please enter a phone number");
      return;
    }
    
    setIsTracking(true);
    try {
      const res = await fetch(
        `${API_BASE_URL}/api/make-request/track?phoneNumber=${encodeURIComponent(phoneNumber)}`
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
  
  // Handle share order link
  const handleShareOrder = (phoneNumber) => {
    const shareUrl = `${window.location.origin}${window.location.pathname}?phone=${encodeURIComponent(phoneNumber)}`;
    
    if (navigator.share) {
      navigator.share({
        title: 'Track Your Order',
        text: 'Follow your delivery status in real-time',
        url: shareUrl,
      })
      .catch((error) => console.log('Error sharing', error));
    } else {
      navigator.clipboard.writeText(shareUrl)
        .then(() => toast.success("Tracking link copied to clipboard!"))
        .catch(() => toast.error("Failed to copy tracking link"));
    }
  };
  
  // Handle view tracking after order success
  const handleViewTracking = () => {
    setActiveTab("track");
    setShowOrderSuccess(false);
    handleTrackOrder();
  };
  
  // Handle create another order after success
  const handleCreateAnother = () => {
    setShowOrderSuccess(false);
    window.scrollTo(0, 0);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50 pb-16">
      <div ref={pageTopRef}></div>
      
      {/* Tutorial Trigger */}
      <TutorialTrigger page="special_delivery" variant="floating" position="top-right" />
      
      {/* Sticky Navigation */}
      <div className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-orange-100 shadow-sm">
        <div className="container mx-auto px-4 py-3 max-w-4xl">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate(-1)}
              className="group flex items-center gap-2 px-3 py-2 text-gray-700 hover:text-orange-600 transition-all duration-300"
            >
              <div className="relative">
                <div className="absolute inset-0 bg-orange-400 rounded-full opacity-0 group-hover:opacity-20 scale-0 group-hover:scale-150 transition-all duration-300"></div>
                <ArrowLeft className="h-5 w-5 relative z-10 transform group-hover:-translate-x-1 transition-transform duration-300" />
              </div>
              <span className="font-medium">Back</span>
            </button>
            
            <button
              onClick={() => navigate("/")}
              className="group flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-full hover:from-orange-600 hover:to-amber-600 transform hover:scale-105 transition-all duration-300 shadow-md hover:shadow-lg"
            >
              <Home className="h-4 w-4" />
              <span className="font-medium">Home</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        {/* Decorative elements */}
        <div className="relative overflow-hidden">
          <div className="absolute -top-10 -left-10 w-40 h-40 bg-orange-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
          <div className="absolute -bottom-8 -right-8 w-40 h-40 bg-amber-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
          <div className="absolute -top-10 right-32 w-24 h-24 bg-rose-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
        </div>

        {/* Header with animated text */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative text-center mb-8"
        >
          <div className="flex justify-center mb-2">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-orange-400/20 to-amber-400/20 rounded-full blur-xl"></div>
              <div className="relative bg-white p-3 rounded-full shadow-md border border-orange-100">
                <Sparkles className="h-8 w-8 text-orange-500" />
              </div>
            </div>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">
            Special Delivery Service
          </h2>
          <p className="text-gray-600 mt-2 max-w-md mx-auto">
            Fast, reliable, and personalized delivery solutions for all your needs
          </p>
        </motion.div>
        
        {/* Success Modal - Shown after order creation */}
        <AnimatePresence>
          {showOrderSuccess && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            >
              <motion.div 
                initial={{ scale: 0.9, y: 30 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-white rounded-2xl max-w-md w-full mx-auto shadow-2xl overflow-hidden"
              >
                <div className="bg-gradient-to-r from-orange-500 to-amber-500 h-3"></div>
                
                <div className="p-6 sm:p-8">
                  <div className="mb-6 text-center">
                    <motion.div 
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ 
                        type: "spring", 
                        delay: 0.2,
                        damping: 10 
                      }}
                      className="w-20 h-20 bg-green-100 rounded-full mx-auto mb-4 flex items-center justify-center"
                    >
                      <CheckCircle2 className="h-10 w-10 text-green-600" />
                    </motion.div>
                    
                    <motion.h3 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 }}
                      className="text-2xl font-bold text-gray-900"
                    >
                      Order Placed Successfully!
                    </motion.h3>
                    
                    <motion.p 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.4 }}
                      className="text-gray-600 mt-2"
                    >
                      Your order has been created and will be processed shortly.
                    </motion.p>
                  </div>
                  
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="space-y-4 mb-6"
                  >
                    <div className="flex items-center justify-between bg-orange-50 p-4 rounded-xl border border-orange-100">
                      <div className="flex items-center gap-3">
                        <CalendarClock className="h-5 w-5 text-orange-500" />
                        <span className="text-gray-700 font-medium">Estimated Delivery</span>
                      </div>
                      <span className="font-bold text-gray-900">60-90 minutes</span>
                    </div>
                    
                    <div className="flex items-center justify-between bg-orange-50 p-4 rounded-xl border border-orange-100">
                      <div className="flex items-center gap-3">
                        <Truck className="h-5 w-5 text-orange-500" />
                        <span className="text-gray-700 font-medium">Order Status</span>
                      </div>
                      <span className="font-bold text-orange-600">Processing</span>
                    </div>
                  </motion.div>
                  
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 }}
                    className="flex flex-col gap-3"
                  >
                    <Button
                      onClick={handleViewTracking}
                      className="w-full h-12 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white rounded-xl flex items-center justify-center gap-2"
                    >
                      <Search className="h-4 w-4" />
                      Track Your Order
                    </Button>
                    
                    <Button
                      onClick={handleCreateAnother}
                      variant="outline"
                      className="w-full h-12 border-orange-200 text-orange-600 hover:bg-orange-50 rounded-xl"
                    >
                      Create Another Order
                    </Button>
                    
                    <div className="mt-2 flex items-center justify-center">
                      <button
                        onClick={() => handleShareOrder(phone)}
                        className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-orange-600"
                      >
                        <Share2 className="h-4 w-4" />
                        <span className="text-sm">Share Tracking Link</span>
                      </button>
                    </div>
                  </motion.div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
        
        {/* Main Content Tabs */}
        <Tabs 
          defaultValue="create" 
          value={activeTab}
          onValueChange={handleTabChange}
          className="w-full"
        >
          <TabsList className="grid w-full grid-cols-2 mb-6 bg-white/80 backdrop-blur-sm border border-orange-100 h-14 rounded-xl overflow-hidden" data-tutorial="tabs-navigation">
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
          
          {/* Create Order Tab */}
          <TabsContent value="create" className="space-y-4">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-xl border border-orange-100 overflow-hidden transition-all duration-300 hover:shadow-2xl"
            >
              <div className="flex items-center gap-3 border-b border-orange-100 p-4 sm:p-6 bg-gradient-to-r from-orange-500/5 to-amber-500/5">
                <div className="bg-gradient-to-br from-orange-100 to-amber-100 p-2 rounded-lg">
                  <ShoppingBag className="h-5 w-5 text-orange-600" />
                </div>
                <h2 className="text-xl font-semibold text-gray-800">Create New Special Order</h2>
              </div>
              
              <div className="p-4 sm:p-6" data-tutorial="order-form">
                <StaticDeliveryForm onSave={handleCreateOrder} />
              </div>
            </motion.div>
          </TabsContent>
          
          {/* Track Order Tab */}
          <TabsContent value="track" className="space-y-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-xl border border-orange-100 overflow-hidden transition-all duration-300 hover:shadow-2xl"
            >
              <div className="flex items-center gap-3 border-b border-orange-100 p-4 sm:p-6 bg-gradient-to-r from-orange-500/5 to-amber-500/5">
                <div className="bg-gradient-to-br from-orange-100 to-amber-100 p-2 rounded-lg">
                  <Search className="h-5 w-5 text-orange-600" />
                </div>
                <h2 className="text-xl font-semibold text-gray-800">Track Your Orders</h2>
              </div>
              
              <div className="p-4 sm:p-6">
                {/* Track Form with Phone Input */}
                <div className="mb-6" data-tutorial="tracking-section">
                  <div className="bg-gradient-to-r from-orange-50 to-amber-50 p-4 rounded-xl border border-orange-100 mb-5">
                    <div className="flex flex-col sm:flex-row items-center gap-3">
                      <div className="relative flex-1 w-full">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Smartphone className="h-5 w-5 text-orange-400" />
                        </div>
                        <input
                          type="tel"
                          className="block w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500 transition-all duration-300"
                          placeholder="Enter your phone number"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && handleTrackOrder()}
                        />
                      </div>
                      
                      <button
                        className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-xl hover:from-orange-600 hover:to-amber-600 transition-all duration-300 shadow-md hover:shadow-lg disabled:opacity-70 font-medium flex items-center justify-center gap-2"
                        onClick={() => handleTrackOrder()}
                        disabled={isTracking}
                      >
                        {isTracking ? (
                          <>
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            <span>Searching...</span>
                          </>
                        ) : (
                          <>
                            <Search className="h-4 w-4" />
                            <span>Track Orders</span>
                          </>
                        )}
                      </button>
                    </div>
                    
                    {hasPhoneParam && (
                      <div className="mt-3 flex items-center gap-2 text-sm text-orange-700">
                        <AlertCircle className="h-4 w-4" />
                        <span>Showing orders for the phone number in your tracking link</span>
                      </div>
                    )}
                  </div>
                  
                  {/* Orders List with Enhanced UI */}
                  <EnhancedOrdersList 
                    orders={orders} 
                    isLoading={isTracking}
                    onShare={handleShareOrder}
                    phone={phone}
                    isMobile={isMobile}
                  />
                </div>
              </div>
            </motion.div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

// Enhanced Orders List Component
const EnhancedOrdersList = ({ orders, isLoading, onShare, phone, isMobile }) => {
  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="animate-pulse">
            <div className="h-32 bg-gradient-to-r from-gray-100 to-gray-200 rounded-xl"></div>
          </div>
        ))}
      </div>
    );
  }

  if (!orders || orders.length === 0) {
    return (
      <div className="text-center py-10 sm:py-12">
        <div className="relative mx-auto w-20 h-20 mb-4">
          <div className="absolute inset-0 bg-gradient-to-br from-orange-400 to-amber-500 rounded-full opacity-20"></div>
          <div className="absolute inset-2 bg-white rounded-full flex items-center justify-center">
            <Package className="h-10 w-10 text-orange-500" />
          </div>
        </div>
        <h3 className="text-xl font-semibold text-gray-800 mb-2">No Orders Found</h3>
        <p className="text-gray-500 max-w-md mx-auto">
          We couldn't find any orders for this phone number. Please check the number and try again.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Share button for all orders */}
      <div className="flex justify-end" data-tutorial="share-tracking">
        <button
          onClick={() => onShare(phone)}
          className="flex items-center gap-2 px-4 py-2 text-sm text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"
        >
          <Share2 className="h-4 w-4" />
          <span>Share Tracking Link</span>
        </button>
      </div>
    
      {orders.map((order, index) => (
        <OrderCard 
          key={order._id} 
          order={order} 
          index={index}
          isMobile={isMobile}
        />
      ))}
    </div>
  );
};

// Individual Order Card Component
const OrderCard = ({ order, index, isMobile }) => {
  const [expanded, setExpanded] = useState(false);
  
  // Get delivery estimation based on status
  const getEstimatedDelivery = (status) => {
    switch (status?.toLowerCase()) {
      case 'pending':
        return '60-90 minutes';
      case 'processing':
        return '30-45 minutes';
      case 'delivered':
        return 'Delivered';
      case 'cancelled':
        return 'Cancelled';
      default:
        return 'Estimating...';
    }
  };
  
  // Derive steps based on status
  const deriveSteps = (status) => {
    const allSteps = [
      { id: 'pending', label: 'Order Received', icon: Package, time: '2 min ago' },
      { id: 'processing', label: 'Processing Order', icon: ShoppingBag, time: 'Now' },
      { id: 'delivering', label: 'Out for Delivery', icon: Truck, time: 'Soon' },
      { id: 'delivered', label: 'Delivered', icon: CheckCircle2, time: '' }
    ];
    
    const statusMap = {
      'pending': 0,
      'processing': 1,
      'delivering': 2,
      'delivered': 3,
      'cancelled': -1
    };
    
    const currentStep = statusMap[status?.toLowerCase()] ?? 0;
    
    return allSteps.map((step, idx) => ({
      ...step,
      isCompleted: idx <= currentStep,
      isCurrent: idx === currentStep,
      // If cancelled, mark all as incomplete except first step
      status: status?.toLowerCase() === 'cancelled' 
        ? (idx === 0 ? 'completed' : 'cancelled') 
        : idx < currentStep 
          ? 'completed' 
          : idx === currentStep 
            ? 'current' 
            : 'upcoming'
    }));
  };
  
  const steps = deriveSteps(order.status);
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.3 }}
      className={cn(
        "relative rounded-xl overflow-hidden bg-white border-2 border-gray-100",
        "hover:border-orange-200 hover:shadow-lg transition-all duration-300",
        expanded && "border-orange-200 shadow-lg"
      )}
      data-tutorial="order-status"
    >
      {/* Status Badge - Absolute positioned */}
      <div className="absolute top-4 right-4">
        <StatusBadge status={order.status} />
      </div>
      
      {/* Order Summary */}
      <div 
        className="p-4 cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex flex-col gap-3 pr-24">
          <h3 className="font-semibold text-gray-800 text-lg line-clamp-2">
            {order.staticOrder}
          </h3>
          
          <div className="flex items-start gap-2 text-gray-600">
            <MapPin className="h-4 w-4 text-orange-500 mt-0.5 flex-shrink-0" />
            <span className="text-sm line-clamp-1">{order.deliveryLocation}</span>
          </div>
          
          <div className="flex items-center gap-2 text-gray-600">
            <Clock className="h-4 w-4 text-orange-500 flex-shrink-0" />
            <span className="text-sm font-medium">Est. Delivery: {getEstimatedDelivery(order.status)}</span>
          </div>
        </div>
        
        {/* Expand/Collapse indicator */}
        <div className="absolute bottom-4 right-4">
          <div className={`h-6 w-6 rounded-full bg-orange-100 flex items-center justify-center transform transition-transform ${expanded ? 'rotate-180' : ''}`}>
            <ArrowRight className="h-3 w-3 text-orange-600" />
          </div>
        </div>
      </div>
      
      {/* Expanded Details */}
      <AnimatePresence>
        {expanded && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden border-t border-gray-100"
          >
            <div className="p-4 bg-gradient-to-r from-orange-50 to-amber-50">
              {/* Order Journey */}
              <div className="mb-4">
                <h4 className="text-sm font-semibold text-gray-700 mb-4">Delivery Progress</h4>
                
                <div className="relative">
                  {/* Progress Line */}
                  <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200"></div>
                  
                  {/* Steps */}
                  <div className="space-y-4">
                    {steps.map((step, idx) => (
                      <div key={idx} className="flex items-start relative pl-8">
                        {/* Step Circle */}
                        <div className={`absolute left-0 top-0 h-8 w-8 rounded-full flex items-center justify-center z-10 
                          ${step.status === 'completed' ? 'bg-green-500' : 
                           step.status === 'current' ? 'bg-orange-500' : 
                           step.status === 'cancelled' ? 'bg-red-500' : 'bg-gray-300'}`}>
                          <step.icon className="h-4 w-4 text-white" />
                        </div>
                        
                        {/* Step Content */}
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className={`font-medium ${
                              step.status === 'completed' ? 'text-green-700' : 
                              step.status === 'current' ? 'text-orange-700' : 
                              step.status === 'cancelled' ? 'text-red-700' : 'text-gray-500'
                            }`}>
                              {step.label}
                            </span>
                            <span className="text-xs text-gray-500">{step.time}</span>
                          </div>
                          
                          {/* Step description - shown only for current step */}
                          {step.isCurrent && (
                            <p className="text-xs text-gray-600 mt-1">
                              {step.id === 'pending' && "We've received your order and will start processing it soon."}
                              {step.id === 'processing' && "Your order is being prepared for delivery."}
                              {step.id === 'delivering' && "Your delivery is on the way!"}
                              {step.id === 'delivered' && "Your order has been delivered successfully."}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              
              {/* Additional Info */}
              {order.additionalInfo && (
                <div className="mt-4 text-sm text-gray-600 bg-white p-3 rounded-lg border border-gray-100">
                  <div className="flex items-start gap-2">
                    <Info className="h-4 w-4 text-orange-500 mt-0.5 flex-shrink-0" />
                    <span>{order.additionalInfo}</span>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

// Status Badge Component
const StatusBadge = ({ status }) => {
  const statusConfig = {
    pending: { 
      color: "bg-gradient-to-r from-yellow-500 to-amber-500 border-yellow-600", 
      textColor: "text-white",
      label: "Pending",
      icon: "⏳"
    },
    processing: { 
      color: "bg-gradient-to-r from-blue-500 to-indigo-500 border-blue-600", 
      textColor: "text-white",
      label: "Processing",
      icon: "🔄"
    },
    delivered: { 
      color: "bg-gradient-to-r from-green-500 to-emerald-500 border-green-600", 
      textColor: "text-white",
      label: "Delivered",
      icon: "✅"
    },
    cancelled: { 
      color: "bg-gradient-to-r from-red-500 to-pink-500 border-red-600", 
      textColor: "text-white",
      label: "Cancelled",
      icon: "❌"
    },
  };

  const config = statusConfig[status?.toLowerCase()] || statusConfig.pending;

  return (
    <span className={`px-3 py-1.5 rounded-full text-xs font-semibold ${config.color} ${config.textColor} border flex items-center gap-1.5 whitespace-nowrap shadow-sm`}>
      <span>{config.icon}</span>
      {config.label}
    </span>
  );
};