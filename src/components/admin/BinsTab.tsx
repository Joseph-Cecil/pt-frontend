import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "react-query";
import { toast } from "sonner";
import { apiFetch } from "@/api/apiFetch";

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
    { refetchInterval: 20000 }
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
        <p className="mt-1 max-w-2xl text-sm text-ago-ink/65">
          Add bin collectors to the system. New bin requests stay open until a collector claims
          them, and all collectors receive a notification when a request comes in.
        </p>
      </div>

      {/* Add bin collector */}
      <section className="rounded-[4px] border border-ago-line bg-white px-4 py-4">
        <p className="kicker">New collector</p>
        <h3 className="font-heading text-lg font-semibold">Add a bin collector</h3>
        <form onSubmit={(e) => void onCreate(e)} className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <input
            required
            placeholder="Full name"
            className="h-10 rounded-[4px] border border-ago-line bg-white px-3 text-sm"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <input
            required
            type="email"
            placeholder="Email (for staff login)"
            className="h-10 rounded-[4px] border border-ago-line bg-white px-3 text-sm"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <input
            required
            placeholder="Phone / WhatsApp (e.g. 024...)"
            className="h-10 rounded-[4px] border border-ago-line bg-white px-3 text-sm"
            value={form.phoneNumber}
            onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
          />
          <input
            required
            placeholder="Area (e.g. Tesano)"
            className="h-10 rounded-[4px] border border-ago-line bg-white px-3 text-sm"
            value={form.areaName}
            onChange={(e) => setForm({ ...form, areaName: e.target.value })}
          />
          <input
            required
            type="password"
            minLength={6}
            placeholder="Password (min 6 chars)"
            className="h-10 rounded-[4px] border border-ago-line bg-white px-3 text-sm"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          <button
            type="submit"
            disabled={creating}
            className="h-10 border border-ago-green font-heading text-sm font-semibold text-ago-green-deep disabled:opacity-50"
          >
            {creating ? "Adding…" : "Add bin collector"}
          </button>
        </form>

        {riders.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-ago-line pt-3">
            <span className="text-xs text-ago-ink/60">Or enable an existing delivery rider:</span>
            <select
              className="h-9 rounded-[4px] border border-ago-line bg-white px-2 text-sm"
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
              className="h-9 border border-ago-line px-3 text-xs font-medium disabled:opacity-40"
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
      <section className="rounded-[4px] border border-ago-line bg-white px-4 py-4">
        <p className="kicker">Team</p>
        <h3 className="font-heading text-lg font-semibold">
          Bin collectors ({collectors.length})
        </h3>
        <ul className="mt-3 divide-y divide-ago-line border-t border-ago-line">
          {collectors.map((c) => (
            <li key={c._id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
              <div>
                <p className="font-heading font-semibold">{c.name}</p>
                <p className="text-xs text-ago-ink/60">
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
                      : "text-xs uppercase tracking-wide text-ago-ink/45"
                  }
                >
                  {c.isOnline ? "Online" : "Offline"}
                </span>
                <button
                  type="button"
                  disabled={toggling}
                  className="h-8 border border-ago-line px-2.5 text-xs text-ago-ink/70 hover:text-ago-ink disabled:opacity-50"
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
            <li className="py-6 text-sm text-ago-ink/50">
              {loadingCollectors ? "Loading…" : "No bin collectors yet. Add one above."}
            </li>
          )}
        </ul>
      </section>

      {/* Bin requests */}
      <section className="rounded-[4px] border border-ago-line bg-white px-4 py-4">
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
                className={`h-8 px-2.5 font-heading ${
                  statusFilter === f.id
                    ? "border border-ago-green bg-white text-ago-green-deep"
                    : "text-ago-ink/55"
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
                <p className="text-xs text-ago-ink/60">
                  {r.trackingId || r._id.slice(-6)} ·{" "}
                  {r.loadType === "full_skip" ? "Full skip" : `${r.bagCount || 1} bag(s)`}
                  {r.missedUs || r.preferredWindow === "missed_us" ? " · truck missed them" : ""} ·
                  booking ₵{Number(r.feeGhs || 0).toFixed(2)} · {r.phoneNumber}
                </p>
                <p className="mt-0.5 text-xs text-ago-ink/55">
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
                    className="h-8 rounded-[4px] border border-ago-line bg-white px-2 text-xs"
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
                    className="h-8 border border-ago-green px-2.5 font-heading text-xs font-semibold text-ago-green-deep disabled:opacity-40"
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
            <li className="py-6 text-sm text-ago-ink/50">
              {loadingReqs ? "Loading…" : "No bin requests in this view."}
            </li>
          )}
        </ul>
      </section>
    </div>
  );
};

export default BinsTab;
