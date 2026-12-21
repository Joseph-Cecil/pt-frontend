import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Minus, Plus, AlertCircle } from "lucide-react";
import { useCreateCheckoutSession } from "@/api/OrderApi";
import { useGetRestaurant } from "@/api/RestaurantApi";
import { useGetMyUser } from "@/api/MyUserApi";
import { useAddresses } from "@/api/MeApi";
import { getUserSettings, updateUserSettings } from "@/api/settingsApi";
import { useAuth } from "@/auth/AuthProvider";
import { readStoredHomeAreaId, useDeliveryQuote, useGeoAreas } from "@/api/geoApi";
import { useBaseDeliveryFeeGhs, useDeliveryConfig } from "@/api/DeliveryConfigApi";
import { quoteDeliveryForShop, slugFromAreaName } from "@/utils/deliveryFees";
import { CartItem } from "@/pages/DetailPage";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const DASH_PRESETS = [0, 5, 10] as const;

const CheckoutPage = () => {
  const { restaurantId } = useParams();
  const navigate = useNavigate();
  const { token, isAuthenticated } = useAuth();
  const { restaurant, isLoading } = useGetRestaurant(restaurantId);
  const { currentUser, isLoading: userLoading } = useGetMyUser();
  const { createCheckoutSession, isLoading: placing } = useCreateCheckoutSession();
  const baseDeliveryFee = useBaseDeliveryFeeGhs();
  useDeliveryConfig(); // hydrate matrix
  const { areas } = useGeoAreas();
  const { data: places = [] } = useAddresses();
  const [placeId, setPlaceId] = useState<string>();
  const place =
    places.find((p) => p._id === placeId) ??
    places.find((p) => p.isDefault) ??
    places[0];
  const placeAreaId =
    place?.areaId ||
    areas.find((a) => a.name.toLowerCase() === place?.areaName.toLowerCase())?._id;

  const deliverToId = placeAreaId || readStoredHomeAreaId() || currentUser?.homeAreaId;
  const deliverToSlug =
    areas.find((a) => a._id === deliverToId)?.slug ||
    slugFromAreaName(place?.areaName || currentUser?.areaName) ||
    null;
  const shopAreaSlug =
    slugFromAreaName((restaurant as any)?.areaName) ||
    (restaurant as any)?.areaId ||
    null;

  const { data: quote } = useDeliveryQuote(
    shopAreaSlug || (restaurant as any)?.areaName,
    deliverToSlug,
    Boolean(restaurant && deliverToSlug)
  );

  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    if (!restaurantId) return [];
    const stored = sessionStorage.getItem(`cartItems-${restaurantId}`);
    return stored ? JSON.parse(stored) : [];
  });
  const [tip, setTip] = useState(0);
  const [customTip, setCustomTip] = useState("");
  const [payMethod, setPayMethod] = useState<"cash" | "momo" | "card">("cash");
  const [waUpdates, setWaUpdates] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const checkoutKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (!token) return;
    getUserSettings(token)
      .then((s) => {
        if (typeof s.channels?.whatsappOrderUpdates === "boolean") {
          setWaUpdates(s.channels.whatsappOrderUpdates);
        }
      })
      .catch(() => undefined);
  }, [token]);

  const persistCart = (items: CartItem[]) => {
    if (!restaurantId) return;
    sessionStorage.setItem(`cartItems-${restaurantId}`, JSON.stringify(items));
    setCartItems(items);
  };

  const setQty = (id: string, next: number) => {
    if (next <= 0) {
      persistCart(cartItems.filter((i) => i._id !== id));
      return;
    }
    persistCart(cartItems.map((i) => (i._id === id ? { ...i, quantity: next } : i)));
  };

  const itemsTotal = cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const estimated =
    quote?.serviceable && typeof quote.feeGhs === "number"
      ? quote.feeGhs
      : quoteDeliveryForShop((restaurant as any)?.areaName, deliverToSlug) ??
        baseDeliveryFee;
  const deliveryFee = restaurant ? estimated : 0;
  const loyaltyFree =
    (currentUser?.freeDeliveryCredits ?? 0) > 0 && deliveryFee > 0;
  const quotedDelivery = loyaltyFree ? 0 : deliveryFee;
  const grand = itemsTotal + quotedDelivery + tip;
  const hasCustom = cartItems.some((i) => i._id.startsWith("custom-"));
  const crossArea =
    Boolean(deliverToSlug && shopAreaSlug && deliverToSlug !== shopAreaSlug);

  const address = place ?? currentUser;
  const addressLine = useMemo(() => {
    if (!address) return "";
    return [address.houseNumber, address.streetName, address.areaName]
      .filter(Boolean)
      .join(", ");
  }, [address]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!restaurant || !currentUser || !restaurantId) return;
    if (cartItems.length === 0) {
      toast.error("Your basket is empty");
      return;
    }
    if (!currentUser.name || !currentUser.phoneNumber) {
      toast.error("Add your name in Settings first");
      navigate("/settings");
      return;
    }
    if (!address?.areaName) {
      toast.error("Add a delivery place first");
      navigate("/places");
      return;
    }
    if (payMethod === "card") {
      toast.error("Card payment is coming soon. Choose Cash or MoMo.");
      return;
    }

    setSubmitting(true);
    try {
      if (token) {
        try {
          await updateUserSettings(token, {
            channels: { whatsappOrderUpdates: waUpdates },
          } as Partial<import("@/api/settingsApi").UserSettings>);
        } catch {
          /* checkout still proceeds */
        }
      }

      if (!checkoutKeyRef.current) {
        checkoutKeyRef.current =
          typeof crypto !== "undefined" && "randomUUID" in crypto
            ? crypto.randomUUID()
            : `chk-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      }

      const order = await createCheckoutSession({
        cartItems: cartItems.map((cartItem) => ({
          menuItemId: cartItem._id,
          name: cartItem.name,
          quantity: cartItem.quantity.toString(),
          price: cartItem.price,
        })),
        totalAmount: itemsTotal,
        restaurantId: restaurant._id,
        deliveryAreaId: deliverToId,
        savedAddressId: place?._id,
        tipGhs: tip,
        idempotencyKey: checkoutKeyRef.current,
        deliveryDetails: {
          name: currentUser.name,
          phoneNumber: currentUser.phoneNumber,
          areaName: address.areaName,
          streetName: address.streetName || "",
          houseNumber: address.houseNumber || "",
          email: currentUser.email || "",
        },
      });

      checkoutKeyRef.current = null;
      sessionStorage.removeItem(`cartItems-${restaurantId}`);
      const id = (order as { _id?: string })?._id;
      toast.success("Order placed");
      navigate(id ? `/order-placed/${id}` : "/order-status");
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } }; data?: { message?: string }; message?: string };
      toast.error("Failed to place order", {
        description:
          err?.response?.data?.message || err?.data?.message || err?.message,
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (isLoading || userLoading || !restaurant) {
    return (
      <div className="bg-paper px-4 py-16 text-center text-ink">
        Loading basket…
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="mx-auto max-w-2xl text-ink lg:max-w-5xl">
      <p className="kicker">Basket</p>
      <h1 className="font-heading text-3xl font-semibold">{restaurant.restaurantName}</h1>
      <p className="mt-1 text-sm text-ink/65">
        {restaurant.location} · {restaurant.areaName}
      </p>

      {cartItems.length === 0 ? (
        <div className="mt-8 rounded-[4px] border border-divider bg-white p-8 text-center">
          <p>Your basket is empty.</p>
          <Link
            to={`/detail/${restaurant._id}`}
            className="mt-4 inline-flex h-11 items-center rounded-[4px] border border-gold px-5 font-heading font-semibold text-gold-deep no-underline"
          >
            Back to shop
          </Link>
        </div>
      ) : (
        <form
          onSubmit={onSubmit}
          className="mt-6 grid gap-8 lg:grid-cols-[1fr_320px]"
        >
          <div>
            <div className="divide-y divide-divider border-y border-divider">
              {cartItems.map((item) => (
                <div key={item._id} className="flex items-center gap-3 py-3.5">
                  <div className="min-w-0 flex-1">
                    <p className="font-heading text-lg font-semibold leading-tight">
                      {item.name}
                    </p>
                    <p className="text-sm tabular-nums">
                      ₵{(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label={`Remove one ${item.name}`}
                      onClick={() => setQty(item._id, item.quantity - 1)}
                      className="flex size-[34px] items-center justify-center rounded-[4px] border border-gold"
                    >
                      <Minus className="size-4 text-gold" aria-hidden />
                    </button>
                    <span className="min-w-6 text-center text-sm tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label={`Add one ${item.name}`}
                      onClick={() => setQty(item._id, item.quantity + 1)}
                      className="flex size-[34px] items-center justify-center rounded-[4px] border border-gold"
                    >
                      <Plus className="size-4 text-gold" aria-hidden />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {hasCustom && (
              <p className="mt-3 flex items-start gap-1.5 text-xs text-ink/65">
                <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                Custom items are confirmed by the shop before delivery.
              </p>
            )}

            <section className="mt-8">
              <h2 className="font-heading text-xl font-semibold">Deliver to</h2>
              {places.length > 1 && (
                <select
                  aria-label="Delivery place"
                  value={place?._id}
                  onChange={(e) => setPlaceId(e.target.value)}
                  className="mt-3 h-11 w-full rounded-[4px] border border-divider bg-white px-3 text-sm text-ink outline-none focus-visible:ring-2 focus-visible:ring-gold"
                >
                  {places.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.label} · {p.areaName}
                    </option>
                  ))}
                </select>
              )}
              <p className="mt-2 text-sm">{currentUser?.name}</p>
              <p className="text-sm text-ink/70">{addressLine || "No address on file"}</p>
              {place?.landmark && <p className="text-xs text-ink/55">{place.landmark}</p>}
              <p className="text-sm text-ink/70">{currentUser?.phoneNumber}</p>
              <Link to="/places" className="mt-2 inline-block text-sm text-gold-deep">
                {places.length ? "Manage places" : "Add a place"}
              </Link>
            </section>

            <section className="mt-8">
              <h2 className="font-heading text-xl font-semibold">Pay</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {(
                  [
                    ["cash", "Cash"],
                    ["momo", "MoMo"],
                    ["card", "Card"],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPayMethod(id)}
                    className={cn(
                      "h-10 rounded-[4px] border px-4 text-sm",
                      payMethod === id
                        ? "border-gold text-gold-deep"
                        : "border-divider text-ink/70"
                    )}
                  >
                    {label}
                    {id === "card" ? " · coming soon" : ""}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-xs text-ink/55">
                Pay the rider on delivery. Card is not live yet.
              </p>
            </section>

            <section className="mt-8">
              <h2 className="font-heading text-xl font-semibold">Dash for the rider</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {DASH_PRESETS.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => {
                      setTip(n);
                      setCustomTip("");
                    }}
                    className={cn(
                      "h-10 min-w-14 rounded-[4px] border px-3 text-sm tabular-nums",
                      tip === n && !customTip
                        ? "border-gold text-gold-deep"
                        : "border-divider"
                    )}
                  >
                    ₵{n}
                  </button>
                ))}
                <label className="flex h-10 items-center gap-1 rounded-[4px] border border-divider px-3 text-sm">
                  Other
                  <input
                    inputMode="decimal"
                    value={customTip}
                    onChange={(e) => {
                      setCustomTip(e.target.value);
                      const n = Number(e.target.value);
                      setTip(Number.isFinite(n) && n >= 0 ? n : 0);
                    }}
                    className="w-16 bg-transparent tabular-nums outline-none"
                    aria-label="Other tip amount"
                  />
                </label>
              </div>
            </section>

            <label className="mt-8 flex items-center justify-between gap-4 border-t border-divider pt-5">
              <span>
                <span className="block font-heading text-lg font-semibold">
                  WhatsApp updates
                </span>
                <span className="text-sm text-ink/65">
                  Status on the number we have for you
                </span>
              </span>
              <input
                type="checkbox"
                checked={waUpdates}
                onChange={(e) => setWaUpdates(e.target.checked)}
                className="size-5 accent-[#b68235]"
              />
            </label>
          </div>

          <aside className="h-fit rounded-[4px] border border-divider bg-white p-5 lg:sticky lg:top-4">
            <h2 className="font-heading text-xl font-semibold">Fee breakdown</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between tabular-nums">
                <dt>Items</dt>
                <dd>₵{itemsTotal.toFixed(2)}</dd>
              </div>
              <div className="flex justify-between tabular-nums">
                <dt>
                  Delivery
                  {loyaltyFree
                    ? " (loyalty)"
                    : crossArea
                      ? " (other area)"
                      : ""}
                </dt>
                <dd>₵{quotedDelivery.toFixed(2)}</dd>
              </div>
              <div className="flex justify-between tabular-nums">
                <dt>Dash</dt>
                <dd>₵{tip.toFixed(2)}</dd>
              </div>
              <div className="flex justify-between border-t border-divider pt-2 font-heading text-lg font-semibold tabular-nums">
                <dt>Total</dt>
                <dd>₵{grand.toFixed(2)}</dd>
              </div>
            </dl>
            <button
              type="submit"
              disabled={placing || submitting || cartItems.length === 0}
              className="mt-5 flex h-11 w-full items-center justify-center rounded-[4px] border border-gold font-heading font-semibold text-gold-deep disabled:opacity-50"
            >
              {placing || submitting ? "Placing…" : "Place order"}
            </button>
          </aside>
        </form>
      )}
    </div>
  );
};

export default CheckoutPage;
