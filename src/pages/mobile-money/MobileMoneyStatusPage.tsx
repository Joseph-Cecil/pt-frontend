import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { AlertCircle, Banknote, Plus, RefreshCw, Search } from "lucide-react";
import { useMyMobileMoneyRequests } from "@/api/MyUserApi";
import { apiFetch } from "@/api/apiFetch";
import { ServiceShell } from "@/components/service/ServiceUi";
import StatusPill from "@/components/StatusPill";
import { cardClass, fieldClass } from "@/lib/formStyles";
import { cn } from "@/lib/utils";

type MomoRun = {
  _id: string;
  trackingId?: string;
  type?: string;
  network?: string;
  amount?: number | string;
  fee?: number | string;
  status?: string;
  failureReason?: string;
};

const MobileMoneyStatusPage = () => {
  const { data: listMine = [], isLoading, refetch } = useMyMobileMoneyRequests();
  const [code, setCode] = useState("");
  const [found, setFound] = useState<MomoRun | null>(null);
  const [looking, setLooking] = useState(false);

  const track = async () => {
    if (!code.trim()) return;
    setLooking(true);
    try {
      const res = await apiFetch(`/api/mobile-money/track-code/${encodeURIComponent(code.trim())}`);
      if (res.status === 404) {
        setFound(null);
        toast.info("No request with that code");
        return;
      }
      if (!res.ok) throw new Error("Track failed");
      setFound(await res.json());
    } catch {
      toast.error("Could not track that request");
    } finally {
      setLooking(false);
    }
  };

  const rows: MomoRun[] = found ? [found] : (listMine as MomoRun[]);

  return (
    <ServiceShell
      kicker="Mobile money"
      title="Track your"
      highlight="run."
      intro="Use the tracking code from your confirmation, or see all your requests below."
      image="/home/services/momo.webp"
      icon={Banknote}
    >
      <section className={cn(cardClass, "mt-5")}>
        <label htmlFor="momo-code" className="block text-sm font-bold">
          Tracking code
        </label>
        <div className="mt-2 flex gap-2">
          <input
            id="momo-code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") void track();
            }}
            placeholder="MM-…"
            className={cn(fieldClass, "mt-0 font-mono uppercase tracking-[0.08em]")}
          />
          <button
            type="button"
            onClick={() => void track()}
            disabled={looking}
            className="flex h-12 shrink-0 items-center gap-1.5 rounded-xl bg-ago-red px-5 text-[15px] font-bold text-white transition-transform hover:bg-ago-red-deep active:scale-[0.96] disabled:opacity-50"
          >
            <Search className="size-4" aria-hidden />
            {looking ? "Looking…" : "Track"}
          </button>
        </div>
      </section>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-[22px] font-extrabold tracking-[-0.02em]">
          {found ? "Found it" : "Your runs"}
        </h2>
        <div className="flex gap-2">
          {found && (
            <button
              type="button"
              onClick={() => setFound(null)}
              className="h-11 px-2 text-sm font-bold text-ago-green hover:text-ago-green-deep"
            >
              Show all
            </button>
          )}
          <button
            type="button"
            onClick={() => refetch()}
            className="inline-flex h-11 items-center gap-1.5 rounded-full bg-ago-sand px-4 text-sm font-bold hover:bg-ago-green-tint"
          >
            <RefreshCw className="size-4" aria-hidden />
            Refresh
          </button>
          <Link
            to="/mobile-money/request"
            className="inline-flex h-11 items-center gap-1.5 rounded-full bg-ago-ink px-4 text-sm font-bold text-white no-underline hover:bg-ago-green-deep hover:text-white"
          >
            <Plus className="size-4" aria-hidden />
            New request
          </Link>
        </div>
      </div>

      <div className="mt-3 space-y-3">
        {isLoading && !found ? (
          <div className="space-y-3 motion-safe:animate-pulse" aria-busy="true">
            <p className="sr-only">Loading…</p>
            {[0, 1].map((i) => (
              <div key={i} className="h-28 rounded-[22px] bg-ago-sand" aria-hidden />
            ))}
          </div>
        ) : rows.length === 0 ? (
          <div className="rounded-[22px] bg-ago-sand px-5 py-10 text-center">
            <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-ago-sun">
              <Banknote className="size-6" aria-hidden />
            </div>
            <p className="font-display text-2xl font-extrabold tracking-[-0.02em]">No runs yet</p>
            <p className="mt-1 text-[15px] text-ago-muted">Cash in or cash out — an agent comes to you.</p>
            <Link
              to="/mobile-money/request"
              className="mt-5 inline-flex h-12 items-center rounded-[14px] bg-ago-red px-6 text-[15px] font-bold text-white no-underline transition-transform hover:bg-ago-red-deep hover:text-white active:scale-[0.96]"
            >
              Request an agent
            </Link>
          </div>
        ) : (
          rows.map((r) => {
            const cashOut = r.type === "withdraw" || r.type === "cashout";
            return (
              <article key={r._id} className="flex items-start gap-3 rounded-[22px] border border-ago-line p-4">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-ago-ink text-ago-sun">
                  <Banknote className="size-6" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-bold">
                      {cashOut ? "Cash out" : "Cash in"} · {r.network}
                    </p>
                    <StatusPill status={String(r.status || "pending")} />
                  </div>
                  <p className="font-mono text-xs text-ago-muted">{r.trackingId || r._id}</p>
                  <p className="mt-1 text-[15px] tabular-nums">
                    <strong className="font-display text-lg font-extrabold">
                      ₵{Number(r.amount).toFixed(2)}
                    </strong>{" "}
                    <span className="text-ago-muted">· fee ₵{Number(r.fee).toFixed(2)}</span>
                  </p>
                  {r.failureReason === "no float" && (
                    <p
                      className={cn(
                        "mt-2 flex items-start gap-2 rounded-xl px-3 py-2 text-sm",
                        r.status === "failed"
                          ? "bg-ago-red-tint font-bold text-ago-red-deep"
                          : "bg-ago-sun-tint text-ago-ink"
                      )}
                    >
                      <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
                      {r.status === "failed"
                        ? "Failed · no float. We go assign another agent."
                        : "Waiting for an agent with float. We go assign one shortly."}
                    </p>
                  )}
                </div>
              </article>
            );
          })
        )}
      </div>
    </ServiceShell>
  );
};

export default MobileMoneyStatusPage;
