import { useCreateCheckoutSession } from "@/api/OrderApi";
import { useGetRestaurant } from "@/api/RestaurantApi";
import CheckoutButton from "@/components/CheckoutButton";
import DetailPageSkeleton from "@/components/DetailPageSkeleton";
import MenuItems from "@/components/MenuItems";
import OrderSummary from "@/components/OrderSummary";
import RestaurantInfo from "@/components/RestaurantInfo";
import { Card, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { UserFormData } from "@/forms/user-profile-form/UserProfileForm";
import { MenuItem } from "@/types";
import { AspectRatio } from "@radix-ui/react-aspect-ratio";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ShoppingCart, Plus, Minus } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export type CartItem = {
  price: number;
  _id: string;
  name: string;
  quantity: number;
};

const DetailPage = () => {
  const navigate = useNavigate();
  const { restaurantId } = useParams();
  const { restaurant, isLoading } = useGetRestaurant(restaurantId);
  const { createCheckoutSession, isLoading: isCheckoutLoading } =
    useCreateCheckoutSession();

  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    const storedCartItems = sessionStorage.getItem(`cartItems-${restaurantId}`);
    return storedCartItems ? JSON.parse(storedCartItems) : [];
  });

  const [totalCost, setTotalCost] = useState(0);
  const [customItemName, setCustomItemName] = useState("");
  const [customItemPrice, setCustomItemPrice] = useState<string>("");
  const [showMobileCart, setShowMobileCart] = useState(false);

  const addToCart = (menuItem: MenuItem) => {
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
      }

      sessionStorage.setItem(
        `cartItems-${restaurantId}`,
        JSON.stringify(updatedCartItems)
      );

      return updatedCartItems;
    });
  };

  const addCustomItemToCart = () => {
    const priceNumber = Number(customItemPrice);
    if (!customItemName.trim() || Number.isNaN(priceNumber) || priceNumber <= 0) {
      return;
    }
    const customId = `custom-${Date.now()}`;
    setCartItems((prevCartItems) => {
      const updatedCartItems = [
        ...prevCartItems,
        { _id: customId, name: customItemName.trim(), price: priceNumber, quantity: 1 },
      ];
      sessionStorage.setItem(
        `cartItems-${restaurantId}`,
        JSON.stringify(updatedCartItems)
      );
      return updatedCartItems;
    });
    setCustomItemName("");
    setCustomItemPrice("");
  };

  const removeFromCart = (cartItem: CartItem) => {
    setCartItems((prevCartItems) => {
      const updatedCartItems = prevCartItems.filter(
        (item) => cartItem._id !== item._id
      );

      sessionStorage.setItem(
        `cartItems-${restaurantId}`,
        JSON.stringify(updatedCartItems)
      );

      return updatedCartItems;
    });
  };

  const onCheckout = async (userFormData: UserFormData) => {
    if (!restaurant) {
      return;
    }

    const checkoutData = {
      cartItems: cartItems.map((cartItem) => ({
        menuItemId: cartItem._id,
        name: cartItem.name,
        quantity: cartItem.quantity.toString(),
        price: cartItem.price,
      })),
      totalAmount: totalCost,  // Include the total cost here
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
      await createCheckoutSession(checkoutData);
      // Go directly to order status without any other redirects
      navigate("/order-status");
    } catch (error) {
      console.error("Checkout error:", error);
    }
  };
  
  if (isLoading || !restaurant) {
    return <DetailPageSkeleton/>;
  }

  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="flex flex-col gap-10">
      <AspectRatio ratio={16 / 5}>
        <img
          src={restaurant.imageUrl}
          className="rounded-md object-cover h-full w-full"
        />
      </AspectRatio>
      
      {/* Mobile Cart Button */}
{/* Mobile Cart Button - Always visible with better styling */}
<div className="md:hidden fixed bottom-6 right-6 z-40">
  <motion.button
    onClick={() => setShowMobileCart(true)}
    className="bg-orange-500 hover:bg-orange-600 text-white rounded-full w-16 h-16 shadow-lg flex items-center justify-center relative group"
    whileHover={{ scale: 1.05 }}
    whileTap={{ scale: 0.95 }}
    initial={{ scale: 0 }}
    animate={{ scale: 1 }}
    transition={{ type: "spring", stiffness: 260, damping: 20 }}
  >
    {/* Cart Icon with explicit styling */}
    <ShoppingCart 
      className="w-7 h-7 text-white fill-transparent stroke-2" 
      strokeWidth={2}
    />
    
    {/* Item count badge */}
    <AnimatePresence>
      {totalItems > 0 && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          exit={{ scale: 0 }}
          className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full min-w-[24px] h-6 flex items-center justify-center font-bold px-1"
        >
          {totalItems > 99 ? '99+' : totalItems}
        </motion.div>
      )}
    </AnimatePresence>
    
    {/* Tooltip on hover */}
    <div className="absolute bottom-full right-0 mb-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
      <div className="bg-gray-900 text-white text-xs rounded py-1 px-2 whitespace-nowrap">
        {cartItems.length === 0 ? 'Your cart is empty' : `View cart (${totalItems} items)`}
      </div>
    </div>
  </motion.button>
  
  {/* Optional: Add "View Cart" text below the button */}
  {cartItems.length > 0 && (
    <motion.p
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="text-xs text-center mt-1 text-gray-600 font-medium"
    >
      View Cart
    </motion.p>
  )}
</div>

      <div className="grid md:grid-cols-[4fr_2fr] gap-5 md:px-32">
        <div className="flex flex-col gap-4">
          <RestaurantInfo restaurant={restaurant} />
          
          {/* Cart Status Banner */}
          {cartItems.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-orange-50 border border-orange-200 rounded-lg p-4 flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <ShoppingCart className="w-5 h-5 text-orange-600" />
                <div>
                  <p className="font-semibold text-orange-800">
                    {totalItems} item{totalItems !== 1 ? 's' : ''} in your cart
                  </p>
                  <p className="text-sm text-orange-600">
                    Total: ₵{totalCost.toFixed(2)} (including delivery)
                  </p>
                </div>
              </div>
              <Button
                onClick={() => setShowMobileCart(true)}
                className="md:hidden bg-orange-500 hover:bg-orange-600"
                size="sm"
              >
                View Cart
              </Button>
            </motion.div>
          )}
          
          <span className="text-2xl font-bold tracking-tight">Menu</span>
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

          <div className="mt-4 p-4 border rounded-md">
            <div className="text-lg font-semibold mb-2">Custom item</div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <Input
                placeholder="Item name (e.g., 2 loaves of bread)"
                value={customItemName}
                onChange={(e) => setCustomItemName(e.target.value)}
              />
              <Input
                placeholder="Estimated price (GHS)"
                value={customItemPrice}
                onChange={(e) => setCustomItemPrice(e.target.value)}
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
              />
              <Button onClick={addCustomItemToCart} className="bg-orange-500">Add to cart</Button>
            </div>
            <div className="text-xs text-gray-500 mt-2">Your custom item will be added to the order. The final price may vary at checkout.</div>
          </div>
        </div>
        {/* Desktop Cart */}
        <div className="hidden md:block">
          <Card>
            <OrderSummary
              cartItems={cartItems}
              removeFromCart={removeFromCart}
              setTotalCost={setTotalCost}  // Pass the setTotalCost function
            />
            <CardFooter>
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
            className="md:hidden fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end"
            onClick={() => setShowMobileCart(false)}
          >
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="bg-white rounded-t-2xl w-full max-h-[80vh] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-4 border-b flex items-center justify-between">
                <h3 className="text-lg font-semibold">Your Order ({totalItems} items)</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowMobileCart(false)}
                >
                  ✕
                </Button>
              </div>
              <div className="max-h-96 overflow-y-auto">
                <OrderSummary
                  cartItems={cartItems}
                  removeFromCart={removeFromCart}
                  setTotalCost={setTotalCost}
                />
              </div>
              <div className="p-4 border-t">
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
