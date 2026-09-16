import { Order, OrderStatus } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Separator } from "./ui/separator";
import { Badge } from "./ui/badge";
import { getOrderDeliveryFee, getOrderGrandTotal } from "@/utils/orderTotals";
import { Label } from "./ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { ORDER_STATUS } from "@/config/order-status-config";
import { useUpdateMyRestaurantOrder, useConfirmCustomItemPrices } from "@/api/MyRestaurantApi";
import { useAuth } from "@/auth/AuthProvider";
import { useEffect, useState } from "react";
import { 
  Clock, 
  MapPin, 
  Phone, 
  User, 
  ShoppingBag,
  CreditCard,
  AlertTriangle
} from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";

type Props = {
  order: Order;
};

const OrderItemCard = ({ order }: Props) => {
  const { updateRestaurantStatus, isLoading } = useUpdateMyRestaurantOrder();
  const { confirmPrices, isLoading: isConfirming } = useConfirmCustomItemPrices();
  const { user } = useAuth();
  const [status, setStatus] = useState<OrderStatus>(order.status);

  const customItems = (order.cartItems || []).filter((i: any) => i.isCustom);
  const awaitingPrices = Boolean((order as any).awaitingPriceConfirmation) && customItems.length > 0;

  // Editable copy of the customer's estimates, keyed by item id
  const [draftPrices, setDraftPrices] = useState<Record<string, string>>({});

  useEffect(() => {
    setStatus(order.status);
  }, [order.status]);

  useEffect(() => {
    setDraftPrices(
      Object.fromEntries(
        customItems.map((i: any) => [i.menuItemId, String(i.price ?? "")])
      )
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order._id, (order as any).awaitingPriceConfirmation]);

  const handleConfirmPrices = async () => {
    const prices = customItems.map((i: any) => ({
      menuItemId: i.menuItemId,
      price: Number(draftPrices[i.menuItemId] ?? i.price),
    }));
    if (prices.some((p) => !Number.isFinite(p.price) || p.price < 0)) return;
    await confirmPrices({ orderId: order._id as string, prices });
  };

  const handleStatusChange = async (newStatus: OrderStatus) => {
    await updateRestaurantStatus({
      orderId: order._id as string,
      status: newStatus,
    });
    setStatus(newStatus);
  };

  const getTime = () => {
    const orderDateTime = new Date(order.createdAt);
    return orderDateTime.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const getDate = () => {
    const orderDateTime = new Date(order.createdAt);
    return orderDateTime.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getStatusColor = (status: OrderStatus) => {
    const colors = {
      pending: "bg-yellow-100 text-yellow-800 border-yellow-300",
      placed: "bg-blue-100 text-blue-800 border-blue-300",
      received: "bg-indigo-100 text-indigo-800 border-indigo-300",
      preparing: "bg-surface text-ink border-gold",
      readyForPickup: "bg-purple-100 text-purple-800 border-purple-300",
      seen: "bg-cyan-100 text-cyan-800 border-cyan-300",
      inProgress: "bg-amber-100 text-amber-800 border-amber-300",
      outForDelivery: "bg-surface text-ink border-gold",
      paid: "bg-emerald-100 text-emerald-800 border-emerald-300",
      delivered: "bg-green-100 text-green-800 border-green-300",
      cancelled: "bg-red-100 text-red-800 border-red-300"
    };
    return colors[status] || "bg-gray-100 text-gray-800 border-gray-300";
  };

  // Helper function to safely convert quantity string to number
  const getQuantityAsNumber = (quantityStr: string): number => {
    return parseInt(quantityStr) || 0;
  };
  
  // Helper function to safely get item total price
  const getItemTotal = (price: any, quantityStr: string): number => {
    return Number(price) * getQuantityAsNumber(quantityStr);
  };
  
  // Calculate total items count
  const totalItemCount = order.cartItems.reduce((sum, item) => 
    sum + getQuantityAsNumber(item.quantity), 0);

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow duration-200">
      <CardHeader className="bg-gray-50 dark:bg-gray-900/50">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-surface dark:bg-gold/10 rounded-lg">
              <ShoppingBag className="w-5 h-5 text-gold-deep dark:text-gold" />
            </div>
            <div>
              <CardTitle className="text-lg font-semibold">
                Order #{order._id?.slice(-6).toUpperCase()}
              </CardTitle>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {getDate()} at {getTime()}
              </p>
            </div>
          </div>
          <Badge 
            variant="outline" 
            className={`${getStatusColor(status)} font-medium px-3 py-1`}
          >
            {ORDER_STATUS.find(s => s.value === status)?.label || status}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="p-6 space-y-6">
        {/* Customer Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <User className="w-4 h-4 text-gray-400 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Customer
                </p>
                <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  {order.deliveryDetails.name}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-gray-400 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Phone
                </p>
                <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  {order.deliveryDetails.phoneNumber}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-gray-400 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Delivery Address
                </p>
                <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  {order.deliveryDetails.houseNumber}, {order.deliveryDetails.areaName}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {order.deliveryDetails.streetName}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CreditCard className="w-4 h-4 text-gray-400 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Total Amount
                </p>
                <p className="text-lg font-bold text-gray-900 dark:text-gray-100">
                  ₵{getOrderGrandTotal(order).toFixed(2)}
                </p>
              </div>
            </div>
          </div>
        </div>

        <Separator />

        {/* Order Items */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2">
              <ShoppingBag className="w-4 h-4" />
              Order Items ({order.cartItems.length})
            </h3>
            <Badge variant="outline" className="text-xs">
              {totalItemCount} items total
            </Badge>
          </div>
          
          <div className="bg-gray-50 dark:bg-gray-900/30 rounded-lg overflow-hidden">
            {/* Table Header - Hidden on mobile */}
            <div className="hidden sm:grid sm:grid-cols-12 gap-4 px-4 py-2 bg-gray-100 dark:bg-gray-800/50 text-xs font-medium text-gray-600 dark:text-gray-400">
              <div className="col-span-6">Item</div>
              <div className="col-span-2 text-right">Price</div>
              <div className="col-span-2 text-center">Qty</div>
              <div className="col-span-2 text-right">Total</div>
            </div>
            
            {/* Items */}
            <div className="divide-y divide-gray-200 dark:divide-gray-700">
              {order.cartItems.map((cartItem, index) => {
                const price = Number(cartItem.price);
                const quantity = getQuantityAsNumber(cartItem.quantity);
                const itemTotal = price * quantity;
                
                return (
                  <div 
                    key={index}
                    className="p-4 hover:bg-gray-100/50 dark:hover:bg-gray-800/30 transition-colors"
                  >
                    {/* Mobile Layout */}
                    <div className="sm:hidden space-y-2">
                      <div className="flex justify-between items-start">
                        <h4 className="font-medium text-gray-800 dark:text-gray-200 flex-1 pr-2">
                          {cartItem.name}
                        </h4>
                        <span className="font-bold text-gray-900 dark:text-gray-100">
                          ₵{itemTotal.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                        <span>₵{price.toFixed(2)} each</span>
                        <span>•</span>
                        <span>Quantity: {cartItem.quantity}</span>
                      </div>
                    </div>
                    
                    {/* Desktop Layout */}
                    <div className="hidden sm:grid sm:grid-cols-12 gap-4 items-center">
                      <div className="col-span-6">
                        <p className="font-medium text-gray-800 dark:text-gray-200">
                          {cartItem.name}
                        </p>
                      </div>
                      <div className="col-span-2 text-right text-gray-600 dark:text-gray-400">
                        ₵{price.toFixed(2)}
                      </div>
                      <div className="col-span-2 text-center">
                        <Badge variant="secondary" className="min-w-[3rem]">
                          {cartItem.quantity}
                        </Badge>
                      </div>
                      <div className="col-span-2 text-right font-bold text-gray-900 dark:text-gray-100">
                        ₵{itemTotal.toFixed(2)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            
            {/* Custom item pricing — the customer guessed, the shop decides */}
            {awaitingPrices && (
              <div className="border-t border-amber-200 bg-amber-50 dark:bg-amber-900/20 p-4">
                <div className="flex items-start gap-2 mb-3">
                  <AlertTriangle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">
                      Confirm prices for custom items
                    </p>
                    <p className="text-xs text-amber-800 dark:text-amber-300 mt-0.5">
                      The customer estimated these. Enter what they actually cost — the
                      total updates and the customer is told before pickup.
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  {customItems.map((item: any) => (
                    <div key={item.menuItemId} className="flex items-center gap-3">
                      <span className="flex-1 text-sm text-gray-900 dark:text-gray-100">
                        {item.quantity} &times; {item.name}
                      </span>
                      <span className="text-xs text-gray-500 whitespace-nowrap">
                        est. ₵{Number(item.price).toFixed(2)}
                      </span>
                      <div className="flex items-center gap-1">
                        <span className="text-sm text-gray-600">₵</span>
                        <Input
                          type="number"
                          min="0"
                          step="0.01"
                          inputMode="decimal"
                          className="w-24 h-8"
                          value={draftPrices[item.menuItemId] ?? ""}
                          onChange={(e) =>
                            setDraftPrices((prev) => ({
                              ...prev,
                              [item.menuItemId]: e.target.value,
                            }))
                          }
                          aria-label={`Confirmed unit price for ${item.name}`}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <Button
                  onClick={handleConfirmPrices}
                  disabled={isConfirming}
                  className="mt-3 w-full sm:w-auto bg-amber-600 hover:bg-amber-700"
                >
                  {isConfirming ? "Confirming…" : "Confirm prices"}
                </Button>
              </div>
            )}

            {/* Summary Footer */}
            <div className="bg-gray-100 dark:bg-gray-800/50 p-4 space-y-2">
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-600 dark:text-gray-400">Subtotal</span>
                <span className="font-medium">
                  ₵{order.cartItems.reduce((sum, item) => 
                    sum + getItemTotal(item.price, item.quantity), 0).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm text-gray-600 dark:text-gray-400">
                <span>Delivery Fee</span>
                <span>₵{getOrderDeliveryFee(order).toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-gray-300 dark:border-gray-600">
                <span className="font-semibold">Total Amount</span>
                <span className="text-xl font-bold text-gold-deep dark:text-gold">
                  ₵{getOrderGrandTotal(order).toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </div>

        <Separator />

        {/* Status Update */}
        <div className="space-y-3">
          <Label 
            htmlFor="status" 
            className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2"
          >
            <Clock className="w-4 h-4" />
            Update Order Status
          </Label>
          <Select
            value={status}
            disabled={isLoading}
            onValueChange={(value) => handleStatusChange(value as OrderStatus)}
          >
            <SelectTrigger 
              id="status" 
              className="w-full sm:w-64"
            >
              <SelectValue placeholder="Select status" />
            </SelectTrigger>
            <SelectContent position="popper">
              {ORDER_STATUS.filter((s) => {
                if (user?.role === "shop_owner") {
                  return ["received", "preparing", "readyForPickup"].includes(s.value);
                }
                if (user?.role === "superadmin") {
                  return true;
                }
                return false;
              }).map((status) => (
                <SelectItem 
                  key={status.value} 
                  value={status.value}
                >
                  <span className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${
                      status.value === 'pending' ? 'bg-yellow-500' :
                      status.value === 'preparing' ? 'bg-blue-500' :
                      status.value === 'readyForPickup' ? 'bg-purple-500' :
                      status.value === 'outForDelivery' ? 'bg-paper0' :
                      status.value === 'delivered' ? 'bg-green-500' :
                      'bg-red-500'
                    }`} />
                    {status.label}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardContent>
    </Card>
  );
};

export default OrderItemCard;