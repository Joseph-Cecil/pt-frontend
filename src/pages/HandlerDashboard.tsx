import { useMemo, useState } from "react";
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

  const lateCount = useMemo(() => {
    const n = ops?.needsEye;
    if (!n) return 0;
    return (
      (n.unassignedShop?.length || 0) +
      (n.lateAssigned?.length || 0) +
      (n.unassignedStatic?.length || 0) +
      (n.unassignedGas?.length || 0) +
      (n.unassignedWellness?.length || 0) +
      (n.unassignedBin?.length || 0)
    );
  }, [ops]);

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

  return (
    <StaffShell
      role="Handler"
      title="Ops board"
      subtitle="Unassigned queue, late jobs that need your eye, and end-of-day cash from your riders."
      stats={[
        { label: "Needs eye", value: String(lateCount) },
        { label: "Riders", value: String(riders.length) },
        {
          label: "Today remit due",
          value: money(remitSummary?.expectedRemitGhs),
        },
        {
          label: "Pending confirm",
          value: String(remitSummary?.pendingConfirm ?? 0),
        },
      ]}
    >
      <StaffTabs
        tabs={[
          { id: "queue", label: "Queue" },
          { id: "riders", label: "Riders" },
          { id: "cash", label: "Cash" },
          { id: "stages", label: "Stages" },
        ]}
        active={tab}
        onChange={(id) => setTab(id as Tab)}
      />

      {isSuperadmin && (
        <label className="mt-4 flex max-w-sm flex-col gap-1 text-sm">
          <span className="text-ago-ink/60">Handler team</span>
          <select
            className="h-10 border border-ago-line bg-white px-3"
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

      {isLoading && <p className="mt-8 text-sm text-ago-ink/60">Loading…</p>}

      {tab === "queue" && (
        <div className="mt-6 space-y-8">
          <section>
            <p className="kicker">Assign</p>
            <h2 className="font-heading text-xl font-semibold">Unassigned shop jobs</h2>
            <ul className="mt-3 divide-y divide-ago-line border-t border-ago-line">
              {(ops?.unassignedShop || []).map((o: any) => (
                <li key={o._id} className="flex flex-wrap items-center gap-2 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-heading font-semibold">
                      {o.restaurant?.restaurantName || "Shop"}
                    </p>
                    <p className="text-xs text-ago-ink/60">
                      {o.status} · {o.restaurant?.areaName}
                    </p>
                  </div>
                  <select
                    className="rounded-[4px] border border-ago-line bg-white px-2 py-1 text-sm"
                    value={riderPick[o._id] || defaultRider}
                    onChange={(e) =>
                      setRiderPick((p) => ({ ...p, [o._id]: e.target.value }))
                    }
                  >
                    {riders.map((r: any) => (
                      <option key={r._id} value={r._id}>
                        {r.name}
                        {r.isOnline ? " · on" : ""}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={assigning || !riders.length}
                    onClick={() => assign("shop", o._id)}
                    className="border border-ago-green px-3 py-1.5 font-heading text-sm text-ago-green-deep"
                  >
                    Assign
                  </button>
                </li>
              ))}
              {!ops?.unassignedShop?.length && (
                <li className="py-6 text-sm text-ago-ink/50">Queue clear.</li>
              )}
            </ul>
          </section>

          <section>
            <p className="kicker">Needs your eye</p>
            <h2 className="font-heading text-xl font-semibold">Late / ageing</h2>
            <ul className="mt-3 divide-y divide-ago-line border-t border-ago-line">
              {(ops?.needsEye?.lateAssigned || []).map((o: any) => (
                <li key={o._id} className="py-3 text-sm">
                  <span className="font-heading font-semibold">
                    {o.restaurant?.restaurantName || "Order"}
                  </span>{" "}
                  · {o.status} · rider {o.deliveryPersonnel?.name || "?"}
                </li>
              ))}
              {(ops?.needsEye?.unassignedShop || []).slice(0, 5).map((o: any) => (
                <li key={`u-${o._id}`} className="py-3 text-sm">
                  Unassigned shop · {o.restaurant?.restaurantName} · ageing
                </li>
              ))}
              {(ops?.needsEye?.unassignedBin || []).map((b: any) => (
                <li key={`bin-${b._id}`} className="py-3 text-sm tabular-nums">
                  Bin · {b.trackingId} · {b.areaName} · {b.landmark} · ₵
                  {Number(b.feeGhs || 0).toFixed(0)}
                </li>
              ))}
              {!lateCount && <li className="py-6 text-sm text-ago-ink/50">Nothing late. Good.</li>}
            </ul>
          </section>
        </div>
      )}

      {tab === "riders" && (
        <div className="mt-6">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-xl font-semibold">Your riders</h2>
            <button
              type="button"
              onClick={() => setShowCreate((v) => !v)}
              className="text-sm text-ago-green-deep"
            >
              {showCreate ? "Cancel" : "Add rider"}
            </button>
          </div>
          {showCreate && (
            <div className="mt-4 space-y-2 rounded-[4px] border border-ago-line bg-white p-3">
              {(
                [
                  ["name", "Name"],
                  ["email", "Email"],
                  ["phoneNumber", "Phone"],
                  ["areaName", "Area"],
                  ["password", "Password"],
                ] as const
              ).map(([key, label]) => (
                <input
                  key={key}
                  type={key === "password" ? "password" : "text"}
                  placeholder={label}
                  className="w-full rounded-[4px] border border-ago-line px-3 py-2 text-sm"
                  value={form[key]}
                  onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                />
              ))}
              <button
                type="button"
                className="w-full border border-ago-green py-2 font-heading text-ago-green-deep"
                onClick={() =>
                  void createRider(form).then(() => {
                    setShowCreate(false);
                    setForm({
                      name: "",
                      email: "",
                      phoneNumber: "",
                      areaName: "",
                      streetName: "",
                      houseNumber: "1",
                      password: "",
                    });
                  })
                }
              >
                Create
              </button>
            </div>
          )}
          <ul className="mt-4 divide-y divide-ago-line border-t border-ago-line">
            {riders.map((r: any) => (
              <li key={r._id} className="flex justify-between gap-3 py-3">
                <div>
                  <p className="font-heading font-semibold">{r.name}</p>
                  <p className="text-xs text-ago-ink/60">
                    {r.zone || r.areaName} · {r.onboardingStatus || "no docs"}
                  </p>
                </div>
                <span
                  className={`text-xs uppercase tracking-[0.12em] ${
                    r.isOnline ? "text-ago-green-deep" : "text-ago-ink/40"
                  }`}
                >
                  {r.isOnline ? "Online" : "Offline"}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {tab === "cash" && (
        <div className="mt-6 space-y-6">
          <div>
            <p className="kicker">End of day</p>
            <h2 className="font-heading text-xl font-semibold">Rider remittances</h2>
            <p className="mt-1 text-sm text-ago-ink/60">
              Confirm cash handed over. Admin sees the same numbers — variances stay open until
              cleared.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3 border border-ago-line p-3 text-sm sm:grid-cols-4">
              <div>
                <p className="text-ago-ink/50">Expected</p>
                <p className="font-heading text-lg tabular-nums">
                  {money(remitSummary?.expectedRemitGhs)}
                </p>
              </div>
              <div>
                <p className="text-ago-ink/50">Declared</p>
                <p className="font-heading text-lg tabular-nums">
                  {money(remitSummary?.declaredRemitGhs)}
                </p>
              </div>
              <div>
                <p className="text-ago-ink/50">Pending</p>
                <p className="font-heading text-lg tabular-nums">
                  {remitSummary?.pendingConfirm ?? 0}
                </p>
              </div>
              <div>
                <p className="text-ago-ink/50">Disputed</p>
                <p className="font-heading text-lg tabular-nums">
                  {remitSummary?.disputed ?? 0}
                </p>
              </div>
            </div>
          </div>

          <ul className="divide-y divide-ago-line border border-ago-line">
            {remitRows.map((row: any) => {
              const rider = row.riderId;
              const name =
                typeof rider === "object" && rider?.name ? rider.name : "Rider";
              return (
                <li key={row._id} className="space-y-2 px-4 py-3 text-sm">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-heading font-semibold">{name}</p>
                    <span className="text-xs uppercase tracking-[0.12em] text-ago-ink/55">
                      {String(row.status || "").replace(/_/g, " ")}
                    </span>
                  </div>
                  <p className="tabular-nums text-ago-ink/70">
                    Expected {money(row.expectedRemitGhs)} · Declared{" "}
                    {money(row.declaredRemitGhs)}
                    {row.declaredRemitGhs != null &&
                      Math.abs(Number(row.varianceGhs || 0)) >= 0.01 && (
                        <span
                          className={
                            Number(row.varianceGhs) < 0
                              ? " text-ago-red-deep"
                              : " text-ago-green-deep"
                          }
                        >
                          {" "}
                          · var {money(row.varianceGhs)}
                        </span>
                      )}
                  </p>
                  {row.status === "submitted" && (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={confirming}
                        className="border border-ago-green px-3 py-1.5 text-ago-green-deep"
                        onClick={() =>
                          void confirmRemit({
                            remittanceId: row._id,
                            confirm: true,
                          }).then(() => refetchRemit())
                        }
                      >
                        Confirm received
                      </button>
                      <button
                        type="button"
                        className="border border-ago-line px-3 py-1.5"
                        onClick={() => setDisputeId(row._id)}
                      >
                        Dispute
                      </button>
                    </div>
                  )}
                  {disputeId === row._id && (
                    <div className="flex flex-wrap gap-2">
                      <input
                        className="min-w-[12rem] flex-1 border border-ago-line px-2 py-1.5"
                        placeholder="Why?"
                        value={disputeReason}
                        onChange={(e) => setDisputeReason(e.target.value)}
                      />
                      <button
                        type="button"
                        disabled={confirming}
                        className="border border-ago-line px-3 py-1.5 text-ago-red-deep"
                        onClick={() =>
                          void confirmRemit({
                            remittanceId: row._id,
                            confirm: false,
                            disputeReason,
                          })
                            .then(() => {
                              setDisputeId(null);
                              setDisputeReason("");
                              void refetchRemit();
                            })
                            .catch((e) =>
                              toast.error(e instanceof Error ? e.message : "Failed")
                            )
                        }
                      >
                        Submit dispute
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
            {!remitRows.length && (
              <li className="px-4 py-8 text-center text-ago-ink/50">
                No remittances for today yet.
              </li>
            )}
          </ul>
        </div>
      )}

      {tab === "stages" && (
        <div className="mt-6">
          <p className="kicker">Stage splits</p>
          <h2 className="font-heading text-xl font-semibold">Last 7 days</h2>
          <p className="mt-1 text-pretty text-sm text-ago-ink/70">
            Paid/delivered only · wait at shop is the leak.
          </p>
          <div className="mt-6 grid grid-cols-2 gap-4">
            <Stat
              label="Wait at shop"
              value={
                ops?.stages?.avgWaitAtShopMin != null
                  ? `${ops.stages.avgWaitAtShopMin} min`
                  : "—"
              }
            />
            <Stat
              label="On the road"
              value={
                ops?.stages?.avgOnRoadMin != null ? `${ops.stages.avgOnRoadMin} min` : "—"
              }
            />
            <Stat
              label="Finding customer"
              value={
                ops?.stages?.avgFindingCustomerMin != null
                  ? `${ops.stages.avgFindingCustomerMin} min`
                  : "—"
              }
            />
            <Stat label="Samples" value={String(ops?.stages?.sampleCount ?? 0)} />
          </div>
          <h3 className="mt-10 font-heading text-lg font-semibold">By zone</h3>
          <ul className="mt-3 divide-y divide-ago-line border-t border-ago-line">
            {(ops?.zones || []).map((z: any) => (
              <li key={z.zone} className="flex justify-between py-3 text-sm">
                <span>{z.zone}</span>
                <span className="tabular-nums text-ago-ink/70">
                  {z.delivered} delivered
                  {z.avgMinutes != null ? ` · ${z.avgMinutes} min avg` : ""}
                </span>
              </li>
            ))}
            {!ops?.zones?.length && (
              <li className="py-6 text-sm text-ago-ink/50">No delivered jobs this week yet.</li>
            )}
          </ul>
        </div>
      )}
    </StaffShell>
  );
};

const Stat = ({ label, value }: { label: string; value: string }) => (
  <div>
    <p className="text-xs uppercase tracking-[0.12em] text-ago-ink/50">{label}</p>
    <p className="mt-1 font-heading text-2xl font-semibold tabular-nums">{value}</p>
  </div>
);

export default HandlerDashboard;
