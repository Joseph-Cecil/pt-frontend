import { useMutation, useQuery, useQueryClient } from "react-query";
import { toast } from "sonner";
import { apiFetch } from "@/api/apiFetch";
import { liveQuery } from "@/utils/livePoll";

type BinJob = {
  _id: string;
  trackingId?: string;
  customerName?: string;
  phoneNumber: string;
  areaName: string;
  landmark: string;
  gatePhotoUrl?: string | null;
  loadType: "bags" | "full_skip";
  bagCount?: number;
  preferredWindow?: string;
  missedUs?: boolean;
  notes?: string;
  feeGhs: number;
  status: "assigned" | "enroute" | "collected" | "pending" | "cancelled";
};

type BinFeeWeek = {
  _id: string;
  weekStart: string;
  weekEnd: string;
  jobsCount: number;
  grossCollectedGhs: number;
  feePct: number;
  amountDue: number;
  isPaid: boolean;
};

const money = (n?: number) => `₵${Number(n || 0).toFixed(2)}`;

const weekLabel = (start: string, end: string) =>
  `${new Date(start).toLocaleDateString("en-GB", { day: "numeric", month: "short" })} – ${new Date(
    end
  ).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}`;

const jobMeta = (job: BinJob) => {
  const load =
    job.loadType === "full_skip"
      ? "Full skip"
      : `${job.bagCount || 1} bag${(job.bagCount || 1) === 1 ? "" : "s"}`;
  const missed = job.missedUs || job.preferredWindow === "missed_us";
  const window =
    job.preferredWindow && job.preferredWindow !== "missed_us" ? ` · ${job.preferredWindow}` : "";
  return `${job.areaName} · ${load}${window}${missed ? " · truck missed them" : ""}`;
};

const getJson = async (path: string) => {
  const res = await apiFetch(path);
  if (!res.ok) throw new Error("Failed to load");
  return res.json();
};

const BinCollectorPanel = () => {
  const qc = useQueryClient();
  const { data: openData, isLoading: loadingOpen } = useQuery(
    ["binCollectorAvailable"],
    () => getJson("/api/bin/collector/available"),
    { ...liveQuery(15_000) }
  );
  const { data: jobsData, isLoading } = useQuery(["binCollectorJobs"], () =>
    getJson("/api/bin/collector")
  );
  const { data: feesData } = useQuery(["binCollectorFees"], () =>
    getJson("/api/bin/collector/fees")
  );

  const { mutateAsync: claimJob, isLoading: claiming } = useMutation(
    async (id: string) => {
      const res = await apiFetch(`/api/bin/collector/${id}/claim`, {
        method: "POST",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || "Could not claim");
      return data;
    },
    {
      onSuccess: () => {
        void qc.invalidateQueries(["binCollectorAvailable"]);
        void qc.invalidateQueries(["binCollectorJobs"]);
      },
    }
  );

  const { mutateAsync: setStatus, isLoading: saving } = useMutation(
    async ({ id, status }: { id: string; status: "enroute" | "collected" }) => {
      const res = await apiFetch(`/api/bin/handler/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || "Could not update");
      return data;
    },
    {
      onSuccess: () => {
        void qc.invalidateQueries(["binCollectorJobs"]);
        void qc.invalidateQueries(["binCollectorFees"]);
      },
    }
  );

  const fees: BinFeeWeek[] = feesData?.fees || [];
  const feePct = Number(feesData?.feePct ?? 0.7);
  const myShare = (fee: number) => fee * (1 - feePct);

  const advance = async (job: BinJob) => {
    const next = job.status === "assigned" ? "enroute" : "collected";
    try {
      await setStatus({ id: job._id, status: next });
      toast.success(
        next === "enroute"
          ? "On the way"
          : `Collected — ${money(myShare(job.feeGhs))} of the booking fee + your gate price is yours`
      );
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not update");
    }
  };

  const openJobs: BinJob[] = openData?.requests || [];
  const jobs: BinJob[] = jobsData?.requests || [];
  const owed = fees.filter((f) => !f.isPaid).reduce((s, f) => s + (Number(f.amountDue) || 0), 0);

  return (
    <section className="mt-6 space-y-6">
      <div className="rounded-[20px] border border-ago-green/40 bg-white px-4 py-5">
        <p className="kicker">Open requests</p>
        <h2 className="mt-1 font-heading text-xl font-semibold">
          Available bin pickups ({openJobs.length})
        </h2>
        <p className="mt-1 text-sm text-ago-muted">
          Open requests stay here until a bin collector claims them. Claim a pickup to move it to
          your jobs below.
        </p>

        <ul className="mt-4 divide-y divide-ago-line border-t border-ago-line">
          {openJobs.map((job) => (
            <li key={job._id} className="py-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-heading font-semibold">{job.landmark}</p>
                  <p className="text-sm text-ago-muted">{jobMeta(job)}</p>
                  {job.notes && <p className="mt-1 text-xs text-ago-muted">“{job.notes}”</p>}
                </div>
                <div className="text-right">
                  <p className="font-heading text-lg font-semibold tabular-nums">
                    {money(myShare(job.feeGhs))}
                  </p>
                  <p className="text-xs text-ago-muted">+ your gate price</p>
                </div>
              </div>
              <button
                type="button"
                disabled={claiming}
                className="mt-3 w-full inline-flex min-h-12 items-center justify-center gap-1.5 rounded-xl bg-ago-green px-5 text-[15px] font-bold text-white transition-[transform,background-color] hover:bg-ago-green-deep active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
                onClick={() =>
                  void claimJob(job._id)
                    .then(() => toast.success("Bin job claimed — it's now in My bin jobs"))
                    .catch((e) => toast.error(e instanceof Error ? e.message : "Could not claim"))
                }
              >
                {claiming ? "Claiming…" : "Claim pickup"}
              </button>
            </li>
          ))}
          {!openJobs.length && (
            <li className="py-6 text-center text-sm text-ago-muted">
              {loadingOpen ? "Checking for open requests…" : "No open bin requests right now."}
            </li>
          )}
        </ul>
      </div>

      <div className="rounded-[20px] border border-ago-line bg-white px-4 py-5">
        <p className="kicker">Bin pickups</p>
        <h2 className="mt-1 font-heading text-xl font-semibold">My bin jobs</h2>
        <p className="mt-1 text-sm text-ago-muted">
          Collect the booking fee from the customer, plus your own price for taking the bin —
          that gate price is all yours. You keep {Math.round((1 - feePct) * 100)}% of the booking
          fee and pay Ago {Math.round(feePct * 100)}% each week.
        </p>

        <ul className="mt-4 divide-y divide-ago-line border-t border-ago-line">
          {jobs.map((job) => (
            <li key={job._id} className="py-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-heading font-semibold">{job.landmark}</p>
                  <p className="text-sm text-ago-muted">{jobMeta(job)}</p>
                  <p className="mt-1 text-xs text-ago-muted">
                    {job.customerName ? `${job.customerName} · ` : ""}
                    <a className="inline-flex min-h-11 items-center text-sm font-bold text-ago-green-deep underline-offset-2 hover:underline" href={`tel:${job.phoneNumber}`}>
                      {job.phoneNumber}
                    </a>
                    {job.trackingId ? ` · ${job.trackingId}` : ""}
                  </p>
                  {job.notes && <p className="mt-1 text-xs text-ago-muted">“{job.notes}”</p>}
                  {job.gatePhotoUrl && (
                    <a
                      href={job.gatePhotoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1 inline-flex min-h-11 items-center text-sm font-bold text-ago-green-deep"
                    >
                      View gate photo
                    </a>
                  )}
                </div>
                <div className="text-right">
                  <p className="font-heading text-lg font-semibold tabular-nums">{money(job.feeGhs)}</p>
                  <p className="text-xs text-ago-muted">booking fee</p>
                  <p className="text-xs uppercase tracking-[0.06em] text-ago-green-deep">{job.status}</p>
                </div>
              </div>
              <button
                type="button"
                disabled={saving}
                className="mt-3 w-full inline-flex min-h-12 items-center justify-center gap-1.5 rounded-xl bg-ago-green px-5 text-[15px] font-bold text-white transition-[transform,background-color] hover:bg-ago-green-deep active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
                onClick={() => void advance(job)}
              >
                {job.status === "assigned" ? "I'm on the way" : "Bin collected — booking fee received"}
              </button>
            </li>
          ))}
          {!jobs.length && (
            <li className="py-8 text-center text-sm text-ago-muted">
              {isLoading ? "Loading…" : "No bin jobs assigned right now."}
            </li>
          )}
        </ul>
      </div>

      <div className="rounded-[20px] border border-ago-line bg-white px-4 py-5">
        <p className="kicker">Platform fee</p>
        <div className="mt-1 flex items-end justify-between gap-3">
          <h2 className="font-heading text-xl font-semibold">Owed to Ago</h2>
          <p className="font-heading text-2xl font-semibold tabular-nums text-ago-green-deep">{money(owed)}</p>
        </div>
        <p className="mt-1 text-sm text-ago-muted">
          Settle with your handler or Ago each week. The current week updates as you collect.
        </p>
        <ul className="mt-4 divide-y divide-ago-line border-t border-ago-line">
          {fees.map((f) => (
            <li key={f._id} className="flex items-start justify-between gap-3 py-3">
              <div>
                <p className="font-heading font-semibold">{weekLabel(f.weekStart, f.weekEnd)}</p>
                <p className="mt-0.5 text-xs text-ago-muted">
                  {f.jobsCount} bins · {money(f.grossCollectedGhs)} booking fees ·{" "}
                  {Math.round(Number(f.feePct) * 100)}%
                </p>
              </div>
              <div className="text-right">
                <p className="font-heading text-lg font-semibold tabular-nums">{money(f.amountDue)}</p>
                <p
                  className={
                    f.isPaid
                      ? "text-xs uppercase tracking-wide text-ago-green-deep"
                      : "text-xs uppercase tracking-wide text-ago-sun-deep"
                  }
                >
                  {f.isPaid ? "Paid" : "Unpaid"}
                </p>
              </div>
            </li>
          ))}
          {!fees.length && (
            <li className="py-6 text-center text-sm text-ago-muted">No collected bins yet.</li>
          )}
        </ul>
      </div>
    </section>
  );
};

export default BinCollectorPanel;
