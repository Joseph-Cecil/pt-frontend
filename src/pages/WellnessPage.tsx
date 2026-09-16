import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Minus, Plus, X } from "lucide-react";
import { apiFetch } from "@/api/apiFetch";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { useWellnessDeliveryFeeGhs } from "@/api/DeliveryConfigApi";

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
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to submit order");
      setTrackingId(data.trackingId);
      setServerTotal(data.totalAmount);
      setCart({});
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
    <div className="pb-28 text-ink">
      <div className="mx-auto max-w-xl">
        <p className="kicker">Wellness</p>
        <h1 className="font-heading text-3xl font-semibold text-balance">
          Nobody's business <em>but yours.</em>
        </h1>
        <p className="mt-2 text-pretty text-sm text-ink/70">
          Sealed plain bag. The rider never sees the list. Hide it from your order history if you want.
        </p>

        {trackingId && (
          <div className="mt-5 rounded-[4px] border border-divider bg-white p-4">
            <p className="text-xs uppercase tracking-wide text-gold-deep">Tracking</p>
            <p className="font-mono">{trackingId}</p>
            {serverTotal !== null && (
              <p className="text-sm tabular-nums">Total ₵{serverTotal.toFixed(2)}</p>
            )}
          </div>
        )}

        <div className="mt-5 flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setActive(c.id)}
              className={`rounded-[4px] border px-3 py-1.5 text-sm ${
                active === c.id ? "border-gold text-gold-deep" : "border-divider"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="mt-4 divide-y divide-divider border-y border-divider">
          {loading ? (
            <p className="py-8 text-sm text-ink/60">Loading…</p>
          ) : filtered.length === 0 ? (
            <p className="py-8 text-sm text-ink/60">Nothing in this shelf yet.</p>
          ) : (
            filtered.map((p) => (
              <div
                key={p.id}
                className={`flex items-center gap-3 py-3.5 ${p.soldOut ? "opacity-55" : ""}`}
              >
                <div className="min-w-0 flex-1">
                  <p className="font-heading text-lg font-semibold leading-tight">{p.name}</p>
                  <p className="text-sm text-ink/65">
                    {p.brand} · ₵{p.price.toFixed(2)}
                    {p.soldOut ? " · Sold out" : ""}
                  </p>
                </div>
                {cart[p.id] ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label={`Remove one ${p.name}`}
                      onClick={() => setQty(p.id, cart[p.id] - 1)}
                      className="flex size-[34px] items-center justify-center rounded-[4px] border border-gold"
                    >
                      <Minus className="size-4 text-gold" aria-hidden />
                    </button>
                    <span className="min-w-6 text-center tabular-nums">{cart[p.id]}</span>
                    <button
                      type="button"
                      aria-label={`Add one ${p.name}`}
                      disabled={p.soldOut}
                      onClick={() => add(p)}
                      className="flex size-[34px] items-center justify-center rounded-[4px] border border-gold disabled:opacity-40"
                    >
                      <Plus className="size-4 text-gold" aria-hidden />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={p.soldOut}
                    onClick={() => add(p)}
                    className="h-9 rounded-[4px] border border-gold px-3 font-heading text-sm font-semibold text-gold-deep disabled:opacity-40"
                  >
                    Add
                  </button>
                )}
              </div>
            ))
          )}
        </div>

        <label className="mt-5 block text-sm">
          Can't find it? Describe what you need
          <textarea
            value={customRequest}
            onChange={(e) => setCustomRequest(e.target.value)}
            rows={2}
            className="mt-1 w-full rounded-[4px] border border-divider bg-white px-3 py-2 outline-none focus-visible:ring-2 focus-visible:ring-gold"
          />
        </label>
      </div>

      {(cartCount > 0 || customRequest) && (
        <div className="fixed inset-x-0 bottom-[calc(3.75rem+env(safe-area-inset-bottom))] z-30 border-t border-divider bg-paper px-4 py-3 lg:bottom-0">
          <button
            type="button"
            onClick={openCheckout}
            className="mx-auto flex h-11 w-full max-w-xl items-center justify-between rounded-[4px] border border-gold px-4 font-heading font-semibold text-gold-deep"
          >
            <span>Checkout · {cartCount} item{cartCount === 1 ? "" : "s"}</span>
            <span className="tabular-nums">₵{(cartTotal + deliveryFee).toFixed(2)}</span>
          </button>
        </div>
      )}

      {ageOverlayOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/50 p-4">
          <div
            ref={ageRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="wellness-age-title"
            className="w-full max-w-sm rounded-[4px] border border-divider bg-paper p-5 shadow-lg"
          >
            <p id="wellness-age-title" className="font-heading text-xl font-semibold">
              Confirm you are 18+
            </p>
            <p className="mt-2 text-sm text-ink/70">
              {ageAsk
                ? `${ageAsk.name} is a restricted item. We do not deliver to minors.`
                : "Your cart includes a restricted item. Confirm you are 18 or older to continue."}
            </p>
            {!ageAsk && (
              <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-[4px] border border-divider bg-white px-3 py-3 text-sm">
                <input
                  type="checkbox"
                  className="mt-0.5 size-4 accent-[var(--gold,#b8860b)]"
                  checked={ageConfirmed}
                  onChange={(e) => setAgeConfirmed(e.target.checked)}
                />
                <span>I confirm I am 18 years of age or older.</span>
              </label>
            )}
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                disabled={!ageAsk && !ageConfirmed}
                className="h-11 flex-1 rounded-[4px] border border-gold font-heading font-semibold text-gold-deep disabled:opacity-40"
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
                className="h-11 flex-1 rounded-[4px] border border-divider"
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
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-4 sm:items-center">
          <form
            ref={checkoutRef}
            onSubmit={submit}
            className="w-full max-w-md rounded-[4px] border border-divider bg-paper p-5"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-2xl font-semibold">Deliver quietly</h2>
              <button type="button" aria-label="Close" onClick={() => setShowCheckout(false)}>
                <X className="size-5" />
              </button>
            </div>
            <label className="mt-4 flex items-center justify-between text-sm">
              <span>Sealed plain bag</span>
              <input type="checkbox" checked={isDiscrete} onChange={(e) => setIsDiscrete(e.target.checked)} />
            </label>
            <label className="mt-2 flex items-center justify-between text-sm">
              <span>Hide from my order history</span>
              <input type="checkbox" checked={hideHistory} onChange={(e) => setHideHistory(e.target.checked)} />
            </label>
            {needsAgeConfirm && (
              <label className="mt-3 flex cursor-pointer items-start gap-3 rounded-[4px] border border-divider bg-white px-3 py-3 text-sm">
                <input
                  type="checkbox"
                  className="mt-0.5 size-4"
                  checked={ageConfirmed}
                  onChange={(e) => setAgeConfirmed(e.target.checked)}
                  required
                />
                <span>I confirm I am 18 years of age or older.</span>
              </label>
            )}
            <label className="mt-3 block text-sm">
              Address
              <input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="mt-1 h-11 w-full rounded-[4px] border border-divider bg-white px-3"
                required
              />
            </label>
            <label className="mt-3 block text-sm">
              Phone
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1 h-11 w-full rounded-[4px] border border-divider bg-white px-3"
                inputMode="tel"
                required
              />
            </label>
            <label className="mt-3 block text-sm">
              Note
              <input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="mt-1 h-11 w-full rounded-[4px] border border-divider bg-white px-3"
              />
            </label>
            <div className="mt-4 text-sm">
              <div className="flex justify-between">
                <span>Goods</span>
                <span className="tabular-nums">₵{cartTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery</span>
                <span className="tabular-nums">₵{deliveryFee.toFixed(2)}</span>
              </div>
            </div>
            <button
              type="submit"
              disabled={submitLoading || (needsAgeConfirm && !ageConfirmed)}
              className="mt-4 flex h-11 w-full items-center justify-center rounded-[4px] border border-gold font-heading font-semibold text-gold-deep disabled:opacity-50"
            >
              {submitLoading ? "Sending…" : "Place order"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default WellnessPage;
