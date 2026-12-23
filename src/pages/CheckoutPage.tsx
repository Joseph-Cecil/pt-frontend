import { FormEvent, ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  AlertCircle,
  Banknote,
  Check,
  CreditCard,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBasket,
  Smartphone,
  Store,
  type LucideIcon,
} from "lucide-react";
import FallbackImage from "@/components/FallbackImage";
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
import { PAGE_FRAME } from "@/components/layout/PageContainer";
import PromoCodeField, { promoDiscountOn, usePromoCode } from "@/components/PromoCodeField";

const DASH_PRESETS = [0, 5, 10] as const;

const PAY_OPTIONS: { id: "cash" | "momo" | "card"; label: string; hint: string; icon: LucideIcon; soon?: boolean }[] = [
  { id: "cash", label: "Cash", hint: "Pay the rider", icon: Banknote },
  { id: "momo", label: "MoMo", hint: "Pay the rider", icon: Smartphone },
  { id: "card", label: "Card", hint: "Coming soon", icon: CreditCard, soon: true },
];

const StepHeading = ({ n, children }: { n: number; children: ReactNode }) => (
  <h2 className="flex items-center gap-2.5 font-display text-xl font-extrabold tracking-[-0.02em] lg:text-[22px]">
    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-ago-ink font-friendly text-sm font-bold text-ago-sun">
      {n}
    </span>
    {children}
  </h2>
);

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
  const { promo, setPromo, promoCode } = usePromoCode();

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
  const promoDiscount = loyaltyFree ? 0 : promoDiscountOn(deliveryFee, promo);
  const quotedDelivery = loyaltyFree ? 0 : deliveryFee - promoDiscount;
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
        promoCode: loyaltyFree ? undefined : promoCode,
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
      <div className="w-full flex-1 bg-white" aria-busy="true">
        <p className="sr-only">Loading basket…</p>
        <div
          className={cn(PAGE_FRAME, "pb-12 pt-3 motion-safe:animate-pulse")}
          aria-hidden
        >
          <div className="h-32 rounded-[28px] bg-ago-sand" />
          <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
            <div className="space-y-4">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-40 rounded-[22px] bg-ago-sand" />
              ))}
            </div>
            <div className="hidden h-72 rounded-[22px] bg-ago-sand lg:block" />
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  const card = "rounded-[22px] border border-ago-line bg-white p-5 lg:p-6";
  const busy = placing || submitting;

  return (
    <div className="w-full flex-1 bg-white pb-32 font-friendly text-ago-ink lg:pb-12">
      <div className={cn(PAGE_FRAME, "pt-3")}>
        {/* Header */}
        <section className="flex items-center gap-4 rounded-[28px] bg-ago-green p-5 text-white sm:p-6 lg:rounded-[32px] lg:p-8">
          <div className="size-16 shrink-0 overflow-hidden rounded-2xl sm:size-20">
            <FallbackImage
              srcs={[restaurant.imageUrl]}
              className="size-full object-cover"
              fallback={
                <div className="flex size-full items-center justify-center bg-ago-green-soft">
                  <Store className="size-8" strokeWidth={1.75} aria-hidden />
                </div>
              }
            />
          </div>
          <div className="min-w-0">
            <span className="inline-block rounded-full bg-ago-sun px-3 py-1 text-xs font-bold text-ago-ink">
              Checkout
            </span>
            <h1 className="mt-1.5 truncate font-display text-[26px] font-extrabold leading-tight tracking-[-0.03em] sm:text-4xl">
              {restaurant.restaurantName}
            </h1>
            <p className="truncate text-sm text-white/90 sm:text-[15px]">
              {[restaurant.location, restaurant.areaName].filter(Boolean).join(" · ")}
            </p>
          </div>
        </section>

        {cartItems.length === 0 ? (
          <div className="mx-auto mt-6 max-w-md rounded-[22px] bg-ago-sand px-5 py-12 text-center">
            <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-ago-sun">
              <ShoppingBasket className="size-7" aria-hidden />
            </div>
            <h2 className="font-display text-2xl font-extrabold tracking-[-0.02em]">
              Your basket is empty
            </h2>
            <p className="mt-2 text-[15px] text-ago-muted">Add a few things from the shop first.</p>
            <Link
              to={`/detail/${restaurant._id}`}
              className="mt-6 inline-flex h-12 items-center rounded-[14px] bg-ago-red px-6 text-[15px] font-bold text-white no-underline transition-transform hover:bg-ago-red-deep hover:text-white active:scale-[0.96]"
            >
              Back to shop
            </Link>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px] lg:gap-8">
            <div className="min-w-0 space-y-4 lg:space-y-5">
              {/* 1. Items */}
              <section className={card}>
                <div className="flex items-center justify-between gap-3">
                  <StepHeading n={1}>Your items</StepHeading>
                  <Link
                    to={`/detail/${restaurant._id}`}
                    className="flex h-11 items-center text-sm font-bold text-ago-green no-underline hover:text-ago-green-deep"
                  >
                    Add more
                  </Link>
                </div>
                <ul className="mt-3 divide-y divide-ago-line">
                  {cartItems.map((item) => (
                    <li key={item._id} className="flex items-center gap-3 py-3">
                      <div className="min-w-0 flex-1">
                        <p className="font-bold leading-snug">{item.name}</p>
                        <p className="font-display text-lg font-extrabold tabular-nums">
                          ₵{(item.price * item.quantity).toFixed(2)}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1 rounded-full bg-white p-0.5 ring-1 ring-ago-green">
                        <button
                          type="button"
                          aria-label={`Remove one ${item.name}`}
                          onClick={() => setQty(item._id, item.quantity - 1)}
                          className="flex size-10 items-center justify-center rounded-full text-ago-green-deep transition-transform hover:bg-ago-green-tint active:scale-[0.92]"
                        >
                          <Minus className="size-4" strokeWidth={2.5} aria-hidden />
                        </button>
                        <span className="min-w-5 text-center font-bold tabular-nums" aria-live="polite">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Add one ${item.name}`}
                          onClick={() => setQty(item._id, item.quantity + 1)}
                          className="flex size-10 items-center justify-center rounded-full bg-ago-green text-white transition-transform hover:bg-ago-green-deep active:scale-[0.92]"
                        >
                          <Plus className="size-4" strokeWidth={2.5} aria-hidden />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
                {hasCustom && (
                  <p className="mt-3 flex items-start gap-2 rounded-2xl bg-ago-sun-tint px-3.5 py-3 text-sm text-ago-ink">
                    <AlertCircle className="mt-0.5 size-4 shrink-0 text-ago-sun-deep" aria-hidden />
                    Custom items are confirmed by the shop before delivery.
                  </p>
                )}
              </section>

              {/* 2. Deliver to */}
              <section className={card}>
                <StepHeading n={2}>Deliver to</StepHeading>
                {places.length > 1 && (
                  <select
                    aria-label="Delivery place"
                    value={place?._id}
                    onChange={(e) => setPlaceId(e.target.value)}
                    className="mt-4 h-12 w-full rounded-xl border border-ago-line bg-white px-3.5 text-[15px] font-bold text-ago-ink outline-none focus-visible:border-ago-green focus-visible:ring-4 focus-visible:ring-ago-green-tint"
                  >
                    {places.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.label} · {p.areaName}
                      </option>
                    ))}
                  </select>
                )}
                <div className="mt-4 flex items-start gap-3">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-ago-green-tint text-ago-green-deep">
                    <MapPin className="size-5" aria-hidden />
                  </span>
                  <div className="min-w-0 text-[15px]">
                    <p className="font-bold">{currentUser?.name}</p>
                    <p className="text-ago-muted">{addressLine || "No address on file"}</p>
                    {place?.landmark && (
                      <p className="text-sm text-ago-muted">{place.landmark}</p>
                    )}
                    <p className="text-ago-muted tabular-nums">{currentUser?.phoneNumber}</p>
                  </div>
                </div>
                <Link
                  to="/places"
                  className="mt-2 inline-flex h-11 items-center text-sm font-bold text-ago-green no-underline hover:text-ago-green-deep"
                >
                  {places.length ? "Manage places" : "Add a place"}
                </Link>
              </section>

              {/* 3. Pay */}
              <section className={card}>
                <StepHeading n={3}>Pay</StepHeading>
                <div className="mt-4 grid grid-cols-3 gap-2.5 sm:gap-3" role="radiogroup" aria-label="Payment method">
                  {PAY_OPTIONS.map((opt) => {
                    const on = payMethod === opt.id;
                    const Icon = opt.icon;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        disabled={opt.soon}
                        onClick={() => setPayMethod(opt.id)}
                        className={cn(
                          "relative flex min-h-[96px] flex-col items-start justify-between rounded-2xl border-2 p-3 text-left transition-colors active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100",
                          on
                            ? "border-ago-green bg-ago-green-tint"
                            : "border-ago-line bg-white hover:border-ago-green"
                        )}
                      >
                        <Icon
                          className={cn("size-6", on ? "text-ago-green-deep" : "text-ago-ink")}
                          aria-hidden
                        />
                        <span>
                          <span className="block font-bold">{opt.label}</span>
                          <span className="block text-xs text-ago-muted">{opt.hint}</span>
                        </span>
                        {on && (
                          <span className="absolute right-2.5 top-2.5 flex size-6 items-center justify-center rounded-full bg-ago-green text-white">
                            <Check className="size-3.5" strokeWidth={3} aria-hidden />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-3 text-sm text-ago-muted">
                  Pay the rider on delivery. Card is not live yet.
                </p>
              </section>

              {/* 4. Dash */}
              <section className={card}>
                <StepHeading n={4}>Dash for the rider</StepHeading>
                <p className="mt-1 text-sm text-ago-muted">Optional. All of it goes to your rider.</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {DASH_PRESETS.map((n) => {
                    const on = tip === n && !customTip;
                    return (
                      <button
                        key={n}
                        type="button"
                        aria-pressed={on}
                        onClick={() => {
                          setTip(n);
                          setCustomTip("");
                        }}
                        className={cn(
                          "h-11 min-w-16 rounded-full px-4 text-[15px] tabular-nums transition-colors",
                          on
                            ? "bg-ago-green font-bold text-white"
                            : "bg-ago-sand font-medium text-ago-ink hover:bg-ago-green-tint"
                        )}
                      >
                        {n === 0 ? "No dash" : `₵${n}`}
                      </button>
                    );
                  })}
                  <label
                    className={cn(
                      "flex h-11 items-center gap-1.5 rounded-full px-4 text-[15px] focus-within:ring-4 focus-within:ring-ago-sun",
                      customTip ? "bg-ago-green font-bold text-white" : "bg-ago-sand font-medium"
                    )}
                  >
                    Other ₵
                    <input
                      inputMode="decimal"
                      value={customTip}
                      onChange={(e) => {
                        setCustomTip(e.target.value);
                        const n = Number(e.target.value);
                        setTip(Number.isFinite(n) && n >= 0 ? n : 0);
                      }}
                      className="w-14 bg-transparent text-base tabular-nums outline-none placeholder:text-current placeholder:opacity-50"
                      placeholder="0"
                      aria-label="Other tip amount"
                    />
                  </label>
                </div>
              </section>

              {/* WhatsApp updates */}
              <label className={cn(card, "flex cursor-pointer items-center justify-between gap-4")}>
                <span className="flex items-start gap-3">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-ago-green-tint text-ago-green-deep">
                    <MessageCircle className="size-5" aria-hidden />
                  </span>
                  <span>
                    <span className="block font-bold">WhatsApp updates</span>
                    <span className="block text-sm text-ago-muted">
                      Status on the number we have for you
                    </span>
                  </span>
                </span>
                <span className="relative shrink-0">
                  <input
                    type="checkbox"
                    checked={waUpdates}
                    onChange={(e) => setWaUpdates(e.target.checked)}
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden
                    className="block h-7 w-12 rounded-full bg-ago-line transition-colors peer-checked:bg-ago-green peer-focus-visible:ring-4 peer-focus-visible:ring-ago-sun"
                  />
                  <span
                    aria-hidden
                    className="absolute left-1 top-1 size-5 rounded-full bg-white shadow transition-transform peer-checked:translate-x-5"
                  />
                </span>
              </label>
            </div>

            {/* Summary */}
            <aside className="h-fit rounded-[22px] bg-ago-sand p-5 lg:sticky lg:top-24 lg:p-6">
              <h2 className="font-display text-xl font-extrabold tracking-[-0.02em] lg:text-[22px]">
                Summary
              </h2>
              <dl className="mt-4 space-y-2.5 text-[15px]">
                <div className="flex justify-between tabular-nums">
                  <dt>Items</dt>
                  <dd>₵{itemsTotal.toFixed(2)}</dd>
                </div>
                <div className="flex items-center justify-between gap-2 tabular-nums">
                  <dt className="flex items-center gap-2">
                    Delivery
                    {loyaltyFree ? (
                      <span className="rounded-full bg-ago-green px-2 py-0.5 text-xs font-bold text-white">
                        Free · loyalty
                      </span>
                    ) : promoDiscount > 0 ? (
                      <span className="rounded-full bg-ago-green px-2 py-0.5 text-xs font-bold text-white">
                        {promo?.discountPct}% off
                      </span>
                    ) : crossArea ? (
                      <span className="rounded-full bg-white px-2 py-0.5 text-xs font-bold text-ago-muted">
                        Other area
                      </span>
                    ) : null}
                  </dt>
                  <dd>
                    {promoDiscount > 0 && (
                      <s className="mr-1.5 text-ago-muted">₵{deliveryFee.toFixed(2)}</s>
                    )}
                    ₵{quotedDelivery.toFixed(2)}
                  </dd>
                </div>
                <div className="flex justify-between tabular-nums">
                  <dt>Dash</dt>
                  <dd>₵{tip.toFixed(2)}</dd>
                </div>
                <div className="flex items-baseline justify-between border-t border-ago-ink/10 pt-3">
                  <dt className="font-bold">Total</dt>
                  <dd className="font-display text-[28px] font-extrabold tabular-nums">
                    ₵{grand.toFixed(2)}
                  </dd>
                </div>
              </dl>
              {!loyaltyFree && deliveryFee > 0 && (
                <PromoCodeField
                  service="shop"
                  promo={promo}
                  onChange={setPromo}
                  disabled={busy}
                  className="mt-3"
                />
              )}
              <button
                type="submit"
                disabled={busy || cartItems.length === 0}
                className="mt-5 hidden h-12 w-full items-center justify-center rounded-xl bg-ago-red text-[15px] font-bold text-white transition-transform hover:bg-ago-red-deep active:scale-[0.97] disabled:opacity-50 lg:flex"
              >
                {busy ? "Placing…" : "Place order"}
              </button>
            </aside>

            {/* Phone: keep the main action in reach */}
            <div className="fixed inset-x-0 bottom-[calc(3.75rem+env(safe-area-inset-bottom))] z-30 border-t border-ago-line bg-white px-4 py-3 lg:hidden">
              <button
                type="submit"
                disabled={busy || cartItems.length === 0}
                className="flex h-12 w-full items-center justify-between rounded-xl bg-ago-red px-5 text-[15px] font-bold text-white transition-transform active:scale-[0.98] disabled:opacity-50"
              >
                <span>{busy ? "Placing…" : "Place order"}</span>
                <span className="tabular-nums">₵{grand.toFixed(2)}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default CheckoutPage;
