import { useState } from "react";
import { toast } from "sonner";
import {
  useAdminWhatsAppOutbound,
  useFlushWhatsAppQueue,
  useRetryWhatsAppOutbound,
  type WhatsAppOutboundStatus,
} from "@/api/AdminApi";

const FILTERS: { id: WhatsAppOutboundStatus | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "failed", label: "Failed" },
  { id: "queued", label: "Queued" },
  { id: "skipped", label: "Skipped" },
  { id: "sent", label: "Sent" },
];

const statusClass = (status: string) => {
  switch (status) {
    case "sent":
      return "text-ago-green-deep";
    case "failed":
      return "text-ago-red-deep";
    case "skipped":
      return "text-ago-sun-deep";
    default:
      return "text-ago-ink/60";
  }
};

const WhatsAppTab = () => {
  const [status, setStatus] = useState<WhatsAppOutboundStatus | "all">("all");
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState<string | null>(null);

  const { data, isLoading, isError, error, refetch, isFetching } =
    useAdminWhatsAppOutbound(status, page);
  const { mutateAsync: retryOne } = useRetryWhatsAppOutbound();
  const { mutateAsync: flushQueue, isLoading: flushing } = useFlushWhatsAppQueue();

  const rows = data?.rows ?? [];
  const byStatus = data?.byStatus;
  const live = data?.live;

  const onRetry = async (id: string) => {
    setBusyId(id);
    try {
      const doc = await retryOne(id);
      if (doc.status === "sent") toast.success("Message sent");
      else if (doc.status === "skipped")
        toast.message("Still skipped — turn on WHATSAPP_TEMPLATES_LIVE");
      else toast.error(doc.error || "Send failed");
      await refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Retry failed");
    } finally {
      setBusyId(null);
    }
  };

  const onFlush = async () => {
    try {
      const result = await flushQueue();
      toast.success(
        `Flush done — sent ${result.sent}, skipped ${result.skipped}, failed ${result.failed}`
      );
      await refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Flush failed");
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="kicker">WhatsApp</p>
        <h2 className="font-heading text-xl font-semibold">Outbound queue</h2>
        <p className="mt-1 max-w-2xl text-sm text-ago-ink/65">
          Every order alert is queued here. Meta only sends when templates are live and
          credentials are set. Retry failed rows or flush the backlog.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 border border-ago-line p-4 sm:grid-cols-5">
        <Stat label="Queued" value={byStatus?.queued} />
        <Stat label="Sent" value={byStatus?.sent} />
        <Stat label="Failed" value={byStatus?.failed} />
        <Stat label="Skipped" value={byStatus?.skipped} />
        <div>
          <p className="text-[11px] uppercase tracking-[0.12em] text-ago-ink/45">Meta live</p>
          <p className="mt-1 font-heading text-lg font-semibold">
            {live ? "On" : "Off"}
          </p>
          {!live && (
            <p className="mt-0.5 text-xs text-ago-ink/50">
              {data?.templatesLiveFlag === false
                ? "WHATSAPP_TEMPLATES_LIVE=false"
                : "Missing token / phone id"}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1 overflow-x-auto border border-ago-line p-0.5">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                setStatus(f.id);
                setPage(1);
              }}
              className={`h-9 shrink-0 px-3 font-heading text-sm ${
                status === f.id
                  ? "border border-ago-green bg-white text-ago-green-deep"
                  : "text-ago-ink/55"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="h-9 border border-ago-line px-3 text-sm"
          >
            Refresh
          </button>
          <button
            type="button"
            onClick={onFlush}
            disabled={flushing}
            className="h-9 border border-ago-green px-3 text-sm text-ago-green-deep"
          >
            {flushing ? "Flushing…" : "Flush queue"}
          </button>
        </div>
      </div>

      {isLoading && <p className="text-sm text-ago-ink/50">Loading queue…</p>}
      {isError && (
        <p className="text-sm text-ago-red-deep">
          {error instanceof Error ? error.message : "Could not load queue"}
        </p>
      )}

      {!isLoading && rows.length === 0 && (
        <p className="text-sm text-ago-ink/50">No messages in this filter.</p>
      )}

      <ul className="divide-y divide-ago-line border border-ago-line">
        {rows.map((row) => (
          <li key={row._id} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className={`font-heading text-sm font-semibold uppercase ${statusClass(row.status)}`}>
                  {row.status}
                </span>
                <span className="font-mono text-xs text-ago-ink/55">{row.toE164}</span>
                <span className="text-xs text-ago-ink/40">
                  {new Date(row.createdAt).toLocaleString()}
                </span>
              </div>
              <p className="text-sm text-ago-ink">
                {row.previewText || row.templateName}
              </p>
              <p className="text-xs text-ago-ink/45">
                {row.messageType} · {row.templateName}
                {row.relatedKind ? ` · ${row.relatedKind}` : ""}
                {row.attempts ? ` · ${row.attempts} attempt${row.attempts === 1 ? "" : "s"}` : ""}
              </p>
              {row.error && (
                <p className="text-xs text-ago-red-deep">{row.error}</p>
              )}
            </div>
            {row.status !== "sent" && (
              <button
                type="button"
                onClick={() => onRetry(row._id)}
                disabled={busyId === row._id}
                className="h-9 shrink-0 border border-ago-line px-3 text-sm"
              >
                {busyId === row._id ? "Sending…" : "Retry"}
              </button>
            )}
          </li>
        ))}
      </ul>

      {data && data.total > data.limit && (
        <div className="flex items-center justify-between text-sm">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="h-9 border border-ago-line px-3 disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-ago-ink/55">
            Page {page} · {data.total} total
          </span>
          <button
            type="button"
            disabled={page * data.limit >= data.total}
            onClick={() => setPage((p) => p + 1)}
            className="h-9 border border-ago-line px-3 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

const Stat = ({ label, value }: { label: string; value?: number }) => (
  <div>
    <p className="text-[11px] uppercase tracking-[0.12em] text-ago-ink/45">{label}</p>
    <p className="mt-1 font-heading text-xl font-semibold tabular-nums">
      {value ?? "—"}
    </p>
  </div>
);

export default WhatsAppTab;
