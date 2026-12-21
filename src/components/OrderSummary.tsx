import { useEffect, useCallback } from "react";
import { CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Separator } from "./ui/separator";
import { Trash2, Package, ShoppingBag } from "lucide-react";
import { CartItem } from "@/pages/DetailPage";
import { m, AnimatePresence } from "framer-motion";
import { calculateDeliveryFee } from "@/utils/deliveryFees";
import { useBaseDeliveryFeeGhs } from "@/api/DeliveryConfigApi";

type Props = {
  cartItems: CartItem[];
  removeFromCart: (cartItem: CartItem) => void;
  setTotalCost: (total: number) => void;
  restaurantAreaName: string;
};

const OrderSummary = ({ cartItems, removeFromCart, setTotalCost, restaurantAreaName }: Props) => {
  const deliveryFee = useBaseDeliveryFeeGhs() || calculateDeliveryFee(restaurantAreaName);

  const getTotalCost = useCallback(() => {
    const totalInPesewas = cartItems.reduce(
      (total, cartItem) => total + cartItem.price * cartItem.quantity,
      0
    );

    const totalWithDelivery = totalInPesewas + deliveryFee;
    return totalWithDelivery;
  }, [cartItems, deliveryFee]);

  useEffect(() => {
    setTotalCost(getTotalCost());
  }, [cartItems, getTotalCost, setTotalCost]);

  return (
    <m.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-white dark:bg-gray-900 rounded-lg shadow-sm border border-ago-line dark:border-gray-800"
    >
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-xl font-semibold">
          <ShoppingBag className="w-5 h-5 text-gold" />
          Order Summary
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Cart Items */}
        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {cartItems.map((item, index) => (
              <m.div
                key={item._id}
                layout
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.2, delay: index * 0.05 }}
                className="group"
              >
                <div className="flex justify-between items-center p-3 rounded-lg bg-ago-sand dark:bg-gray-800/50 hover:bg-ago-sand dark:hover:bg-gray-800 transition-colors">
                  <div className="flex items-center gap-3">
                    <Badge
                      variant="secondary"
                      className="bg-surface text-gold-deep dark:bg-gold/20 dark:text-gold border-0"
                    >
                      {item.quantity}x
                    </Badge>
                    <span className="font-medium text-ago-ink dark:text-gray-300">
                      {item.name}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-ago-ink dark:text-gray-100">
                      ₵{(item.price * item.quantity).toFixed(2)}
                    </span>
                    <button
                      onClick={() => removeFromCart(item)}
                      className="p-1.5 rounded-md text-ago-muted hover:text-ago-red hover:bg-ago-red-tint dark:hover:bg-red-900/20 opacity-0 group-hover:opacity-100 transition-all"
                      aria-label={`Remove ${item.name} from cart`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </m.div>
            ))}
          </AnimatePresence>

          {cartItems.length === 0 && (
            <m.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-12"
            >
              <ShoppingBag className="w-12 h-12 mx-auto mb-3 text-ago-muted dark:text-gray-700" />
              <p className="text-ago-muted dark:text-gray-400">Your cart is empty</p>
            </m.div>
          )}
        </div>

        {cartItems.length > 0 && (
          <>
            <Separator />

            {/* Subtotal */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-ago-muted dark:text-gray-400">Subtotal</span>
                <span className="text-ago-ink dark:text-gray-100">
                  ₵{(getTotalCost() - deliveryFee).toFixed(2)}
                </span>
              </div>

              {/* Delivery Fee */}
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2 text-sm">
                  <Package className="w-4 h-4 text-ago-muted" />
                  <span className="text-ago-muted dark:text-gray-400">Delivery</span>
                </div>
                <span className="text-sm text-ago-ink dark:text-gray-100">
                  ₵{deliveryFee.toFixed(2)}
                </span>
              </div>
            </div>

            <Separator />

            {/* Total */}
            <div className="pt-2">
              <div className="flex justify-between items-center">
                <span className="text-lg font-semibold text-ago-ink dark:text-gray-100">
                  Total
                </span>
                <div className="text-right">
                  <div className="text-2xl font-bold text-gold-deep dark:text-gold">
                    ₵{getTotalCost().toFixed(2)}
                  </div>
                  <p className="text-xs text-ago-muted dark:text-gray-400">
                    Including Delivery Fee
                  </p>
                </div>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </m.div>
  );
};

export default OrderSummary;