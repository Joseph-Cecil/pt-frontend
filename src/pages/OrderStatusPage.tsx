import { useGetMyorders } from "@/api/OrderApi";
import { useNavigate } from "react-router-dom";
import OrderStatusDetail from "@/components/OrderStatusDetail";
import OrderStatusHeader from "@/components/OrderStatusHeader";
import OrderStatusSkeleton from "@/components/OrderStatusSkeleton";
import { AspectRatio } from "@radix-ui/react-aspect-ratio";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, ShoppingBag, ArrowLeft, Clock, Phone, MessageSquare, AlertCircle, ChevronDown, ChevronUp } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

// Framer Motion variants for stunning animations
const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.2,
        },
    },
};

const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
        y: 0,
        opacity: 1,
        transition: {
            type: "spring",
            stiffness: 100,
        },
    },
};

// Fallback image for missing restaurant images
const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1590846406792-0adc7f938f1d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=985&q=80";

const OrderStatusPage = () => {
    const navigate = useNavigate();
    const { orders, isLoading } = useGetMyorders();
    const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

    // Memoized filtered orders for performance
    const { activeOrders, pastOrders } = useMemo(() => {
        if (!orders) return { activeOrders: [], pastOrders: [] };

        // Only "delivered" is a valid past status; "cancelled" is not a possible value for order.status
        const active = orders.filter(order => order.status !== "delivered");
        const past = orders.filter(order => order.status === "delivered");

        // Sort active orders by date (newest first)
        active.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

        return { activeOrders: active, pastOrders: past };
    }, [orders]);

    // Image error handler
    const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
        e.currentTarget.src = FALLBACK_IMAGE;
    };

    // Toggle expanded view for order details
    const toggleOrderExpand = (orderId: string) => {
        setExpandedOrder(expandedOrder === orderId ? null : orderId);
    };

    // Time remaining calculation
    const getEstimatedTimeRemaining = (order: any) => {
        if (!order.restaurant?.estimateDeliveryTime) return "Calculating...";

        const createdTime = new Date(order.createdAt).getTime();
        const estimatedDeliveryTime = order.restaurant.estimateDeliveryTime * 60 * 1000; // convert minutes to ms
        const estimatedArrival = createdTime + estimatedDeliveryTime;
        const now = Date.now();

        // If past the estimated time
        if (now > estimatedArrival) {
            return "Any moment now";
        }

        const remainingMs = estimatedArrival - now;
        const remainingMins = Math.ceil(remainingMs / (60 * 1000));

        return `${remainingMins} min${remainingMins !== 1 ? 's' : ''}`;
    };

    // --- ✨ Enhanced Loading State ---
    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 px-4">
                <Loader2 className="h-12 w-12 text-orange-500 animate-spin" />
                <p className="text-xl font-semibold text-zinc-700 text-center">
                    Summoning your order details...
                </p>
                <OrderStatusSkeleton />
            </div>
        );
    }

    // --- ✨ Engaging Empty State ---
    if (activeOrders.length === 0 && pastOrders.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center gap-6 p-8 bg-zinc-50 rounded-xl shadow-sm mx-4 md:mx-auto max-w-3xl">
                <motion.div
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 120, delay: 0.2 }}
                >
                    <ShoppingBag className="h-24 w-24 text-orange-400" strokeWidth={1.5} />
                </motion.div>
                <h2 className="text-3xl font-bold text-zinc-800">
                    Your order list is empty</h2>
                <p className="max-w-md text-zinc-500">
                    You have no orders yet. Why not explore some delicious options and place a new one?
                </p>
                <motion.button
                    onClick={() => navigate("/")}
                    whileHover={{ scale: 1.05, boxShadow: "0px 10px 20px rgba(249, 115, 22, 0.3)" }}
                    whileTap={{ scale: 0.95 }}
                    className="mt-4 px-8 py-3 bg-gradient-to-br from-orange-400 to-orange-600 text-white font-bold rounded-full shadow-lg shadow-orange-500/20 transition-all duration-300 ease-in-out"
                >
                    Explore Restaurants
                </motion.button>
            </div>
        );
    }

    // --- ✨ The Main Event: The Animated Order List ---
    return (
        <div className="container mx-auto py-8 md:py-12 px-4 -mt-10">

            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-zinc-900 mb-6 md:mb-10">
                {activeOrders.length > 0
                    ? activeOrders.length === 1
                        ? "Your Live Order"
                        : `Your Live Orders (${activeOrders.length})`
                    : "Your Order History"
                }
            </h1>

            {/* Active Orders Section */}
            {activeOrders.length > 0 && (
                <motion.div
                    className="space-y-8 md:space-y-12 mb-16"
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                >
                    {activeOrders.map((order) => (
                        <motion.div
                            key={order._id}
                            variants={itemVariants}
                            className="group bg-white rounded-2xl shadow-xl shadow-zinc-200/50 overflow-hidden border border-zinc-100 transition-all duration-300 hover:shadow-2xl hover:border-orange-200"
                        >
                            <div className="p-4 md:p-8">
                                {/* Restaurant Card for Mobile - Will only show on small screens */}
                                <div className="block lg:hidden mb-6">
                                    <Card className="overflow-hidden">
                                        <div className="relative">
                                            <AspectRatio ratio={16 / 9}>
                                                <img
                                                    src={order.restaurant.imageUrl || FALLBACK_IMAGE}
                                                    onError={handleImageError}
                                                    className="object-cover h-full w-full"
                                                    alt={`${order.restaurant.restaurantName}`}
                                                />
                                            </AspectRatio>
                                            {/* Improved overlay - more subtle and better for small screens */}
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                                            <div className="absolute bottom-0 left-0 right-0 p-3">
                                                <h3 className="text-white font-semibold text-lg drop-shadow-sm">
                                                    {order.restaurant.restaurantName}
                                                </h3>
                                            </div>
                                        </div>
                                    </Card>
                                </div>

                                {/* Estimated delivery badge and Actions - more mobile friendly */}
                                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-6">
                                    <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 flex items-center gap-1.5 px-3 py-1.5 self-start">
                                        <Clock className="h-3.5 w-3.5" />
                                        <span>Estimated delivery: {getEstimatedTimeRemaining(order)}</span>
                                    </Badge>

                                    {/* Order actions - stacked on mobile, side by side on larger screens */}
                                    <div className="flex flex-wrap gap-2">
                                        {order.deliveryPersonnel?.phoneNumber && (
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                className="text-blue-600 border-blue-200 hover:bg-blue-50"
                                                onClick={() => window.open(`tel:${order.deliveryPersonnel.phoneNumber}`)}
                                            >
                                                <Phone className="h-3.5 w-3.5 mr-1.5" />
                                                Call Delivery
                                            </Button>
                                        )}

                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className="text-orange-600 border-orange-200 hover:bg-orange-50"
                                            onClick={() => {
                                                const phoneNumber = order.restaurant?.phoneNumber;
                                                if (phoneNumber && phoneNumber.trim() !== '') {
                                                    // Log the phone number for debugging
                                                    console.log("Calling restaurant at:", phoneNumber);
                                                    window.open(`tel:${phoneNumber.trim()}`);
                                                } else {
                                                    // Alert the user if no phone number is available
                                                    alert("Restaurant phone number is not available");
                                                }
                                            }}
                                        >
                                            <MessageSquare className="h-3.5 w-3.5 mr-1.5" />
                                            Contact Restaurant
                                        </Button>
                                    </div>
                                </div>

                                {/* The header now has a subtle bottom border for separation */}
                                <div className="pb-6 mb-6 border-b border-zinc-200">
                                    <OrderStatusHeader order={order} />
                                </div>

                                <div className="grid gap-8 lg:grid-cols-2 items-start">
                                    {/* Order Details - Always first on mobile */}
                                    <div>
                                        <OrderStatusDetail order={order} />

                                        {/* Important note for customer - situational */}
                                        {(order.status === "placed" || order.status === "pending") && (
                                            <div className="mt-6 p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-2">
                                                <AlertCircle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
                                                <div>
                                                    <p className="text-amber-800 text-sm">
                                                        Your order has been received! The restaurant will confirm it shortly. You'll be updated as your order progresses.
                                                    </p>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Restaurant Image - Only visible on desktop */}
                                    <div className="hidden lg:block overflow-hidden rounded-xl border-4 border-white shadow-md">
                                        <AspectRatio ratio={16 / 9}>
                                            <img
                                                src={order.restaurant.imageUrl || FALLBACK_IMAGE}
                                                onError={handleImageError}
                                                className="rounded-lg object-cover h-full w-full transition-transform duration-500 ease-in-out group-hover:scale-110"
                                                alt={`Image of ${order.restaurant.restaurantName}`}
                                            />
                                        </AspectRatio>
                                        {/* Subtle gradient overlay */}
                                        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/50 via-black/20 to-transparent p-4">
                                            <h3 className="text-white font-semibold text-lg drop-shadow-md">
                                                {order.restaurant.restaurantName}
                                            </h3>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </motion.div>
            )}

            {/* Past Orders Section */}
            {pastOrders.length > 0 && (
                <>
                    <h2 className="text-2xl font-bold text-zinc-800 mb-6 mt-12">
                        Order History
                    </h2>

                    <div className="space-y-4">
                        <AnimatePresence>
                            {pastOrders.slice(0, 5).map((order) => (
                                <motion.div
                                    key={order._id}
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: "auto" }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="bg-white rounded-xl shadow-sm border border-zinc-100 overflow-hidden"
                                >
                                    <div
                                        className="p-4 cursor-pointer hover:bg-zinc-50 transition-colors"
                                        onClick={() => toggleOrderExpand(order._id)}
                                    >
                                        <div className="flex justify-between items-center">
                                            <div>
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <h3 className="font-medium">{order.restaurant.restaurantName}</h3>
                                                    <Badge variant="success">
                                                        {order.status}
                                                    </Badge>
                                                </div>
                                                <p className="text-sm text-zinc-500 mt-1">
                                                    {new Date(order.createdAt).toLocaleDateString(undefined, {
                                                        year: 'numeric',
                                                        month: 'short',
                                                        day: 'numeric'
                                                    })}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <div className="text-right">
                                                    <p className="font-semibold text-lg">₵{order.totalAmount.toFixed(2)}</p>
                                                    <p className="text-sm text-zinc-500">{order.cartItems.length} item{order.cartItems.length !== 1 && 's'}</p>
                                                </div>
                                                {expandedOrder === order._id ? (
                                                    <ChevronUp className="text-gray-400 h-5 w-5" />
                                                ) : (
                                                    <ChevronDown className="text-gray-400 h-5 w-5" />
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Expandable order details */}
                                    <AnimatePresence>
                                        {expandedOrder === order._id && (
                                            <motion.div
                                                initial={{ opacity: 0, height: 0 }}
                                                animate={{ opacity: 1, height: "auto" }}
                                                exit={{ opacity: 0, height: 0 }}
                                                transition={{ duration: 0.3 }}
                                            >
                                                <div className="px-4 pb-4 pt-2 border-t border-zinc-100">
                                                    <OrderStatusDetail order={order} />
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </motion.div>
                            ))}
                        </AnimatePresence>

                        {pastOrders.length > 5 && (
                            <Button
                                variant="outline"
                                className="w-full mt-4"
                                onClick={() => navigate("/order-history")}
                            >
                                View All {pastOrders.length} Past Orders
                            </Button>
                        )}
                    </div>
                </>
            )}
        </div>
    );
};

export default OrderStatusPage;