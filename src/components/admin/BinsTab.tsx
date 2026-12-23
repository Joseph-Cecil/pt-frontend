import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "react-query";
import { toast } from "sonner";
import { apiFetch } from "@/api/apiFetch";
import { staffField, staffInput } from "@/components/staff/staffStyles";
import { liveQuery } from "@/utils/livePoll";

type Collector = {
  _id: string;
  name: string;
  email: string;
  phoneNumber?: string;
  areaName?: string;
  isOnline?: boolean;
};

type BinReq = {
  _id: string;
  trackingId?: string;
  customerName?: string;
  phoneNumber: string;
  areaName: string;
  landmark: string;
  loadType: "bags" | "full_skip";
  bagCount?: number;
  preferredWindow?: string;
  missedUs?: boolean;
  feeGhs: number;
  status: string;
  collectorUser?: { _id: string; name: string; phoneNumber?: string } | null;
  collectorPartner?: { _id: string; name: string } | null;
  createdAt: string;
};

const getJson = async (url: string) => {
  const res = await apiFetch(url);
  if (!res.ok) throw new Error("Failed to load");
  return res.json();
};

const BinsTab = () => {
  const qc = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<string>("active");
  const [form, setForm] = useState({
    name: "",
    email: "",
    phoneNumber: "",
    areaName: "",
    password: "",
  });
  const [promoteId, setPromoteId] = useState("");
  const [assignPick, setAssignPick] = useState<Record<string, string>>({});

  const { data: colData, isLoading: loadingCollectors } = useQuery(["adminBinCollectors"], () =>
    getJson("/api/bin/collectors")
  );
  const { data: reqData, isLoading: loadingReqs } = useQuery(
    ["adminBinRequests", statusFilter],
    () =>
      getJson(
        statusFilter === "active"
          ? "/api/bin/handler"
          : `/api/bin/handler?status=${encodeURIComponent(statusFilter)}`
      ),
    { ...liveQuery(20_000) }
  );

  const { mutateAsync: createCollector, isLoading: creating } = useMutation(
    async (payload: typeof form) => {
      const res = await apiFetch("/api/bin/collectors", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || "Failed to add bin collector");
      return data;
    },
    {
      onSuccess: () => {
        void qc.invalidateQueries(["adminBinCollectors"]);
      },
    }
  );

  const { mutateAsync: toggleFlag, isLoading: toggling } = useMutation(
    async ({ userId, isBinCollector }: { userId: string; isBinCollector: boolean }) => {
      const res = await apiFetch(`/api/bin/collectors/${userId}`, {
        method: "PATCH",
        body: JSON.stringify({ isBinCollector }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || "Failed to update");
      return data;
    },
    {
      onSuccess: () => {
        void qc.invalidateQueries(["adminBinCollectors"]);
      },
    }
  );

  const { mutateAsync: assignCollector, isLoading: assigning } = useMutation(
    async ({ binId, collectorUserId }: { binId: string; collectorUserId: string }) => {
      const res = await apiFetch(`/api/bin/handler/${binId}/assign`, {
        method: "PATCH",
        body: JSON.stringify({ collectorUserId }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || "Failed to assign");
      return data;
    },
    {
      onSuccess: () => {
        void qc.invalidateQueries(["adminBinRequests"]);
      },
    }
  );

  const collectors: Collector[] = colData?.collectors || [];
  const riders: Collector[] = colData?.riders || [];
  const requests: BinReq[] = reqData?.requests || [];

  const onCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createCollector(form);
      toast.success("Bin collector added");
      setForm({ name: "", email: "", phoneNumber: "", areaName: "", password: "" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not add collector");
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="kicker">Bin pickups</p>
        <h2 className="font-heading text-xl font-semibold">Bin collectors &amp; requests</h2>
        <p className="mt-1 max-w-2xl text-sm text-ago-muted">
          Add bin collectors to the system. New bin requests stay open until a collector claims
          them, and all collectors receive a notification when a request comes in.
        </p>
      </div>

      {/* Add bin collector */}
      <section className="rounded-[20px] border border-ago-line bg-white px-4 py-4">
        <p className="kicker">New collector</p>
        <h3 className="font-heading text-lg font-semibold">Add a bin collector</h3>
        <form onSubmit={(e) => void onCreate(e)} className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <label className={staffField}>
            Full name
            <input
              required
              className={staffInput}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </label>
          <label className={staffField}>
            Email (staff login)
            <input
              inputMode="email"
              autoComplete="email"
              required
              type="email"
              className={staffInput}
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </label>
          <label className={staffField}>
            Phone / WhatsApp
            <input
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              required
              className={staffInput}
              value={form.phoneNumber}
              onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
            />
          </label>
          <label className={staffField}>
            Area
            <input
              required
              className={staffInput}
              value={form.areaName}
              onChange={(e) => setForm({ ...form, areaName: e.target.value })}
            />
          </label>
          <label className={staffField}>
            Password (at least 6 characters)
            <input
              autoComplete="new-password"
              required
              type="password"
              minLength={6}
              className={staffInput}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </label>
          <button
            type="submit"
            disabled={creating}
            className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-xl bg-ago-green px-5 text-[15px] font-bold text-white transition-[transform,background-color] hover:bg-ago-green-deep active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {creating ? "Adding…" : "Add bin collector"}
          </button>
        </form>

        {riders.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-ago-line pt-3">
            <span className="text-sm text-ago-muted">Or enable an existing delivery rider:</span>
            <select
              className="h-12 rounded-xl border border-ago-line bg-white px-3 text-base"
              value={promoteId}
              onChange={(e) => setPromoteId(e.target.value)}
            >
              <option value="">Select rider…</option>
              {riders.map((r) => (
                <option key={r._id} value={r._id}>
                  {r.name} {r.areaName ? `(${r.areaName})` : ""}
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={!promoteId || toggling}
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-ago-sand px-4 text-sm font-bold text-ago-ink transition-[transform,background-color] hover:bg-ago-green-tint active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
              onClick={() => {
                if (!promoteId) return;
                void toggleFlag({ userId: promoteId, isBinCollector: true })
                  .then(() => {
                    toast.success("Rider enabled as bin collector");
                    setPromoteId("");
                  })
                  .catch((e) => toast.error(e.message));
              }}
            >
              Enable
            </button>
          </div>
        )}
      </section>

      {/* Collectors list */}
      <section className="rounded-[20px] border border-ago-line bg-white px-4 py-4">
        <p className="kicker">Team</p>
        <h3 className="font-heading text-lg font-semibold">
          Bin collectors ({collectors.length})
        </h3>
        <ul className="mt-3 divide-y divide-ago-line border-t border-ago-line">
          {collectors.map((c) => (
            <li key={c._id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
              <div>
                <p className="font-heading font-semibold">{c.name}</p>
                <p className="text-xs text-ago-muted">
                  {c.email}
                  {c.phoneNumber ? ` · ${c.phoneNumber}` : ""}
                  {c.areaName ? ` · ${c.areaName}` : ""}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={
                    c.isOnline
                      ? "text-xs uppercase tracking-wide text-ago-green-deep"
                      : "text-xs uppercase tracking-wide text-ago-muted"
                  }
                >
                  {c.isOnline ? "Online" : "Offline"}
                </span>
                <button
                  type="button"
                  disabled={toggling}
                  className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-ago-sand px-4 text-sm font-bold text-ago-ink transition-[transform,background-color] hover:bg-ago-green-tint active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
                  onClick={() =>
                    void toggleFlag({ userId: c._id, isBinCollector: false })
                      .then(() => toast.success(`Removed ${c.name} from bin collectors`))
                      .catch((e) => toast.error(e.message))
                  }
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
          {!collectors.length && (
            <li className="py-6 text-sm text-ago-muted">
              {loadingCollectors ? "Loading…" : "No bin collectors yet. Add one above."}
            </li>
          )}
        </ul>
      </section>

      {/* Bin requests */}
      <section className="rounded-[20px] border border-ago-line bg-white px-4 py-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="kicker">Queue</p>
            <h3 className="font-heading text-lg font-semibold">Bin requests</h3>
          </div>
          <div className="flex gap-1 border border-ago-line p-0.5 text-xs">
            {[
              { id: "active", label: "Active" },
              { id: "pending", label: "Open" },
              { id: "collected", label: "Collected" },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setStatusFilter(f.id)}
                aria-pressed={statusFilter === f.id}
                className={`min-h-11 shrink-0 rounded-full px-4 text-[15px] transition-colors ${
                  statusFilter === f.id
                    ? "bg-ago-green font-bold text-white"
                    : "bg-ago-sand font-medium text-ago-ink hover:bg-ago-green-tint"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <ul className="mt-3 divide-y divide-ago-line border-t border-ago-line">
          {requests.map((r) => (
            <li key={r._id} className="flex flex-col gap-2 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-heading font-semibold">
                  {r.areaName} · {r.landmark}
                </p>
                <p className="text-xs text-ago-muted">
                  {r.trackingId || r._id.slice(-6)} ·{" "}
                  {r.loadType === "full_skip" ? "Full skip" : `${r.bagCount || 1} bag(s)`}
                  {r.missedUs || r.preferredWindow === "missed_us" ? " · truck missed them" : ""} ·
                  booking ₵{Number(r.feeGhs || 0).toFixed(2)} · {r.phoneNumber}
                </p>
                <p className="mt-0.5 text-xs text-ago-muted">
                  Status: <strong className="uppercase">{r.status}</strong>
                  {r.collectorUser
                    ? ` · Collector: ${r.collectorUser.name}`
                    : r.collectorPartner
                      ? ` · Partner: ${r.collectorPartner.name}`
                      : " · Open (unclaimed)"}
                </p>
              </div>

              {r.status !== "collected" && r.status !== "cancelled" && collectors.length > 0 && (
                <div className="flex items-center gap-2">
                  <select
                    className="h-8 rounded-xl border border-ago-line bg-white px-2 text-base"
                    value={assignPick[r._id] || ""}
                    onChange={(e) => setAssignPick({ ...assignPick, [r._id]: e.target.value })}
                  >
                    <option value="">Assign collector…</option>
                    {collectors.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={!assignPick[r._id] || assigning}
                    className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-ago-green px-4 text-sm font-bold text-white transition-[transform,background-color] hover:bg-ago-green-deep active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
                    onClick={() => {
                      const cid = assignPick[r._id];
                      if (!cid) return;
                      void assignCollector({ binId: r._id, collectorUserId: cid })
                        .then(() => {
                          toast.success("Assigned collector");
                          setAssignPick((p) => ({ ...p, [r._id]: "" }));
                        })
                        .catch((e) => toast.error(e.message));
                    }}
                  >
                    Assign
                  </button>
                </div>
              )}
            </li>
          ))}
          {!requests.length && (
            <li className="py-6 text-sm text-ago-muted">
              {loadingReqs ? "Loading…" : "No bin requests in this view."}
            </li>
          )}
        </ul>
      </section>
    </div>
  );
};

export default BinsTab;
