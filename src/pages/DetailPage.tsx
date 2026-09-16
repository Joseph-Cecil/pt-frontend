// pages/DetailPage.tsx

import { useGetRestaurant } from "@/api/RestaurantApi";
import DetailPageSkeleton from "@/components/DetailPageSkeleton";
import MenuItems from "@/components/MenuItems";
import { useBaseDeliveryFeeGhs } from "@/api/DeliveryConfigApi";
import RestaurantInfo from "@/components/RestaurantInfo";
import { Input } from "@/components/ui/input";
import { MenuItem } from "@/types";
import { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Plus,
  AlertCircle,
  Trash2,
  CheckCircle,
  Clock,
  MapPin,
} from "lucide-react";
import { m } from "framer-motion";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export type CartItem = {
  price: number;
  _id: string;
  name: string;
  quantity: number;
};

const trackEvent = (event: string, data?: Record<string, unknown>) => {
  const gtag = (window as unknown as { gtag?: Function }).gtag;
  if (typeof window !== "undefined" && gtag) {
    gtag("event", event, {
      event_category: "Restaurant Detail",
      ...data,
    });
  }
  console.log("[Detail Page Event]", event, data);
};

const DetailPage = () => {
  const navigate = useNavigate();
  const { restaurantId } = useParams();
  const { restaurant, isLoading } = useGetRestaurant(restaurantId);
  const deliveryFee = useBaseDeliveryFeeGhs();

  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    const storedCartItems = sessionStorage.getItem(`cartItems-${restaurantId}`);
    return storedCartItems ? JSON.parse(storedCartItems) : [];
  });

  const [customItemName, setCustomItemName] = useState("");
  const [customItemPrice, setCustomItemPrice] = useState<string>("");
  const [customItemError, setCustomItemError] = useState("");
  const [isAddingCustomItem, setIsAddingCustomItem] = useState(false);
  const [activeCategory, setActiveCategory] = useState("All");

  useEffect(() => {
    const storedCartItems = sessionStorage.getItem(`cartItems-${restaurantId}`);
    setCartItems(storedCartItems ? JSON.parse(storedCartItems) : []);
    setActiveCategory("All");
    setCustomItemName("");
    setCustomItemPrice("");
    setCustomItemError("");
    setIsAddingCustomItem(false);
  }, [restaurantId]);

  useEffect(() => {
    if (restaurant) {
      trackEvent("restaurant_viewed", {
        restaurantId: restaurant._id,
        restaurantName: restaurant.restaurantName,
        menuItemCount: restaurant.menuItems.length,
      });
    }
  }, [restaurant]);

  const saveCartToSession = useCallback(
    (items: CartItem[]) => {
      sessionStorage.setItem(`cartItems-${restaurantId}`, JSON.stringify(items));
    },
    [restaurantId]
  );

  const addToCart = useCallback(
    (menuItem: MenuItem) => {
      if (menuItem.soldOut) return;
      setCartItems((prevCartItems) => {
        const existingCartItem = prevCartItems.find(
          (cartItem) => cartItem._id === menuItem._id
        );

        let updatedCartItems: CartItem[];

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

        saveCartToSession(updatedCartItems);
        return updatedCartItems;
      });
    },
    [saveCartToSession]
  );

  const removeFromCart = useCallback(
    (cartItem: CartItem) => {
      setCartItems((prevCartItems) => {
        const existing = prevCartItems.find((item) => item._id === cartItem._id);
        if (!existing) return prevCartItems;
        const updatedCartItems =
          existing.quantity <= 1
            ? prevCartItems.filter((item) => item._id !== cartItem._id)
            : prevCartItems.map((item) =>
                item._id === cartItem._id
                  ? { ...item, quantity: item.quantity - 1 }
                  : item
              );
        saveCartToSession(updatedCartItems);
        return updatedCartItems;
      });
    },
    [saveCartToSession]
  );

  const clearCart = useCallback(() => {
    setCartItems([]);
    saveCartToSession([]);
    toast.success("Basket cleared");
    trackEvent("cart_cleared", { restaurantId });
  }, [restaurantId, saveCartToSession]);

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
    if (!validateCustomItem()) return;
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
          quantity: 1,
        },
      ];
      saveCartToSession(updatedCartItems);
      return updatedCartItems;
    });
    setCustomItemName("");
    setCustomItemPrice("");
    setCustomItemError("");
    setIsAddingCustomItem(false);
  }, [customItemName, customItemPrice, validateCustomItem, saveCartToSession]);

  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const itemsTotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const categories = useMemo(() => {
    if (!restaurant) return ["All"];
    const found = new Set<string>();
    restaurant.menuItems.forEach((item) => {
      if (item.category) found.add(item.category);
    });
    return found.size ? ["All", ...Array.from(found)] : ["All"];
  }, [restaurant]);

  const visibleMenu = useMemo(() => {
    if (!restaurant) return [];
    if (activeCategory === "All") return restaurant.menuItems;
    return restaurant.menuItems.filter((item) => item.category === activeCategory);
  }, [restaurant, activeCategory]);

  const goCheckout = () => {
    if (!restaurantId || cartItems.length === 0) return;
    navigate(`/checkout/${restaurantId}`);
  };

  if (isLoading || !restaurant) {
    return <DetailPageSkeleton />;
  }

  if (restaurant.menuItems.length === 0) {
    return (
      <div className="bg-paper px-4 py-12 text-ink">
        <div className="mx-auto max-w-md text-center">
          <AlertCircle className="mx-auto mb-4 size-12 text-gold" aria-hidden />
          <h2 className="font-heading text-2xl font-semibold">No menu available</h2>
          <p className="mt-2 text-pretty text-ink/70">
            This shop hasn’t added any menu items yet.
          </p>
          <button
            type="button"
            onClick={() => navigate("/search/areaName")}
            className="mt-6 inline-flex h-11 items-center rounded-[4px] border border-gold px-5 font-heading font-semibold text-gold-deep"
          >
            Browse other shops
          </button>
        </div>
      </div>
    );
  }

  const basket = (
    <div className="rounded-[4px] border border-divider bg-white p-4">
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-xl font-semibold">Basket</h2>
        {cartItems.length > 0 && (
          <button type="button" onClick={clearCart} className="text-xs text-gold-deep">
            Clear
          </button>
        )}
      </div>
      {cartItems.length === 0 ? (
        <p className="mt-3 text-sm text-ink/60">Add items with +</p>
      ) : (
        <ul className="mt-3 divide-y divide-divider">
          {cartItems.map((item) => (
            <li key={item._id} className="flex justify-between py-2 text-sm">
              <span>
                {item.quantity}× {item.name}
              </span>
              <span className="tabular-nums">₵{(item.price * item.quantity).toFixed(2)}</span>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-3 flex justify-between text-sm tabular-nums">
        <span>Items</span>
        <span>₵{itemsTotal.toFixed(2)}</span>
      </p>
      <p className="text-xs text-ink/55">Delivery from ₵{deliveryFee} at checkout</p>
      <button
        type="button"
        disabled={cartItems.length === 0}
        onClick={goCheckout}
        className="mt-4 flex h-11 w-full items-center justify-center rounded-[4px] border border-gold font-heading font-semibold text-gold-deep disabled:opacity-40"
      >
        Review basket
      </button>
    </div>
  );

  return (
    <div className="bg-paper pb-28 text-ink lg:pb-10">
      <div className="mx-auto max-w-6xl px-4 lg:grid lg:grid-cols-[1fr_320px] lg:gap-8 lg:px-8">
        <div>
          <div className="plate overflow-hidden">
            <img
              key={restaurant._id}
              src={restaurant.imageUrl}
              alt={restaurant.restaurantName}
              decoding="async"
              className="h-[200px] w-full object-cover sm:h-[260px]"
            />
          </div>

          <div className="mt-4">
            <RestaurantInfo restaurant={restaurant} />
          </div>

          <div className="mt-3 flex flex-wrap gap-4 text-sm tabular-nums text-ink/80">
            <span className="inline-flex items-center gap-1">
              <Clock className="size-3.5 text-gold" aria-hidden />
              {restaurant.estimateDeliveryTime || 20} min
            </span>
            <span>₵{deliveryFee} delivery</span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="size-3.5 text-gold" aria-hidden />
              {restaurant.areaName}
            </span>
          </div>

          {categories.length > 1 && (
            <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={cn("chip shrink-0", cat !== activeCategory && "chip-muted")}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          <div className="mt-4">
            {visibleMenu.map((menuItem) => {
              const cartItem = cartItems.find((item) => item._id === menuItem._id);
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

          <div className="mt-8 rounded-[4px] border border-dashed border-gold/50 bg-white p-5">
            <div className="mb-3 flex items-center gap-2">
              <Plus className="size-4 text-gold" aria-hidden />
              <h3 className="font-heading text-lg font-semibold">Add your own item</h3>
            </div>
            <p className="mb-4 text-sm text-ink/65">
              Can’t find it? Name it and estimate a price. The shop confirms before we bring it.
            </p>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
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
              <button
                type="button"
                onClick={addCustomItemToCart}
                disabled={isAddingCustomItem}
                className="inline-flex h-11 items-center justify-center rounded-[4px] border border-gold font-heading font-semibold text-gold-deep disabled:opacity-50"
              >
                Add to basket
              </button>
            </div>
            {customItemError && (
              <m.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-2 flex items-center gap-1 text-sm text-red-600"
              >
                <AlertCircle className="size-4" aria-hidden />
                {customItemError}
              </m.p>
            )}
          </div>
        </div>

        <aside className="mt-8 hidden lg:sticky lg:top-4 lg:mt-0 lg:block lg:h-fit">
          {basket}
        </aside>
      </div>

      {totalItems > 0 && (
        <div className="fixed inset-x-0 bottom-[calc(3.75rem+env(safe-area-inset-bottom))] z-30 border-t border-divider bg-paper px-4 py-3 lg:hidden">
          <button
            type="button"
            onClick={goCheckout}
            className="flex h-11 w-full items-center justify-between rounded-[4px] border border-gold px-4 font-heading font-semibold text-gold-deep"
          >
            <span>
              Basket · {totalItems} item{totalItems === 1 ? "" : "s"}
            </span>
            <span className="tabular-nums">₵{itemsTotal.toFixed(2)}</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default DetailPage;
