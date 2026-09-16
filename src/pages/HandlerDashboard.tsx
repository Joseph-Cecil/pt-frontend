import { useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/auth/AuthProvider";
import {
  useAssignJob,
  useCreateDeliveryPersonnel,
  useGetHandlerAnalytics,
  useHandlerOpsBoard,
} from "@/api/HandlerApi";
import StaffShell, { StaffTabs } from "@/components/staff/StaffShell";

type Tab = "queue" | "riders" | "stages";

const HandlerDashboard = () => {
  const { user, isAuthenticated } = useAuth();
  const { data: ops, isLoading } = useHandlerOpsBoard();
  const { data: analytics } = useGetHandlerAnalytics("week");
  const { mutateAsync: assignJob, isLoading: assigning } = useAssignJob();
  const { mutateAsync: createRider } = useCreateDeliveryPersonnel();
  const [tab, setTab] = useState<Tab>("queue");
  const [riderPick, setRiderPick] = useState<Record<string, string>>({});
  const [showCreate, setShowCreate] = useState(false);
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
    void assignJob({ kind, orderId, riderId });
  };

  return (
    <StaffShell
      role="Handler"
      title="Ops board"
      subtitle="Unassigned queue, late jobs that need your eye, and wait-at-shop stage splits."
      stats={[
        { label: "Needs eye", value: String(lateCount) },
        { label: "Riders", value: String(riders.length) },
        {
          label: "Week earnings",
          value: `₵${(analytics?.handlerEarnings ?? 0).toFixed(0)}`,
        },
      ]}
    >
      <StaffTabs
        tabs={[
          { id: "queue", label: "Queue" },
          { id: "riders", label: "Riders" },
          { id: "stages", label: "Stages" },
        ]}
        active={tab}
        onChange={(id) => setTab(id as Tab)}
      />

      {isLoading && <p className="mt-8 text-sm text-ink/60">Loading…</p>}

      {tab === "queue" && (
        <div className="mt-6 space-y-8">
          <section>
            <p className="kicker">Assign</p>
            <h2 className="font-heading text-xl font-semibold">Unassigned shop jobs</h2>
            <ul className="mt-3 divide-y divide-divider border-t border-divider">
              {(ops?.unassignedShop || []).map((o: any) => (
                <li key={o._id} className="flex flex-wrap items-center gap-2 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-heading font-semibold">
                      {o.restaurant?.restaurantName || "Shop"}
                    </p>
                    <p className="text-xs text-ink/60">
                      {o.status} · {o.restaurant?.areaName}
                    </p>
                  </div>
                  <select
                    className="rounded-[4px] border border-divider bg-white px-2 py-1 text-sm"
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
                    className="border border-gold px-3 py-1.5 font-heading text-sm text-gold-deep"
                  >
                    Assign
                  </button>
                </li>
              ))}
              {!ops?.unassignedShop?.length && (
                <li className="py-6 text-sm text-ink/50">Queue clear.</li>
              )}
            </ul>
          </section>

          <section>
            <p className="kicker">Needs your eye</p>
            <h2 className="font-heading text-xl font-semibold">Late / ageing</h2>
            <ul className="mt-3 divide-y divide-divider border-t border-divider">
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
              {!lateCount && <li className="py-6 text-sm text-ink/50">Nothing late. Good.</li>}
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
              className="text-sm text-gold-deep"
            >
              {showCreate ? "Cancel" : "Add rider"}
            </button>
          </div>
          {showCreate && (
            <div className="mt-4 space-y-2 rounded-[4px] border border-divider bg-white p-3">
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
                  className="w-full rounded-[4px] border border-divider px-3 py-2 text-sm"
                  value={form[key]}
                  onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                />
              ))}
              <button
                type="button"
                className="w-full border border-gold py-2 font-heading text-gold-deep"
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
          <ul className="mt-4 divide-y divide-divider border-t border-divider">
            {riders.map((r: any) => (
              <li key={r._id} className="flex justify-between gap-3 py-3">
                <div>
                  <p className="font-heading font-semibold">{r.name}</p>
                  <p className="text-xs text-ink/60">
                    {r.zone || r.areaName} · {r.onboardingStatus || "no docs"}
                  </p>
                </div>
                <span
                  className={`text-xs uppercase tracking-[0.12em] ${
                    r.isOnline ? "text-gold-deep" : "text-ink/40"
                  }`}
                >
                  {r.isOnline ? "Online" : "Offline"}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {tab === "stages" && (
        <div className="mt-6">
          <p className="kicker">Stage splits</p>
          <h2 className="font-heading text-xl font-semibold">Last 7 days</h2>
          <p className="mt-1 text-pretty text-sm text-ink/70">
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
          <ul className="mt-3 divide-y divide-divider border-t border-divider">
            {(ops?.zones || []).map((z: any) => (
              <li key={z.zone} className="flex justify-between py-3 text-sm">
                <span>{z.zone}</span>
                <span className="tabular-nums text-ink/70">
                  {z.delivered} delivered
                  {z.avgMinutes != null ? ` · ${z.avgMinutes} min avg` : ""}
                </span>
              </li>
            ))}
            {!ops?.zones?.length && (
              <li className="py-6 text-sm text-ink/50">No delivered jobs this week yet.</li>
            )}
          </ul>
        </div>
      )}
    </StaffShell>
  );
};

const Stat = ({ label, value }: { label: string; value: string }) => (
  <div>
    <p className="text-xs uppercase tracking-[0.12em] text-ink/50">{label}</p>
    <p className="mt-1 font-heading text-2xl font-semibold tabular-nums">{value}</p>
  </div>
);

export default HandlerDashboard;
