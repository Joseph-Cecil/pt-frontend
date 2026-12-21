import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { useMyMobileMoneyRequests } from "@/api/MyUserApi";
import { apiFetch } from "@/api/apiFetch";

const MobileMoneyStatusPage = () => {
  const { data: listMine = [], isLoading, refetch } = useMyMobileMoneyRequests();
  const [code, setCode] = useState("");
  const [found, setFound] = useState<any | null>(null);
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

  const rows = found ? [found] : listMine;

  return (
    <div className="mx-auto max-w-xl text-ink">
        <p className="kicker">Mobile money</p>
        <h1 className="font-heading text-3xl font-semibold">Track your run</h1>
        <p className="mt-1 text-sm text-ink/70">Use the tracking code from your confirmation.</p>

        <div className="mt-5 flex gap-2">
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="MM-…"
            className="h-11 flex-1 rounded-[4px] border border-divider bg-white px-3 outline-none focus-visible:ring-2 focus-visible:ring-gold"
          />
          <button
            type="button"
            onClick={() => void track()}
            disabled={looking}
            className="h-11 rounded-[4px] border border-gold px-4 font-heading font-semibold text-gold-deep"
          >
            {looking ? "…" : "Track"}
          </button>
        </div>

        <div className="mt-3 flex justify-between text-sm">
          <Link to="/mobile-money/request" className="text-gold-deep">
            New request
          </Link>
          <button type="button" onClick={() => refetch()} className="text-ink/60">
            Refresh
          </button>
        </div>

        <div className="mt-6 divide-y divide-divider border-y border-divider">
          {isLoading && !found ? (
            <p className="py-8 text-sm text-ink/60">Loading…</p>
          ) : rows.length === 0 ? (
            <p className="py-8 text-sm text-ink/60">No runs yet.</p>
          ) : (
            rows.map((r: any) => (
              <div key={r._id} className="py-4">
                <p className="font-mono text-xs text-ink/55">{r.trackingId || r._id}</p>
                <p className="font-heading text-lg font-semibold capitalize">
                  {r.type === "withdraw" || r.type === "cashout" ? "Cash out" : "Cash in"} · {r.network}
                </p>
                <p className="text-sm tabular-nums">
                  ₵{Number(r.amount).toFixed(2)} · fee ₵{Number(r.fee).toFixed(2)}
                </p>
                <p className="mt-1 text-sm capitalize text-gold-deep">{r.status?.replace("_", " ")}</p>
                {r.failureReason === "no float" && (
                  <p className={r.status === "failed" ? "mt-1 text-sm text-red-700" : "mt-1 text-sm text-ink/70"}>
                    {r.status === "failed"
                      ? "Failed · no float. We go assign another agent."
                      : "Waiting for an agent with float. We go assign one shortly."}
                  </p>
                )}
              </div>
            ))
          )}
        </div>
    </div>
  );
};

export default MobileMoneyStatusPage;
