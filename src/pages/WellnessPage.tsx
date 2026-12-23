import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { EyeOff, HeartPulse, Minus, Package, Plus, ShieldCheck, X } from "lucide-react";
import { apiFetch } from "@/api/apiFetch";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { useWellnessDeliveryFeeGhs } from "@/api/DeliveryConfigApi";
import FallbackImage from "@/components/FallbackImage";
import { BookedBanner, Chip, ServiceShell, ToggleRow } from "@/components/service/ServiceUi";
import { fieldClass, labelClass, outlineButtonClass, redButtonClass } from "@/lib/formStyles";
import { cn } from "@/lib/utils";
import PromoCodeField, { promoDiscountOn, usePromoCode } from "@/components/PromoCodeField";

const CART_KEY = "ago.wellnessCart";
const AGE_KEY = "ago.wellnessAgeConfirmed";

type Product = {
  id: string;
  name: string;
  brand: string;
  price: number;
  category: string;
  bucket: string;
  imageUrl?: string | null;
  description?: string;
  soldOut?: boolean;
  requiresAgeConfirm?: boolean;
};

type Cart = Record<string, number>;

const CATEGORIES = [
  { id: "all", label: "All" },
  { id: "protection", label: "Protection" },
  { id: "emergency", label: "Emergency" },
  { id: "tests", label: "Test kits" },
  { id: "care", label: "Care" },
];

const bucketOf = (category: string) => {
  const c = category.toLowerCase();
  if (c.includes("emergency")) return "emergency";
  if (c.includes("test")) return "tests";
  if (["condom", "protection", "contracept"].some((k) => c.includes(k))) return "protection";
  return "care";
};

const readCart = (): Cart => {
  try {
    const raw = sessionStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};

const WellnessPage = () => {
  const deliveryFee = useWellnessDeliveryFeeGhs();
  const { promo, setPromo, promoCode } = usePromoCode();
  const promoDiscount = promoDiscountOn(deliveryFee, promo);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState<Cart>(readCart);
  const [active, setActive] = useState("all");
  const [showCheckout, setShowCheckout] = useState(false);
  const [ageAsk, setAgeAsk] = useState<Product | null>(null);
  const [ageGateOpen, setAgeGateOpen] = useState(false);
  const ageOverlayOpen = Boolean(ageAsk) || ageGateOpen;
  const checkoutRef = useFocusTrap<HTMLFormElement>(
    showCheckout && !ageOverlayOpen,
    () => setShowCheckout(false)
  );
  const ageRef = useFocusTrap<HTMLDivElement>(ageOverlayOpen, () => {
    setAgeAsk(null);
    setAgeGateOpen(false);
  });
  const [ageConfirmed, setAgeConfirmed] = useState(() => {
    try {
      return sessionStorage.getItem(AGE_KEY) === "1";
    } catch {
      return false;
    }
  });
  const [isDiscrete, setIsDiscrete] = useState(true);
  const [hideHistory, setHideHistory] = useState(true);
  const [customRequest, setCustomRequest] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [submitLoading, setSubmitLoading] = useState(false);
  const [trackingId, setTrackingId] = useState<string | null>(null);
  const [serverTotal, setServerTotal] = useState<number | null>(null);

  useEffect(() => {
    sessionStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    try {
      if (ageConfirmed) sessionStorage.setItem(AGE_KEY, "1");
      else sessionStorage.removeItem(AGE_KEY);
    } catch {
      /* ignore */
    }
  }, [ageConfirmed]);

  const confirmAge = (productToAdd?: Product | null) => {
    setAgeConfirmed(true);
    if (productToAdd) {
      setCart((prev) => ({
        ...prev,
        [productToAdd.id]: (prev[productToAdd.id] || 0) + 1,
      }));
    }
    setAgeAsk(null);
    setAgeGateOpen(false);
  };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch("/api/products");
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to load products");
      setProducts(
        (data.products || []).map((p: any) => ({
          id: p._id || p.id,
          name: p.name,
          brand: p.brand || "",
          price: Number(p.price) || 0,
          category: String(p.category || "").toLowerCase(),
          bucket: bucketOf(String(p.category || "")),
          imageUrl: p.imageUrl || null,
          description: p.description || "",
          soldOut: Boolean(p.soldOut),
          requiresAgeConfirm: Boolean(p.requiresAgeConfirm),
        }))
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to load products");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const add = (product: Product) => {
    if (product.soldOut) return;
    if (product.requiresAgeConfirm && !ageConfirmed) {
      setAgeAsk(product);
      return;
    }
    setCart((prev) => ({ ...prev, [product.id]: (prev[product.id] || 0) + 1 }));
  };

  const setQty = (id: string, qty: number) => {
    setCart((prev) => {
      if (qty <= 0) {
        const { [id]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [id]: qty };
    });
  };

  const filtered = useMemo(
    () => (active === "all" ? products : products.filter((p) => p.bucket === active)),
    [products, active]
  );

  const cartTotal = useMemo(
    () =>
      Object.entries(cart).reduce((sum, [id, qty]) => {
        const p = products.find((x) => x.id === id);
        return sum + (p ? p.price * qty : 0);
      }, 0),
    [cart, products]
  );
  const cartCount = Object.values(cart).reduce((s, n) => s + n, 0);

  const needsAgeConfirm = useMemo(
    () =>
      Object.keys(cart).some((id) => {
        const p = products.find((x) => x.id === id);
        return Boolean(p?.requiresAgeConfirm);
      }),
    [cart, products]
  );

  const openCheckout = () => {
    if (needsAgeConfirm && !ageConfirmed) {
      setAgeGateOpen(true);
      return;
    }
    setShowCheckout(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!address.trim() || !phone.trim()) {
      toast.error("Delivery details are required");
      return;
    }
    if (cartCount === 0 && !customRequest.trim()) {
      toast.error("Add a product or describe what you need");
      return;
    }
    if (needsAgeConfirm && !ageConfirmed) {
      setAgeGateOpen(true);
      return;
    }
    setSubmitLoading(true);
    try {
      const res = await apiFetch("/api/wellness-order", {
        method: "POST",
        body: JSON.stringify({
          items: Object.entries(cart).map(([productId, quantity]) => ({ productId, quantity })),
          deliveryAddress: address.trim(),
          phoneNumber: phone.trim(),
          isDiscretePackaging: isDiscrete,
          notes: notes.trim() || undefined,
          customRequest: customRequest.trim() || undefined,
          ageConfirmed: needsAgeConfirm ? ageConfirmed : true,
          hiddenFromHistory: hideHistory,
          promoCode,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to submit order");
      setTrackingId(data.trackingId);
      setServerTotal(data.totalAmount);
      setCart({});
      setPromo(null);
      sessionStorage.removeItem(CART_KEY);
      setShowCheckout(false);
      toast.success("Order placed. Sealed bag. Quiet.");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unable to submit";
      if (/18 or older|age/i.test(message)) {
        setAgeGateOpen(true);
      }
      toast.error(message);
    } finally {
      setSubmitLoading(false);
    }
  };

  return (
    <ServiceShell
      kicker="Wellness"
      title="Nobody's business"
      highlight="but yours."
      intro="Sealed plain bag. The rider never sees the list. Hide it from your order history if you want."
      image="/home/services/wellness.webp"
      icon={HeartPulse}
    >
      <div className="pb-24">
        {trackingId && (
          <BookedBanner code={trackingId}>
            {serverTotal !== null && (
              <p className="mt-0.5 text-sm tabular-nums">
                Total <strong className="text-ago-ink">₵{serverTotal.toFixed(2)}</strong>
              </p>
            )}
          </BookedBanner>
        )}

        <div className="-mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden">
          {CATEGORIES.map((c) => (
            <Chip key={c.id} selected={active === c.id} onClick={() => setActive(c.id)} className="shrink-0">
              {c.label}
            </Chip>
          ))}
        </div>

        <div className="mt-4">
          {loading ? (
            <div className="grid gap-3 motion-safe:animate-pulse sm:grid-cols-2 xl:grid-cols-3" aria-busy="true">
              <p className="sr-only">Loading…</p>
              {Array.from({ length: 4 }, (_, i) => (
                <div key={i} className="h-[112px] rounded-[22px] bg-ago-sand" aria-hidden />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <p className="rounded-[22px] bg-ago-sand px-5 py-10 text-center text-[15px] text-ago-muted">
              Nothing in this shelf yet.
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((p) => {
                const qty = cart[p.id] || 0;
                return (
                  <div
                    key={p.id}
                    className={cn(
                      "flex items-center gap-3 rounded-[22px] border bg-white p-3 transition-colors",
                      qty ? "border-ago-green bg-ago-green-tint/40" : "border-ago-line",
                      p.soldOut && "opacity-60"
                    )}
                  >
                    <div className="size-20 shrink-0 overflow-hidden rounded-2xl">
                      <FallbackImage
                        srcs={[p.imageUrl]}
                        className="size-full object-cover"
                        fallback={
                          <div className="flex size-full items-center justify-center bg-ago-sun-tint text-ago-sun-deep">
                            <HeartPulse className="size-8" strokeWidth={1.75} aria-hidden />
                          </div>
                        }
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-bold leading-snug">{p.name}</p>
                      {p.brand && <p className="text-[13px] text-ago-muted">{p.brand}</p>}
                      <p className="mt-1 flex flex-wrap items-center gap-1.5">
                        <span className="font-display text-lg font-extrabold tabular-nums">
                          ₵{p.price.toFixed(2)}
                        </span>
                        {p.requiresAgeConfirm && (
                          <span className="rounded-full bg-ago-sun px-2 py-0.5 text-[11px] font-bold">18+</span>
                        )}
                        {p.soldOut && (
                          <span className="rounded-full bg-ago-ink px-2 py-0.5 text-[11px] font-bold text-white">
                            Sold out
                          </span>
                        )}
                      </p>
                    </div>
                    {qty ? (
                      <div className="flex shrink-0 items-center gap-1 rounded-full bg-white p-0.5 ring-1 ring-ago-green">
                        <button
                          type="button"
                          aria-label={`Remove one ${p.name}`}
                          onClick={() => setQty(p.id, qty - 1)}
                          className="flex size-10 items-center justify-center rounded-full text-ago-green-deep hover:bg-ago-green-tint active:scale-[0.92]"
                        >
                          <Minus className="size-4" strokeWidth={2.5} aria-hidden />
                        </button>
                        <span className="min-w-5 text-center font-bold tabular-nums" aria-live="polite">
                          {qty}
                        </span>
                        <button
                          type="button"
                          aria-label={`Add one ${p.name}`}
                          disabled={p.soldOut}
                          onClick={() => add(p)}
                          className="flex size-10 items-center justify-center rounded-full bg-ago-green text-white hover:bg-ago-green-deep active:scale-[0.92] disabled:opacity-40"
                        >
                          <Plus className="size-4" strokeWidth={2.5} aria-hidden />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        aria-label={`Add ${p.name}`}
                        disabled={p.soldOut}
                        onClick={() => add(p)}
                        className="flex size-11 shrink-0 items-center justify-center rounded-full bg-ago-green text-white transition-transform hover:bg-ago-green-deep active:scale-[0.92] disabled:opacity-40"
                      >
                        <Plus className="size-5" strokeWidth={2.5} aria-hidden />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <label className="mt-6 block rounded-[22px] bg-ago-sun p-5">
          <span className="text-xs font-bold uppercase tracking-[0.08em] text-ago-sun-deep">
            Can’t find it?
          </span>
          <span className="mt-1 block font-display text-xl font-extrabold tracking-[-0.02em]">
            Describe what you need
          </span>
          <textarea
            value={customRequest}
            onChange={(e) => setCustomRequest(e.target.value)}
            rows={2}
            className={cn(fieldClass, "h-auto border-0 py-3")}
            placeholder="We go find am and keep it quiet"
          />
        </label>
      </div>

      {(cartCount > 0 || customRequest) && (
        <div className="fixed inset-x-0 bottom-[calc(3.75rem+env(safe-area-inset-bottom))] z-30 border-t border-ago-line bg-white px-4 py-3 font-friendly lg:bottom-0">
          <button
            type="button"
            onClick={openCheckout}
            className="mx-auto flex h-12 w-full max-w-3xl items-center justify-between rounded-xl bg-ago-red px-5 text-[15px] font-bold text-white transition-transform hover:bg-ago-red-deep active:scale-[0.98]"
          >
            <span className="flex items-center gap-2">
              <span className="flex size-7 items-center justify-center rounded-full bg-white text-sm tabular-nums text-ago-red-deep">
                {cartCount}
              </span>
              Checkout
            </span>
            <span className="tabular-nums">₵{(cartTotal + deliveryFee).toFixed(2)}</span>
          </button>
        </div>
      )}

      {ageOverlayOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
          <div
            ref={ageRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="wellness-age-title"
            className="w-full max-w-sm rounded-[28px] bg-white p-6 font-friendly text-ago-ink"
          >
            <span className="flex size-14 items-center justify-center rounded-full bg-ago-sun">
              <ShieldCheck className="size-7" aria-hidden />
            </span>
            <p id="wellness-age-title" className="mt-4 font-display text-2xl font-extrabold tracking-[-0.02em]">
              Confirm you are 18+
            </p>
            <p className="mt-2 text-[15px] text-ago-muted">
              {ageAsk
                ? `${ageAsk.name} is a restricted item. We do not deliver to minors.`
                : "Your cart includes a restricted item. Confirm you are 18 or older to continue."}
            </p>
            {!ageAsk && (
              <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-2xl border border-ago-line p-4 text-[15px]">
                <input
                  type="checkbox"
                  className="mt-0.5 size-5 accent-[#0E7C4A]"
                  checked={ageConfirmed}
                  onChange={(e) => setAgeConfirmed(e.target.checked)}
                />
                <span>I confirm I am 18 years of age or older.</span>
              </label>
            )}
            <div className="mt-5 grid gap-2">
              <button
                type="button"
                disabled={!ageAsk && !ageConfirmed}
                className={redButtonClass}
                onClick={() => {
                  if (ageAsk) {
                    confirmAge(ageAsk);
                    return;
                  }
                  if (!ageConfirmed) {
                    toast.error("Tick the box to confirm you are 18 or older");
                    return;
                  }
                  setAgeGateOpen(false);
                  setShowCheckout(true);
                }}
              >
                {ageAsk ? "I am 18 or older" : "Continue to checkout"}
              </button>
              <button
                type="button"
                className={outlineButtonClass}
                onClick={() => {
                  setAgeAsk(null);
                  setAgeGateOpen(false);
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {showCheckout && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center sm:p-4">
          <form
            ref={checkoutRef}
            onSubmit={submit}
            className="max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-[28px] bg-white p-5 font-friendly text-ago-ink sm:rounded-[28px] sm:p-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-extrabold tracking-[-0.02em]">Deliver quietly</h2>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setShowCheckout(false)}
                className="flex size-11 items-center justify-center rounded-full bg-ago-sand hover:bg-ago-green-tint"
              >
                <X className="size-5" aria-hidden />
              </button>
            </div>
            <div className="mt-4 space-y-2">
              <ToggleRow
                checked={isDiscrete}
                onChange={setIsDiscrete}
                icon={Package}
                title="Sealed plain bag"
                description="Nothing on the outside says what is inside."
              />
              <ToggleRow
                checked={hideHistory}
                onChange={setHideHistory}
                icon={EyeOff}
                title="Hide from my order history"
              />
            </div>
            {needsAgeConfirm && (
              <label className="mt-3 flex cursor-pointer items-start gap-3 rounded-2xl bg-ago-sun-tint p-4 text-[15px]">
                <input
                  type="checkbox"
                  className="mt-0.5 size-5 accent-[#0E7C4A]"
                  checked={ageConfirmed}
                  onChange={(e) => setAgeConfirmed(e.target.checked)}
                  required
                />
                <span>I confirm I am 18 years of age or older.</span>
              </label>
            )}
            <div className="mt-4 space-y-4">
              <label className={labelClass}>
                Address
                <input
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className={fieldClass}
                  placeholder="House number, street, landmark"
                  required
                />
              </label>
              <label className={labelClass}>
                Phone
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={fieldClass}
                  inputMode="tel"
                  autoComplete="tel"
                  required
                />
              </label>
              <label className={labelClass}>
                Note <span className="font-medium text-ago-muted">(optional)</span>
                <input value={notes} onChange={(e) => setNotes(e.target.value)} className={fieldClass} />
              </label>
            </div>
            <dl className="mt-5 space-y-1.5 rounded-2xl bg-ago-sand p-4 text-[15px]">
              <div className="flex justify-between tabular-nums">
                <dt>Goods</dt>
                <dd>₵{cartTotal.toFixed(2)}</dd>
              </div>
              <div className="flex justify-between tabular-nums">
                <dt>Delivery</dt>
                <dd>₵{deliveryFee.toFixed(2)}</dd>
              </div>
              {promoDiscount > 0 && (
                <div className="flex justify-between tabular-nums text-ago-green-deep">
                  <dt>Promo {promo?.code}</dt>
                  <dd>−₵{promoDiscount.toFixed(2)}</dd>
                </div>
              )}
              <div className="flex items-baseline justify-between border-t border-ago-ink/10 pt-2">
                <dt className="font-bold">Total</dt>
                <dd className="font-display text-2xl font-extrabold tabular-nums">
                  ₵{(cartTotal + deliveryFee - promoDiscount).toFixed(2)}
                </dd>
              </div>
            </dl>
            <PromoCodeField
              service="wellness"
              promo={promo}
              onChange={setPromo}
              disabled={submitLoading}
              className="mt-3"
            />
            <button
              type="submit"
              disabled={submitLoading || (needsAgeConfirm && !ageConfirmed)}
              className={cn(redButtonClass, "mt-4")}
            >
              {submitLoading ? "Sending…" : "Place order"}
            </button>
          </form>
        </div>
      )}
    </ServiceShell>
  );
};

export default WellnessPage;
