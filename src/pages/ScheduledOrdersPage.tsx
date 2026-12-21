import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "@/auth/AuthProvider";
import { apiFetch } from "@/api/apiFetch";

const ScheduledOrdersPage = () => {
  const { isAuthenticated } = useAuth();
  const [list, setList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await apiFetch("/api/scheduled-orders");
      if (!res.ok) throw new Error("Failed");
      setList(await res.json());
    } catch {
      toast.error("Could not load standing orders");
    } finally {
      setLoading(false);
    }
  };

  const run = async (id: string, failure: string, request: () => Promise<Response>) => {
    setBusyId(id);
    try {
      const res = await request();
      if (!res.ok) throw new Error(failure);
    } catch {
      toast.error(failure);
    } finally {
      setBusyId(null);
      void load();
    }
  };

  useEffect(() => {
    if (isAuthenticated) void load();
  }, [isAuthenticated]);

  if (!isAuthenticated) return <Navigate to="/login?returnTo=/scheduled" replace />;

  return (
    <div className="mx-auto max-w-xl text-ink">
        <p className="kicker">Standing orders</p>
        <h1 className="font-heading text-3xl font-semibold">Skip the Friday queue</h1>
        <p className="mt-2 text-sm text-ink/70">
          We place the order for you at the time you pick. Counts toward loyalty. Priority flag on.
        </p>

        <div className="mt-6 divide-y divide-divider border-y border-divider">
          {loading ? (
            <p className="py-6 text-sm text-ink/60">Loading…</p>
          ) : list.length === 0 ? (
            <p className="py-6 text-sm text-ink/60">No standing orders yet.</p>
          ) : (
            list.map((s) => (
              <div key={s._id} className="flex items-center justify-between py-3.5">
                <div>
                  <p className="font-heading font-semibold">
                    {s.restaurant?.restaurantName || "Shop"} · {s.cadence}
                  </p>
                  <p className="text-xs text-ink/55">
                    Next {new Date(s.nextRunAt).toLocaleString()} · {s.active ? "active" : "paused"}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    className="text-sm text-gold-deep disabled:opacity-50"
                    disabled={busyId === s._id}
                    onClick={() =>
                      void run(s._id, s.active ? "Could not pause" : "Could not resume", () =>
                        apiFetch(`/api/scheduled-orders/${s._id}`, {
                          method: "PATCH",
                          body: JSON.stringify({ active: !s.active }),
                        })
                      )
                    }
                  >
                    {s.active ? "Pause" : "Resume"}
                  </button>
                  <button
                    type="button"
                    className="text-sm text-ink/60 disabled:opacity-50"
                    disabled={busyId === s._id}
                    onClick={() => {
                      if (!window.confirm("Delete this standing order?")) return;
                      void run(s._id, "Could not delete", () =>
                        apiFetch(`/api/scheduled-orders/${s._id}`, { method: "DELETE" })
                      );
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
    </div>
  );
};

export default ScheduledOrdersPage;
