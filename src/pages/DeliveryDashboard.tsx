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
import { Home, Inbox, ListChecks, MessageCircle, Phone, Trash2, Wallet } from "lucide-react";
import { StaffBottomNav, type StaffNavItem } from "@/components/staff/StaffNav";
import { useConfirm } from "@/components/staff/StaffOverlays";
import { Disclosure, EmptyState, StaffSwitch, StatStrip, StatusBadge, useShowMore } from "@/components/staff/StaffUi";
import {
  STAFF_NAV_PAD,
  staffBtn,
  staffCard,
  staffField,
  staffHeading,
  staffInput,
  staffLabel,
} from "@/components/staff/staffStyles";
import { apiFetch } from "@/api/apiFetch";
import BinCollectorPanel from "@/components/delivery/BinCollectorPanel";
import StaticOrderPhotos from "@/components/StaticOrderPhotos";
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
        <div className="rounded-[20px] border border-ago-line bg-white/60 px-3 py-3">
          <p className="text-xs uppercase tracking-[0.06em] text-ago-muted">Pickup</p>
          <p className="mt-1 font-heading font-semibold">{shop.name || "Location"}</p>
          {(shop.location || shop.area) && (
            <p className="mt-0.5 text-ago-muted">
              {[shop.location, shop.area].filter(Boolean).join(" · ")}
            </p>
          )}
          {shop.phone && (
            <a href={`tel:${shop.phone}`} className="mt-1 inline-flex min-h-11 items-center font-bold text-ago-green-deep no-underline">
              Call shop {shop.phone}
            </a>
          )}
        </div>
      )}

      {items.length > 0 && (
        <div className="rounded-[20px] border border-ago-line bg-white/60 px-3 py-3">
          <p className="text-xs uppercase tracking-[0.06em] text-ago-muted">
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
                  {it.note && <p className="text-xs text-ago-muted">{it.note}</p>}
                </div>
                {it.price != null && (
                  <span className="shrink-0 tabular-nums text-ago-muted">{money(it.price)}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {(delivery.address || delivery.phone || delivery.name) && (
        <div className="rounded-[20px] border border-ago-line bg-white/60 px-3 py-3">
          <p className="text-xs uppercase tracking-[0.06em] text-ago-muted">Deliver to</p>
          {delivery.name && <p className="mt-1 font-heading font-semibold">{delivery.name}</p>}
          {delivery.address && <p className="mt-0.5 text-ago-muted">{delivery.address}</p>}
          {(delivery.street || delivery.house) && !delivery.address && (
            <p className="mt-0.5 text-ago-muted">
              {[delivery.house, delivery.street, delivery.area].filter(Boolean).join(", ")}
            </p>
          )}
          {delivery.notes && <p className="mt-1 text-xs text-ago-muted">{delivery.notes}</p>}
          {delivery.phone && (
            <a
              href={`tel:${delivery.phone}`}
              className="mt-2 inline-flex min-h-11 items-center font-bold text-ago-green-deep no-underline"
            >
              Call customer {delivery.phone}
            </a>
          )}
        </div>
      )}

      {(pricing.grandTotalGhs != null ||
        pricing.quoteTotalGhs != null ||
        pricing.itemsGhs != null) && (
        <div className="rounded-[20px] border border-ago-line bg-white/60 px-3 py-3">
          <p className="text-xs uppercase tracking-[0.06em] text-ago-muted">Collect from customer</p>
          <dl className="mt-2 space-y-1 tabular-nums">
            {pricing.itemsGhs != null && (
              <div className="flex justify-between gap-2">
                <dt className="text-ago-muted">Items</dt>
                <dd>{money(pricing.itemsGhs)}</dd>
              </div>
            )}
            {pricing.deliveryFeeGhs != null && pricing.deliveryFeeGhs > 0 && (
              <div className="flex justify-between gap-2">
                <dt className="text-ago-muted">Delivery fee</dt>
                <dd>{money(pricing.deliveryFeeGhs)}</dd>
              </div>
            )}
            {pricing.tipGhs != null && pricing.tipGhs > 0 && (
              <div className="flex justify-between gap-2">
                <dt className="text-ago-muted">Tip</dt>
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
        <div className="rounded-[20px] border border-ago-line bg-white/60 px-3 py-3">
          <p className="text-xs uppercase tracking-[0.06em] text-ago-green-deep">
            Customer voice note
          </p>
          <audio src={job.voiceNoteUrl} controls preload="metadata" className="mt-2 w-full" />
        </div>
      )}

      <StaticOrderPhotos photoUrls={job.photoUrls} />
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
    <div className="mt-4 rounded-[20px] border border-ago-line bg-ago-sun-tint px-3 py-3">
      <p className="font-heading font-semibold text-ago-ink">Confirm custom item prices</p>
      <p className="mt-0.5 text-sm text-ago-muted">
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
                className="h-11 w-24 rounded-xl border border-ago-line bg-white px-2 tabular-nums"
                value={drafts[i.menuItemId] ?? i.price}
                onChange={(e) => onDraft(i.menuItemId, e.target.value)}
              />
            </label>
          </li>
        ))}
      </ul>
      <button
        type="button"
        className={cn(staffBtn.primary, "mt-3 w-full")}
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
          <span className="ml-2 font-sans text-xs font-normal text-ago-muted">{count} trips</span>
        </span>
        <span className="tabular-nums font-semibold">{money(amount)}</span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-[20px] bg-ago-line">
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
  const { confirm, dialog } = useConfirm();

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
  const { visible: shownJobs, button: moreJobs } = useShowMore(jobs, 10);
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

  // Next steps for the active trip, in order. The sticky phone bar shows the
  // first available one; the trip card lists them all.
  type Step = { label: string; run: () => void; disabled?: boolean };
  const tripSteps: Step[] = (() => {
    if (!activeJob) return [];
    if (activeJob.kind === "shop") {
      return [
        { label: "Picked up", run: () => void pickUp(), disabled: !canPickUp },
        { label: "Delivered", run: () => void markDelivered(), disabled: !canDeliver },
      ];
    }
    if (activeJob.kind === "static") {
      return [
        ...(["pending", "seen"].includes(activeJob.status)
          ? [{ label: "Picked up · on my way", run: () => void advanceStatic("outForDelivery") }]
          : []),
        ...(["outForDelivery", "paid"].includes(activeJob.status)
          ? [{ label: "Delivered", run: () => void advanceStatic("delivered") }]
          : []),
      ];
    }
    if (activeJob.kind === "gas" || activeJob.kind === "wellness") {
      const enRoute = ["enroute", "dispatched"].includes(activeJob.status);
      return [
        ...(!DONE.has(activeJob.status) && !enRoute
          ? [
              {
                label: "On my way",
                run: () =>
                  void updateService({
                    type: activeJob.kind,
                    orderId: activeJob.id,
                    status: activeJob.kind === "gas" ? "enroute" : "dispatched",
                  }).then(() => {
                    toast.success("Marked en route");
                    afterJobChange();
                  }),
              },
            ]
          : []),
        ...(enRoute
          ? [
              {
                label: "Delivered",
                run: () =>
                  void updateService({ type: activeJob.kind, orderId: activeJob.id, status: "delivered" }).then(() => {
                    toast.success("Delivered");
                    afterJobChange();
                  }),
              },
            ]
          : []),
      ];
    }
    return [];
  })();
  const nextStep = tripSteps.find((s) => !s.disabled);
  const customerPhone: string | undefined = activeJob?.delivery?.phone;
  const showTripBar = tab === "home" && Boolean(activeJob) && (Boolean(nextStep) || Boolean(customerPhone));

  const claim = async (label: string, run: () => Promise<unknown>) => {
    const ok = await confirm({
      title: "Claim this job?",
      body: `${label}. It moves to your Active trip and other riders stop seeing it.`,
      confirmLabel: "Claim job",
    });
    if (!ok) return;
    try {
      await run();
      toast.success("Claimed — see Active trip");
      afterJobChange();
      setTab("home");
    } catch (e: any) {
      toast.error(e?.message || "Could not claim this job");
    }
  };

  const sharePct = today?.riderSharePct ?? 0.6;
  const riderEarn = (fee?: number, tip?: number) =>
    fee == null && !tip ? undefined : Number(fee || 0) * sharePct + Number(tip || 0);

  const navItems: StaffNavItem[] = [
    { id: "home", label: "Home", icon: Home },
    { id: "offers", label: "Offers", icon: Inbox, badge: online ? offerCount : undefined },
    { id: "earnings", label: "Earnings", icon: Wallet },
    { id: "activity", label: "Activity", icon: ListChecks },
    ...(me?.isBinCollector ? [{ id: "bins", label: "Bins", icon: Trash2 }] : []),
  ];

  return (
    <div className={cn("flex-1 bg-white text-ago-ink", STAFF_NAV_PAD, showTripBar && "max-lg:pb-[calc(11rem+env(safe-area-inset-bottom))]")}>
      {/* Rider header: online switch first, then today's money */}
      <header className="border-b border-ago-ink bg-ago-ink pb-4 pt-3 text-white sm:pb-6 sm:pt-5">
        <div className={PAGE_FRAME}>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <span className="inline-block rounded-full bg-ago-sun px-2.5 py-0.5 text-xs font-bold uppercase tracking-[0.06em] text-ago-ink">
                Rider
              </span>
              <h1 className="mt-1.5 truncate font-display text-[26px] font-extrabold leading-tight tracking-[-0.03em] sm:text-4xl">
                {me?.name || user?.name || "Rider"}
              </h1>
              <p className="text-sm text-ago-line">{me?.zone || me?.areaName || "North Accra"}</p>
            </div>
            <StatusBadge tone={online ? "on" : "off"} onDark className="mt-1 shrink-0">
              {online ? "Online" : "Offline"}
            </StatusBadge>
          </div>

          <div
            className={cn(
              "mt-3 flex items-center justify-between gap-3 rounded-2xl px-4 py-2 transition-colors",
              online ? "bg-ago-green/25" : "bg-white/10"
            )}
          >
            <span className="text-[15px] font-bold">{online ? "Getting offers" : "Not getting offers"}</span>
            <StaffSwitch
              label="Go online"
              checked={online}
              busy={toggling}
              onChange={() => void onToggle()}
              onText="Online"
              offText="Go online"
              onDark
              size="lg"
            />
          </div>

          {/* Phones: one tappable line; the full tile and stats from sm up. */}
          <button
            type="button"
            onClick={openEarnings}
            className="mt-2 flex min-h-12 w-full items-center justify-between gap-3 rounded-2xl px-1 text-left sm:hidden"
          >
            <span className="text-[15px]">
              Today <strong className="font-display text-xl font-extrabold tabular-nums text-ago-sun">{money(today?.todayEstimateGhs ?? 0)}</strong>
              <span className="text-ago-line"> · {today?.todayTrips ?? today?.todayShopDeliveries ?? 0} trips</span>
            </span>
            <span className="text-sm font-bold text-ago-green-light">Earnings →</span>
          </button>
          <button
            type="button"
            onClick={openEarnings}
            className="mt-3 hidden w-full rounded-2xl bg-white/10 px-4 py-3 text-left transition-colors hover:bg-white/15 active:scale-[0.99] sm:block"
          >
            <span className="block text-xs font-bold uppercase tracking-[0.06em] text-ago-line">Today’s earnings</span>
            <span className="mt-0.5 block font-display text-[40px] font-extrabold leading-none tabular-nums text-ago-sun sm:text-5xl">
              {money(today?.todayEstimateGhs ?? 0)}
            </span>
            <span className="mt-1.5 block text-sm text-ago-green-light">
              {today?.todayTrips ?? today?.todayShopDeliveries ?? 0} trips · tips {money(today?.todayTipsGhs ?? 0)} · see week →
            </span>
          </button>

          <div className="hidden sm:block">
          <StatStrip
            stats={[
              { label: "Trips today", value: String(today?.todayTrips ?? today?.todayShopDeliveries ?? 0) },
              { label: "This week", value: money(today?.weekAmountDue ?? 0) },
              { label: "Week trips", value: String(today?.weekTrips ?? 0) },
            ]}
          />
          </div>
        </div>
      </header>

      <div ref={panelRef} className={cn(PAGE_FRAME, "scroll-mt-4 pt-5")}>
        <StaffTabs
          className="hidden lg:flex"
          tabs={navItems.map((n) => ({ id: n.id, label: n.badge ? `${n.label} (${n.badge})` : n.label }))}
          active={tab}
          onChange={(id) => setTab(id as Tab)}
        />

        {me?.onboardingStatus && !["active", "approved"].includes(me.onboardingStatus) && (
          <Link to="/rider-onboarding" className={cn(staffBtn.outline, "mt-4 w-full lg:w-auto")}>
            Finish rider documents →
          </Link>
        )}

        {tab === "home" && (
          <div className="mt-5 grid gap-4 lg:grid-cols-2 lg:items-start lg:gap-6">
            {!online && (
              <div className={staffCard}>
                <h2 className={staffHeading}>You’re offline</h2>
                <p className="mt-1 text-[15px] text-ago-muted">
                  Like Yango or Uber, you only see jobs while you’re online.
                </p>
                <button type="button" disabled={toggling} onClick={() => void onToggle()} className={cn(staffBtn.primary, "mt-4 w-full")}>
                  {toggling ? "Going online…" : "Go online"}
                </button>
              </div>
            )}

            <section className={cn(staffCard, activeJob && "border-2 border-ago-green")}>
              <div className="flex items-center justify-between gap-2">
                <p className={staffLabel}>Active trip</p>
                {activeJob && (
                  <StatusBadge tone="on" className="capitalize">
                    {activeJob.status}
                  </StatusBadge>
                )}
              </div>
              {!activeJob ? (
                <p className="mt-2 text-[15px] text-ago-muted">
                  No trip in progress.{online ? " Claim an offer when one appears." : " Go online first."}
                </p>
              ) : (
                <>
                  <h2 className="mt-2 text-balance font-display text-2xl font-extrabold tracking-[-0.02em]">{activeJob.title}</h2>
                  <p className="mt-1 text-[15px] text-ago-muted">{activeJob.subtitle}</p>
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
                  {/* Phones use the sticky bar below; larger screens act from the card. */}
                  <div className="mt-5 hidden flex-col gap-2 lg:flex">
                    {tripSteps.map((step, i) => (
                      <button
                        key={step.label}
                        type="button"
                        disabled={step.disabled}
                        onClick={step.run}
                        className={i === 0 || step === nextStep ? staffBtn.primary : staffBtn.outline}
                      >
                        {step.label}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </section>

            {online && offerCount > 0 && (
              <button
                type="button"
                onClick={() => setTab("offers")}
                className="flex min-h-16 w-full items-center justify-between gap-3 rounded-[20px] bg-ago-sun px-4 py-3 text-left active:scale-[0.99]"
              >
                <span>
                  <span className="block font-display text-lg font-extrabold">
                    {offerCount} new offer{offerCount === 1 ? "" : "s"} nearby
                  </span>
                  <span className="block text-sm text-ago-ink">Tap to see and claim</span>
                </span>
                <span className="text-[15px] font-bold">View →</span>
              </button>
            )}

            <section className={staffCard}>
              <p className={staffLabel}>Today so far</p>
              <dl className="mt-3 grid grid-cols-2 gap-3">
                <div>
                  <dt className="text-sm text-ago-muted">Delivery share</dt>
                  <dd className="font-display text-xl font-extrabold tabular-nums">{money(today?.todayDeliveryShareGhs ?? 0)}</dd>
                </div>
                <div>
                  <dt className="text-sm text-ago-muted">Tips</dt>
                  <dd className="font-display text-xl font-extrabold tabular-nums">{money(today?.todayTipsGhs ?? 0)}</dd>
                </div>
                <div>
                  <dt className="text-sm text-ago-muted">Shop runs</dt>
                  <dd className="font-display text-xl font-extrabold tabular-nums">{today?.todayByLine?.shop ?? 0}</dd>
                </div>
                <div>
                  <dt className="text-sm text-ago-muted">Errands / gas</dt>
                  <dd className="font-display text-xl font-extrabold tabular-nums">
                    {(today?.todayByLine?.static ?? 0) + (today?.todayByLine?.gas ?? 0)}
                  </dd>
                </div>
              </dl>
              <p className="mt-3 text-sm text-ago-muted">
                You keep ~{Math.round(sharePct * 100)}% of delivery fees + 100% of tips. Paid Mondays.
              </p>
            </section>
          </div>
        )}

        {tab === "offers" && (
          <section className="mt-5">
            {!online ? (
              <EmptyState
                action={
                  <button type="button" disabled={toggling} onClick={() => void onToggle()} className={cn(staffBtn.primary, "w-full sm:w-auto")}>
                    Go online
                  </button>
                }
              >
                You’re offline. Go online to see jobs you can claim.
              </EmptyState>
            ) : (
              <>
                <h2 className={staffHeading}>Claim a job</h2>
                <p className="mt-1 text-sm text-ago-muted">Earnings are your share of the delivery fee plus any tip.</p>
                {!offerCount ? (
                  <div className="mt-4">
                    <EmptyState>No open jobs right now. Stay online — we’ll show them here.</EmptyState>
                  </div>
                ) : (
                  <ul className="mt-4 grid gap-3 lg:grid-cols-2">
                    {(available?.shop || []).map((o: any) => {
                      const count = (o.cartItems || []).reduce((n: number, c: any) => n + Number(c.quantity || 1), 0);
                      const dd = o.deliveryDetails || {};
                      return (
                        <OfferCard
                          key={o._id}
                          kind="Shop run"
                          earn={riderEarn(o.deliveryFee, o.tipGhs)}
                          title={o.restaurant?.restaurantName || "Shop"}
                          from={o.restaurant?.areaName}
                          to={[dd.areaName, dd.streetName].filter(Boolean).join(", ")}
                          meta={[
                            o.awaitingPriceConfirmation ? "Custom item — price to confirm" : null,
                            count ? `${count} item${count === 1 ? "" : "s"}` : null,
                            `Collect ${money(o.grandTotal ?? o.totalAmount)}`,
                          ]}
                          onClaim={() => void claim(o.restaurant?.restaurantName || "Shop run", () => assignOrder(o._id))}
                        />
                      );
                    })}
                    {(available?.static || []).map((o: any) => (
                      <OfferCard
                        key={o._id}
                        kind="Send a rider"
                        earn={riderEarn(o.quote?.deliveryFeeGhs ?? o.deliveryFee)}
                        title={o.staticOrder || "Errand"}
                        to={o.deliveryLocation}
                        onClaim={() =>
                          void claim("Send-a-rider errand", async () => {
                            const res = await apiFetch(`/api/make-request/delivery-static-orders/${o._id}`, {
                              method: "PATCH",
                              body: JSON.stringify({}),
                            });
                            if (!res.ok) throw new Error("Could not claim request");
                          })
                        }
                      >
                        {o.voiceNoteUrl && <audio src={o.voiceNoteUrl} controls preload="metadata" className="mt-2 w-full" />}
                        <StaticOrderPhotos photoUrls={o.photoUrls} className="mt-2" />
                      </OfferCard>
                    ))}
                    {(available?.gas || []).map((o: any) => (
                      <OfferCard
                        key={o._id}
                        kind="Gas refill"
                        earn={riderEarn(o.deliveryFee)}
                        title={o.deliveryAddress || "Gas refill"}
                        meta={[`Order ${money(o.totalAmount)}`]}
                        onClaim={() => void claim("Gas refill", () => claimServiceOrder({ type: "gas", orderId: o._id }))}
                      />
                    ))}
                    {(available?.wellness || []).map((o: any) => (
                      <OfferCard
                        key={o._id}
                        kind="Wellness"
                        earn={riderEarn(o.deliveryFee)}
                        title="Sealed wellness package"
                        to={o.deliveryAddress}
                        onClaim={() => void claim("Wellness delivery", () => claimServiceOrder({ type: "wellness", orderId: o._id }))}
                      />
                    ))}
                  </ul>
                )}
              </>
            )}
          </section>
        )}

        {tab === "earnings" && (
          <section className="mt-5 grid gap-4 lg:grid-cols-2 lg:items-start lg:gap-6">
            <div className={staffCard}>
              <p className={staffLabel}>Today</p>
              <p className="mt-1 font-display text-5xl font-extrabold tabular-nums">{money(today?.todayEstimateGhs ?? 0)}</p>
              <Disclosure summary="Show breakdown" className="mt-3">
                <dl className="grid grid-cols-2 gap-3">
                  <div>
                    <dt className="text-sm text-ago-muted">Fee share</dt>
                    <dd className="font-display text-xl font-extrabold tabular-nums">{money(today?.todayDeliveryShareGhs ?? 0)}</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-ago-muted">Tips</dt>
                    <dd className="font-display text-xl font-extrabold tabular-nums">{money(today?.todayTipsGhs ?? 0)}</dd>
                  </div>
                </dl>
              </Disclosure>
            </div>

            <div className={staffCard}>
              <p className={staffLabel}>This week</p>
              <p className="mt-1 font-display text-4xl font-extrabold tabular-nums">{money(today?.weekAmountDue ?? 0)}</p>
              <p className="mt-1 text-[15px] text-ago-muted">
                {today?.weekTrips ?? 0} trips ·{" "}
                <StatusBadge tone={today?.weekIsPaid ? "on" : "warn"}>{today?.weekIsPaid ? "Paid" : "Pending Monday payout"}</StatusBadge>
              </p>
              {today?.weekStart && (
                <p className="mt-2 text-sm text-ago-muted">
                  {new Date(today.weekStart).toLocaleDateString()} –{" "}
                  {today.weekEnd ? new Date(today.weekEnd).toLocaleDateString() : "Sun"}
                </p>
              )}
              <Disclosure summary="Week by job type" className="mt-3">
                <div className="divide-y divide-ago-line">
                  {weekLines.map((l) => (
                    <EarningsBar key={l.key} label={l.label} amount={Number(l.earningsGhs) || 0} count={Number(l.count) || 0} max={weekMax} />
                  ))}
                </div>
              </Disclosure>
            </div>

            <p className="text-sm leading-relaxed text-ago-muted lg:col-span-2">
              Earnings are your share of delivery / service fees plus tips. Item totals go to the shop — you collect
              them for the customer, but they are not your pay.
            </p>

            <div className={cn(staffCard, "lg:col-span-2")}>
              <p className={staffLabel}>End of day</p>
              <h3 className={cn(staffHeading, "mt-1")}>Cash remittance</h3>
              <p className="mt-1 text-[15px] text-ago-muted">
                Hand over <strong className="text-ago-ink">all</strong> customer cash to your handler at the end of the day.
                Your fee share and tips are paid on Monday — don’t keep them in cash.
              </p>
              <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div>
                  <dt className="text-sm text-ago-muted">Collected (est.)</dt>
                  <dd className="font-display text-xl font-extrabold tabular-nums">{money(remittance?.expectedCollectedGhs)}</dd>
                </div>
                <div>
                  <dt className="text-sm text-ago-muted">Due Monday</dt>
                  <dd className="font-display text-xl font-extrabold tabular-nums">
                    {money(remittance?.mondayDueGhs ?? Number(remittance?.feeShareGhs || 0) + Number(remittance?.tipsGhs || 0))}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-ago-muted">Hand to handler</dt>
                  <dd className="font-display text-xl font-extrabold tabular-nums text-ago-green-deep">{money(remittance?.expectedRemitGhs)}</dd>
                </div>
                <div>
                  <dt className="text-sm text-ago-muted">Status</dt>
                  <dd className="mt-0.5">
                    <StatusBadge tone={remittance?.status === "handler_confirmed" || remittance?.status === "admin_cleared" ? "on" : "warn"} className="capitalize">
                      {(remittance?.status || "open").replace(/_/g, " ")}
                    </StatusBadge>
                  </dd>
                </div>
              </dl>
              {remittance?.declaredRemitGhs != null && (
                <p className="mt-3 text-[15px]">
                  Declared {money(remittance.declaredRemitGhs)}
                  {Math.abs(Number(remittance.varianceGhs || 0)) >= 0.01 && (
                    <span className={Number(remittance.varianceGhs) < 0 ? " font-bold text-ago-red-deep" : " font-bold text-ago-green-deep"}>
                      {" "}
                      · variance {money(remittance.varianceGhs)}
                    </span>
                  )}
                </p>
              )}
              {remittance && !["handler_confirmed", "admin_cleared"].includes(remittance.status) && (
                <div className="mt-4 grid gap-3 border-t border-ago-line pt-4 sm:grid-cols-2">
                  <label className={staffField}>
                    Amount handing to handler (₵)
                    <input
                      type="number"
                      inputMode="decimal"
                      min={0}
                      step="0.01"
                      className={cn(staffInput, "tabular-nums")}
                      placeholder={String(remittance.expectedRemitGhs ?? 0)}
                      value={remitAmount}
                      onChange={(e) => setRemitAmount(e.target.value)}
                    />
                  </label>
                  <label className={staffField}>
                    Note <span className="font-normal text-ago-muted">(optional)</span>
                    <input type="text" className={staffInput} value={remitNote} onChange={(e) => setRemitNote(e.target.value)} />
                  </label>
                  <button
                    type="button"
                    disabled={submittingRemit}
                    className={cn(staffBtn.primary, "w-full sm:col-span-2 sm:w-auto sm:justify-self-start")}
                    onClick={() => {
                      const amount = remitAmount === "" ? Number(remittance.expectedRemitGhs) : Number(remitAmount);
                      void submitRemit({ declaredRemitGhs: amount, note: remitNote || undefined })
                        .then(() => {
                          toast.success("Remittance submitted to handler");
                          setRemitAmount("");
                          setRemitNote("");
                          void refetchRemit();
                          void refetchToday();
                        })
                        .catch((e) => toast.error(e instanceof Error ? e.message : "Failed"));
                    }}
                  >
                    {submittingRemit ? "Submitting…" : "Submit to handler"}
                  </button>
                </div>
              )}
            </div>
          </section>
        )}

        {tab === "bins" && me?.isBinCollector && (
          <div className="mt-5">
            <BinCollectorPanel />
          </div>
        )}

        {tab === "activity" && (
          <section className="mt-5">
            <h2 className={staffHeading}>All my jobs</h2>
            {!jobs.length ? (
              <div className="mt-4">
                <EmptyState>No jobs yet — go online and claim an offer.</EmptyState>
              </div>
            ) : (
              <>
                <ul className="mt-4 grid gap-3 lg:grid-cols-2">
                  {shownJobs.map((j) => (
                    <li key={`${j.kind}-${j.id}`} className={staffCard}>
                      <div className="flex items-start justify-between gap-2">
                        <p className="min-w-0 font-bold">{j.title}</p>
                        {j.amountGhs != null && (
                          <span className="shrink-0 font-display text-lg font-extrabold tabular-nums">{money(j.amountGhs)}</span>
                        )}
                      </div>
                      <p className="mt-0.5 text-[15px] text-ago-muted">{j.subtitle}</p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <StatusBadge tone={isActiveInboxStatus(j.status) ? "on" : "neutral"} className="capitalize">
                          {j.status}
                        </StatusBadge>
                        <StatusBadge tone="neutral" className="capitalize">
                          {j.kind}
                        </StatusBadge>
                      </div>
                      {isActiveInboxStatus(j.status) && (
                        <details className="mt-1">
                          <summary className="inline-flex min-h-11 cursor-pointer items-center text-sm font-bold text-ago-green-deep">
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
                </ul>
                {moreJobs}
              </>
            )}
          </section>
        )}
      </div>

      {/* Active trip: next step within thumb reach, above the section bar */}
      {showTripBar && (
        <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 border-t border-ago-line bg-white px-4 py-3 shadow-[0_-4px_16px_rgba(26,23,20,0.08)] lg:hidden">
          <p className="truncate text-sm font-bold text-ago-muted">
            {activeJob?.title} · <span className="capitalize">{activeJob?.status}</span>
          </p>
          <div className="mt-2 flex gap-2">
            {nextStep && (
              <button type="button" onClick={nextStep.run} className={cn(staffBtn.primary, "min-h-14 flex-1 text-base")}>
                {nextStep.label}
              </button>
            )}
            {customerPhone && (
              <>
                <a href={`tel:${customerPhone}`} aria-label="Call customer" className={cn(staffBtn.secondary, "min-h-14 w-14 px-0")}>
                  <Phone className="size-5" aria-hidden />
                </a>
                <a
                  href={`https://wa.me/${whatsappNumber(customerPhone)}`}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="WhatsApp customer"
                  className={cn(staffBtn.secondary, "min-h-14 w-14 px-0")}
                >
                  <MessageCircle className="size-5" aria-hidden />
                </a>
              </>
            )}
          </div>
        </div>
      )}

      <StaffBottomNav label="Rider sections" items={navItems} active={tab} onChange={(id) => setTab(id as Tab)} />
      {dialog}
    </div>
  );
};

/** Claimable job: what it pays, where it goes, and one big Claim button. */
const OfferCard = ({
  kind,
  earn,
  title,
  from,
  to,
  meta = [],
  onClaim,
  children,
}: {
  kind: string;
  earn?: number;
  title: string;
  from?: string;
  to?: string;
  meta?: (string | null | undefined)[];
  onClaim: () => void;
  children?: React.ReactNode;
}) => (
  <li className={staffCard}>
    <div className="flex items-start justify-between gap-3">
      <StatusBadge tone="neutral">{kind}</StatusBadge>
      {earn != null && (
        <span className="text-right">
          <span className="block text-xs font-bold uppercase tracking-[0.06em] text-ago-muted">You earn</span>
          <span className="block font-display text-2xl font-extrabold tabular-nums text-ago-green-deep">{money(earn)}</span>
        </span>
      )}
    </div>
    <p className="mt-2 line-clamp-3 whitespace-pre-wrap text-base font-bold">{title}</p>
    {(from || to) && (
      <p className="mt-1 text-[15px] text-ago-ink">
        {from ? <span>{from}</span> : null}
        {from && to ? <span className="text-ago-muted"> → </span> : null}
        {to ? <span>{to}</span> : null}
      </p>
    )}
    {meta.filter(Boolean).length > 0 && <p className="mt-1 text-sm tabular-nums text-ago-muted">{meta.filter(Boolean).join(" · ")}</p>}
    {children}
    <button type="button" onClick={onClaim} className={cn(staffBtn.primary, "mt-3 min-h-14 w-full text-base")}>
      Claim
    </button>
  </li>
);

/** Ghana numbers for wa.me: 024… -> 23324…; leaves international numbers alone. */
const whatsappNumber = (phone: string) => {
  const digits = phone.replace(/\D/g, "");
  return digits.startsWith("0") ? `233${digits.slice(1)}` : digits;
};

export default DeliveryDashboard;
