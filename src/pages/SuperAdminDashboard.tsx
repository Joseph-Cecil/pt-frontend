import { useEffect, useMemo, useRef, useState } from "react";
import { Navigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { useQueryClient } from "react-query";
import { useAuth } from "@/auth/AuthProvider";
import { revealSection } from "@/lib/scroll";
import { cn } from "@/lib/utils";
import { PAGE_FRAME } from "@/components/layout/PageContainer";
import { ChevronDown } from "lucide-react";
import { Disclosure, StatStrip, StatusBadge, StaffSkeleton, EmptyState, useShowMore } from "@/components/staff/StaffUi";
import ResponsiveTable from "@/components/staff/ResponsiveTable";
import { staffBtn, staffField, staffHeading, staffInput } from "@/components/staff/staffStyles";
import { ScrollTabs } from "@/components/staff/StaffNav";
import { BottomSheet, useConfirm } from "@/components/staff/StaffOverlays";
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
import ReviewsTab from "@/components/admin/ReviewsTab";
import PricingTab from "@/components/admin/PricingTab";
import PromosTab from "@/components/admin/PromosTab";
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
  | "pricing"
  | "promos"
  | "whatsapp"
  | "momo"
  | "payouts"
  | "handlers"
  | "reviews";

const TABS: { id: Tab; label: string }[] = [
  { id: "orders", label: "Orders" },
  { id: "shops", label: "Shops" },
  { id: "static", label: "Static" },
  { id: "services", label: "Services" },
  { id: "bins", label: "Bins" },
  { id: "products", label: "Products" },
  { id: "marketing", label: "Marketing" },
  { id: "reviews", label: "Reviews" },
  { id: "analytics", label: "Analytics" },
  { id: "finance", label: "Finance" },
  { id: "pricing", label: "Pricing" },
  { id: "promos", label: "Promos" },
  { id: "whatsapp", label: "WhatsApp" },
  { id: "momo", label: "MoMo" },
  { id: "payouts", label: "Payouts" },
  { id: "handlers", label: "Handlers" },
];

/** Phone grouping of the 14 sections, so the switcher reads like a menu. */
const TAB_GROUPS: { label: string; tabs: Tab[] }[] = [
  { label: "Operations", tabs: ["orders", "static", "services", "bins"] },
  { label: "Catalogue", tabs: ["shops", "products", "marketing", "reviews"] },
  { label: "Money", tabs: ["finance", "pricing", "promos", "payouts", "momo"] },
  { label: "Team", tabs: ["handlers", "whatsapp"] },
  { label: "Insights", tabs: ["analytics"] },
];

const tabLabel = (id: Tab) => TABS.find((t) => t.id === id)?.label ?? id;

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
  const [pickerOpen, setPickerOpen] = useState(false);
  const currentGroup = TAB_GROUPS.find((g) => g.tabs.includes(tab)) ?? TAB_GROUPS[0];
  const currentTab = TABS.find((t) => t.id === tab) ?? TABS[0];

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
      <header className="border-b border-ago-ink bg-ago-ink pb-4 pt-3 text-white sm:py-6">
        <div className={PAGE_FRAME}>
          <span className="inline-block rounded-full bg-ago-sun px-2.5 py-0.5 text-xs font-bold uppercase tracking-[0.06em] text-ago-ink">
            Admin
          </span>
          <h1 className="mt-1.5 text-balance font-display text-[26px] font-extrabold leading-tight tracking-[-0.03em] sm:text-4xl">
            Ago ledger
          </h1>
          <p className="mt-0.5 text-sm text-ago-line">
            Week of{" "}
            {overview?.weekStart
              ? new Date(overview.weekStart).toLocaleDateString()
              : "—"}
          </p>
          <StatStrip
            stats={[
              { label: "Collected", value: `₵${(banner?.collectedGhs ?? 0).toFixed(0)}` },
              { label: "Pending", value: String(banner?.pending ?? 0) },
              { label: "Delivered", value: String(banner?.delivered ?? 0) },
              { label: "Delivery earn", value: `₵${(banner?.deliveryEarningsGhs ?? 0).toFixed(0)}` },
              { label: "Weekly shop fee", value: `₵${(overview?.rates?.weeklyShopFeeGhs ?? 50).toFixed(0)}` },
              { label: "Adverts", value: `₵${(banner?.advertRevenueGhs ?? 0).toFixed(0)}` },
            ]}
          />
        </div>
      </header>

      <div className={cn(PAGE_FRAME, "py-4")}>
        <nav ref={tabsRef} aria-label="Admin sections">
          {/* Phones: name the current section; all 13 live in a sheet. */}
          <div className="lg:hidden">
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              aria-haspopup="dialog"
              className="flex min-h-14 w-full items-center justify-between gap-3 rounded-[20px] border-2 border-ago-ink bg-white px-4 text-left active:scale-[0.99]"
            >
              <span className="min-w-0">
                <span className="block text-xs font-bold uppercase tracking-[0.06em] text-ago-muted">
                  {currentGroup.label}
                </span>
                <span className="block truncate font-display text-lg font-extrabold">{currentTab.label}</span>
              </span>
              <span className="inline-flex items-center gap-1 text-sm font-bold text-ago-green-deep">
                All sections
                <ChevronDown className="size-4" aria-hidden />
              </span>
            </button>
            {currentGroup.tabs.length > 1 && (
              <ScrollTabs
                className="mt-3"
                variant="pill"
                label={currentGroup.label}
                tabs={currentGroup.tabs.map((id) => ({ id, label: tabLabel(id) }))}
                active={tab}
                onChange={(id) => selectTab(id as Tab)}
              />
            )}
          </div>
          {/* Desktop: every section in one row; the active one stays in view. */}
          <ScrollTabs
            className="hidden lg:block"
            label="Admin sections"
            tabs={TABS}
            active={tab}
            onChange={(id) => selectTab(id as Tab)}
          />
        </nav>

        <BottomSheet open={pickerOpen} onClose={() => setPickerOpen(false)} title="Admin sections">
          <div className="space-y-4">
            {TAB_GROUPS.map((group) => (
              <section key={group.label}>
                <h3 className="text-xs font-bold uppercase tracking-[0.06em] text-ago-muted">{group.label}</h3>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {group.tabs.map((id) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        setPickerOpen(false);
                        selectTab(id);
                      }}
                      aria-current={id === tab ? "page" : undefined}
                      className={cn(
                        "min-h-12 rounded-xl px-3 text-left text-[15px] font-bold transition-colors",
                        id === tab ? "bg-ago-green text-white" : "bg-ago-sand text-ago-ink hover:bg-ago-green-tint"
                      )}
                    >
                      {tabLabel(id)}
                    </button>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </BottomSheet>

        <div className="py-6">
          {tab === "orders" && <OrdersTab />}
          {tab === "shops" && <ShopsTab />}
          {tab === "static" && <StaticTab />}
          {tab === "services" && <ServiceOrderManager />}
          {tab === "bins" && <BinsTab />}
          {tab === "products" && <ProductsTab />}
          {tab === "marketing" && <MarketingTab />}
          {tab === "reviews" && <ReviewsTab />}
          {tab === "analytics" && <AnalyticsTab overview={overview} />}
          {tab === "finance" && <FinanceTab />}
          {tab === "pricing" && <PricingTab />}
          {tab === "promos" && <PromosTab />}
          {tab === "whatsapp" && <WhatsAppTab />}
          {tab === "momo" && <MomoTab />}
          {tab === "payouts" && <PayoutsTab rates={overview?.rates} />}
          {tab === "handlers" && <HandlersTab />}
        </div>
      </div>
    </div>
  );
};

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
      {isLoading && <p className="mt-4 text-sm text-ago-muted">Loading…</p>}
      <ul className="mt-4 divide-y divide-ago-line border-t border-ago-line">
        {(orders || []).map((o: any) => (
          <li key={o._id} className="flex flex-wrap items-center gap-2 py-3 text-sm">
            <div className="min-w-0 flex-1">
              <p className="font-heading font-semibold">
                #{String(o._id).slice(-6)} · {o.restaurant?.restaurantName || "Shop"}
              </p>
              <p className="text-xs text-ago-muted">
                {o.status} · ₵{getOrderGrandTotal(o).toFixed(2)}
                {Boolean(o.awaitingPriceConfirmation) && !FINAL_ORDER_STATUSES.includes(o.status || "") && (
                  <span className="font-bold text-ago-sun-deep"> · custom items to price</span>
                )}
              </p>
            </div>
            {Boolean(o.awaitingPriceConfirmation) && !FINAL_ORDER_STATUSES.includes(o.status || "") && (
              <div className="w-full rounded-xl bg-ago-sun-tint px-3 py-2.5 text-[13px]">
                <p className="font-bold text-ago-ink">
                  Confirm the custom-item prices to unblock this order
                </p>
                <ul className="mt-1.5 space-y-2">
                  {(o.cartItems || []).map((i: any) =>
                    i.isCustom ? (
                      <li key={i.menuItemId} className="flex flex-wrap items-center gap-2">
                        <span className="min-w-0 flex-1">
                          {i.quantity}× {i.name}{" "}
                          <span className="text-ago-muted">(customer&rsquo;s estimate)</span>
                        </span>
                        <label className="flex items-center gap-1 font-bold text-ago-ink">
                          ₵
                          <input
                            type="number"
                            inputMode="decimal"
                            min="0"
                            step="0.01"
                            aria-label={`Price for ${i.name}`}
                            className="h-9 w-20 rounded-lg border border-ago-line bg-white px-2 text-[13px] tabular-nums"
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
                <p className="mt-2 text-ago-muted">
                  {o.user?.name || o.deliveryDetails?.name} · {o.deliveryDetails?.phoneNumber} ·{" "}
                  {[o.deliveryDetails?.houseNumber, o.deliveryDetails?.streetName, o.deliveryDetails?.areaName]
                    .filter(Boolean)
                    .join(", ")}
                </p>
                <button
                  type="button"
                  className={`${staffBtn.primary} mt-2 disabled:opacity-50`}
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
                  className="h-11 rounded-xl border border-ago-line bg-white px-3 text-base disabled:opacity-50"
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
  const { confirm, dialog } = useConfirm();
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
      <section className="rounded-[20px] border border-ago-line bg-white px-4 py-4">
        <p className="kicker">Revenue</p>
        <h2 className="font-heading text-xl font-semibold">Weekly shop fee</h2>
        <p className="mt-1 text-sm text-ago-muted">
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
              className="mt-1 h-12 w-full rounded-xl border border-ago-line bg-white px-3.5 text-base"
              value={feeDraft}
              onChange={(e) => setFeeDraft(e.target.value)}
            />
          </label>
          <button
            type="button"
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-ago-green px-4 text-sm font-bold text-white transition-[transform,background-color] hover:bg-ago-green-deep active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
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
        <p className="mt-2 text-xs text-ago-muted">
          Current: ₵{weeklyFee}/week. A change applies to this week’s unpaid charges and every
          week after; weeks already collected keep their amount. Track payments under Finance →
          Shop shelf fees.
        </p>
      </section>

      <section>
        <p className="kicker">New shops</p>
        <h2 className="font-heading text-xl font-semibold">Awaiting verify</h2>
        <p className="mt-1 text-sm text-ago-muted">
          Verify only for first-time review. Activate / deactivate is a separate admin action
          (e.g. weekly fee) — never automatic.
        </p>
        <ul className="mt-3 divide-y divide-ago-line border-t border-ago-line">
          {pending.map((s: any) => (
            <li key={s._id} className="flex items-center justify-between gap-3 py-3">
              <div>
                <p className="font-heading font-semibold">{s.restaurantName}</p>
                <p className="text-xs text-ago-muted">{s.areaName}</p>
              </div>
              <button
                type="button"
                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-ago-green px-4 text-sm font-bold text-white transition-[transform,background-color] hover:bg-ago-green-deep active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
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
            <li className="py-6 text-sm text-ago-muted">No shops waiting.</li>
          )}
        </ul>
      </section>
      <section>
        <h2 className="font-heading text-lg font-semibold">All shops</h2>
        <p className="mt-1 text-sm text-ago-muted">
          Use Activate / Deactivate yourself when a weekly fee is unpaid or paid — the system
          does not flip this automatically.
        </p>
        <ResponsiveTable
          className="mt-3"
          caption="Shops"
          pageSize={5}
          rows={shops || []}
          rowKey={(shop: any) => shop._id}
          columns={[
            { key: "name", header: "Shop", primary: true, cell: (shop: any) => shop.restaurantName },
            {
              key: "state",
              header: "State",
              cell: (shop: any) => (
                <span className="inline-flex flex-wrap justify-end gap-1.5">
                  <StatusBadge tone={shop.verified ? "on" : "off"}>{shop.verified ? "Verified" : "Unverified"}</StatusBadge>
                  <StatusBadge tone={shop.disabled ? "warn" : "on"}>{shop.disabled ? "Deactivated" : "Active"}</StatusBadge>
                </span>
              ),
            },
          ]}
          actions={(shop: any) =>
            shop.verified ? (
              <>
                <button
                  type="button"
                  className={shop.disabled ? staffBtn.primary : staffBtn.danger}
                  onClick={async () => {
                    if (
                      !shop.disabled &&
                      !(await confirm({
                        title: `Deactivate ${shop.restaurantName}?`,
                        body: "The shop disappears from search until you activate it again.",
                        confirmLabel: "Deactivate shop",
                        danger: true,
                      }))
                    )
                      return;
                    void disableShop({ restaurantId: shop._id, disabled: !shop.disabled }).then(() =>
                      toast.success(shop.disabled ? "Shop activated" : "Shop deactivated")
                    );
                  }}
                >
                  {shop.disabled ? "Activate" : "Deactivate"}
                </button>
                <button
                  type="button"
                  className={staffBtn.danger}
                  onClick={async () => {
                    if (
                      !(await confirm({
                        title: `Unverify ${shop.restaurantName}?`,
                        body: "It goes back to the pending list and stops showing to customers.",
                        confirmLabel: "Unverify shop",
                        danger: true,
                      }))
                    )
                      return;
                    void verifyShop({ restaurantId: shop._id, verified: false }).then(() => toast.success("Unverified"));
                  }}
                >
                  Unverify
                </button>
              </>
            ) : null
          }
        />
      </section>
      {dialog}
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
      <p className="mt-1 text-sm text-ago-muted">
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
              <span className="text-xs uppercase tracking-wide text-ago-muted">{o.status}</span>
            </div>

            <dl className="space-y-2 text-sm">
              <div>
                <dt className="text-xs uppercase tracking-wide text-ago-muted">Order / shopping list</dt>
                <dd className="mt-0.5 whitespace-pre-wrap text-ago-ink">
                  {o.staticOrder?.trim() || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-ago-muted">Buy from</dt>
                <dd className="mt-0.5 text-ago-ink">{o.location?.trim() || "Anywhere / not specified"}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-ago-muted">Deliver to</dt>
                <dd className="mt-0.5 text-ago-ink">{o.deliveryLocation?.trim() || "—"}</dd>
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-ago-muted">
                <span>
                  <span className="text-ago-muted">Customer · </span>
                  {o.name || "—"}
                </span>
                <span>
                  <span className="text-ago-muted">Phone · </span>
                  {o.phoneNumber || "—"}
                </span>
              </div>
              {o.additionalInfo?.trim() && (
                <div>
                  <dt className="text-xs uppercase tracking-wide text-ago-muted">Notes</dt>
                  <dd className="mt-0.5 text-ago-muted">{o.additionalInfo}</dd>
                </div>
              )}
            </dl>

            {o.voiceNoteUrl && (
              <div>
                <p className="mb-1 text-xs uppercase tracking-wide text-ago-muted">Voice note</p>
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
                      className="size-16 rounded-[20px] object-cover"
                    />
                  </a>
                ))}
              </div>
            )}

            <StaticOrderQuoteCell order={o} />
          </li>
        ))}
        {!isLoading && !list.length && (
          <li className="py-8 text-sm text-ago-muted">No static orders yet.</li>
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
    <p className="text-xs uppercase tracking-wide text-ago-muted">{title}</p>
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
        <p className="mt-1 text-sm text-ago-muted">
          Create and manage homepage carousel adverts (admin-owned, not shop-booked shelves).
        </p>
        <div className="mt-4">
          <BannerManager />
        </div>
      </section>

      <section>
        <h2 className="font-heading text-xl font-semibold">Paid shelf campaigns</h2>
        <p className="mt-1 text-sm text-ago-muted">
          Confirm MoMo payments, pause running shelves. Home banner switch below.
        </p>
        <button
          type="button"
          className="mt-4 inline-flex min-h-12 items-center justify-center gap-1.5 rounded-xl bg-ago-green px-5 text-[15px] font-bold text-white transition-[transform,background-color] hover:bg-ago-green-deep active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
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
                <p className="text-xs text-ago-muted">
                  {c.placement} · {c.paymentStatus} · {c.status} · ₵{c.priceGhs}
                  {c.paymentRef ? ` · ref ${c.paymentRef}` : ""}
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                {(c.paymentStatus === "pending_confirm" || c.paymentStatus === "unpaid") &&
                  c.paymentRef && (
                    <button
                      type="button"
                      className="inline-flex min-h-11 items-center text-sm font-bold text-ago-green-deep underline-offset-2 hover:underline"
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
                    className="inline-flex min-h-11 items-center text-sm font-bold text-ago-green-deep underline-offset-2 hover:underline"
                    onClick={() => void patchAd({ id: c._id, body: { status: "paused" } })}
                  >
                    Pause
                  </button>
                )}
                {c.paymentStatus === "paid" && c.status === "paused" && (
                  <button
                    type="button"
                    className="inline-flex min-h-11 items-center text-sm font-bold text-ago-green-deep underline-offset-2 hover:underline"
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
      <p className="mt-1 text-sm text-ago-muted">Paid/delivered week · by line, area, hour.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="border border-ago-line bg-white p-4">
          <p className="text-xs uppercase text-ago-muted">Shop line</p>
          <p className="mt-2 font-heading text-2xl tabular-nums">
            {a?.byLine?.shop?.orders ?? 0} orders
          </p>
          <p className="text-sm text-ago-muted">
            Weekly fee model · item sales ₵{(a?.byLine?.shop?.itemSalesGhs ?? 0).toFixed(0)}
          </p>
        </div>
        <div className="border border-ago-line bg-white p-4">
          <p className="text-xs uppercase text-ago-muted">Adverts</p>
          <p className="mt-2 font-heading text-2xl tabular-nums">
            ₵{(a?.byLine?.adverts?.revenueGhs ?? 0).toFixed(0)}
          </p>
          <p className="text-sm text-ago-muted">{a?.byLine?.adverts?.campaigns ?? 0} campaigns</p>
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
      <section className="rounded-[20px] border border-ago-line bg-white px-4 py-4">
        <p className="kicker">What this tab is</p>
        <h2 className="mt-1 font-heading text-xl font-semibold">MoMo float (cash for agents)</h2>
        <p className="mt-2 text-sm leading-relaxed text-ago-muted">
          This is <strong>not</strong> rider weekly pay. When customers ask Ago to do a MoMo
          deposit/withdrawal, the rider (agent) needs cash or MoMo balance on hand.{" "}
          <strong>Top up</strong> adds float so they can complete those runs. Low balance is
          highlighted in red.
        </p>
        <p className="mt-2 text-sm text-ago-muted">
          Rider <em>earnings</em> percentages (how much of the MoMo <em>fee</em> the rider keeps)
          are edited under the <strong>Payouts</strong> tab — not here.
        </p>
      </section>
      <AgentFloatPanel />
      <section>
        <h2 className="font-heading text-xl font-semibold">Recent MoMo runs</h2>
        <p className="mt-1 text-sm text-ago-muted">Customer MoMo requests riders have handled.</p>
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
            <li className="py-6 text-ago-muted">No MoMo runs yet.</li>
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
  const [binBookingFee, setBinBookingFee] = useState("");
  const [momoPct, setMomoPct] = useState("3");
  const [momoFloor, setMomoFloor] = useState("1");
  const [momoCap, setMomoCap] = useState("20");
  const [referralDiscountPct, setReferralDiscountPct] = useState("50");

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
    setBinBookingFee(
      settings?.binBookingFeeGhs != null ? String(settings.binBookingFeeGhs) : ""
    );
    if (settings?.momoFeePct != null) setMomoPct(String(settings.momoFeePct));
    if (settings?.momoFeeFloorGhs != null) setMomoFloor(String(settings.momoFeeFloorGhs));
    if (settings?.momoFeeCapGhs != null) setMomoCap(String(settings.momoFeeCapGhs));
    if (settings?.referralFirstOrderDeliveryDiscountPct != null) {
      setReferralDiscountPct(String(settings.referralFirstOrderDeliveryDiscountPct));
    }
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
    const binFeeTrimmed = binBookingFee.trim();
    const binFeeVal = binFeeTrimmed === "" ? null : Number(binFeeTrimmed);
    const momo = Number(momoPct);
    const floor = Number(momoFloor);
    const cap = Number(momoCap);
    const refDisc = Number(referralDiscountPct);
    const nums = [d, m, fee, gas, wellness, staticDel, staticShop, momo, floor, cap, refDisc];
    if (
      !nums.every((n) => Number.isFinite(n)) ||
      (binFeeVal !== null && (!Number.isFinite(binFeeVal) || binFeeVal < 0)) ||
      d < 0 ||
      d > 100 ||
      m < 0 ||
      m > 100 ||
      refDisc < 0 ||
      refDisc > 100 ||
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
      binBookingFeeGhs: binFeeVal,
      momoFeePct: momo,
      momoFeeFloorGhs: floor,
      momoFeeCapGhs: cap,
      referralFirstOrderDeliveryDiscountPct: refDisc,
    });
    toast.success("Fees & payout rates saved");
  };

  return (
    <div className="space-y-6">
      <section>
        <p className="kicker">This week</p>
        <h2 className="font-heading text-xl font-semibold">Monday payouts</h2>
        <p className="mt-1 text-sm text-ago-muted">
          Live rates: rider {deliveryPct}% of delivery · MoMo fee {mmPct}% · shop keep 100% ·
          weekly shop fee ₵{rates?.weeklyShopFeeGhs ?? 50} · base ₵{baseFee}
        </p>
        <button
          type="button"
          disabled={isLoading}
          className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-1.5 rounded-xl bg-ago-green px-5 text-[15px] sm:w-auto font-bold text-white transition-[transform,background-color] hover:bg-ago-green-deep active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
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
        <h3 className={staffHeading}>Riders</h3>
        <ResponsiveTable
          className="mt-3"
          caption="Rider payouts this week"
          pageSize={6}
          rows={riders}
          rowKey={(p: any) => p._id}
          empty="No rider payouts this week."
          columns={[
            { key: "rider", header: "Rider", primary: true, cell: (p: any) => (p.deliveryPersonnel as any)?.name || "Rider" },
            { key: "due", header: "Due", align: "right", amount: true, cell: (p: any) => `₵${Number(p.amountDue || 0).toFixed(2)}` },
            {
              key: "status",
              header: "Status",
              cell: (p: any) => <StatusBadge tone={p.isPaid ? "on" : "warn"}>{p.isPaid ? "Paid" : "Unpaid"}</StatusBadge>,
            },
          ]}
          actions={(p: any) => (
            <button
              type="button"
              className={p.isPaid ? staffBtn.secondary : staffBtn.primary}
              onClick={() => void toggleRider(p._id)}
            >
              {p.isPaid ? "Undo paid" : "Mark paid"}
            </button>
          )}
        />
      </section>

      <section>
        <h3 className={staffHeading}>Shops (item totals to send)</h3>
        <ResponsiveTable
          className="mt-3"
          caption="Shop payouts this week"
          pageSize={6}
          rows={shops}
          rowKey={(p: any) => p._id}
          empty="No shop payouts this week."
          columns={[
            { key: "shop", header: "Shop", primary: true, cell: (p: any) => (p.restaurant as any)?.restaurantName || "Shop" },
            { key: "orders", header: "Orders", align: "right", cell: (p: any) => p.ordersCount ?? 0 },
            { key: "due", header: "Due", align: "right", amount: true, cell: (p: any) => `₵${Number(p.amountDue || 0).toFixed(2)}` },
            {
              key: "status",
              header: "Status",
              cell: (p: any) => <StatusBadge tone={p.isPaid ? "on" : "warn"}>{p.isPaid ? "Paid" : "Unpaid"}</StatusBadge>,
            },
          ]}
          actions={(p: any) => (
            <button
              type="button"
              className={p.isPaid ? staffBtn.secondary : staffBtn.primary}
              onClick={() => void toggleShop({ payoutId: p._id })}
            >
              {p.isPaid ? "Undo paid" : "Mark paid"}
            </button>
          )}
        />
      </section>

      <div className="space-y-3">
        <h3 className={staffHeading}>Rates and fees</h3>
      <Disclosure summary="How rider pay is calculated">
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-ago-muted">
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
      </Disclosure>

      <Disclosure summary="Change percentages">
        <p className="mt-1 text-sm text-ago-muted">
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
              inputMode="decimal"
              className="mt-1 h-12 w-full rounded-xl border border-ago-line px-3.5 text-base tabular-nums"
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
              inputMode="decimal"
              className="mt-1 h-12 w-full rounded-xl border border-ago-line px-3.5 text-base tabular-nums"
              value={mmPct}
              onChange={(e) => setMmPct(e.target.value)}
            />
          </label>
          <label className="block text-sm">
            Default delivery fee (₵)
            <input
              type="number"
              min={0}
              inputMode="decimal"
              className="mt-1 h-12 w-full rounded-xl border border-ago-line px-3.5 text-base tabular-nums"
              value={baseFee}
              onChange={(e) => setBaseFee(e.target.value)}
            />
          </label>
          <label className="block text-sm">
            Referred friend 1st-order delivery off (%)
            <input
              type="number"
              min={0}
              max={100}
              inputMode="decimal"
              className="mt-1 h-12 w-full rounded-xl border border-ago-line px-3.5 text-base tabular-nums"
              value={referralDiscountPct}
              onChange={(e) => setReferralDiscountPct(e.target.value)}
            />
          </label>
        </div>
        <button
          type="button"
          className="mt-4 inline-flex min-h-12 items-center justify-center gap-1.5 rounded-xl bg-ago-green px-5 text-[15px] font-bold text-white transition-[transform,background-color] hover:bg-ago-green-deep active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
          disabled={!settings}
          onClick={() => void saveRates()}
        >
          Save payout rates
        </button>
      </Disclosure>

      <Disclosure summary="Service delivery & MoMo fees">
        <p className="mt-1 text-sm text-ago-muted">
          Customer-facing fees for gas fill, wellness, send-a-rider (static), and the MoMo service
          fee charged on cash-out runs (percent of amount, with floor and cap).
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block text-sm">
            Gas delivery (₵)
            <input
              type="number"
              min={0}
              inputMode="decimal"
              className="mt-1 h-12 w-full rounded-xl border border-ago-line px-3.5 text-base tabular-nums"
              value={gasFee}
              onChange={(e) => setGasFee(e.target.value)}
            />
          </label>
          <label className="block text-sm">
            Bin booking fee (₵)
            <input
              type="number"
              min={0}
              inputMode="decimal"
              placeholder="Auto (₵8–₵30)"
              className="mt-1 h-12 w-full rounded-xl border border-ago-line px-3.5 text-base tabular-nums"
              value={binBookingFee}
              onChange={(e) => setBinBookingFee(e.target.value)}
            />
            <span className="mt-1 block text-xs text-ago-muted">
              Flat price system-wide; leave blank for bag-tiered default.
            </span>
          </label>
          <label className="block text-sm">
            Wellness delivery (₵)
            <input
              type="number"
              min={0}
              inputMode="decimal"
              className="mt-1 h-12 w-full rounded-xl border border-ago-line px-3.5 text-base tabular-nums"
              value={wellnessFee}
              onChange={(e) => setWellnessFee(e.target.value)}
            />
          </label>
          <label className="block text-sm">
            Static delivery (₵)
            <input
              type="number"
              min={0}
              inputMode="decimal"
              className="mt-1 h-12 w-full rounded-xl border border-ago-line px-3.5 text-base tabular-nums"
              value={staticFee}
              onChange={(e) => setStaticFee(e.target.value)}
            />
          </label>
          <label className="block text-sm">
            Static shopping fee (₵)
            <input
              type="number"
              min={0}
              inputMode="decimal"
              className="mt-1 h-12 w-full rounded-xl border border-ago-line px-3.5 text-base tabular-nums"
              value={staticShopFee}
              onChange={(e) => setStaticShopFee(e.target.value)}
            />
          </label>
          <label className="block text-sm">
            MoMo fee %
            <input
              type="number"
              min={0}
              inputMode="decimal"
              className="mt-1 h-12 w-full rounded-xl border border-ago-line px-3.5 text-base tabular-nums"
              value={momoPct}
              onChange={(e) => setMomoPct(e.target.value)}
            />
          </label>
          <label className="block text-sm">
            MoMo fee floor (₵)
            <input
              type="number"
              min={0}
              inputMode="decimal"
              className="mt-1 h-12 w-full rounded-xl border border-ago-line px-3.5 text-base tabular-nums"
              value={momoFloor}
              onChange={(e) => setMomoFloor(e.target.value)}
            />
          </label>
          <label className="block text-sm">
            MoMo fee cap (₵)
            <input
              type="number"
              min={0}
              inputMode="decimal"
              className="mt-1 h-12 w-full rounded-xl border border-ago-line px-3.5 text-base tabular-nums"
              value={momoCap}
              onChange={(e) => setMomoCap(e.target.value)}
            />
          </label>
        </div>
        <button
          type="button"
          className="mt-4 inline-flex min-h-12 items-center justify-center gap-1.5 rounded-xl bg-ago-green px-5 text-[15px] font-bold text-white transition-[transform,background-color] hover:bg-ago-green-deep active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
          disabled={!settings}
          onClick={() => void saveRates()}
        >
          Save service fees
        </button>
      </Disclosure>

      {/* Gas cylinder sizes are edited in the Services tab, above Gas orders. */}

      <Disclosure summary="Cross-area delivery fees">
        <CrossAreaFeesPanel />
      </Disclosure>

      </div>
    </div>
  );
};

const HANDLER_FIELDS: {
  key: "name" | "email" | "phoneNumber" | "areaName" | "password";
  label: string;
  type: string;
  inputMode?: "email" | "tel" | "text";
  autoComplete?: string;
}[] = [
  { key: "name", label: "Full name", type: "text", autoComplete: "name" },
  { key: "email", label: "Email (staff login)", type: "email", inputMode: "email", autoComplete: "email" },
  { key: "phoneNumber", label: "Phone / WhatsApp", type: "tel", inputMode: "tel", autoComplete: "tel" },
  { key: "areaName", label: "Area", type: "text" },
  { key: "password", label: "Password", type: "password", autoComplete: "new-password" },
];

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
            <p className="mt-1 text-sm text-ago-muted">
              Today&apos;s remittance ({money?.dateKey || "—"}) + this week&apos;s rider pay under
              each handler. Variances stay visible until you clear them.
            </p>
          </div>
          <button
            type="button"
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-ago-sand px-4 text-sm font-bold text-ago-ink transition-[transform,background-color] hover:bg-ago-green-tint active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
            disabled={isFetching}
            onClick={() => void refetchMoney()}
          >
            Refresh
          </button>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 border border-ago-line p-3 text-sm sm:grid-cols-4">
          <div>
            <p className="text-ago-muted">Expected remit</p>
            <p className="font-heading text-lg tabular-nums">
              ₵{Number(summary?.expectedRemitGhs || 0).toFixed(2)}
            </p>
          </div>
          <div>
            <p className="text-ago-muted">Declared</p>
            <p className="font-heading text-lg tabular-nums">
              ₵{Number(summary?.declaredRemitGhs || 0).toFixed(2)}
            </p>
          </div>
          <div>
            <p className="text-ago-muted">Open variances</p>
            <p className="font-heading text-lg tabular-nums text-ago-red-deep">
              {summary?.openVariances ?? 0}
            </p>
          </div>
          <div>
            <p className="text-ago-muted">Week rider due</p>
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
                  className="flex min-h-11 w-full flex-wrap items-baseline justify-between gap-2 text-left"
                  onClick={() => setOpenHandler(open ? null : h._id)}
                >
                  <span className="font-heading font-semibold">
                    {h.name} · {h.areaName || "—"}
                  </span>
                  <span className="tabular-nums text-ago-muted">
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
                            <p className="text-xs tabular-nums text-ago-muted">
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
                                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-ago-green px-4 text-sm font-bold text-white transition-[transform,background-color] hover:bg-ago-green-deep active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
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
                      <p className="text-ago-muted">No remittances today for this team.</p>
                    )}
                  </div>
                )}
              </li>
            );
          })}
          {!moneyRows.length && (
            <li className="px-4 py-6 text-ago-muted">No handlers yet.</li>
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
                <p className="text-xs text-ago-muted">
                  {a.onboardingStatus} · {a.zone || a.areaName}
                </p>
              </div>
              <button
                type="button"
                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-ago-green px-4 text-sm font-bold text-white transition-[transform,background-color] hover:bg-ago-green-deep active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
                onClick={() =>
                  void patchStatus({ userId: a._id, onboardingStatus: "approved" })
                }
              >
                Approve
              </button>
              <button
                type="button"
                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-ago-sand px-4 text-sm font-bold text-ago-ink transition-[transform,background-color] hover:bg-ago-green-tint active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
                onClick={() =>
                  void patchStatus({ userId: a._id, onboardingStatus: "active" })
                }
              >
                Activate
              </button>
            </li>
          ))}
          {!apps?.applications?.length && (
            <li className="py-6 text-ago-muted">No applications in review.</li>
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
                <p className="text-xs text-ago-muted">{r.phoneNumber || r.areaName}</p>
              </div>
              <select
                className="h-11 rounded-xl border border-ago-line bg-white px-3 text-base"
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
                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-ago-green px-4 text-sm font-bold text-white transition-[transform,background-color] hover:bg-ago-green-deep active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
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
            <li className="py-6 text-ago-muted">All riders have a handler.</li>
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
        <div className="mt-4 space-y-3 rounded-[20px] border border-ago-line bg-white p-4">
          <p className={staffHeading}>Create handler</p>
          {HANDLER_FIELDS.map(({ key, label, type, inputMode, autoComplete }) => (
            <label key={key} className={staffField}>
              {label}
              <input
                type={type}
                inputMode={inputMode}
                autoComplete={autoComplete}
                className={staffInput}
                value={form[key]}
                onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
              />
            </label>
          ))}
          <button
            type="button"
            className="w-full inline-flex min-h-12 items-center justify-center gap-1.5 rounded-xl bg-ago-green px-5 text-[15px] font-bold text-white transition-[transform,background-color] hover:bg-ago-green-deep active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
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
