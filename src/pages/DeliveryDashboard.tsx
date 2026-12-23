import { useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "@/auth/AuthProvider";
import {
  useAssignOrder,
  useAvailableJobs,
  useClaimServiceOrder,
  useRiderInbox,
  useRiderMe,
  useSetOnline,
  useTodayEarnings,
  useMyRemittance,
  useSubmitRemittance,
  useUpdateDeliveryOrderStatus,
  useUpdateServiceStatus,
} from "@/api/DeliveryApi";
import { useConfirmCustomItemPrices } from "@/api/MyRestaurantApi";
import { StaffTabs } from "@/components/staff/StaffShell";
import { apiFetch } from "@/api/apiFetch";
import BinCollectorPanel from "@/components/delivery/BinCollectorPanel";
import { cn } from "@/lib/utils";
import { PAGE_FRAME } from "@/components/layout/PageContainer";

const DONE = new Set(["delivered", "paid", "cancelled", "rejected"]);

type Tab = "home" | "offers" | "earnings" | "activity" | "bins";

const money = (n?: number) =>
  n == null || Number.isNaN(n) ? "—" : `₵${Number(n).toFixed(2)}`;

async function pickUpShopOrder(
  update: (args: { orderId: string; status: string }) => Promise<unknown>,
  orderId: string,
  status: string
) {
  let cur = status;
  if (["pending", "placed", "received", "preparing", "readyForPickup"].includes(cur)) {
    await update({ orderId, status: "seen" });
    cur = "seen";
  }
  if (cur === "seen" || cur === "inProgress") {
    await update({ orderId, status: "outForDelivery" });
    cur = "outForDelivery";
  }
  if (cur !== "outForDelivery" && cur !== "paid") {
    throw new Error(`Cannot pick up from status “${status}”`);
  }
}

async function deliverShopOrder(
  update: (args: { orderId: string; status: string; paidAmount?: number }) => Promise<unknown>,
  orderId: string,
  status: string,
  grandTotal?: number
) {
  let cur = status;
  if (cur === "outForDelivery") {
    await update({
      orderId,
      status: "paid",
      paidAmount: typeof grandTotal === "number" ? grandTotal : undefined,
    });
    cur = "paid";
  }
  if (cur === "paid") {
    await update({ orderId, status: "delivered" });
    return;
  }
  throw new Error(
    cur === "pending" || cur === "seen" || cur === "inProgress" || cur === "readyForPickup"
      ? "Pick up the order first, then mark delivered"
      : `Cannot deliver from status “${status}”`
  );
}

function isActiveInboxStatus(status: string) {
  return !DONE.has(status);
}

const JobDetails = ({ job }: { job: any }) => {
  const items = job.items || [];
  const delivery = job.delivery || {};
  const pricing = job.pricing || {};
  const shop = job.shop;

  return (
    <div className="mt-4 space-y-3 text-sm">
      {shop && (shop.name || shop.location) && (
        <div className="rounded-[4px] border border-ago-line bg-white/60 px-3 py-3">
          <p className="text-[10px] uppercase tracking-[0.14em] text-ago-ink/45">Pickup</p>
          <p className="mt-1 font-heading font-semibold">{shop.name || "Location"}</p>
          {(shop.location || shop.area) && (
            <p className="mt-0.5 text-ago-ink/70">
              {[shop.location, shop.area].filter(Boolean).join(" · ")}
            </p>
          )}
          {shop.phone && (
            <a href={`tel:${shop.phone}`} className="mt-1 inline-block text-ago-green-deep no-underline">
              Call shop {shop.phone}
            </a>
          )}
        </div>
      )}

      {items.length > 0 && (
        <div className="rounded-[4px] border border-ago-line bg-white/60 px-3 py-3">
          <p className="text-[10px] uppercase tracking-[0.14em] text-ago-ink/45">
            {job.kind === "static" ? "What to buy" : job.redacted ? "Package" : "Items"}
          </p>
          <ul className="mt-2 divide-y divide-ago-line">
            {items.map((it: any, i: number) => (
              <li key={`${it.name}-${i}`} className="flex justify-between gap-3 py-2">
                <div className="min-w-0">
                  <p className="font-heading font-semibold">
                    {it.quantity > 1 ? `${it.quantity}× ` : ""}
                    {it.name}
                  </p>
                  {it.note && <p className="text-xs text-ago-ink/55">{it.note}</p>}
                </div>
                {it.price != null && (
                  <span className="shrink-0 tabular-nums text-ago-ink/70">{money(it.price)}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {(delivery.address || delivery.phone || delivery.name) && (
        <div className="rounded-[4px] border border-ago-line bg-white/60 px-3 py-3">
          <p className="text-[10px] uppercase tracking-[0.14em] text-ago-ink/45">Deliver to</p>
          {delivery.name && <p className="mt-1 font-heading font-semibold">{delivery.name}</p>}
          {delivery.address && <p className="mt-0.5 text-ago-ink/70">{delivery.address}</p>}
          {(delivery.street || delivery.house) && !delivery.address && (
            <p className="mt-0.5 text-ago-ink/70">
              {[delivery.house, delivery.street, delivery.area].filter(Boolean).join(", ")}
            </p>
          )}
          {delivery.notes && <p className="mt-1 text-xs text-ago-ink/55">{delivery.notes}</p>}
          {delivery.phone && (
            <a
              href={`tel:${delivery.phone}`}
              className="mt-2 inline-block text-ago-green-deep no-underline"
            >
              Call customer {delivery.phone}
            </a>
          )}
        </div>
      )}

      {(pricing.grandTotalGhs != null ||
        pricing.quoteTotalGhs != null ||
        pricing.itemsGhs != null) && (
        <div className="rounded-[4px] border border-ago-line bg-white/60 px-3 py-3">
          <p className="text-[10px] uppercase tracking-[0.14em] text-ago-ink/45">Collect from customer</p>
          <dl className="mt-2 space-y-1 tabular-nums">
            {pricing.itemsGhs != null && (
              <div className="flex justify-between gap-2">
                <dt className="text-ago-ink/60">Items</dt>
                <dd>{money(pricing.itemsGhs)}</dd>
              </div>
            )}
            {pricing.deliveryFeeGhs != null && pricing.deliveryFeeGhs > 0 && (
              <div className="flex justify-between gap-2">
                <dt className="text-ago-ink/60">Delivery fee</dt>
                <dd>{money(pricing.deliveryFeeGhs)}</dd>
              </div>
            )}
            {pricing.tipGhs != null && pricing.tipGhs > 0 && (
              <div className="flex justify-between gap-2">
                <dt className="text-ago-ink/60">Tip</dt>
                <dd>{money(pricing.tipGhs)}</dd>
              </div>
            )}
            <div className="flex justify-between gap-2 border-t border-ago-line pt-2 font-heading font-semibold">
              <dt>Total</dt>
              <dd>{money(pricing.grandTotalGhs ?? pricing.quoteTotalGhs ?? job.amountGhs)}</dd>
            </div>
          </dl>
        </div>
      )}

      {job.voiceNoteUrl && (
        <div className="rounded-[4px] border border-ago-line bg-white/60 px-3 py-3">
          <p className="text-[10px] uppercase tracking-[0.14em] text-ago-green-deep">
            Customer voice note
          </p>
          <audio src={job.voiceNoteUrl} controls preload="metadata" className="mt-2 w-full" />
        </div>
      )}
    </div>
  );
};

/** Rider-side confirmation of customer-described item prices (at the counter). */
const CustomPriceConfirmPanel = ({
  job,
  drafts,
  confirming,
  onDraft,
  onConfirm,
}: {
  job: any;
  drafts: Record<string, string>;
  confirming: boolean;
  onDraft: (menuItemId: string, value: string) => void;
  onConfirm: (job: any) => void;
}) => {
  if (!job || job.kind !== "shop" || !job.awaitingPriceConfirmation) return null;
  const customItems = (job.items || []).filter((i: any) => i.isCustom && i.menuItemId);
  if (!customItems.length) return null;
  return (
    <div className="mt-3 border border-ago-line bg-ago-sun-tint px-3 py-3">
      <p className="font-heading font-semibold text-ago-ink">Confirm custom item prices</p>
      <p className="mt-0.5 text-sm text-ago-ink/60">
        Ask the shop for the real price of each custom item, set it here, then confirm — the
        customer is told the new total. Do this before you pick up.
      </p>
      <ul className="mt-2 space-y-2">
        {customItems.map((i: any) => (
          <li key={i.menuItemId} className="flex items-center gap-2">
            <span className="min-w-0 flex-1 text-sm font-semibold">
              {i.quantity}× {i.name}
            </span>
            <label className="flex items-center gap-1 text-sm font-bold">
              ₵
              <input
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                aria-label={`Price for ${i.name}`}
                className="h-11 w-24 border border-ago-line bg-white px-2 tabular-nums"
                value={drafts[i.menuItemId] ?? i.price}
                onChange={(e) => onDraft(i.menuItemId, e.target.value)}
              />
            </label>
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="mt-3 h-12 w-full bg-ago-green font-heading font-semibold text-white disabled:opacity-50"
        disabled={confirming}
        onClick={() => onConfirm(job)}
      >
        {confirming ? "Confirming…" : "Confirm prices"}
      </button>
    </div>
  );
};

const EarningsBar = ({
  label,
  amount,
  max,
  count,
}: {
  label: string;
  amount: number;
  max: number;
  count: number;
}) => {
  const pct = max > 0 ? Math.max(4, Math.round((amount / max) * 100)) : 0;
  return (
    <div className="py-3">
      <div className="flex items-baseline justify-between gap-2 text-sm">
        <span className="font-heading font-semibold">
          {label}
          <span className="ml-2 font-sans text-xs font-normal text-ago-ink/50">{count} trips</span>
        </span>
        <span className="tabular-nums font-semibold">{money(amount)}</span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-[2px] bg-ago-line">
        <div className="h-full bg-ago-green transition-[width] duration-500" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
};

const DeliveryDashboard = () => {
  const { user, isAuthenticated } = useAuth();
  const { data: me } = useRiderMe();
  const { data: today, refetch: refetchToday } = useTodayEarnings();
  const { data: remittance, refetch: refetchRemit } = useMyRemittance();
  const { mutateAsync: submitRemit, isLoading: submittingRemit } = useSubmitRemittance();
  const [remitAmount, setRemitAmount] = useState("");
  const [remitNote, setRemitNote] = useState("");
  const online = Boolean(me?.isOnline);
  const { mutateAsync: setOnline, isLoading: toggling } = useSetOnline();
  const { data: inbox, refetch: refetchInbox } = useRiderInbox();
  const { data: available } = useAvailableJobs(online);
  const { assignOrder } = useAssignOrder();
  const { mutateAsync: claimServiceOrder } = useClaimServiceOrder();
  const { updateOrderStatus } = useUpdateDeliveryOrderStatus();
  const { mutateAsync: updateService } = useUpdateServiceStatus();
  const { confirmPrices } = useConfirmCustomItemPrices();
  const [riderPriceDrafts, setRiderPriceDrafts] = useState<Record<string, string>>({});
  const [confirmingPrices, setConfirmingPrices] = useState(false);
  const [tab, setTab] = useState<Tab>("home");
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (tab === "earnings") {
      panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [tab]);

  const openEarnings = () => {
    setTab("earnings");
  };

  const jobs = inbox?.jobs || [];
  const activeJobs = useMemo(() => jobs.filter((j) => isActiveInboxStatus(j.status)), [jobs]);
  const activeJob = activeJobs[0];
  const offerCount =
    (available?.shop?.length || 0) +
    (available?.static?.length || 0) +
    (available?.gas?.length || 0) +
    (available?.wellness?.length || 0);

  const canPickUp =
    activeJob?.kind === "shop" &&
    ["pending", "placed", "received", "preparing", "readyForPickup", "seen", "inProgress"].includes(
      activeJob.status
    );
  const canDeliver =
    activeJob?.kind === "shop" && ["outForDelivery", "paid"].includes(activeJob.status);

  if (!isAuthenticated) return <Navigate to="/staff/login" replace />;
  if (user?.role && user.role !== "delivery" && user.role !== "superadmin") {
    return <Navigate to="/" replace />;
  }

  const onToggle = async () => {
    try {
      await setOnline(!online);
      toast.success(!online ? "You are online — offers will show" : "You are offline");
    } catch {
      toast.error("Could not update online status");
    }
  };

  const afterJobChange = () => {
    void refetchInbox();
    void refetchToday();
  };

  // Shop isn't watching its dashboard? The assigned rider can confirm the
  // real price of customer-described items at the counter (once — the
  // backend locks it after confirmation and tells the customer the new total).
  const confirmCustomPrices = async (job: any) => {
    const customItems = (job.items || []).filter((i: any) => i.isCustom && i.menuItemId);
    const prices = customItems.map((i: any) => ({
      menuItemId: i.menuItemId,
      price: Number(riderPriceDrafts[i.menuItemId] ?? i.price),
    }));
    if (!prices.length || prices.some((p) => !Number.isFinite(p.price) || p.price < 0)) {
      toast.error("Enter a valid price for every custom item");
      return;
    }
    setConfirmingPrices(true);
    try {
      await confirmPrices({ orderId: job.id, prices });
      afterJobChange();
    } catch {
      /* the hook already toasted the server's reason */
    } finally {
      setConfirmingPrices(false);
    }
  };

  const pickUp = async () => {
    if (!activeJob || activeJob.kind !== "shop") return;
    try {
      await pickUpShopOrder(updateOrderStatus, activeJob.id, activeJob.status);
      toast.success("I don pick am up — go deliver");
      afterJobChange();
    } catch (e: any) {
      toast.error(e?.message || e?.data?.message || "Could not update");
    }
  };

  const markDelivered = async () => {
    if (!activeJob || activeJob.kind !== "shop") return;
    try {
      await deliverShopOrder(
        updateOrderStatus,
        activeJob.id,
        activeJob.status,
        activeJob.pricing?.grandTotalGhs ?? activeJob.amountGhs
      );
      toast.success("Delivered — earnings updated");
      afterJobChange();
      setTab("home");
    } catch (e: any) {
      toast.error(e?.message || e?.data?.message || "Could not complete");
    }
  };

  const advanceStatic = async (target: "outForDelivery" | "delivered") => {
    if (!activeJob || activeJob.kind !== "static") return;
    try {
      let cur = activeJob.status;
      const step = async (status: string) => {
        const res = await apiFetch(`/api/make-request/delivery-static-orders/${activeJob.id}`, {
          method: "PATCH",
          body: JSON.stringify({ status }),
        });
        if (!res.ok) {
          const b = await res.json().catch(() => null);
          throw new Error(b?.message || "Could not update");
        }
        cur = status;
      };
      if (target === "outForDelivery") {
        if (cur === "pending") await step("seen");
        if (cur === "seen") await step("outForDelivery");
      } else {
        if (cur === "outForDelivery") await step("paid");
        if (cur === "paid") await step("delivered");
        if (cur !== "delivered") throw new Error("Start the errand first, then mark delivered");
      }
      toast.success(target === "delivered" ? "Delivered" : "Updated");
      afterJobChange();
    } catch (e: any) {
      toast.error(e?.message || "Could not update");
    }
  };

  const weekLines = [
    { key: "shop", label: "Shop runs", ...(today?.weekBreakdown?.shop || { count: 0, earningsGhs: 0 }) },
    { key: "static", label: "Send-a-rider", ...(today?.weekBreakdown?.static || { count: 0, earningsGhs: 0 }) },
    { key: "gas", label: "Gas", ...(today?.weekBreakdown?.gas || { count: 0, earningsGhs: 0 }) },
    { key: "wellness", label: "Wellness", ...(today?.weekBreakdown?.wellness || { count: 0, earningsGhs: 0 }) },
    { key: "momo", label: "MoMo", ...(today?.weekBreakdown?.momo || { count: 0, earningsGhs: 0 }) },
  ];
  const weekMax = Math.max(1, ...weekLines.map((l) => Number(l.earningsGhs) || 0));

  const ActiveTripActions = () => {
    if (!activeJob) return null;
    return (
      <div className="mt-5 flex flex-col gap-2">
        {activeJob.kind === "shop" && (
          <>
            <button
              type="button"
              disabled={!canPickUp}
              onClick={() => void pickUp()}
              className="h-12 border border-ago-green bg-ago-green/10 font-heading font-semibold text-ago-green-deep disabled:opacity-40"
            >
              I don pick am up
            </button>
            <button
              type="button"
              disabled={!canDeliver}
              onClick={() => void markDelivered()}
              className="h-11 border border-ago-ink font-heading text-sm disabled:opacity-40"
            >
              Mark delivered
            </button>
          </>
        )}
        {activeJob.kind === "static" && (
          <>
            {["pending", "seen"].includes(activeJob.status) && (
              <button
                type="button"
                onClick={() => void advanceStatic("outForDelivery")}
                className="h-12 border border-ago-green bg-ago-green/10 font-heading font-semibold text-ago-green-deep"
              >
                I dey go / pick am
              </button>
            )}
            {["outForDelivery", "paid"].includes(activeJob.status) && (
              <button
                type="button"
                onClick={() => void advanceStatic("delivered")}
                className="h-12 border border-ago-ink font-heading font-semibold"
              >
                Mark delivered
              </button>
            )}
          </>
        )}
        {(activeJob.kind === "gas" || activeJob.kind === "wellness") &&
          !DONE.has(activeJob.status) && (
            <button
              type="button"
              className="h-12 border border-ago-green bg-ago-green/10 font-heading font-semibold text-ago-green-deep"
              onClick={() =>
                void updateService({
                  type: activeJob.kind,
                  orderId: activeJob.id,
                  status: activeJob.kind === "gas" ? "enroute" : "dispatched",
                }).then(() => {
                  toast.success("Marked en route");
                  afterJobChange();
                })
              }
            >
              Mark en route
            </button>
          )}
        {(activeJob.kind === "gas" || activeJob.kind === "wellness") &&
          ["enroute", "dispatched"].includes(activeJob.status) && (
            <button
              type="button"
              className="h-11 border border-ago-ink font-heading text-sm"
              onClick={() =>
                void updateService({
                  type: activeJob.kind,
                  orderId: activeJob.id,
                  status: "delivered",
                }).then(() => {
                  toast.success("Delivered");
                  afterJobChange();
                })
              }
            >
              Mark delivered
            </button>
          )}
      </div>
    );
  };

  return (
    <div className="flex-1 bg-white text-ago-ink">
      {/* Rider app header — earnings-first like Uber/Yango */}
      <header className="relative overflow-hidden border-b border-ago-ink bg-ago-ink pb-6 pt-5 text-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            background:
              "radial-gradient(ellipse 80% 60% at 100% 0%, rgba(201,162,39,0.35), transparent 55%)",
          }}
        />
        <div className={cn(PAGE_FRAME, "relative")}>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-[0.16em] text-ago-green">Rider</p>
              <h1 className="mt-1 truncate font-heading text-2xl font-semibold sm:text-3xl">
                {me?.name || user?.name || "Rider"}
              </h1>
              <p className="mt-1 text-sm text-white/65">
                {me?.zone || me?.areaName || "North Accra"}
              </p>
            </div>
            <button
              type="button"
              disabled={toggling}
              onClick={() => void onToggle()}
              className={`shrink-0 rounded-[4px] border px-4 py-3 text-left transition-colors ${
                online
                  ? "border-ago-green bg-ago-green text-ago-ink"
                  : "border-white/35 bg-transparent text-white/80"
              }`}
            >
              <span className="block text-[10px] uppercase tracking-[0.14em] opacity-70">
                Status
              </span>
              <span className="font-heading text-lg font-semibold leading-tight">
                {online ? "Online" : "Offline"}
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={openEarnings}
            className="mt-6 w-full cursor-pointer rounded-[4px] border border-ago-green/50 bg-white/5 px-4 py-4 text-left transition-colors hover:border-ago-green hover:bg-white/10 active:scale-[0.99]"
          >
            <p className="text-[11px] uppercase tracking-[0.14em] text-white/50">Today’s earnings</p>
            <p className="mt-1 font-heading text-4xl font-semibold tabular-nums tracking-tight sm:text-5xl">
              {money(today?.todayEstimateGhs ?? 0)}
            </p>
            <p className="mt-2 text-sm text-ago-green">
              {(today?.todayTrips ?? today?.todayShopDeliveries ?? 0)} trips · Tips{" "}
              {money(today?.todayTipsGhs ?? 0)} · Open week analytics →
            </p>
          </button>

          <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/15 pt-4">
            <div>
              <p className="text-[10px] uppercase tracking-[0.12em] text-white/45">Trips today</p>
              <p className="mt-0.5 font-heading text-xl font-semibold tabular-nums">
                {today?.todayTrips ?? today?.todayShopDeliveries ?? 0}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.12em] text-white/45">This week</p>
              <p className="mt-0.5 font-heading text-xl font-semibold tabular-nums">
                {money(today?.weekAmountDue ?? 0)}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.12em] text-white/45">Week trips</p>
              <p className="mt-0.5 font-heading text-xl font-semibold tabular-nums">
                {today?.weekTrips ?? 0}
              </p>
            </div>
          </div>
        </div>
      </header>

      <div ref={panelRef} className={cn(PAGE_FRAME, "scroll-mt-4 pb-10 pt-5")}>
        <StaffTabs
          tabs={[
            { id: "home", label: "Home" },
            { id: "offers", label: online ? `Offers${offerCount ? ` (${offerCount})` : ""}` : "Offers" },
            { id: "earnings", label: "Earnings" },
            { id: "activity", label: "Activity" },
            ...(me?.isBinCollector ? [{ id: "bins", label: "Bins" }] : []),
          ]}
          active={tab}
          onChange={(id) => setTab(id as Tab)}
        />

        {me?.onboardingStatus && !["active", "approved"].includes(me.onboardingStatus) && (
          <Link
            to="/rider-onboarding"
            className="mt-4 block border border-ago-green px-4 py-3 font-heading text-ago-green-deep no-underline"
          >
            Finish rider documents →
          </Link>
        )}

        {tab === "home" && (
          <div className="mt-6 grid gap-6 lg:grid-cols-2 lg:items-start">
            {!online && (
              <div className="rounded-[4px] border border-ago-line bg-white px-4 py-4">
                <p className="font-heading text-lg font-semibold">Go online to get offers</p>
                <p className="mt-1 text-sm text-ago-ink/65">
                  Like Yango / Uber — you only see claimable jobs when you are online.
                </p>
                <button
                  type="button"
                  disabled={toggling}
                  onClick={() => void onToggle()}
                  className="mt-4 h-12 w-full border border-ago-green bg-ago-green/10 font-heading font-semibold text-ago-green-deep"
                >
                  Go online
                </button>
              </div>
            )}

            <section className="rounded-[4px] border border-ago-green/60 bg-white px-4 py-5 shadow-[0_1px_0_rgba(0,0,0,0.04)]">
              <div className="flex items-center justify-between gap-2">
                <p className="kicker">Active trip</p>
                {activeJob && (
                  <span className="rounded-[4px] border border-ago-green px-2 py-0.5 text-[10px] uppercase tracking-[0.12em] text-ago-green-deep">
                    {activeJob.status}
                  </span>
                )}
              </div>
              {!activeJob ? (
                <p className="mt-3 text-sm text-ago-ink/60">
                  No trip in progress.
                  {online ? " Claim an offer when one appears." : " Go online first."}
                </p>
              ) : (
                <>
                  <h2 className="mt-2 text-balance font-heading text-2xl font-semibold">
                    {activeJob.title}
                  </h2>
                  <p className="mt-1 text-sm text-ago-ink/70">{activeJob.subtitle}</p>
                  <JobDetails job={activeJob} />
                  <CustomPriceConfirmPanel
                    job={activeJob}
                    drafts={riderPriceDrafts}
                    confirming={confirmingPrices}
                    onDraft={(menuItemId, value) =>
                      setRiderPriceDrafts((prev) => ({ ...prev, [menuItemId]: value }))
                    }
                    onConfirm={(job) => void confirmCustomPrices(job)}
                  />
                  <ActiveTripActions />
                </>
              )}
            </section>

            {online && offerCount > 0 && (
              <button
                type="button"
                onClick={() => setTab("offers")}
                className="flex w-full items-center justify-between border border-ago-line bg-white px-4 py-4 text-left"
              >
                <div>
                  <p className="font-heading font-semibold">New offers nearby</p>
                  <p className="text-sm text-ago-ink/60">{offerCount} open jobs waiting</p>
                </div>
                <span className="font-heading text-ago-green-deep">View →</span>
              </button>
            )}

            <section className="rounded-[4px] border border-ago-line bg-white px-4 py-4">
              <p className="kicker">Today snapshot</p>
              <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-ago-ink/50">Delivery share</p>
                  <p className="font-heading text-lg tabular-nums">
                    {money(today?.todayDeliveryShareGhs ?? 0)}
                  </p>
                </div>
                <div>
                  <p className="text-ago-ink/50">Tips</p>
                  <p className="font-heading text-lg tabular-nums">
                    {money(today?.todayTipsGhs ?? 0)}
                  </p>
                </div>
                <div>
                  <p className="text-ago-ink/50">Shop</p>
                  <p className="font-heading text-lg tabular-nums">
                    {today?.todayByLine?.shop ?? 0}
                  </p>
                </div>
                <div>
                  <p className="text-ago-ink/50">Errands / gas</p>
                  <p className="font-heading text-lg tabular-nums">
                    {(today?.todayByLine?.static ?? 0) + (today?.todayByLine?.gas ?? 0)}
                  </p>
                </div>
              </div>
              <p className="mt-3 text-xs text-ago-ink/45">
                You keep ~{Math.round((today?.riderSharePct ?? 0.6) * 100)}% of delivery fees +
                100% of tips. Paid Mondays.
              </p>
            </section>
          </div>
        )}

        {tab === "offers" && (
          <section className="mt-6">
            {!online ? (
              <div className="rounded-[4px] border border-ago-line bg-white px-4 py-8 text-center">
                <p className="font-heading text-lg font-semibold">You are offline</p>
                <p className="mt-1 text-sm text-ago-ink/60">Go online to see claimable jobs.</p>
                <button
                  type="button"
                  onClick={() => void onToggle()}
                  className="mt-4 h-11 border border-ago-green px-6 font-heading text-ago-green-deep"
                >
                  Go online
                </button>
              </div>
            ) : (
              <>
                <p className="kicker">Nearby offers</p>
                <h2 className="mt-1 font-heading text-xl font-semibold">Claim a job</h2>
                <ul className="mt-4 divide-y divide-ago-line border-t border-ago-line lg:grid lg:grid-cols-2 lg:gap-x-10 lg:divide-y-0 lg:[&>li]:border-b lg:[&>li]:border-ago-line">
                  {(available?.shop || []).map((o: any) => {
                    const items = (o.cartItems || [])
                      .map((c: any) => `${c.quantity}× ${c.name}`)
                      .join(", ");
                    const dd = o.deliveryDetails || {};
                    return (
                      <li key={o._id} className="py-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-[10px] uppercase tracking-[0.12em] text-ago-green-deep">
                              Shop
                            </p>
                            <p className="font-heading font-semibold">
                              {o.restaurant?.restaurantName || "Shop"}
                            </p>
                            <p className="mt-0.5 text-xs text-ago-ink/60">
                              {[dd.areaName, dd.streetName].filter(Boolean).join(" · ")}
                            </p>
                            {items && (
                              <p className="mt-1 line-clamp-2 text-sm text-ago-ink/80">{items}</p>
                            )}
                            {o.awaitingPriceConfirmation && (
                              <p className="mt-1 text-xs font-bold text-ago-sun-deep">
                                Custom item — price to confirm
                              </p>
                            )}
                            <p className="mt-1 text-xs tabular-nums text-ago-ink/50">
                              Collect {money(o.grandTotal ?? o.totalAmount)}
                            </p>
                          </div>
                          <button
                            type="button"
                            className="shrink-0 border border-ago-green bg-ago-green/10 px-3 py-2 font-heading text-sm text-ago-green-deep"
                            onClick={() =>
                              void assignOrder(o._id).then(() => {
                                toast.success("Claimed — see Active trip");
                                afterJobChange();
                                setTab("home");
                              })
                            }
                          >
                            Claim
                          </button>
                        </div>
                      </li>
                    );
                  })}
                  {(available?.static || []).map((o: any) => (
                    <li key={o._id} className="py-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-[10px] uppercase tracking-[0.12em] text-ago-green-deep">
                            Send a rider
                          </p>
                          <p className="mt-1 whitespace-pre-wrap text-sm text-ago-ink/85">
                            {o.staticOrder || o.deliveryLocation}
                          </p>
                          <p className="mt-1 text-xs text-ago-ink/55">To: {o.deliveryLocation}</p>
                        </div>
                        <button
                          type="button"
                          className="shrink-0 border border-ago-green bg-ago-green/10 px-3 py-2 font-heading text-sm text-ago-green-deep"
                          onClick={async () => {
                            try {
                              const res = await apiFetch(
                                `/api/make-request/delivery-static-orders/${o._id}`,
                                { method: "PATCH", body: JSON.stringify({}) }
                              );
                              if (!res.ok) throw new Error("Could not claim");
                              toast.success("Claimed");
                              afterJobChange();
                              setTab("home");
                            } catch {
                              toast.error("Could not claim request");
                            }
                          }}
                        >
                          Claim
                        </button>
                      </div>
                      {o.voiceNoteUrl && (
                        <audio
                          src={o.voiceNoteUrl}
                          controls
                          preload="metadata"
                          className="mt-2 w-full"
                        />
                      )}
                    </li>
                  ))}
                  {(available?.gas || []).map((o: any) => (
                    <li key={o._id} className="flex items-center justify-between gap-3 py-4">
                      <div className="min-w-0">
                        <p className="text-[10px] uppercase tracking-[0.12em] text-ago-green-deep">Gas</p>
                        <p className="font-heading font-semibold">{o.deliveryAddress}</p>
                        <p className="text-xs tabular-nums text-ago-ink/50">{money(o.totalAmount)}</p>
                      </div>
                      <button
                        type="button"
                        className="shrink-0 border border-ago-green bg-ago-green/10 px-3 py-2 font-heading text-sm text-ago-green-deep"
                        onClick={() =>
                          void claimServiceOrder({ type: "gas", orderId: o._id }).then(() => {
                            toast.success("Claimed");
                            afterJobChange();
                            setTab("home");
                          })
                        }
                      >
                        Claim
                      </button>
                    </li>
                  ))}
                  {(available?.wellness || []).map((o: any) => (
                    <li key={o._id} className="flex items-center justify-between gap-3 py-4">
                      <div className="min-w-0">
                        <p className="text-[10px] uppercase tracking-[0.12em] text-ago-green-deep">
                          Wellness
                        </p>
                        <p className="font-heading font-semibold">{o.deliveryAddress}</p>
                      </div>
                      <button
                        type="button"
                        className="shrink-0 border border-ago-green bg-ago-green/10 px-3 py-2 font-heading text-sm text-ago-green-deep"
                        onClick={() =>
                          void claimServiceOrder({ type: "wellness", orderId: o._id }).then(
                            () => {
                              toast.success("Claimed");
                              afterJobChange();
                              setTab("home");
                            }
                          )
                        }
                      >
                        Claim
                      </button>
                    </li>
                  ))}
                  {!offerCount && (
                    <li className="py-10 text-center text-sm text-ago-ink/50">
                      No open offers right now — stay online.
                    </li>
                  )}
                </ul>
              </>
            )}
          </section>
        )}

        {tab === "earnings" && (
          <section className="mt-6 grid gap-6 lg:grid-cols-2 lg:items-start">
            <div className="rounded-[4px] border border-ago-line bg-white px-4 py-5">
              <p className="kicker">Today</p>
              <p className="mt-2 font-heading text-4xl font-semibold tabular-nums">
                {money(today?.todayEstimateGhs ?? 0)}
              </p>
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div className="border border-ago-line px-3 py-3">
                  <p className="text-ago-ink/50">Fee share</p>
                  <p className="font-heading text-xl tabular-nums">
                    {money(today?.todayDeliveryShareGhs ?? 0)}
                  </p>
                </div>
                <div className="border border-ago-line px-3 py-3">
                  <p className="text-ago-ink/50">Tips</p>
                  <p className="font-heading text-xl tabular-nums">
                    {money(today?.todayTipsGhs ?? 0)}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-[4px] border border-ago-line bg-white px-4 py-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="kicker">This week</p>
                  <p className="mt-2 font-heading text-3xl font-semibold tabular-nums">
                    {money(today?.weekAmountDue ?? 0)}
                  </p>
                  <p className="mt-1 text-sm text-ago-ink/60">
                    {today?.weekTrips ?? 0} trips ·{" "}
                    {today?.weekIsPaid ? "Paid" : "Pending Monday payout"}
                  </p>
                </div>
              </div>
              {today?.weekStart && (
                <p className="mt-2 text-xs text-ago-ink/45">
                  {new Date(today.weekStart).toLocaleDateString()} –{" "}
                  {today.weekEnd ? new Date(today.weekEnd).toLocaleDateString() : "Sun"}
                </p>
              )}
              <div className="mt-4 divide-y divide-ago-line border-t border-ago-line">
                {weekLines.map((l) => (
                  <EarningsBar
                    key={l.key}
                    label={l.label}
                    amount={Number(l.earningsGhs) || 0}
                    count={Number(l.count) || 0}
                    max={weekMax}
                  />
                ))}
              </div>
            </div>

            <p className="text-xs leading-relaxed text-ago-ink/50 lg:col-span-2">
              Earnings are your share of delivery / service fees plus tips. Item totals go to the
              shop — you collect them for the customer, but they are not your pay.
            </p>

            <div className="rounded-[4px] border border-ago-line bg-white px-4 py-5">
              <p className="kicker">End of day</p>
              <h3 className="mt-1 font-heading text-lg font-semibold">Cash remittance</h3>
              <p className="mt-1 text-sm text-ago-ink/60">
                Hand over <strong>all</strong> customer cash to your handler end of day. Your fee
                share + tips are paid on Monday — do not keep them in cash.
              </p>
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-ago-ink/50">Collected (est.)</p>
                  <p className="font-heading text-xl tabular-nums">
                    {money(remittance?.expectedCollectedGhs)}
                  </p>
                </div>
                <div>
                  <p className="text-ago-ink/50">Due Monday (fees+tips)</p>
                  <p className="font-heading text-xl tabular-nums">
                    {money(
                      remittance?.mondayDueGhs ??
                        Number(remittance?.feeShareGhs || 0) +
                          Number(remittance?.tipsGhs || 0)
                    )}
                  </p>
                </div>
                <div>
                  <p className="text-ago-ink/50">Hand to handler</p>
                  <p className="font-heading text-xl tabular-nums text-ago-green-deep">
                    {money(remittance?.expectedRemitGhs)}
                  </p>
                </div>
                <div>
                  <p className="text-ago-ink/50">Status</p>
                  <p className="font-heading text-sm uppercase tracking-[0.12em]">
                    {(remittance?.status || "open").replace(/_/g, " ")}
                  </p>
                </div>
              </div>
              {remittance?.declaredRemitGhs != null && (
                <p className="mt-3 text-sm">
                  Declared {money(remittance.declaredRemitGhs)}
                  {Math.abs(Number(remittance.varianceGhs || 0)) >= 0.01 && (
                    <span
                      className={
                        Number(remittance.varianceGhs) < 0
                          ? " text-ago-red-deep"
                          : " text-ago-green-deep"
                      }
                    >
                      {" "}
                      · variance {money(remittance.varianceGhs)}
                    </span>
                  )}
                </p>
              )}
              {remittance &&
                !["handler_confirmed", "admin_cleared"].includes(remittance.status) && (
                  <div className="mt-4 space-y-2 border-t border-ago-line pt-4">
                    <label className="block text-sm">
                      Amount handing to handler (₵)
                      <input
                        type="number"
                        min={0}
                        step="0.01"
                        className="mt-1 w-full border border-ago-line px-3 py-2 tabular-nums"
                        placeholder={String(remittance.expectedRemitGhs ?? 0)}
                        value={remitAmount}
                        onChange={(e) => setRemitAmount(e.target.value)}
                      />
                    </label>
                    <input
                      type="text"
                      className="w-full border border-ago-line px-3 py-2 text-sm"
                      placeholder="Note (optional)"
                      value={remitNote}
                      onChange={(e) => setRemitNote(e.target.value)}
                    />
                    <button
                      type="button"
                      disabled={submittingRemit}
                      className="w-full border border-ago-green py-2 font-heading text-ago-green-deep"
                      onClick={() => {
                        const amount =
                          remitAmount === ""
                            ? Number(remittance.expectedRemitGhs)
                            : Number(remitAmount);
                        void submitRemit({
                          declaredRemitGhs: amount,
                          note: remitNote || undefined,
                        })
                          .then(() => {
                            toast.success("Remittance submitted to handler");
                            setRemitAmount("");
                            setRemitNote("");
                            void refetchRemit();
                            void refetchToday();
                          })
                          .catch((e) =>
                            toast.error(e instanceof Error ? e.message : "Failed")
                          );
                      }}
                    >
                      {submittingRemit ? "Submitting…" : "Submit to handler"}
                    </button>
                  </div>
                )}
            </div>
          </section>
        )}

        {tab === "bins" && me?.isBinCollector && <BinCollectorPanel />}

        {tab === "activity" && (
          <section className="mt-6">
            <p className="kicker">Activity</p>
            <h2 className="mt-1 font-heading text-xl font-semibold">All my jobs</h2>
            <ul className="mt-4 divide-y divide-ago-line border-t border-ago-line lg:grid lg:grid-cols-2 lg:gap-x-10 lg:divide-y-0 lg:[&>li]:border-b lg:[&>li]:border-ago-line">
              {jobs.slice(0, 25).map((j) => (
                <li key={`${j.kind}-${j.id}`} className="py-4">
                  <div className="flex justify-between gap-2">
                    <p className="font-heading font-semibold">{j.title}</p>
                    <span className="text-xs uppercase tracking-[0.12em] text-ago-green-deep">
                      {j.kind}
                    </span>
                  </div>
                  <p className="text-sm text-ago-ink/70">{j.subtitle}</p>
                  <p className="mt-1 text-xs tabular-nums text-ago-ink/50">
                    {j.status}
                    {j.amountGhs != null ? ` · ${money(j.amountGhs)}` : ""}
                    {isActiveInboxStatus(j.status) ? " · active" : ""}
                  </p>
                  {isActiveInboxStatus(j.status) && (
                    <details className="mt-2">
                      <summary className="cursor-pointer text-sm text-ago-green-deep">
                        View details
                      </summary>
                      <JobDetails job={j} />
                      <CustomPriceConfirmPanel
                        job={j}
                        drafts={riderPriceDrafts}
                        confirming={confirmingPrices}
                        onDraft={(menuItemId, value) =>
                          setRiderPriceDrafts((prev) => ({ ...prev, [menuItemId]: value }))
                        }
                        onConfirm={(job) => void confirmCustomPrices(job)}
                      />
                    </details>
                  )}
                </li>
              ))}
              {!jobs.length && (
                <li className="py-8 text-center text-sm text-ago-ink/50">
                  No jobs yet — go online and claim an offer.
                </li>
              )}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
};

export default DeliveryDashboard;
