import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { toast } from "sonner";
import { CalendarClock, Pause, Play, Trash2 } from "lucide-react";
import { useAuth } from "@/auth/AuthProvider";
import { apiFetch } from "@/api/apiFetch";
import AccountShell from "@/components/account/AccountShell";
import { cn } from "@/lib/utils";

type StandingOrder = {
  _id: string;
  cadence?: string;
  nextRunAt: string;
  active: boolean;
  restaurant?: { restaurantName?: string };
};

const ScheduledOrdersPage = () => {
  const { isAuthenticated } = useAuth();
  const [list, setList] = useState<StandingOrder[]>([]);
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
    <AccountShell
      title="Standing orders"
      subtitle="Skip the Friday queue. We place the order for you at the time you pick. Counts toward loyalty. Priority flag on."
    >
      <div className="mt-6 space-y-2.5">
        {loading ? (
          <div className="space-y-2.5 motion-safe:animate-pulse" aria-busy="true">
            <p className="sr-only">Loading…</p>
            {[0, 1].map((i) => (
              <div key={i} className="h-28 rounded-[22px] bg-ago-sand" aria-hidden />
            ))}
          </div>
        ) : list.length === 0 ? (
          <div className="rounded-[22px] bg-ago-sand px-5 py-10 text-center">
            <span className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-ago-sun">
              <CalendarClock className="size-6" aria-hidden />
            </span>
            <p className="font-display text-2xl font-extrabold tracking-[-0.02em]">No standing orders yet</p>
            <p className="mt-1 text-[15px] text-ago-muted">Your repeating orders will show up here.</p>
            <Link
              to="/search/areaName"
              className="mt-5 inline-flex h-11 items-center text-sm font-bold text-ago-green no-underline hover:text-ago-green-deep"
            >
              Browse shops →
            </Link>
          </div>
        ) : (
          list.map((s) => (
            <div
              key={s._id}
              className={cn(
                "flex flex-wrap items-center gap-3 rounded-[22px] border p-4",
                s.active ? "border-ago-line" : "border-ago-line bg-ago-sand/60"
              )}
            >
              <span
                className={cn(
                  "flex size-11 shrink-0 items-center justify-center rounded-full",
                  s.active ? "bg-ago-green text-white" : "bg-ago-line text-ago-muted"
                )}
              >
                <CalendarClock className="size-5" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 font-bold">
                  {s.restaurant?.restaurantName || "Shop"}
                  {s.cadence && (
                    <span className="rounded-full bg-ago-sun-tint px-2 py-0.5 text-xs font-bold capitalize text-ago-sun-deep">
                      {s.cadence}
                    </span>
                  )}
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-xs font-bold",
                      s.active ? "bg-ago-green-tint text-ago-green-deep" : "bg-ago-ink text-white"
                    )}
                  >
                    {s.active ? "Active" : "Paused"}
                  </span>
                </p>
                <p className="text-sm text-ago-muted">Next{" "}
                  {new Date(s.nextRunAt).toLocaleString("en-GB", {
                    weekday: "short",
                    day: "numeric",
                    month: "short",
                    hour: "numeric",
                    minute: "2-digit",
                    hour12: true,
                  })}</p>
              </div>
              <div className="flex w-full gap-2 sm:w-auto">
                <button
                  type="button"
                  className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full border border-ago-ink px-4 text-sm font-bold hover:bg-ago-sun disabled:opacity-50 sm:flex-none"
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
                  {s.active ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
                  {s.active ? "Pause" : "Resume"}
                </button>
                <button
                  type="button"
                  className="inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-bold text-ago-muted hover:bg-ago-sand hover:text-ago-ink disabled:opacity-50"
                  disabled={busyId === s._id}
                  onClick={() => {
                    if (!window.confirm("Delete this standing order?")) return;
                    void run(s._id, "Could not delete", () =>
                      apiFetch(`/api/scheduled-orders/${s._id}`, { method: "DELETE" })
                    );
                  }}
                >
                  <Trash2 className="size-4" aria-hidden />
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </AccountShell>
  );
};

export default ScheduledOrdersPage;
