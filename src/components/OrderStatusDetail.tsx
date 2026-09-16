import { Order } from "@/types";
import { Separator } from "./ui/separator";
import { Card } from "./ui/card"; // Import Card component instead
import { Package, Clock, CheckCircle, MapPin, Calendar, Store, Receipt, Copy, User, Phone, DollarSign } from "lucide-react";
import { Badge } from "./ui/badge";
import { useState } from "react";
import { m } from "framer-motion";
import { getOrderDeliveryFee, getOrderGrandTotal } from "@/utils/orderTotals";

type Props = {
    order: Order;
}

const OrderStatusDetail = ({ order }: Props) => {
    const [copied, setCopied] = useState(false);

    // Format currency with 2 decimal places
    const formatCurrency = (amount: number) => {
        return amount.toFixed(2);
    };

    // Format date
    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString(undefined, { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    // Copy order ID to clipboard
    const copyOrderId = () => {
        navigator.clipboard.writeText(order._id);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    // Get appropriate status icon and color
    const getStatusInfo = (status: string) => {
        const statusMap: Record<string, { icon: JSX.Element, color: string, label: string, bgColor: string, textColor: string }> = {
            pending: { 
                icon: <Clock className="h-4 w-4" />, 
                color: "bg-yellow-500", 
                bgColor: "bg-yellow-100",
                textColor: "text-yellow-800",
                label: "Pending" 
            },
            placed: { 
                icon: <Package className="h-4 w-4" />, 
                color: "bg-blue-500", 
                bgColor: "bg-blue-100",
                textColor: "text-blue-800",
                label: "Placed" 
            },
            received: { 
                icon: <CheckCircle className="h-4 w-4" />, 
                color: "bg-green-500", 
                bgColor: "bg-green-100",
                textColor: "text-green-800",
                label: "Received" 
            },
            preparing: { 
                icon: <Clock className="h-4 w-4" />, 
                color: "bg-paper0", 
                bgColor: "bg-surface",
                textColor: "text-ink",
                label: "Preparing" 
            },
            readyForPickup: { 
                icon: <Package className="h-4 w-4" />, 
                color: "bg-purple-500", 
                bgColor: "bg-purple-100",
                textColor: "text-purple-800",
                label: "Ready for Pickup" 
            },
            outForDelivery: { 
                icon: <MapPin className="h-4 w-4" />, 
                color: "bg-indigo-500", 
                bgColor: "bg-indigo-100",
                textColor: "text-indigo-800",
                label: "Out for Delivery" 
            },
            delivered: { 
                icon: <CheckCircle className="h-4 w-4" />, 
                color: "bg-green-500", 
                bgColor: "bg-green-100",
                textColor: "text-green-800",
                label: "Delivered" 
            },
            paid: { 
                icon: <CheckCircle className="h-4 w-4" />, 
                color: "bg-green-600", 
                bgColor: "bg-green-100",
                textColor: "text-green-800",
                label: "Paid" 
            }
        };
        
        return statusMap[status] || { 
            icon: <Clock className="h-4 w-4" />, 
            color: "bg-gray-500", 
            bgColor: "bg-gray-100",
            textColor: "text-gray-800",
            label: status.charAt(0).toUpperCase() + status.slice(1) 
        };
    };

    const statusInfo = getStatusInfo(order.status);
    const subtotal = order.cartItems.reduce((sum, item) => sum + (Number(item.price) * Number(item.quantity)), 0);
    // Read the fee from the order rather than deriving it: totalAmount is the
    // items subtotal, so subtracting one from the other always gave zero.
    const deliveryFee = getOrderDeliveryFee(order);
    const grandTotal = getOrderGrandTotal(order);

    return (
        <m.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            style={{ borderRadius: '30px' }}
        >
            {/* Replaced BackgroundGradient with Card component */}
            <Card className="rounded-[22px] w-full max-w-md p-4 sm:p-6 bg-white dark:bg-zinc-900 shadow-lg border border-gray-100 dark:border-zinc-800">
                <div className="space-y-5">
                    {/* Header with Restaurant and Status */}
                    <div className="flex flex-col items-center space-y-3">
                        {order.restaurant && (
                            <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
                                <Store className="h-4 w-4" />
                                <span className="text-sm font-medium">{order.restaurant.restaurantName}</span>
                            </div>
                        )}
                        <h2 className="text-xl md:text-2xl font-bold text-center text-black dark:text-white font-sans tracking-tight">
                            Order Details
                        </h2>
                        <Badge 
                            className={`${statusInfo.color} text-white flex items-center gap-1.5 px-3 py-1`}
                        >
                            {statusInfo.icon}
                            <span>{statusInfo.label}</span>
                        </Badge>
                    </div>
                    
                    {/* Order ID and Date */}
                    <div className="flex flex-col sm:flex-row justify-between gap-2 text-sm">
                        <div className="flex items-center gap-1.5">
                            <Receipt className="h-4 w-4 text-gray-500" />
                            <span className="text-gray-500 dark:text-gray-400">Order ID:</span>
                            <button 
                                onClick={copyOrderId}
                                className="flex items-center gap-1 hover:text-gold transition-colors"
                                aria-label="Copy order ID"
                            >
                                <span className="font-medium text-black dark:text-white truncate max-w-[120px]">
                                    #{order._id.substring(order._id.length - 8)}
                                </span>
                                <Copy className="h-3 w-3" />
                            </button>
                            {copied && (
                                <m.span 
                                    initial={{ opacity: 0, scale: 0.5 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0 }}
                                    className="text-xs text-green-500"
                                >
                                    Copied!
                                </m.span>
                            )}
                        </div>
                        <div className="flex items-center gap-1.5">
                            <Calendar className="h-4 w-4 text-gray-500" />
                            <span className="text-gray-500 dark:text-gray-400">Placed:</span>
                            <span className="font-medium text-black dark:text-white">
                                {formatDate(order.createdAt)}
                            </span>
                        </div>
                    </div>
                    
                    <Separator className="my-4" />
                    
                    {/* Order Items */}
                    <div className="space-y-3">
                        <h3 className="text-lg font-medium text-black dark:text-white flex items-center gap-2">
                            <Package className="h-4 w-4 text-gold" />
                            Your Order
                        </h3>
                        <ul className="space-y-3 max-h-64 overflow-y-auto pr-2">
                            {order.cartItems.map((item, index) => (
                                <m.li 
                                    key={index} 
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    className="flex justify-between items-center py-2 px-3 rounded-lg hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors"
                                >
                                    <div className="flex items-start gap-2">
                                        <Badge variant="outline" className="bg-paper dark:bg-gold/10 border-divider dark:border-gold/40 text-xs">
                                            {item.quantity}x
                                        </Badge>
                                        <span className="font-medium text-sm md:text-base text-black dark:text-white">
                                            {item.name}
                                        </span>
                                    </div>
                                    {item.price && (
                                        <span className="text-sm md:text-base font-medium whitespace-nowrap">
                                            ₵{formatCurrency(Number(item.price) * Number(item.quantity))}
                                        </span>
                                    )}
                                </m.li>
                            ))}
                        </ul>
                    </div>
                    
                    <Separator className="my-4" />
                    
                    {/* Delivery Info */}
                    {order.deliveryDetails && (
                        <div className="space-y-2">
                            <h3 className="text-sm font-medium text-black dark:text-white flex items-center gap-2">
                                <MapPin className="h-4 w-4 text-gold" />
                                Delivery Information
                            </h3>
                            <div className="bg-gray-50 dark:bg-zinc-800 rounded-lg p-3 space-y-2">
                                <div className="flex items-center gap-2">
                                    <User className="h-4 w-4 text-gray-500" />
                                    <p className="text-sm text-black dark:text-white">
                                        {order.deliveryDetails.name}
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Phone className="h-4 w-4 text-gray-500" />
                                    <p className="text-sm text-black dark:text-white">
                                        {order.deliveryDetails.phoneNumber}
                                    </p>
                                </div>
                                <div className="flex items-start gap-2">
                                    <MapPin className="h-4 w-4 text-gray-500 mt-0.5" />
                                    <p className="text-sm text-black dark:text-white">
                                        {order.deliveryDetails.streetName}, {order.deliveryDetails.areaName}
                                        {order.deliveryDetails.houseNumber && `, ${order.deliveryDetails.houseNumber}`}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                    
                    {/* Payment Summary */}
                    <div className="space-y-3">
                        <h3 className="text-sm font-medium text-black dark:text-white flex items-center gap-2">
                            <DollarSign className="h-4 w-4 text-gold" />
                            Payment Summary
                        </h3>
                        
                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span className="text-gray-500 dark:text-gray-400">Subtotal</span>
                                <span className="text-black dark:text-white">₵{formatCurrency(subtotal)}</span>
                            </div>
                            
                            {deliveryFee > 0 && (
                                <div className="flex justify-between">
                                    <span className="text-gray-500 dark:text-gray-400">Delivery Fee</span>
                                    <span className="text-black dark:text-white">₵{formatCurrency(deliveryFee)}</span>
                                </div>
                            )}
                            
                            <div className="pt-2 border-t border-gray-100 dark:border-gray-800 mt-2">
                                <div className="flex justify-between font-medium">
                                    <span className="text-black dark:text-white">Total</span>
                                    <span className="text-black dark:text-white">₵{formatCurrency(grandTotal)}</span>
                                </div>
                            </div>
                        </div>
                        
                        {/* Total and Payment Status */}
                        <div className="mt-4 flex justify-between items-center bg-gray-50 dark:bg-zinc-800 p-3 rounded-lg">
                            <span className="text-lg font-bold text-black dark:text-white font-sans">Total Due:</span>
                            <span className="text-lg font-bold text-gold-deep dark:text-gold">
                                ₵{formatCurrency(grandTotal)}
                            </span>
                        </div>
                        
                        {/* Payment Status */}
                        <div className="text-center text-sm">
                            {order.paidAmount ? (
                                <Badge variant="outline" className={`${statusInfo.bgColor} ${statusInfo.textColor} border-0 px-3 py-1`}>
                                    <CheckCircle className="h-3 w-3 mr-1" />
                                    <span>Payment Received: ₵{formatCurrency(order.paidAmount)}</span>
                                </Badge>
                            ) : (
                                <Badge variant="outline" className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 border-0 px-3 py-1">
                                    <Clock className="h-3 w-3 mr-1" />
                                    <span>Payment Pending</span>
                                </Badge>
                            )}
                        </div>
                    </div>
                </div>
            </Card>
        </m.div>
    );
};

export default OrderStatusDetail;