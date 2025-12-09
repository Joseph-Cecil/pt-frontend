// pages/DetailPage.tsx

import { useCreateCheckoutSession } from "@/api/OrderApi";
import { useGetRestaurant } from "@/api/RestaurantApi";
import CheckoutButton from "@/components/CheckoutButton";
import DetailPageSkeleton from "@/components/DetailPageSkeleton";
import MenuItems from "@/components/MenuItems";
import OrderSummary from "@/components/OrderSummary";
import { calculateDeliveryFee } from "@/utils/deliveryFees";
import RestaurantInfo from "@/components/RestaurantInfo";
import TutorialTrigger from "@/components/TutorialTrigger";
import { Card, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { UserFormData } from "@/forms/user-profile-form/UserProfileForm";
import { MenuItem } from "@/types";
import { AspectRatio } from "@radix-ui/react-aspect-ratio";
import { useState, useEffect, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ShoppingCart,
  Plus,
  Minus,
  AlertCircle,
  Trash2,
  CheckCircle,
  Star,
  Clock,
  MapPin,
  X
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

// ============================================
// Types
// ============================================

export type CartItem = {
  price: number;
  _id: string;
  name: string;
  quantity: number;
};

// ============================================
// Utilities
// ============================================

const trackEvent = (event: string, data?: Record<string, any>) => {
  if (typeof window !== 'undefined' && (window as any).gtag) {
    (window as any).gtag('event', event, {
      event_category: 'Restaurant Detail',
      ...data,
    });
  }
  console.log('[Detail Page Event]', event, data);
};

// ============================================
// Main Component
// ============================================

const DetailPage = () => {
  const navigate = useNavigate();
  const { restaurantId } = useParams();
  const { restaurant, isLoading } = useGetRestaurant(restaurantId);
  const { createCheckoutSession, isLoading: isCheckoutLoading } = useCreateCheckoutSession();

  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    const storedCartItems = sessionStorage.getItem(`cartItems-${restaurantId}`);
    return storedCartItems ? JSON.parse(storedCartItems) : [];
  });

  const [totalCost, setTotalCost] = useState(0);
  const [customItemName, setCustomItemName] = useState("");
  const [customItemPrice, setCustomItemPrice] = useState<string>("");
  const [showMobileCart, setShowMobileCart] = useState(false);
  const [customItemError, setCustomItemError] = useState("");
  const [isAddingCustomItem, setIsAddingCustomItem] = useState(false);

  // ============================================
  // Track Page View
  // ============================================

  useEffect(() => {
    if (restaurant) {
      trackEvent('restaurant_viewed', {
        restaurantId: restaurant._id,
        restaurantName: restaurant.restaurantName,
        menuItemCount: restaurant.menuItems.length,
      });
    }
  }, [restaurant]);

  // ============================================
  // Cart Management
  // ============================================

  const saveCartToSession = useCallback((items: CartItem[]) => {
    sessionStorage.setItem(
      `cartItems-${restaurantId}`,
      JSON.stringify(items)
    );
  }, [restaurantId]);

  const addToCart = useCallback((menuItem: MenuItem) => {
    setCartItems((prevCartItems) => {
      const existingCartItem = prevCartItems.find(
        (cartItem) => cartItem._id === menuItem._id
      );

      let updatedCartItems;

      if (existingCartItem) {
        updatedCartItems = prevCartItems.map((cartItem) =>
          cartItem._id === menuItem._id
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem
        );

        toast.success(`Added another ${menuItem.name}`, {
          description: `Quantity: ${existingCartItem.quantity + 1}`,
          icon: <Plus className="w-4 h-4" />,
        });
      } else {
        updatedCartItems = [
          ...prevCartItems,
          {
            _id: menuItem._id,
            name: menuItem.name,
            price: menuItem.price,
            quantity: 1,
          },
        ];

        toast.success(`${menuItem.name} added to cart`, {
          description: `₵${menuItem.price.toFixed(2)}`,
          icon: <CheckCircle className="w-4 h-4" />,
        });
      }

      saveCartToSession(updatedCartItems);

      trackEvent('item_added_to_cart', {
        itemId: menuItem._id,
        itemName: menuItem.name,
        itemPrice: menuItem.price,
        restaurantId,
      });

      return updatedCartItems;
    });
  }, [restaurantId, saveCartToSession]);

  const removeFromCart = useCallback((cartItem: CartItem) => {
    setCartItems((prevCartItems) => {
      const updatedCartItems = prevCartItems.filter(
        (item) => cartItem._id !== item._id
      );

      saveCartToSession(updatedCartItems);

      toast.info(`${cartItem.name} removed from cart`, {
        icon: <Trash2 className="w-4 h-4" />,
      });

      trackEvent('item_removed_from_cart', {
        itemId: cartItem._id,
        itemName: cartItem.name,
        restaurantId,
      });

      return updatedCartItems;
    });
  }, [restaurantId, saveCartToSession]);

  const updateCartItemQuantity = useCallback((itemId: string, change: number) => {
    setCartItems((prevCartItems) => {
      const updatedCartItems = prevCartItems.map((item) => {
        if (item._id === itemId) {
          const newQuantity = Math.max(0, item.quantity + change);
          if (newQuantity === 0) {
            return null;
          }
          return { ...item, quantity: newQuantity };
        }
        return item;
      }).filter(Boolean) as CartItem[];

      saveCartToSession(updatedCartItems);
      return updatedCartItems;
    });
  }, [saveCartToSession]);

  const clearCart = useCallback(() => {
    setCartItems([]);
    saveCartToSession([]);
    toast.success('Cart cleared');
    trackEvent('cart_cleared', { restaurantId });
  }, [restaurantId, saveCartToSession]);

  // ============================================
  // Custom Item Management
  // ============================================

  const validateCustomItem = useCallback(() => {
    setCustomItemError("");

    if (!customItemName.trim()) {
      setCustomItemError("Please enter an item name");
      return false;
    }

    const priceNumber = Number(customItemPrice);
    if (Number.isNaN(priceNumber) || priceNumber <= 0) {
      setCustomItemError("Please enter a valid price");
      return false;
    }

    if (priceNumber > 10000) {
      setCustomItemError("Price seems too high. Please verify.");
      return false;
    }

    return true;
  }, [customItemName, customItemPrice]);

  const addCustomItemToCart = useCallback(() => {
    if (!validateCustomItem()) {
      return;
    }

    setIsAddingCustomItem(true);

    const priceNumber = Number(customItemPrice);
    const customId = `custom-${Date.now()}`;

    setCartItems((prevCartItems) => {
      const updatedCartItems = [
        ...prevCartItems,
        {
          _id: customId,
          name: customItemName.trim(),
          price: priceNumber,
          quantity: 1
        },
      ];

      saveCartToSession(updatedCartItems);

      toast.success(`Custom item added: ${customItemName}`, {
        description: `₵${priceNumber.toFixed(2)} (estimated)`,
        icon: <CheckCircle className="w-4 h-4" />,
      });

      trackEvent('custom_item_added', {
        itemName: customItemName,
        estimatedPrice: priceNumber,
        restaurantId,
      });

      return updatedCartItems;
    });

    setCustomItemName("");
    setCustomItemPrice("");
    setCustomItemError("");
    setIsAddingCustomItem(false);
  }, [customItemName, customItemPrice, restaurantId, validateCustomItem, saveCartToSession]);

  // ============================================
  // Checkout
  // ============================================

  const onCheckout = async (userFormData: UserFormData) => {
    if (!restaurant) {
      toast.error("Restaurant information not found");
      return;
    }

    if (cartItems.length === 0) {
      toast.error("Your cart is empty");
      return;
    }

    const deliveryFee = calculateDeliveryFee(restaurant.areaName);
    const serviceFee = 0; // Service fee can be configured later if needed

    const checkoutData = {
      cartItems: cartItems.map((cartItem) => ({
        menuItemId: cartItem._id,
        name: cartItem.name,
        quantity: cartItem.quantity.toString(),
        price: cartItem.price,
      })),
      totalAmount: totalCost,
      deliveryFee,
      serviceFee,
      restaurantId: restaurant._id,
      deliveryDetails: {
        name: userFormData.name,
        phoneNumber: userFormData.phoneNumber,
        areaName: userFormData.areaName,
        streetName: userFormData.streetName,
        houseNumber: userFormData.houseNumber,
        email: userFormData.email as string,
      },
    };

    try {
      trackEvent('checkout_initiated', {
        restaurantId: restaurant._id,
        itemCount: cartItems.length,
        totalAmount: totalCost,
      });

      await createCheckoutSession(checkoutData);

      // Clear cart after successful checkout
      sessionStorage.removeItem(`cartItems-${restaurantId}`);

      toast.success("Order placed successfully!", {
        description: "Redirecting to order status...",
      });

      trackEvent('checkout_completed', {
        restaurantId: restaurant._id,
        orderTotal: totalCost,
      });

      // Navigate to order status
      navigate("/order-status");
    } catch (error) {
      console.error("Checkout error:", error);
      toast.error("Failed to place order", {
        description: "Please try again or contact support",
      });

      trackEvent('checkout_failed', {
        restaurantId: restaurant._id,
        error: String(error),
      });
    }
  };

  // ============================================
  // Computed Values
  // ============================================

  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const hasCustomItems = cartItems.some(item => item._id.startsWith('custom-'));

  // ============================================
  // Loading State
  // ============================================

  if (isLoading || !restaurant) {
    return <DetailPageSkeleton />;
  }

  // ============================================
  // Empty Restaurant State
  // ============================================

  if (restaurant.menuItems.length === 0) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="text-center max-w-md mx-auto">
          <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            No Menu Available
          </h2>
          <p className="text-gray-600 mb-6">
            This restaurant hasn't added any menu items yet.
          </p>
          <Button onClick={() => navigate('/search/areaName')}>
            Browse Other Restaurants
          </Button>
        </div>
      </div>
    );
  }

  // ============================================
  // Render
  // ============================================

  return (
    <div className="flex flex-col gap-10" data-tutorial="restaurant-detail">
      {/* Tutorial Trigger */}
      <TutorialTrigger
        page="restaurant_detail"
        variant="floating"
        position="top-right"
      />

      {/* Restaurant Image */}
      <AspectRatio ratio={16 / 5}>
        <img
          src={restaurant.imageUrl}
          alt={restaurant.restaurantName}
          className="rounded-md object-cover h-full w-full"
        />
      </AspectRatio>

      {/* Mobile Cart Button */}
      <div className="md:hidden fixed bottom-6 right-6 z-40">
        <motion.button
          onClick={() => setShowMobileCart(true)}
          className="bg-orange-500 hover:bg-orange-600 text-white rounded-full w-16 h-16 shadow-2xl flex items-center justify-center relative group"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
          data-tutorial="cart"
        >
          <ShoppingCart
            className="w-7 h-7 text-white"
            strokeWidth={2}
          />

          {/* Item count badge */}
          <AnimatePresence>
            {totalItems > 0 && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full min-w-[24px] h-6 flex items-center justify-center font-bold px-1 shadow-md"
              >
                {totalItems > 99 ? '99+' : totalItems}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Tooltip */}
          <div className="absolute bottom-full right-0 mb-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
            <div className="bg-gray-900 text-white text-xs rounded py-1 px-2 whitespace-nowrap">
              {cartItems.length === 0 ? 'Your cart is empty' : `View cart (${totalItems} items)`}
            </div>
          </div>
        </motion.button>
      </div>

      <div className="grid md:grid-cols-[4fr_2fr] gap-5 md:px-32">
        <div className="flex flex-col gap-4">
          {/* Restaurant Info */}
          <div data-tutorial="restaurant-info">
            <RestaurantInfo restaurant={restaurant} />
          </div>

          {/* Cart Status Banner */}
          <AnimatePresence>
            {cartItems.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-gradient-to-r from-orange-50 to-orange-100 border border-orange-200 rounded-lg p-4"
              >
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center">
                      <ShoppingCart className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="font-semibold text-orange-800">
                        {totalItems} item{totalItems !== 1 ? 's' : ''} in your cart
                      </p>
                      <p className="text-sm text-orange-600">
                        Total: ₵{totalCost.toFixed(2)} (including delivery)
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => setShowMobileCart(true)}
                      className="md:hidden bg-orange-500 hover:bg-orange-600"
                      size="sm"
                    >
                      View Cart
                    </Button>
                    <Button
                      onClick={clearCart}
                      variant="outline"
                      size="sm"
                      className="border-orange-300 text-orange-600 hover:bg-orange-50"
                    >
                      <Trash2 className="w-4 h-4 mr-1" />
                      Clear
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Menu Section */}
          <div data-tutorial="menu-items">
            <h2 className="text-2xl font-bold tracking-tight mb-4 flex items-center gap-2">
              Menu
              <Badge variant="secondary" className="bg-orange-100 text-orange-700">
                {restaurant.menuItems.length} items
              </Badge>
            </h2>

            <div className="space-y-3">
              {restaurant.menuItems.map((menuItem) => {
                const cartItem = cartItems.find(item => item._id === menuItem._id);
                return (
                  <MenuItems
                    key={menuItem._id}
                    menuItem={menuItem}
                    addToCart={() => addToCart(menuItem)}
                    removeFromCart={cartItem ? () => removeFromCart(cartItem) : undefined}
                    isInCart={!!cartItem}
                    quantity={cartItem?.quantity || 0}
                  />
                );
              })}
            </div>
          </div>

          {/* Custom Item Section */}
          <div className="mt-6 p-5 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50">
            <div className="flex items-center gap-2 mb-3">
              <Plus className="w-5 h-5 text-orange-500" />
              <h3 className="text-lg font-semibold">Add Custom Item</h3>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              Can't find what you need? Add a custom item with an estimated price.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <Input
                placeholder="Item name (e.g., 2 loaves of bread)"
                value={customItemName}
                onChange={(e) => {
                  setCustomItemName(e.target.value);
                  setCustomItemError("");
                }}
                className={cn(customItemError && "border-red-500")}
              />
              <Input
                placeholder="Estimated price (₵)"
                value={customItemPrice}
                onChange={(e) => {
                  setCustomItemPrice(e.target.value);
                  setCustomItemError("");
                }}
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                className={cn(customItemError && "border-red-500")}
              />
              <Button
                onClick={addCustomItemToCart}
                className="bg-orange-500 hover:bg-orange-600"
                disabled={isAddingCustomItem}
              >
                <Plus className="w-4 h-4 mr-2" />
                Add to Cart
              </Button>
            </div>

            {customItemError && (
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-sm text-red-600 mt-2 flex items-center gap-1"
              >
                <AlertCircle className="w-4 h-4" />
                {customItemError}
              </motion.p>
            )}

            <p className="text-xs text-gray-500 mt-3 flex items-start gap-1">
              <AlertCircle className="w-3 h-3 mt-0.5 flex-shrink-0" />
              <span>Final price may vary at checkout based on actual item cost.</span>
            </p>
          </div>
        </div>

        {/* Desktop Cart */}
        <div className="hidden md:block sticky top-4 h-fit">
          <Card>
            <OrderSummary
              cartItems={cartItems}
              removeFromCart={removeFromCart}
              setTotalCost={setTotalCost}
              restaurantAreaName={restaurant.areaName}
            />
            <CardFooter className="flex flex-col gap-3">
              {hasCustomItems && (
                <div className="w-full bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-xs text-yellow-800">
                  <AlertCircle className="w-4 h-4 inline mr-1" />
                  Your cart includes custom items with estimated prices.
                </div>
              )}
              <CheckoutButton
                disabled={cartItems.length === 0}
                onCheckout={onCheckout}
                isLoading={isCheckoutLoading}
              />
            </CardFooter>
          </Card>
        </div>
      </div>

      {/* Mobile Cart Modal */}
      <AnimatePresence>
        {showMobileCart && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="md:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end"
            onClick={() => setShowMobileCart(false)}
          >
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="bg-white rounded-t-3xl w-full max-h-[85vh] overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="p-4 border-b flex items-center justify-between bg-gradient-to-r from-orange-50 to-orange-100">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">Your Order</h3>
                  <p className="text-sm text-gray-600">
                    {totalItems} item{totalItems !== 1 ? 's' : ''}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowMobileCart(false)}
                  className="rounded-full"
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>

              {/* Cart Items */}
              <div className="max-h-[50vh] overflow-y-auto">
                {cartItems.length === 0 ? (
                  <div className="p-8 text-center text-gray-500">
                    <ShoppingCart className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                    <p>Your cart is empty</p>
                  </div>
                ) : (
                  <OrderSummary
                    cartItems={cartItems}
                    removeFromCart={removeFromCart}
                    setTotalCost={setTotalCost}
                    restaurantAreaName={restaurant.areaName}
                  />
                )}
              </div>

              {/* Modal Footer */}
              <div className="p-4 border-t bg-white space-y-3">
                {hasCustomItems && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-2 text-xs text-yellow-800">
                    <AlertCircle className="w-3 h-3 inline mr-1" />
                    Includes custom items with estimated prices
                  </div>
                )}
                <CheckoutButton
                  disabled={cartItems.length === 0}
                  onCheckout={onCheckout}
                  isLoading={isCheckoutLoading}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DetailPage;