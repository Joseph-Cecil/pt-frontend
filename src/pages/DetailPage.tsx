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
  ShoppingBasket,
  Store,
} from "lucide-react";
import FallbackImage from "@/components/FallbackImage";
import { realPhoto } from "@/lib/photos";
import { m } from "framer-motion";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { haptic } from "@/lib/haptics";
import { PAGE_FRAME } from "@/components/layout/PageContainer";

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
      haptic("tap");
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
      <div className="w-full flex-1 bg-white px-4 py-12 font-friendly text-ago-ink">
        <div className="mx-auto max-w-md rounded-[22px] bg-ago-sand px-5 py-12 text-center">
          <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-ago-sun">
            <Store className="size-7" aria-hidden />
          </div>
          <h2 className="font-display text-2xl font-extrabold tracking-[-0.02em]">No menu yet</h2>
          <p className="mt-2 text-pretty text-[15px] text-ago-muted">
            This shop hasn’t added any menu items yet.
          </p>
          <button
            type="button"
            onClick={() => navigate("/search/areaName")}
            className="mt-6 inline-flex h-12 items-center rounded-[14px] bg-ago-red px-6 text-[15px] font-bold text-white transition-transform hover:bg-ago-red-deep active:scale-[0.96]"
          >
            Browse other shops
          </button>
        </div>
      </div>
    );
  }

  const description =
    typeof restaurant.description === "string" ? restaurant.description.trim() : "";

  const basket = (
    <div className="rounded-[22px] border border-ago-line bg-white p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl font-extrabold tracking-[-0.02em]">Your basket</h2>
        {cartItems.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="h-11 px-2 text-sm font-bold text-ago-green hover:text-ago-green-deep"
          >
            Clear
          </button>
        )}
      </div>
      {cartItems.length === 0 ? (
        <div className="mt-4 flex flex-col items-center gap-2 rounded-2xl bg-ago-sand px-4 py-6 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-ago-sun">
            <ShoppingBasket className="size-6" aria-hidden />
          </span>
          <p className="text-sm text-ago-muted">Tap + on anything to add it here.</p>
        </div>
      ) : (
        <ul className="mt-3 divide-y divide-ago-line">
          {cartItems.map((item) => (
            <li key={item._id} className="flex justify-between gap-3 py-2.5 text-[15px]">
              <span className="min-w-0">
                <span className="font-bold tabular-nums">{item.quantity}×</span> {item.name}
              </span>
              <span className="shrink-0 tabular-nums">₵{(item.price * item.quantity).toFixed(2)}</span>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-4 flex items-baseline justify-between border-t border-ago-line pt-4">
        <span className="font-bold">Items</span>
        <span className="font-display text-2xl font-extrabold tabular-nums">
          ₵{itemsTotal.toFixed(2)}
        </span>
      </div>
      <p className="mt-1 text-[13px] text-ago-muted">Delivery from ₵{deliveryFee}, added at checkout.</p>
      <button
        type="button"
        disabled={cartItems.length === 0}
        onClick={goCheckout}
        className="mt-4 flex h-12 w-full items-center justify-center rounded-xl bg-ago-red text-[15px] font-bold text-white transition-transform hover:bg-ago-red-deep active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-ago-red"
      >
        Review basket
      </button>
    </div>
  );

  return (
    <div className="w-full flex-1 bg-white pb-28 font-friendly text-ago-ink lg:pb-12">
      <div className={cn(PAGE_FRAME, "pt-3")}>
        {/* Cover */}
        <section className="relative isolate flex h-[220px] flex-col justify-end overflow-hidden rounded-[28px] p-5 text-white sm:h-[300px] sm:p-8 lg:h-[340px] lg:rounded-[32px] lg:p-10">
          <div className="absolute inset-0 -z-10">
            <FallbackImage
              key={restaurant._id}
              srcs={[realPhoto(restaurant.imageUrl)]}
              alt={restaurant.restaurantName}
              className="size-full object-cover"
              fallback={
                <div className="flex size-full items-start justify-end bg-ago-green p-6 text-ago-green-soft">
                  <Store className="size-24" strokeWidth={1.5} aria-hidden />
                </div>
              }
            />
          </div>
          <span
            aria-hidden
            className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/35 to-black/0"
          />
          <div className="flex flex-wrap gap-1.5">
            {restaurant.isOpen === true && (
              <span className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-ago-green-deep">
                Open now
              </span>
            )}
            {restaurant.isOpen === false && (
              <span className="rounded-full bg-ago-ink px-2.5 py-1 text-xs font-bold text-white">
                Closed
              </span>
            )}
            {restaurant.verified && (
              <span className="rounded-full bg-ago-sun px-2.5 py-1 text-xs font-bold text-ago-ink">
                Verified
              </span>
            )}
          </div>
          <h1 className="mt-2 text-balance font-display text-[32px] font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-5xl lg:text-[56px]">
            {restaurant.restaurantName}
          </h1>
          {(restaurant.location || restaurant.areaName) && (
            <p className="mt-1 text-pretty text-[15px] text-white/90 sm:text-base">
              {[restaurant.location, restaurant.areaName].filter(Boolean).join(" · ")}
            </p>
          )}
        </section>

        <div className="lg:mt-8 lg:grid lg:grid-cols-[1fr_340px] lg:gap-8">
          <div className="min-w-0">
            <div className="mt-5 lg:mt-0">
              <RestaurantInfo restaurant={restaurant} />
              {description && (
                <p className="mt-4 max-w-[40rem] text-pretty text-[15px] leading-relaxed text-ago-muted">
                  {description}
                </p>
              )}
            </div>

            <h2 className="mt-8 font-display text-[22px] font-extrabold tracking-[-0.02em] lg:text-[28px]">
              What they sell
            </h2>

            {categories.length > 1 && (
              <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:-mx-6 sm:px-6 lg:mx-0 lg:flex-wrap lg:px-0 [&::-webkit-scrollbar]:hidden">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={cat === activeCategory}
                    onClick={() => setActiveCategory(cat)}
                    className={cn(
                      "h-10 shrink-0 rounded-full px-4 text-sm transition-colors",
                      cat === activeCategory
                        ? "bg-ago-green font-bold text-white"
                        : "bg-ago-sand font-medium text-ago-ink hover:bg-ago-green-tint"
                    )}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 2xl:grid-cols-3">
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

            {/* Add your own item */}
            <section className="mt-8 rounded-[22px] bg-ago-sun p-5 lg:rounded-[28px] lg:p-8">
              <span className="text-xs font-bold uppercase tracking-[0.08em] text-ago-sun-deep">
                Can’t find it?
              </span>
              <h3 className="mt-1 font-display text-[22px] font-extrabold leading-[1.1] tracking-[-0.02em] lg:text-[28px]">
                Add your own item
              </h3>
              <p className="mt-2 text-sm leading-relaxed lg:text-[15px]">
                Name it and estimate a price. The shop confirms before we bring it.
              </p>
              <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-[2fr_1fr_auto]">
                <label className="block">
                  <span className="sr-only">Item name</span>
                  <Input
                    placeholder="Item name (e.g., 2 loaves of bread)"
                    value={customItemName}
                    onChange={(e) => {
                      setCustomItemName(e.target.value);
                      setCustomItemError("");
                    }}
                    aria-invalid={Boolean(customItemError)}
                    className={cn(
                      "h-12 rounded-xl border-0 bg-white text-base",
                      customItemError && "ring-2 ring-ago-red"
                    )}
                  />
                </label>
                <label className="block">
                  <span className="sr-only">Estimated price in cedis</span>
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
                    aria-invalid={Boolean(customItemError)}
                    className={cn(
                      "h-12 rounded-xl border-0 bg-white text-base",
                      customItemError && "ring-2 ring-ago-red"
                    )}
                  />
                </label>
                <button
                  type="button"
                  onClick={addCustomItemToCart}
                  disabled={isAddingCustomItem}
                  className="inline-flex h-12 items-center justify-center gap-1.5 rounded-xl bg-ago-ink px-5 text-[15px] font-bold text-white transition-transform hover:bg-ago-green-deep active:scale-[0.96] disabled:opacity-50"
                >
                  <Plus className="size-4" strokeWidth={2.5} aria-hidden />
                  Add to basket
                </button>
              </div>
              {customItemError && (
                <m.p
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  role="alert"
                  className="mt-3 flex items-center gap-1.5 text-sm font-bold text-ago-red-deep"
                >
                  <AlertCircle className="size-4" aria-hidden />
                  {customItemError}
                </m.p>
              )}
            </section>
          </div>

          <aside className="mt-8 hidden lg:sticky lg:top-24 lg:mt-0 lg:block lg:h-fit">
            {basket}
          </aside>
        </div>
      </div>

      {totalItems > 0 && (
        <div className="fixed inset-x-0 bottom-[calc(3.75rem+env(safe-area-inset-bottom))] z-30 border-t border-ago-line bg-white px-4 py-3 font-friendly lg:hidden">
          <button
            type="button"
            onClick={goCheckout}
            className="flex h-12 w-full items-center justify-between rounded-xl bg-ago-red px-4 text-[15px] font-bold text-white transition-transform active:scale-[0.98]"
          >
            <span className="flex items-center gap-2">
              <span className="flex size-7 items-center justify-center rounded-full bg-white text-sm tabular-nums text-ago-red-deep">
                {totalItems}
              </span>
              Review basket
            </span>
            <span className="tabular-nums">₵{itemsTotal.toFixed(2)}</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default DetailPage;
