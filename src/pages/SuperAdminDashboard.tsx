import { useEffect, useMemo, useRef, useState } from "react";
import { Navigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { useQueryClient } from "react-query";
import { useAuth } from "@/auth/AuthProvider";
import { revealSection } from "@/lib/scroll";
import { cn } from "@/lib/utils";
import { PAGE_FRAME } from "@/components/layout/PageContainer";
import {
  useAdminAds,
  useAdminCancelOrder,
  useAdminOverview,
  useAdminShopPayouts,
  useAdminUpdateOrderStatus,
  useApproveMondayPayouts,
  useDisableShop,
  useGetAllMobileMoneyRequests,
  useGetAllOrders,
  useGetAllShops,
  useGetPayouts,
  useGetSettings,
  usePatchAdminAd,
  usePatchRiderOnboarding,
  useProductsQa,
  useRiderApplications,
  useTogglePayoutPaid,
  useToggleShopPayoutPaid,
  useUpdateSettings,
  useVerifyShop,
} from "@/api/AdminApi";
import { useGetAllStaticOrdersAdmin } from "@/api/StaticOrderApi";
import {
  useGetAllHandlers,
  useCreateHandler,
  useAdminHandlerMoney,
  useAdminClearRemittance,
  useGetUnassignedPersonnel,
  useAssignPersonnelToHandler,
} from "@/api/HandlerApi";
import ServiceOrderManager from "@/components/admin/ServiceOrderManager";
import ProductManager from "@/components/admin/ProductManager";
import AgentFloatPanel from "@/components/admin/AgentFloatPanel";
import StaticOrderQuoteCell from "@/components/admin/StaticOrderQuoteCell";
import BannerManager from "@/components/admin/BannerManager";
import FinanceTab from "@/components/admin/FinanceTab";
import BinsTab from "@/components/admin/BinsTab";
import WhatsAppTab from "@/components/admin/WhatsAppTab";
import CrossAreaFeesPanel from "@/components/admin/CrossAreaFeesPanel";
import { getOrderGrandTotal } from "@/utils/orderTotals";
import { useConfirmCustomItemPrices } from "@/api/MyRestaurantApi";

type Tab =
  | "orders"
  | "shops"
  | "static"
  | "services"
  | "bins"
  | "products"
  | "marketing"
  | "analytics"
  | "finance"
  | "whatsapp"
  | "momo"
  | "payouts"
  | "handlers";

const TABS: { id: Tab; label: string }[] = [
  { id: "orders", label: "Orders" },
  { id: "shops", label: "Shops" },
  { id: "static", label: "Static" },
  { id: "services", label: "Services" },
  { id: "bins", label: "Bins" },
  { id: "products", label: "Products" },
  { id: "marketing", label: "Marketing" },
  { id: "analytics", label: "Analytics" },
  { id: "finance", label: "Finance" },
  { id: "whatsapp", label: "WhatsApp" },
  { id: "momo", label: "MoMo" },
  { id: "payouts", label: "Payouts" },
  { id: "handlers", label: "Handlers" },
];

const SuperAdminDashboard = () => {
  const { user, isAuthenticated } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const tabFromUrl = searchParams.get("tab");
  const initialTab: Tab =
    tabFromUrl && TABS.some((t) => t.id === tabFromUrl) ? (tabFromUrl as Tab) : "orders";
  const [tab, setTab] = useState<Tab>(initialTab);
  const { data: overview } = useAdminOverview();
  const banner = overview?.banner;

  // Only follow URL changes (back/forward, shared links). Depending on `tab`
  // too would snap a fresh click back to the old ?tab= before the URL updates.
  useEffect(() => {
    const t = searchParams.get("tab");
    if (t && TABS.some((x) => x.id === t)) setTab(t as Tab);
    else if (!t) setTab("orders");
  }, [searchParams]);

  const tabsRef = useRef<HTMLElement>(null);

  const selectTab = (id: Tab) => {
    setTab(id);
    revealSection(tabsRef.current);
    const next = new URLSearchParams(searchParams);
    if (id === "orders") next.delete("tab");
    else next.set("tab", id);
    setSearchParams(next, { replace: true });
  };

  if (!isAuthenticated) return <Navigate to="/staff/login" replace />;
  if (user?.role !== "superadmin") return <Navigate to="/" replace />;

  return (
    <div className="flex-1 bg-white text-ago-ink">
      <header className="border-b border-ago-ink bg-ago-ink py-6 text-white">
        <div className={PAGE_FRAME}>
          <p className="text-[11px] uppercase tracking-[0.16em] text-ago-green">Admin</p>
          <h1 className="mt-1 text-balance font-heading text-3xl font-semibold">Ago ledger</h1>
          <p className="mt-1 text-sm text-white/70">
            Week of{" "}
            {overview?.weekStart
              ? new Date(overview.weekStart).toLocaleDateString()
              : "—"}
          </p>
          <div className="mt-5 grid grid-cols-2 gap-4 border-t border-white/15 pt-4 sm:grid-cols-3 lg:grid-cols-6">
            <BannerStat label="Collected" value={`₵${(banner?.collectedGhs ?? 0).toFixed(0)}`} />
            <BannerStat label="Pending" value={String(banner?.pending ?? 0)} />
            <BannerStat label="Delivered" value={String(banner?.delivered ?? 0)} />
            <BannerStat
              label="Delivery earn"
              value={`₵${(banner?.deliveryEarningsGhs ?? 0).toFixed(0)}`}
            />
            <BannerStat
              label="Weekly shop fee"
              value={`₵${(overview?.rates?.weeklyShopFeeGhs ?? 50).toFixed(0)}`}
            />
            <BannerStat
              label="Adverts"
              value={`₵${(banner?.advertRevenueGhs ?? 0).toFixed(0)}`}
            />
          </div>
        </div>
      </header>

      <div className={cn(PAGE_FRAME, "py-4")}>
        <nav ref={tabsRef} className="flex gap-1 overflow-x-auto border-b border-ago-line text-sm">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => selectTab(t.id)}
              className={`shrink-0 border-b-2 px-3 py-3 font-heading ${
                tab === t.id ? "border-ago-green text-ago-green-deep" : "border-transparent text-ago-ink/50"
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>

        <div className="py-6">
          {tab === "orders" && <OrdersTab />}
          {tab === "shops" && <ShopsTab />}
          {tab === "static" && <StaticTab />}
          {tab === "services" && <ServiceOrderManager />}
          {tab === "bins" && <BinsTab />}
          {tab === "products" && <ProductsTab />}
          {tab === "marketing" && <MarketingTab />}
          {tab === "analytics" && <AnalyticsTab overview={overview} />}
          {tab === "finance" && <FinanceTab />}
          {tab === "whatsapp" && <WhatsAppTab />}
          {tab === "momo" && <MomoTab />}
          {tab === "payouts" && <PayoutsTab rates={overview?.rates} />}
          {tab === "handlers" && <HandlersTab />}
        </div>
      </div>
    </div>
  );
};

const BannerStat = ({ label, value }: { label: string; value: string }) => (
  <div>
    <p className="text-[11px] uppercase tracking-[0.12em] text-white/50">{label}</p>
    <p className="mt-1 font-heading text-xl font-semibold tabular-nums">{value}</p>
  </div>
);

// Mirrors adminNextStatuses in pt-backend/src/utils/orderStatus.ts.
const ADMIN_NEXT_STATUSES: Record<string, string[]> = {
  pending: ["received", "rejected", "seen"],
  placed: ["received", "rejected", "seen"],
  received: ["preparing", "seen"],
  preparing: ["readyForPickup", "seen"],
  readyForPickup: ["seen"],
  seen: ["inProgress", "outForDelivery"],
  inProgress: ["outForDelivery"],
  outForDelivery: ["paid"],
  paid: ["delivered"],
};
const FINAL_ORDER_STATUSES = ["paid", "delivered", "cancelled", "rejected"];

const OrdersTab = () => {
  const { orders, isLoading } = useGetAllOrders(1, 40);
  const { updateOrderStatus } = useAdminUpdateOrderStatus();
  const { cancelOrder } = useAdminCancelOrder();
  const { confirmPrices } = useConfirmCustomItemPrices();
  const queryClient = useQueryClient();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});

  // Orders carrying customer-described ("add your own item") lines are stuck
  // at the shop until prices are confirmed — the vendor card normally does
  // this, but an admin stepping in needs the same surface here.
  const confirmPricesForOrder = async (o: any) => {
    const customItems = (o.cartItems || []).filter((i: any) => i.isCustom);
    const prices = customItems.map((i: any) => ({
      menuItemId: i.menuItemId,
      price: Number(priceDrafts[`${o._id}:${i.menuItemId}`] ?? i.price),
    }));
    if (prices.some((p) => !Number.isFinite(p.price) || p.price < 0)) {
      toast.error("Enter a valid price for every custom item");
      return;
    }
    setConfirmingId(o._id);
    try {
      await confirmPrices({ orderId: o._id, prices });
      void queryClient.invalidateQueries("allOrders");
    } catch {
      /* the hook already toasted the server's reason */
    } finally {
      setConfirmingId(null);
    }
  };

  const changeStatus = async (o: any, status: string) => {
    const label = `#${String(o._id).slice(-6)}`;
    if (status === "cancelled" && !window.confirm(`Cancel order ${label}? Once the shop has accepted, only delivery and tip are refunded.`)) {
      return;
    }
    setBusyId(o._id);
    try {
      if (status === "cancelled") {
        const res = await cancelOrder({ orderId: o._id, reason: "Cancelled by admin" });
        toast.success(`Order ${label} cancelled · refund ₵${Number(res?.quote?.refundGhs ?? 0).toFixed(2)}`);
      } else {
        await updateOrderStatus({ orderId: o._id, status });
        toast.success(`Order ${label} moved to ${status}`);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update order");
    } finally {
      setBusyId(null);
    }
  };
  return (
    <div>
      <h2 className="font-heading text-xl font-semibold">Orders</h2>
      {isLoading && <p className="mt-4 text-sm text-ago-ink/50">Loading…</p>}
      <ul className="mt-4 divide-y divide-ago-line border-t border-ago-line">
        {(orders || []).map((o: any) => (
          <li key={o._id} className="flex flex-wrap items-center gap-2 py-3 text-sm">
            <div className="min-w-0 flex-1">
              <p className="font-heading font-semibold">
                #{String(o._id).slice(-6)} · {o.restaurant?.restaurantName || "Shop"}
              </p>
              <p className="text-xs text-ago-ink/60">
                {o.status} · ₵{getOrderGrandTotal(o).toFixed(2)}
                {Boolean(o.awaitingPriceConfirmation) && !FINAL_ORDER_STATUSES.includes(o.status || "") && (
                  <span className="font-bold text-ago-sun-deep"> · custom items to price</span>
                )}
              </p>
            </div>
            {Boolean(o.awaitingPriceConfirmation) && !FINAL_ORDER_STATUSES.includes(o.status || "") && (
              <div className="w-full rounded-xl bg-ago-sun-tint px-3 py-2.5 text-[13px]">
                <p className="font-heading font-bold text-ago-ink">
                  Confirm the custom-item prices to unblock this order
                </p>
                <ul className="mt-1.5 space-y-2">
                  {(o.cartItems || []).map((i: any) =>
                    i.isCustom ? (
                      <li key={i.menuItemId} className="flex flex-wrap items-center gap-2">
                        <span className="min-w-0 flex-1">
                          {i.quantity}× {i.name}{" "}
                          <span className="text-ago-ink/60">(customer&rsquo;s estimate)</span>
                        </span>
                        <label className="flex items-center gap-1 font-bold text-ago-ink">
                          ₵
                          <input
                            type="number"
                            inputMode="decimal"
                            min="0"
                            step="0.01"
                            aria-label={`Price for ${i.name}`}
                            className="h-9 w-20 border border-ago-line bg-white px-2 text-[13px] tabular-nums"
                            value={priceDrafts[`${o._id}:${i.menuItemId}`] ?? i.price}
                            onChange={(e) =>
                              setPriceDrafts((prev) => ({
                                ...prev,
                                [`${o._id}:${i.menuItemId}`]: e.target.value,
                              }))
                            }
                          />
                        </label>
                      </li>
                    ) : (
                      <li key={i.menuItemId} className="flex justify-between gap-3">
                        <span>
                          {i.quantity}× {i.name}
                        </span>
                        <span className="tabular-nums">
                          ₵{(Number(i.price) * Number(i.quantity)).toFixed(2)}
                        </span>
                      </li>
                    )
                  )}
                </ul>
                <p className="mt-2 text-ago-ink/60">
                  {o.user?.name || o.deliveryDetails?.name} · {o.deliveryDetails?.phoneNumber} ·{" "}
                  {[o.deliveryDetails?.houseNumber, o.deliveryDetails?.streetName, o.deliveryDetails?.areaName]
                    .filter(Boolean)
                    .join(", ")}
                </p>
                <button
                  type="button"
                  className="mt-2 bg-ago-green px-3 py-2 font-heading text-sm font-bold text-white disabled:opacity-50"
                  disabled={confirmingId === o._id}
                  onClick={() => void confirmPricesForOrder(o)}
                >
                  {confirmingId === o._id ? "Confirming…" : "Confirm prices"}
                </button>
              </div>
            )}
            {(() => {
              const status = o.status || "pending";
              const next = ADMIN_NEXT_STATUSES[status] ?? [];
              const canCancel = !FINAL_ORDER_STATUSES.includes(status);
              if (!next.length && !canCancel) return null;
              return (
                <select
                  aria-label={`Change status of order ${String(o._id).slice(-6)}`}
                  className="border border-ago-line bg-white px-2 py-1 disabled:opacity-50"
                  value=""
                  disabled={busyId === o._id}
                  onChange={(e) => void changeStatus(o, e.target.value)}
                >
                  <option value="" disabled>
                    Move to…
                  </option>
                  {next.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                  {canCancel && <option value="cancelled">Cancel order</option>}
                </select>
              );
            })()}
          </li>
        ))}
      </ul>
    </div>
  );
};

const ShopsTab = () => {
  const { shops, isLoading } = useGetAllShops();
  const { verifyShop } = useVerifyShop();
  const { disableShop } = useDisableShop();
  const { data: settings } = useGetSettings();
  const { update: updateSettings } = useUpdateSettings();
  const weeklyFee = Number(settings?.weeklyShopFeeGhs ?? 50);
  const [feeDraft, setFeeDraft] = useState("50");

  useEffect(() => {
    if (settings?.weeklyShopFeeGhs != null) {
      setFeeDraft(String(settings.weeklyShopFeeGhs));
    }
  }, [settings?.weeklyShopFeeGhs]);

  const pending = useMemo(
    () => (shops || []).filter((s: any) => !s.verified),
    [shops]
  );

  return (
    <div className="space-y-8">
      <section className="rounded-[4px] border border-ago-line bg-white px-4 py-4">
        <p className="kicker">Revenue</p>
        <h2 className="font-heading text-xl font-semibold">Weekly shop fee</h2>
        <p className="mt-1 text-sm text-ago-ink/70">
          Shops keep 100% of item sales (paid to their MoMo per order). Ago charges this weekly
          fee. Deactivate / activate is always manual — use it when a shop has not paid.
        </p>
        <div className="mt-3 flex min-w-0 flex-wrap items-end gap-2">
          <label className="block min-w-0 flex-1 text-sm sm:max-w-[10rem]">
            Fee (₵ / week)
            <input
              type="number"
              min={0}
              step={1}
              className="mt-1 w-full rounded-[4px] border border-ago-line bg-white px-3 py-2 text-sm"
              value={feeDraft}
              onChange={(e) => setFeeDraft(e.target.value)}
            />
          </label>
          <button
            type="button"
            className="h-10 border border-ago-green px-4 font-heading text-sm text-ago-green-deep"
            onClick={() => {
              const n = Number(feeDraft);
              if (!Number.isFinite(n) || n < 0) {
                toast.error("Enter a valid fee");
                return;
              }
              void updateSettings({ ...settings, weeklyShopFeeGhs: n }).then(() =>
                toast.success("Weekly fee saved")
              );
            }}
          >
            Save fee
          </button>
        </div>
        <p className="mt-2 text-xs text-ago-ink/50">
          Current: ₵{weeklyFee}/week. A change applies to this week’s unpaid charges and every
          week after; weeks already collected keep their amount. Track payments under Finance →
          Shop shelf fees.
        </p>
      </section>

      <section>
        <p className="kicker">New shops</p>
        <h2 className="font-heading text-xl font-semibold">Awaiting verify</h2>
        <p className="mt-1 text-sm text-ago-ink/70">
          Verify only for first-time review. Activate / deactivate is a separate admin action
          (e.g. weekly fee) — never automatic.
        </p>
        <ul className="mt-3 divide-y divide-ago-line border-t border-ago-line">
          {pending.map((s: any) => (
            <li key={s._id} className="flex items-center justify-between gap-3 py-3">
              <div>
                <p className="font-heading font-semibold">{s.restaurantName}</p>
                <p className="text-xs text-ago-ink/60">{s.areaName}</p>
              </div>
              <button
                type="button"
                className="border border-ago-green px-3 py-1.5 font-heading text-sm text-ago-green-deep"
                onClick={() =>
                  void verifyShop({ restaurantId: s._id, verified: true }).then(() =>
                    toast.success("Verified")
                  )
                }
              >
                Verify
              </button>
            </li>
          ))}
          {!pending.length && !isLoading && (
            <li className="py-6 text-sm text-ago-ink/50">No shops waiting.</li>
          )}
        </ul>
      </section>
      <section>
        <h2 className="font-heading text-lg font-semibold">All shops</h2>
        <p className="mt-1 text-sm text-ago-ink/70">
          Use Activate / Deactivate yourself when a weekly fee is unpaid or paid — the system
          does not flip this automatically.
        </p>
        <ul className="mt-3 divide-y divide-ago-line border-t border-ago-line">
          {(shops || []).slice(0, 40).map((s: any) => (
            <li key={s._id} className="flex items-center justify-between gap-3 py-3 text-sm">
              <div>
                <p className="font-heading font-semibold">{s.restaurantName}</p>
                <p className="text-xs text-ago-ink/60">
                  {s.verified ? "verified" : "unverified"}
                  {" · "}
                  {s.disabled ? "deactivated" : "activated"}
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                {s.verified && (
                  <button
                    type="button"
                    className="text-xs text-ago-green-deep"
                    onClick={() =>
                      void disableShop({ restaurantId: s._id, disabled: !s.disabled }).then(() =>
                        toast.success(s.disabled ? "Shop activated" : "Shop deactivated")
                      )
                    }
                  >
                    {s.disabled ? "Activate" : "Deactivate"}
                  </button>
                )}
                {s.verified && (
                  <button
                    type="button"
                    className="text-xs text-ago-ink/50"
                    onClick={() =>
                      void verifyShop({ restaurantId: s._id, verified: false }).then(() =>
                        toast.success("Unverified")
                      )
                    }
                  >
                    Unverify
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};

const StaticTab = () => {
  const { staticOrders, isLoading } = useGetAllStaticOrdersAdmin();
  const list = staticOrders || [];
  return (
    <div>
      <p className="kicker">Screen 33</p>
      <h2 className="font-heading text-xl font-semibold">Static quote tool</h2>
      <p className="mt-1 text-sm text-ago-ink/65">
        Review what the customer wants, where to buy, and where to deliver — then quote goods +
        shopping + delivery fees.
      </p>
      {isLoading && <p className="mt-4 text-sm">Loading…</p>}
      <ul className="mt-4 divide-y divide-ago-line border-t border-ago-line">
        {list.slice(0, 30).map((o: any) => (
          <li key={o._id} className="space-y-3 py-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-heading font-semibold">
                {o.trackingId || `…${String(o._id).slice(-6)}`}
              </p>
              <span className="text-xs uppercase tracking-wide text-ago-ink/55">{o.status}</span>
            </div>

            <dl className="space-y-2 text-sm">
              <div>
                <dt className="text-xs uppercase tracking-wide text-ago-ink/50">Order / shopping list</dt>
                <dd className="mt-0.5 whitespace-pre-wrap text-ago-ink">
                  {o.staticOrder?.trim() || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-ago-ink/50">Buy from</dt>
                <dd className="mt-0.5 text-ago-ink">{o.location?.trim() || "Anywhere / not specified"}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-ago-ink/50">Deliver to</dt>
                <dd className="mt-0.5 text-ago-ink">{o.deliveryLocation?.trim() || "—"}</dd>
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-ago-ink/70">
                <span>
                  <span className="text-ago-ink/45">Customer · </span>
                  {o.name || "—"}
                </span>
                <span>
                  <span className="text-ago-ink/45">Phone · </span>
                  {o.phoneNumber || "—"}
                </span>
              </div>
              {o.additionalInfo?.trim() && (
                <div>
                  <dt className="text-xs uppercase tracking-wide text-ago-ink/50">Notes</dt>
                  <dd className="mt-0.5 text-ago-ink/80">{o.additionalInfo}</dd>
                </div>
              )}
            </dl>

            {o.voiceNoteUrl && (
              <div>
                <p className="mb-1 text-xs uppercase tracking-wide text-ago-ink/50">Voice note</p>
                <audio src={o.voiceNoteUrl} controls preload="metadata" className="w-full max-w-md" />
              </div>
            )}
            {Array.isArray(o.photoUrls) && o.photoUrls.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {o.photoUrls.map((url: string) => (
                  <a key={url} href={url} target="_blank" rel="noreferrer">
                    <img
                      src={url}
                      alt="Order photo"
                      className="size-16 rounded-[4px] object-cover"
                    />
                  </a>
                ))}
              </div>
            )}

            <StaticOrderQuoteCell order={o} />
          </li>
        ))}
        {!isLoading && !list.length && (
          <li className="py-8 text-sm text-ago-ink/50">No static orders yet.</li>
        )}
      </ul>
    </div>
  );
};

const ProductsTab = () => {
  const { data: qa } = useProductsQa();
  return (
    <div className="space-y-8">
      <section>
        <p className="kicker">Screen 35</p>
        <h2 className="font-heading text-xl font-semibold">QA worklists</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <QaCard title="Missing photos" count={qa?.counts?.missingPhotos} />
          <QaCard title="Odd prices" count={qa?.counts?.oddPrices} />
          <QaCard title="Long sold-outs" count={qa?.counts?.longSoldOut} />
        </div>
        <ul className="mt-4 divide-y divide-ago-line border-t border-ago-line text-sm">
          {(qa?.missingPhotos || []).slice(0, 8).map((p: any) => (
            <li key={p._id} className="py-2">
              Missing photo · {p.name}
            </li>
          ))}
          {(qa?.longSoldOut || []).slice(0, 8).map((p: any, i: number) => (
            <li key={`${p.itemId}-${i}`} className="py-2">
              Sold out · {p.shopName} · {p.name}
            </li>
          ))}
        </ul>
      </section>
      <ProductManager />
    </div>
  );
};

const QaCard = ({ title, count }: { title: string; count?: number }) => (
  <div className="border border-ago-line bg-white px-3 py-3">
    <p className="text-xs uppercase tracking-wide text-ago-ink/50">{title}</p>
    <p className="mt-1 font-heading text-2xl tabular-nums">{count ?? "—"}</p>
  </div>
);

const MarketingTab = () => {
  const { data } = useAdminAds();
  const { mutateAsync: patchAd } = usePatchAdminAd();
  const campaigns = data?.campaigns || data || [];
  return (
    <div className="space-y-10">
      <section>
        <p className="kicker">Screen 36</p>
        <h2 className="font-heading text-xl font-semibold">House banners</h2>
        <p className="mt-1 text-sm text-ago-ink/70">
          Create and manage homepage carousel adverts (admin-owned, not shop-booked shelves).
        </p>
        <div className="mt-4">
          <BannerManager />
        </div>
      </section>

      <section>
        <h2 className="font-heading text-xl font-semibold">Paid shelf campaigns</h2>
        <p className="mt-1 text-sm text-ago-ink/70">
          Confirm MoMo payments, pause running shelves. Home banner switch below.
        </p>
        <button
          type="button"
          className="mt-4 border border-ago-green px-3 py-2 font-heading text-sm text-ago-green-deep"
          onClick={() =>
            void patchAd({
              id: "home-banner",
              body: { homeBannerEnabled: !(data?.homeBannerEnabled ?? true) },
            }).then(() => toast.success("Banner updated"))
          }
        >
          Toggle home banner ({data?.homeBannerEnabled === false ? "off" : "on"})
        </button>
        <ul className="mt-6 divide-y divide-ago-line border-t border-ago-line">
          {(Array.isArray(campaigns) ? campaigns : []).slice(0, 30).map((c: any) => (
            <li key={c._id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
              <div className="min-w-0">
                <p className="font-heading font-semibold">{c.headline}</p>
                <p className="text-xs text-ago-ink/60">
                  {c.placement} · {c.paymentStatus} · {c.status} · ₵{c.priceGhs}
                  {c.paymentRef ? ` · ref ${c.paymentRef}` : ""}
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                {(c.paymentStatus === "pending_confirm" || c.paymentStatus === "unpaid") &&
                  c.paymentRef && (
                    <button
                      type="button"
                      className="text-xs text-ago-green-deep"
                      onClick={() =>
                        void patchAd({
                          id: c._id,
                          body: { paymentStatus: "paid", status: "running" },
                        })
                          .then(() => toast.success("Payment confirmed — advert live"))
                          .catch(() => toast.error("Could not confirm payment"))
                      }
                    >
                      Confirm pay
                    </button>
                  )}
                {c.paymentStatus === "paid" && c.status !== "paused" && (
                  <button
                    type="button"
                    className="text-xs text-ago-green-deep"
                    onClick={() => void patchAd({ id: c._id, body: { status: "paused" } })}
                  >
                    Pause
                  </button>
                )}
                {c.paymentStatus === "paid" && c.status === "paused" && (
                  <button
                    type="button"
                    className="text-xs text-ago-green-deep"
                    onClick={() => void patchAd({ id: c._id, body: { status: "running" } })}
                  >
                    Resume
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};

const AnalyticsTab = ({ overview }: { overview: any }) => {
  const a = overview?.analytics;
  return (
    <div>
      <p className="kicker">Screen 37</p>
      <h2 className="font-heading text-xl font-semibold">Analytics</h2>
      <p className="mt-1 text-sm text-ago-ink/70">Paid/delivered week · by line, area, hour.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="border border-ago-line bg-white p-4">
          <p className="text-xs uppercase text-ago-ink/50">Shop line</p>
          <p className="mt-2 font-heading text-2xl tabular-nums">
            {a?.byLine?.shop?.orders ?? 0} orders
          </p>
          <p className="text-sm text-ago-ink/60">
            Weekly fee model · item sales ₵{(a?.byLine?.shop?.itemSalesGhs ?? 0).toFixed(0)}
          </p>
        </div>
        <div className="border border-ago-line bg-white p-4">
          <p className="text-xs uppercase text-ago-ink/50">Adverts</p>
          <p className="mt-2 font-heading text-2xl tabular-nums">
            ₵{(a?.byLine?.adverts?.revenueGhs ?? 0).toFixed(0)}
          </p>
          <p className="text-sm text-ago-ink/60">{a?.byLine?.adverts?.campaigns ?? 0} campaigns</p>
        </div>
      </div>
      <h3 className="mt-8 font-heading text-lg font-semibold">By area</h3>
      <ul className="mt-2 divide-y divide-ago-line border-t border-ago-line text-sm">
        {(a?.byArea || []).slice(0, 12).map((row: any) => (
          <li key={row.area} className="flex justify-between py-2">
            <span>{row.area}</span>
            <span className="tabular-nums">
              {row.orders} · ₵{row.revenueGhs.toFixed(0)}
            </span>
          </li>
        ))}
      </ul>
      <h3 className="mt-8 font-heading text-lg font-semibold">Hourly</h3>
      <div className="mt-3 flex h-24 items-end gap-0.5">
        {(a?.hourly || []).map((h: any) => (
          <div
            key={h.hour}
            title={`${h.hour}:00 · ${h.orders}`}
            className="flex-1 bg-ago-green/70"
            style={{ height: `${Math.min(100, (h.orders || 0) * 20 + 4)}%` }}
          />
        ))}
      </div>
    </div>
  );
};

const MomoTab = () => {
  const { data: requests } = useGetAllMobileMoneyRequests();
  const list = Array.isArray(requests) ? requests : [];
  return (
    <div className="space-y-8">
      <section className="rounded-[4px] border border-ago-line bg-white px-4 py-4">
        <p className="kicker">What this tab is</p>
        <h2 className="mt-1 font-heading text-xl font-semibold">MoMo float (cash for agents)</h2>
        <p className="mt-2 text-sm leading-relaxed text-ago-ink/70">
          This is <strong>not</strong> rider weekly pay. When customers ask Ago to do a MoMo
          deposit/withdrawal, the rider (agent) needs cash or MoMo balance on hand.{" "}
          <strong>Top up</strong> adds float so they can complete those runs. Low balance is
          highlighted in red.
        </p>
        <p className="mt-2 text-sm text-ago-ink/70">
          Rider <em>earnings</em> percentages (how much of the MoMo <em>fee</em> the rider keeps)
          are edited under the <strong>Payouts</strong> tab — not here.
        </p>
      </section>
      <AgentFloatPanel />
      <section>
        <h2 className="font-heading text-xl font-semibold">Recent MoMo runs</h2>
        <p className="mt-1 text-sm text-ago-ink/60">Customer MoMo requests riders have handled.</p>
        <ul className="mt-3 divide-y divide-ago-line border-t border-ago-line text-sm">
          {list.slice(0, 25).map((r: any) => (
            <li key={r._id} className="flex justify-between py-3">
              <span>
                {r.type} · {r.network} · {r.status}
              </span>
              <span className="tabular-nums">
                ₵{Number(r.amount || 0).toFixed(2)}
                {r.fee != null ? ` · fee ₵${Number(r.fee).toFixed(2)}` : ""}
              </span>
            </li>
          ))}
          {!list.length && (
            <li className="py-6 text-ago-ink/50">No MoMo runs yet.</li>
          )}
        </ul>
      </section>
    </div>
  );
};

const PayoutsTab = ({ rates }: { rates?: any }) => {
  const { data: riderPayouts } = useGetPayouts();
  const { data: shopPayouts } = useAdminShopPayouts();
  const { toggle: toggleRider } = useTogglePayoutPaid();
  const { mutateAsync: toggleShop } = useToggleShopPayoutPaid();
  const { mutateAsync: approveMonday, isLoading } = useApproveMondayPayouts();
  const { data: settings } = useGetSettings();
  const { update: updateSettings } = useUpdateSettings();

  const riders = riderPayouts?.payouts || [];
  const shops = shopPayouts?.payouts || [];

  const [deliveryPct, setDeliveryPct] = useState(
    String(Math.round((rates?.deliverySharePct ?? 0.6) * 100))
  );
  const [mmPct, setMmPct] = useState(String(Math.round((rates?.mmSharePct ?? 0.6) * 100)));
  const [baseFee, setBaseFee] = useState(String(rates?.perOrderBaseFee ?? 8));
  const [gasFee, setGasFee] = useState("10");
  const [wellnessFee, setWellnessFee] = useState("15");
  const [staticFee, setStaticFee] = useState("8");
  const [staticShopFee, setStaticShopFee] = useState("10");
  const [momoPct, setMomoPct] = useState("3");
  const [momoFloor, setMomoFloor] = useState("1");
  const [momoCap, setMomoCap] = useState("20");

  useEffect(() => {
    if (settings?.deliveryFeePercentage != null) {
      setDeliveryPct(String(settings.deliveryFeePercentage));
    } else if (rates?.deliverySharePct != null) {
      setDeliveryPct(String(Math.round(rates.deliverySharePct * 100)));
    }
    if (settings?.mobileMoneyFeeSharePercentage != null) {
      setMmPct(String(settings.mobileMoneyFeeSharePercentage));
    } else if (rates?.mmSharePct != null) {
      setMmPct(String(Math.round(rates.mmSharePct * 100)));
    }
    if (settings?.defaultDeliveryFee != null) {
      setBaseFee(String(settings.defaultDeliveryFee));
    } else if (rates?.perOrderBaseFee != null) {
      setBaseFee(String(rates.perOrderBaseFee));
    }
    if (settings?.gasDeliveryFeeGhs != null) setGasFee(String(settings.gasDeliveryFeeGhs));
    if (settings?.wellnessDeliveryFeeGhs != null) {
      setWellnessFee(String(settings.wellnessDeliveryFeeGhs));
    }
    if (settings?.staticDeliveryFeeGhs != null) setStaticFee(String(settings.staticDeliveryFeeGhs));
    if (settings?.staticShoppingFeeGhs != null) {
      setStaticShopFee(String(settings.staticShoppingFeeGhs));
    }
    if (settings?.momoFeePct != null) setMomoPct(String(settings.momoFeePct));
    if (settings?.momoFeeFloorGhs != null) setMomoFloor(String(settings.momoFeeFloorGhs));
    if (settings?.momoFeeCapGhs != null) setMomoCap(String(settings.momoFeeCapGhs));
  }, [settings, rates]);

  const saveRates = async () => {
    // The fields start from placeholders; saving before Settings load would
    // overwrite every live fee with them.
    if (!settings) {
      toast.error("Settings are still loading — try again in a moment");
      return;
    }
    const d = Number(deliveryPct);
    const m = Number(mmPct);
    const fee = Number(baseFee);
    const gas = Number(gasFee);
    const wellness = Number(wellnessFee);
    const staticDel = Number(staticFee);
    const staticShop = Number(staticShopFee);
    const momo = Number(momoPct);
    const floor = Number(momoFloor);
    const cap = Number(momoCap);
    const nums = [d, m, fee, gas, wellness, staticDel, staticShop, momo, floor, cap];
    if (
      !nums.every((n) => Number.isFinite(n)) ||
      d < 0 ||
      d > 100 ||
      m < 0 ||
      m > 100 ||
      fee < 0 ||
      gas < 0 ||
      wellness < 0 ||
      staticDel < 0 ||
      staticShop < 0 ||
      momo < 0 ||
      floor < 0 ||
      cap < 0
    ) {
      toast.error("Enter valid percentages (0–100) and non-negative fees");
      return;
    }
    await updateSettings({
      ...settings,
      deliveryFeePercentage: d,
      mobileMoneyFeeSharePercentage: m,
      defaultDeliveryFee: fee,
      gasDeliveryFeeGhs: gas,
      wellnessDeliveryFeeGhs: wellness,
      staticDeliveryFeeGhs: staticDel,
      staticShoppingFeeGhs: staticShop,
      momoFeePct: momo,
      momoFeeFloorGhs: floor,
      momoFeeCapGhs: cap,
    });
    toast.success("Fees & payout rates saved");
  };

  return (
    <div className="space-y-8">
      <section className="rounded-[4px] border border-ago-line bg-white px-4 py-4">
        <p className="kicker">How rider pay is calculated</p>
        <h2 className="mt-1 font-heading text-xl font-semibold">Payout formula</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-ago-ink/75">
          <li>
            <strong>Shop / send-a-rider / gas / wellness:</strong> rider gets{" "}
            <strong>{deliveryPct}%</strong> of the delivery fee. Tips are{" "}
            <strong>100%</strong> to the rider.
          </li>
          <li>
            <strong>MoMo runs:</strong> rider gets <strong>{mmPct}%</strong> of the MoMo{" "}
            <em>service fee</em> (not the transfer amount). Float for those runs is managed on the
            MoMo tab.
          </li>
          <li>
            <strong>Shops:</strong> keep 100% of item sales (no commission). Ago’s shop revenue is
            the weekly platform fee (Shops tab).
          </li>
        </ul>
      </section>

      <section className="rounded-[4px] border border-ago-green/40 bg-white px-4 py-4">
        <h3 className="font-heading text-lg font-semibold">Change percentages</h3>
        <p className="mt-1 text-sm text-ago-ink/65">
          These update Mongo Settings and feed Monday rider payouts, rider “Today’s earnings”,
          and the customer-facing delivery fee on shop lists / checkout (same-area).
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <label className="block text-sm">
            Rider % of delivery fee
            <input
              type="number"
              min={0}
              max={100}
              className="mt-1 w-full rounded-[4px] border border-ago-line px-3 py-2 tabular-nums"
              value={deliveryPct}
              onChange={(e) => setDeliveryPct(e.target.value)}
            />
          </label>
          <label className="block text-sm">
            Rider % of MoMo fee
            <input
              type="number"
              min={0}
              max={100}
              className="mt-1 w-full rounded-[4px] border border-ago-line px-3 py-2 tabular-nums"
              value={mmPct}
              onChange={(e) => setMmPct(e.target.value)}
            />
          </label>
          <label className="block text-sm">
            Default delivery fee (₵)
            <input
              type="number"
              min={0}
              className="mt-1 w-full rounded-[4px] border border-ago-line px-3 py-2 tabular-nums"
              value={baseFee}
              onChange={(e) => setBaseFee(e.target.value)}
            />
          </label>
        </div>
        <button
          type="button"
          className="mt-4 h-11 border border-ago-green px-4 font-heading font-semibold text-ago-green-deep disabled:opacity-50"
          disabled={!settings}
          onClick={() => void saveRates()}
        >
          Save payout rates
        </button>
      </section>

      <section className="rounded-[4px] border border-ago-line bg-white px-4 py-4">
        <h3 className="font-heading text-lg font-semibold">Service delivery & MoMo fees</h3>
        <p className="mt-1 text-sm text-ago-ink/65">
          Customer-facing fees for gas fill, wellness, send-a-rider (static), and the MoMo service
          fee charged on cash-out runs (percent of amount, with floor and cap).
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block text-sm">
            Gas delivery (₵)
            <input
              type="number"
              min={0}
              className="mt-1 w-full rounded-[4px] border border-ago-line px-3 py-2 tabular-nums"
              value={gasFee}
              onChange={(e) => setGasFee(e.target.value)}
            />
          </label>
          <label className="block text-sm">
            Wellness delivery (₵)
            <input
              type="number"
              min={0}
              className="mt-1 w-full rounded-[4px] border border-ago-line px-3 py-2 tabular-nums"
              value={wellnessFee}
              onChange={(e) => setWellnessFee(e.target.value)}
            />
          </label>
          <label className="block text-sm">
            Static delivery (₵)
            <input
              type="number"
              min={0}
              className="mt-1 w-full rounded-[4px] border border-ago-line px-3 py-2 tabular-nums"
              value={staticFee}
              onChange={(e) => setStaticFee(e.target.value)}
            />
          </label>
          <label className="block text-sm">
            Static shopping fee (₵)
            <input
              type="number"
              min={0}
              className="mt-1 w-full rounded-[4px] border border-ago-line px-3 py-2 tabular-nums"
              value={staticShopFee}
              onChange={(e) => setStaticShopFee(e.target.value)}
            />
          </label>
          <label className="block text-sm">
            MoMo fee %
            <input
              type="number"
              min={0}
              className="mt-1 w-full rounded-[4px] border border-ago-line px-3 py-2 tabular-nums"
              value={momoPct}
              onChange={(e) => setMomoPct(e.target.value)}
            />
          </label>
          <label className="block text-sm">
            MoMo fee floor (₵)
            <input
              type="number"
              min={0}
              className="mt-1 w-full rounded-[4px] border border-ago-line px-3 py-2 tabular-nums"
              value={momoFloor}
              onChange={(e) => setMomoFloor(e.target.value)}
            />
          </label>
          <label className="block text-sm">
            MoMo fee cap (₵)
            <input
              type="number"
              min={0}
              className="mt-1 w-full rounded-[4px] border border-ago-line px-3 py-2 tabular-nums"
              value={momoCap}
              onChange={(e) => setMomoCap(e.target.value)}
            />
          </label>
        </div>
        <button
          type="button"
          className="mt-4 h-11 border border-ago-green px-4 font-heading font-semibold text-ago-green-deep disabled:opacity-50"
          disabled={!settings}
          onClick={() => void saveRates()}
        >
          Save service fees
        </button>
      </section>

      <CrossAreaFeesPanel />

      <section>
        <p className="kicker">Screen 39</p>
        <h2 className="font-heading text-xl font-semibold">Monday payouts</h2>
        <p className="mt-1 text-sm text-ago-ink/70">
          Live rates: rider {deliveryPct}% of delivery · MoMo fee {mmPct}% · shop keep 100% ·
          weekly shop fee ₵{rates?.weeklyShopFeeGhs ?? 50} · base ₵{baseFee}
        </p>
        <button
          type="button"
          disabled={isLoading}
          className="mt-4 h-11 border border-ago-green px-4 font-heading font-semibold text-ago-green-deep"
          onClick={() =>
            void approveMonday().then((r: any) =>
              toast.success(`Marked ${r.ridersMarked} riders, ${r.shopsMarked} shops`)
            )
          }
        >
          Approve all unpaid this week
        </button>
      </section>

      <section>
        <h3 className="font-heading text-lg font-semibold">Riders</h3>
        <ul className="mt-2 divide-y divide-ago-line border-t border-ago-line text-sm">
          {riders.map((p: any) => (
            <li key={p._id} className="flex items-center justify-between py-3">
              <span>
                {(p.deliveryPersonnel as any)?.name || "Rider"} · ₵
                {Number(p.amountDue || 0).toFixed(2)}
              </span>
              <button
                type="button"
                className="text-xs text-ago-green-deep"
                onClick={() => void toggleRider(p._id)}
              >
                {p.isPaid ? "Paid" : "Mark paid"}
              </button>
            </li>
          ))}
          {!riders.length && <li className="py-6 text-ago-ink/50">No rider payouts this week.</li>}
        </ul>
      </section>

      <section>
        <h3 className="font-heading text-lg font-semibold">Shops (item totals to send)</h3>
        <ul className="mt-2 divide-y divide-ago-line border-t border-ago-line text-sm">
          {shops.map((p: any) => (
            <li key={p._id} className="flex items-center justify-between py-3">
              <span>
                {(p.restaurant as any)?.restaurantName || "Shop"} · ₵
                {Number(p.amountDue || 0).toFixed(2)}
                <span className="text-ago-ink/50"> ({p.ordersCount ?? 0} orders)</span>
              </span>
              <button
                type="button"
                className="text-xs text-ago-green-deep"
                onClick={() => void toggleShop({ payoutId: p._id })}
              >
                {p.isPaid ? "Paid" : "Mark paid"}
              </button>
            </li>
          ))}
          {!shops.length && <li className="py-6 text-ago-ink/50">No shop payouts this week.</li>}
        </ul>
      </section>
    </div>
  );
};

const HandlersTab = () => {
  const { data: handlers } = useGetAllHandlers();
  const { data: apps } = useRiderApplications();
  const { data: money, refetch: refetchMoney, isFetching } = useAdminHandlerMoney();
  const { data: unassigned } = useGetUnassignedPersonnel();
  const { mutateAsync: patchStatus } = usePatchRiderOnboarding();
  const { mutateAsync: createHandler } = useCreateHandler();
  const { mutateAsync: clearRemit } = useAdminClearRemittance();
  const { mutateAsync: assignToHandler } = useAssignPersonnelToHandler();
  const [openHandler, setOpenHandler] = useState<string | null>(null);
  const [linkPick, setLinkPick] = useState<Record<string, string>>({});
  const [form, setForm] = useState({
    name: "",
    email: "",
    phoneNumber: "",
    areaName: "",
    streetName: "",
    houseNumber: "1",
    password: "",
  });

  const summary = money?.summary;
  const moneyRows = money?.handlers || [];
  const handlerOptions = (handlers || []).map((h: any) => ({
    id: h._id,
    name: h.name,
  }));

  return (
    <div className="space-y-8">
      <section>
        <p className="kicker">Money</p>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-heading text-xl font-semibold">Handler rollup</h2>
            <p className="mt-1 text-sm text-ago-ink/60">
              Today&apos;s remittance ({money?.dateKey || "—"}) + this week&apos;s rider pay under
              each handler. Variances stay visible until you clear them.
            </p>
          </div>
          <button
            type="button"
            className="h-9 border border-ago-line px-3 text-sm"
            disabled={isFetching}
            onClick={() => void refetchMoney()}
          >
            Refresh
          </button>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 border border-ago-line p-3 text-sm sm:grid-cols-4">
          <div>
            <p className="text-ago-ink/50">Expected remit</p>
            <p className="font-heading text-lg tabular-nums">
              ₵{Number(summary?.expectedRemitGhs || 0).toFixed(2)}
            </p>
          </div>
          <div>
            <p className="text-ago-ink/50">Declared</p>
            <p className="font-heading text-lg tabular-nums">
              ₵{Number(summary?.declaredRemitGhs || 0).toFixed(2)}
            </p>
          </div>
          <div>
            <p className="text-ago-ink/50">Open variances</p>
            <p className="font-heading text-lg tabular-nums text-ago-red-deep">
              {summary?.openVariances ?? 0}
            </p>
          </div>
          <div>
            <p className="text-ago-ink/50">Week rider due</p>
            <p className="font-heading text-lg tabular-nums">
              ₵{Number(summary?.weekDueGhs || 0).toFixed(2)}
            </p>
          </div>
        </div>

        <ul className="mt-4 divide-y divide-ago-line border border-ago-line">
          {moneyRows.map((row: any) => {
            const h = row.handler;
            const open = openHandler === h._id;
            return (
              <li key={h._id} className="px-4 py-3 text-sm">
                <button
                  type="button"
                  className="flex w-full flex-wrap items-baseline justify-between gap-2 text-left"
                  onClick={() => setOpenHandler(open ? null : h._id)}
                >
                  <span className="font-heading font-semibold">
                    {h.name} · {h.areaName || "—"}
                  </span>
                  <span className="tabular-nums text-ago-ink/60">
                    {row.riderCount} riders · remit ₵
                    {Number(row.expectedRemitGhs || 0).toFixed(2)} · week ₵
                    {Number(row.weekDueGhs || 0).toFixed(2)}
                    {row.openVariances ? ` · ${row.openVariances} var` : ""}
                    {row.disputed ? ` · ${row.disputed} disputed` : ""}
                  </span>
                </button>
                {open && (
                  <div className="mt-3 space-y-2 border-t border-ago-line pt-3">
                    {(row.remittances || []).map((r: any) => {
                      const riderName =
                        typeof r.riderId === "object" && r.riderId?.name
                          ? r.riderId.name
                          : "Rider";
                      return (
                        <div
                          key={r._id}
                          className="flex flex-wrap items-center justify-between gap-2"
                        >
                          <div>
                            <p className="font-heading font-semibold">{riderName}</p>
                            <p className="text-xs tabular-nums text-ago-ink/60">
                              {String(r.status).replace(/_/g, " ")} · expected ₵
                              {Number(r.expectedRemitGhs || 0).toFixed(2)} · declared{" "}
                              {r.declaredRemitGhs == null
                                ? "—"
                                : `₵${Number(r.declaredRemitGhs).toFixed(2)}`}
                              {r.declaredRemitGhs != null &&
                                Math.abs(Number(r.varianceGhs || 0)) >= 0.01 && (
                                  <span className="text-ago-red-deep">
                                    {" "}
                                    · var ₵{Number(r.varianceGhs).toFixed(2)}
                                  </span>
                                )}
                            </p>
                          </div>
                          {r.status !== "admin_cleared" &&
                            ["submitted", "handler_confirmed", "disputed"].includes(
                              r.status
                            ) && (
                              <button
                                type="button"
                                className="border border-ago-green px-2 py-1 text-xs text-ago-green-deep"
                                onClick={() =>
                                  void clearRemit(r._id).then(() => refetchMoney())
                                }
                              >
                                Clear
                              </button>
                            )}
                        </div>
                      );
                    })}
                    {!row.remittances?.length && (
                      <p className="text-ago-ink/50">No remittances today for this team.</p>
                    )}
                  </div>
                )}
              </li>
            );
          })}
          {!moneyRows.length && (
            <li className="px-4 py-6 text-ago-ink/50">No handlers yet.</li>
          )}
        </ul>
      </section>

      <section>
        <p className="kicker">Screen 40</p>
        <h2 className="font-heading text-xl font-semibold">Rider applications</h2>
        <ul className="mt-3 divide-y divide-ago-line border-t border-ago-line text-sm">
          {(apps?.applications || []).map((a: any) => (
            <li key={a._id} className="flex flex-wrap items-center gap-2 py-3">
              <div className="min-w-0 flex-1">
                <p className="font-heading font-semibold">{a.name}</p>
                <p className="text-xs text-ago-ink/60">
                  {a.onboardingStatus} · {a.zone || a.areaName}
                </p>
              </div>
              <button
                type="button"
                className="border border-ago-green px-2 py-1 text-xs text-ago-green-deep"
                onClick={() =>
                  void patchStatus({ userId: a._id, onboardingStatus: "approved" })
                }
              >
                Approve
              </button>
              <button
                type="button"
                className="border border-ago-line px-2 py-1 text-xs"
                onClick={() =>
                  void patchStatus({ userId: a._id, onboardingStatus: "active" })
                }
              >
                Activate
              </button>
            </li>
          ))}
          {!apps?.applications?.length && (
            <li className="py-6 text-ago-ink/50">No applications in review.</li>
          )}
        </ul>
      </section>

      <section>
        <h2 className="font-heading text-lg font-semibold">Unassigned riders</h2>
        <ul className="mt-2 divide-y divide-ago-line border-t border-ago-line text-sm">
          {(unassigned || []).map((r: any) => (
            <li key={r._id} className="flex flex-wrap items-center gap-2 py-3">
              <div className="min-w-0 flex-1">
                <p className="font-heading font-semibold">{r.name}</p>
                <p className="text-xs text-ago-ink/60">{r.phoneNumber || r.areaName}</p>
              </div>
              <select
                className="border border-ago-line px-2 py-1"
                value={linkPick[r._id] || ""}
                onChange={(e) =>
                  setLinkPick((p) => ({ ...p, [r._id]: e.target.value }))
                }
              >
                <option value="">Handler…</option>
                {handlerOptions.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="border border-ago-green px-2 py-1 text-xs text-ago-green-deep"
                disabled={!linkPick[r._id]}
                onClick={() =>
                  void assignToHandler({
                    personnelId: r._id,
                    handlerId: linkPick[r._id],
                  }).then(() => {
                    void refetchMoney();
                    toast.success("Linked");
                  })
                }
              >
                Link
              </button>
            </li>
          ))}
          {!unassigned?.length && (
            <li className="py-6 text-ago-ink/50">All riders have a handler.</li>
          )}
        </ul>
      </section>

      <section>
        <h2 className="font-heading text-lg font-semibold">Handlers</h2>
        <ul className="mt-2 divide-y divide-ago-line border-t border-ago-line text-sm">
          {(handlers || []).map((h: any) => (
            <li key={h._id} className="py-3">
              {h.name} · {h.areaName} · {h.deliveryPersonnelCount ?? 0} riders
            </li>
          ))}
        </ul>
        <div className="mt-4 space-y-2 border border-ago-line bg-white p-3">
          <p className="font-heading text-sm font-semibold">Create handler</p>
          {(["name", "email", "phoneNumber", "areaName", "password"] as const).map((k) => (
            <input
              key={k}
              type={k === "password" ? "password" : "text"}
              placeholder={k}
              className="w-full border border-ago-line px-3 py-2 text-sm"
              value={form[k]}
              onChange={(e) => setForm((f) => ({ ...f, [k]: e.target.value }))}
            />
          ))}
          <button
            type="button"
            className="w-full border border-ago-green py-2 font-heading text-ago-green-deep"
            onClick={() =>
              void createHandler(form).then(() => {
                toast.success("Handler created");
                void refetchMoney();
              })
            }
          >
            Create
          </button>
        </div>
      </section>
    </div>
  );
};

export default SuperAdminDashboard;
