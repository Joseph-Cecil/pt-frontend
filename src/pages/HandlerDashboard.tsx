import { useState } from "react";
import { Navigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "@/auth/AuthProvider";
import {
  useAssignJob,
  useConfirmRemittance,
  useCreateDeliveryPersonnel,
  useGetAllHandlers,
  useHandlerOpsBoard,
  useHandlerRemittances,
} from "@/api/HandlerApi";
import StaffShell, { StaffTabs } from "@/components/staff/StaffShell";
import { Banknote, Bike, ListTodo, Timer } from "lucide-react";
import { cn } from "@/lib/utils";
import { StaffBottomNav, type StaffNavItem } from "@/components/staff/StaffNav";
import { EmptyState, StaffSkeleton, StatusBadge } from "@/components/staff/StaffUi";
import { STAFF_NAV_PAD, staffBtn, staffCard, staffField, staffHeading, staffInput } from "@/components/staff/staffStyles";

type Tab = "queue" | "riders" | "cash" | "stages";

const money = (n?: number | null) =>
  n == null || Number.isNaN(Number(n)) ? "—" : `₵${Number(n).toFixed(2)}`;

const HandlerDashboard = () => {
  const { user, isAuthenticated } = useAuth();
  const isSuperadmin = user?.role === "superadmin";
  const { data: handlers } = useGetAllHandlers(isSuperadmin);
  const [scopeHandlerId, setScopeHandlerId] = useState("");
  const { data: ops, isLoading } = useHandlerOpsBoard(
    isSuperadmin ? scopeHandlerId || undefined : undefined
  );
  const { data: remitData, refetch: refetchRemit } = useHandlerRemittances(
    undefined,
    !isSuperadmin
  );
  const { mutateAsync: assignJob, isLoading: assigning } = useAssignJob();
  const { mutateAsync: createRider } = useCreateDeliveryPersonnel();
  const { mutateAsync: confirmRemit, isLoading: confirming } = useConfirmRemittance();
  const [tab, setTab] = useState<Tab>("queue");
  const [riderPick, setRiderPick] = useState<Record<string, string>>({});
  const [showCreate, setShowCreate] = useState(false);
  const [disputeId, setDisputeId] = useState<string | null>(null);
  const [disputeReason, setDisputeReason] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    phoneNumber: "",
    areaName: "",
    streetName: "",
    houseNumber: "1",
    password: "",
  });

  const riders = ops?.riders || [];
  const defaultRider = riders[0]?._id || "";
  const remitRows = remitData?.rows || [];
  const remitSummary = remitData?.summary;

  if (!isAuthenticated) return <Navigate to="/staff/login" replace />;
  if (user?.role && user.role !== "handler" && user.role !== "superadmin") {
    return <Navigate to="/" replace />;
  }

  const assign = (kind: string, orderId: string) => {
    const riderId = riderPick[orderId] || defaultRider;
    if (!riderId) return;
    void assignJob({
      kind,
      orderId,
      riderId,
      ...(isSuperadmin && scopeHandlerId ? { handlerId: scopeHandlerId } : {}),
    });
  };

  // One list for everything counted under "Needs eye", so the header number
  // and the list always agree.
  const needsEyeItems = (() => {
    const n = ops?.needsEye || {};
    const shopName = (o: any) => o.restaurant?.restaurantName || "Shop order";
    return [
      ...(n.lateAssigned || []).map((o: any) => ({
        key: `late-${o._id}`,
        kind: "Late",
        title: shopName(o),
        detail: `${o.status} · rider ${o.deliveryPersonnel?.name || "?"}`,
      })),
      ...(n.unassignedShop || []).map((o: any) => ({
        key: `shop-${o._id}`,
        kind: "Unassigned shop",
        title: shopName(o),
        detail: `${o.status} · waiting for a rider`,
      })),
      ...(n.unassignedStatic || []).map((o: any) => ({
        key: `static-${o._id}`,
        kind: "Unassigned errand",
        title: o.staticOrder || o.deliveryLocation || "Send-a-rider request",
        detail: o.deliveryLocation ? `To ${o.deliveryLocation}` : o.status,
      })),
      ...(n.unassignedGas || []).map((o: any) => ({
        key: `gas-${o._id}`,
        kind: "Unassigned gas",
        title: o.deliveryAddress || "Gas refill",
        detail: o.status,
      })),
      ...(n.unassignedWellness || []).map((o: any) => ({
        key: `well-${o._id}`,
        kind: "Unassigned wellness",
        title: o.deliveryAddress || "Wellness delivery",
        detail: o.status,
      })),
      ...(n.unassignedBin || []).map((b: any) => ({
        key: `bin-${b._id}`,
        kind: "Bin",
        title: [b.trackingId, b.areaName].filter(Boolean).join(" · "),
        detail: [b.landmark, b.feeGhs != null ? `₵${Number(b.feeGhs).toFixed(0)}` : null].filter(Boolean).join(" · "),
      })),
    ];
  })();

  const navItems: StaffNavItem[] = [
    { id: "queue", label: "Queue", icon: ListTodo, badge: (ops?.unassignedShop?.length || 0) + needsEyeItems.length || undefined },
    { id: "riders", label: "Riders", icon: Bike },
    { id: "cash", label: "Cash", icon: Banknote, badge: remitSummary?.pendingConfirm || undefined },
    { id: "stages", label: "Stages", icon: Timer },
  ];

  return (
    <StaffShell
      role="Handler"
      title="Ops board"
      subtitle="Unassigned queue, late jobs that need your eye, and end-of-day cash from your riders."
      className={STAFF_NAV_PAD}
      stats={[
        { label: "Needs eye", value: String(needsEyeItems.length) },
        { label: "Riders", value: String(riders.length) },
        { label: "Today remit due", value: money(remitSummary?.expectedRemitGhs) },
        { label: "Pending confirm", value: String(remitSummary?.pendingConfirm ?? 0) },
      ]}
    >
      <StaffTabs
        className="hidden lg:flex"
        tabs={navItems.map((n) => ({ id: n.id, label: n.badge ? `${n.label} (${n.badge})` : n.label }))}
        active={tab}
        onChange={(id) => setTab(id as Tab)}
      />

      {isSuperadmin && (
        <label className={cn(staffField, "max-w-sm lg:mt-4")}>
          Handler team
          <select
            className={staffInput}
            value={scopeHandlerId}
            onChange={(e) => {
              setScopeHandlerId(e.target.value);
              setRiderPick({});
            }}
          >
            <option value="">All riders</option>
            {(handlers || []).map((h: { _id: string; name: string }) => (
              <option key={h._id} value={h._id}>
                {h.name}
              </option>
            ))}
          </select>
        </label>
      )}

      {isLoading && <StaffSkeleton className="mt-5" />}

      {tab === "queue" && !isLoading && (
        <div className="mt-5 space-y-6 lg:grid lg:grid-cols-2 lg:items-start lg:gap-6 lg:space-y-0">
          <section>
            <h2 className={staffHeading}>Unassigned shop jobs ({ops?.unassignedShop?.length || 0})</h2>
            {!ops?.unassignedShop?.length ? (
              <div className="mt-3">
                <EmptyState>Queue clear. New shop jobs without a rider land here.</EmptyState>
              </div>
            ) : (
              <ul className="mt-3 space-y-3">
                {(ops?.unassignedShop || []).map((o: any) => (
                  <li key={o._id} className={staffCard}>
                    <div className="flex items-start justify-between gap-2">
                      <p className="min-w-0 font-bold">{o.restaurant?.restaurantName || "Shop"}</p>
                      <StatusBadge tone="warn" className="capitalize">{o.status}</StatusBadge>
                    </div>
                    <p className="text-[15px] text-ago-muted">{o.restaurant?.areaName}</p>
                    <div className="mt-3 grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
                      <label className={staffField}>
                        Rider
                        <select
                          className={staffInput}
                          value={riderPick[o._id] || defaultRider}
                          onChange={(e) => setRiderPick((p) => ({ ...p, [o._id]: e.target.value }))}
                        >
                          {riders.map((r: any) => (
                            <option key={r._id} value={r._id}>
                              {r.name}
                              {r.isOnline ? " · online" : ""}
                            </option>
                          ))}
                        </select>
                      </label>
                      <button
                        type="button"
                        disabled={assigning || !riders.length}
                        onClick={() => assign("shop", o._id)}
                        className={cn(staffBtn.primary, "w-full sm:w-auto")}
                      >
                        {assigning ? "Assigning…" : "Assign"}
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <h2 className={staffHeading}>Needs your eye ({needsEyeItems.length})</h2>
            <p className="mt-1 text-sm text-ago-muted">
              Assigned jobs running late, and jobs of any kind still waiting for a rider.
            </p>
            {!needsEyeItems.length ? (
              <div className="mt-3">
                <EmptyState>Nothing late. Good.</EmptyState>
              </div>
            ) : (
              <ul className="mt-3 space-y-2">
                {needsEyeItems.map((item) => (
                  <li key={item.key} className={staffCard}>
                    <StatusBadge tone={item.kind === "Late" ? "warn" : "neutral"}>{item.kind}</StatusBadge>
                    <p className="mt-1.5 font-bold">{item.title}</p>
                    {item.detail && <p className="text-[15px] text-ago-muted">{item.detail}</p>}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}

      {tab === "riders" && (
        <div className="mt-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className={staffHeading}>Your riders ({riders.length})</h2>
            <button type="button" onClick={() => setShowCreate((v) => !v)} className={staffBtn.secondary} aria-expanded={showCreate}>
              {showCreate ? "Cancel" : "Add rider"}
            </button>
          </div>
          {showCreate && (
            <div className={cn(staffCard, "mt-4 grid gap-3 sm:grid-cols-2")}>
              {RIDER_FIELDS.map(({ key, label, type, inputMode, autoComplete }) => (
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
                className={cn(staffBtn.primary, "w-full sm:col-span-2")}
                onClick={() =>
                  void createRider(form).then(() => {
                    setShowCreate(false);
                    setForm({ name: "", email: "", phoneNumber: "", areaName: "", streetName: "", houseNumber: "1", password: "" });
                  })
                }
              >
                Create rider
              </button>
            </div>
          )}
          {!riders.length ? (
            <div className="mt-4">
              <EmptyState>No riders on your team yet. Add one above.</EmptyState>
            </div>
          ) : (
            <ul className="mt-4 grid gap-2 lg:grid-cols-2">
              {riders.map((r: any) => (
                <li key={r._id} className={cn(staffCard, "flex items-center justify-between gap-3")}>
                  <div className="min-w-0">
                    <p className="font-bold">{r.name}</p>
                    <p className="text-[15px] text-ago-muted">
                      {r.zone || r.areaName} · {r.onboardingStatus || "no docs"}
                    </p>
                  </div>
                  <StatusBadge tone={r.isOnline ? "on" : "off"} className="shrink-0">
                    {r.isOnline ? "Online" : "Offline"}
                  </StatusBadge>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {tab === "cash" && (
        <div className="mt-5 space-y-5">
          <div>
            <h2 className={staffHeading}>Rider remittances</h2>
            <p className="mt-1 text-[15px] text-ago-muted">
              Confirm cash handed over. Admin sees the same numbers — variances stay open until cleared.
            </p>
            <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                ["Expected", money(remitSummary?.expectedRemitGhs)],
                ["Declared", money(remitSummary?.declaredRemitGhs)],
                ["Pending", String(remitSummary?.pendingConfirm ?? 0)],
                ["Disputed", String(remitSummary?.disputed ?? 0)],
              ].map(([label, value]) => (
                <div key={label} className="rounded-[20px] bg-ago-sand px-4 py-3">
                  <dt className="text-xs font-bold uppercase tracking-[0.06em] text-ago-muted">{label}</dt>
                  <dd className="mt-0.5 font-display text-xl font-extrabold tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {!remitRows.length ? (
            <EmptyState>No remittances for today yet. Riders submit them at the end of the day.</EmptyState>
          ) : (
            <ul className="grid gap-3 lg:grid-cols-2">
              {remitRows.map((row: any) => {
                const rider = row.riderId;
                const name = typeof rider === "object" && rider?.name ? rider.name : "Rider";
                const variance = Number(row.varianceGhs || 0);
                return (
                  <li key={row._id} className={staffCard}>
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-bold">{name}</p>
                      <StatusBadge
                        tone={row.status === "submitted" ? "warn" : row.status === "disputed" ? "off" : "on"}
                        className="capitalize"
                      >
                        {String(row.status || "").replace(/_/g, " ")}
                      </StatusBadge>
                    </div>
                    <dl className="mt-2 grid grid-cols-2 gap-2 text-[15px]">
                      <div>
                        <dt className="text-sm text-ago-muted">Expected</dt>
                        <dd className="font-bold tabular-nums">{money(row.expectedRemitGhs)}</dd>
                      </div>
                      <div>
                        <dt className="text-sm text-ago-muted">Declared</dt>
                        <dd className="font-bold tabular-nums">{money(row.declaredRemitGhs)}</dd>
                      </div>
                    </dl>
                    {row.declaredRemitGhs != null && Math.abs(variance) >= 0.01 && (
                      <p className={cn("mt-1 text-[15px] font-bold", variance < 0 ? "text-ago-red-deep" : "text-ago-green-deep")}>
                        Variance {money(row.varianceGhs)}
                      </p>
                    )}
                    {row.status === "submitted" && disputeId !== row._id && (
                      <div className="mt-3 grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          disabled={confirming}
                          className={staffBtn.primary}
                          onClick={() => void confirmRemit({ remittanceId: row._id, confirm: true }).then(() => refetchRemit())}
                        >
                          Confirm received
                        </button>
                        <button type="button" className={staffBtn.danger} onClick={() => setDisputeId(row._id)}>
                          Dispute
                        </button>
                      </div>
                    )}
                    {disputeId === row._id && (
                      <div className="mt-3 space-y-2 rounded-2xl bg-ago-red-tint p-3">
                        <label className={staffField}>
                          What’s wrong with the amount?
                          <input className={staffInput} value={disputeReason} onChange={(e) => setDisputeReason(e.target.value)} />
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            disabled={confirming || disputeReason.trim().length < 2}
                            className={staffBtn.dangerSolid}
                            onClick={() =>
                              void confirmRemit({ remittanceId: row._id, confirm: false, disputeReason })
                                .then(() => {
                                  setDisputeId(null);
                                  setDisputeReason("");
                                  void refetchRemit();
                                })
                                .catch((e) => toast.error(e instanceof Error ? e.message : "Failed"))
                            }
                          >
                            Submit dispute
                          </button>
                          <button type="button" className={staffBtn.secondary} onClick={() => setDisputeId(null)}>
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}

      {tab === "stages" && (
        <div className="mt-5">
          <h2 className={staffHeading}>Stage splits · last 7 days</h2>
          <p className="mt-1 text-pretty text-[15px] text-ago-muted">Paid/delivered only · wait at shop is the leak.</p>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="Wait at shop" value={ops?.stages?.avgWaitAtShopMin != null ? `${ops.stages.avgWaitAtShopMin} min` : "—"} />
            <Stat label="On the road" value={ops?.stages?.avgOnRoadMin != null ? `${ops.stages.avgOnRoadMin} min` : "—"} />
            <Stat
              label="Finding customer"
              value={ops?.stages?.avgFindingCustomerMin != null ? `${ops.stages.avgFindingCustomerMin} min` : "—"}
            />
            <Stat label="Samples" value={String(ops?.stages?.sampleCount ?? 0)} />
          </div>
          <h3 className={cn(staffHeading, "mt-8 text-lg")}>By zone</h3>
          {!ops?.zones?.length ? (
            <div className="mt-3">
              <EmptyState>No delivered jobs this week yet.</EmptyState>
            </div>
          ) : (
            <ul className="mt-3 divide-y divide-ago-line rounded-[20px] border border-ago-line">
              {(ops?.zones || []).map((z: any) => (
                <li key={z.zone} className="flex justify-between gap-3 px-4 py-3 text-[15px]">
                  <span className="font-bold">{z.zone}</span>
                  <span className="tabular-nums text-ago-muted">
                    {z.delivered} delivered{z.avgMinutes != null ? ` · ${z.avgMinutes} min avg` : ""}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <StaffBottomNav label="Handler sections" items={navItems} active={tab} onChange={(id) => setTab(id as Tab)} />
    </StaffShell>
  );
};

const RIDER_FIELDS: {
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

const Stat = ({ label, value }: { label: string; value: string }) => (
  <div className="rounded-[20px] bg-ago-sand px-4 py-3">
    <p className="text-xs font-bold uppercase tracking-[0.06em] text-ago-muted">{label}</p>
    <p className="mt-1 font-display text-2xl font-extrabold tabular-nums">{value}</p>
  </div>
);

export default HandlerDashboard;
