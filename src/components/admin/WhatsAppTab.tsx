import { useState } from "react";
import { toast } from "sonner";
import {
  useAdminWhatsAppOutbound,
  useFlushWhatsAppQueue,
  useRetryWhatsAppOutbound,
  type WhatsAppOutboundStatus,
} from "@/api/AdminApi";
import { cn } from "@/lib/utils";
import { ScrollTabs } from "@/components/staff/StaffNav";
import { EmptyState, StaffSkeleton, StatusBadge, useShowMore } from "@/components/staff/StaffUi";
import { staffBtn } from "@/components/staff/staffStyles";

const FILTERS: { id: WhatsAppOutboundStatus | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "failed", label: "Failed" },
  { id: "queued", label: "Queued" },
  { id: "skipped", label: "Skipped" },
  { id: "sent", label: "Sent" },
];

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

  const { visible: shown, button: moreRows } = useShowMore(rows, 6);

  return (
    <div className="space-y-6">
      <div>
        <p className="kicker">WhatsApp</p>
        <h2 className="font-heading text-xl font-semibold">Outbound queue</h2>
        <p className="mt-1 max-w-2xl text-sm text-ago-muted">
          Every order alert is queued here. Meta only sends when templates are live and
          credentials are set. Retry failed rows or flush the backlog.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 rounded-[20px] border border-ago-line p-4 sm:grid-cols-5">
        <Stat label="Queued" value={byStatus?.queued} />
        <Stat label="Sent" value={byStatus?.sent} />
        <Stat label="Failed" value={byStatus?.failed} />
        <Stat label="Skipped" value={byStatus?.skipped} />
        <div>
          <p className="text-xs uppercase tracking-[0.06em] text-ago-muted">Meta live</p>
          <p className="mt-1 font-heading text-lg font-semibold">
            {live ? "On" : "Off"}
          </p>
          {!live && (
            <p className="mt-0.5 text-xs text-ago-muted">
              {data?.templatesLiveFlag === false
                ? "WHATSAPP_TEMPLATES_LIVE=false"
                : "Missing token / phone id"}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <ScrollTabs
          variant="pill"
          label="Message status"
          tabs={FILTERS.map((f) => ({ id: f.id, label: f.label }))}
          active={status}
          onChange={(id) => {
            setStatus(id as typeof status);
            setPage(1);
          }}
        />
        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-ago-sand px-4 text-sm font-bold text-ago-ink transition-[transform,background-color] hover:bg-ago-green-tint active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Refresh
          </button>
          <button
            type="button"
            onClick={onFlush}
            disabled={flushing}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-ago-green px-4 text-sm font-bold text-white transition-[transform,background-color] hover:bg-ago-green-deep active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {flushing ? "Flushing…" : "Flush queue"}
          </button>
        </div>
      </div>

      {isLoading && <StaffSkeleton />}
      {isError && (
        <p className="text-sm text-ago-red-deep">
          {error instanceof Error ? error.message : "Could not load queue"}
        </p>
      )}

      {!isLoading && rows.length === 0 && <EmptyState>No messages with this status. Try another filter.</EmptyState>}

      {rows.length > 0 && (
        <ul className="space-y-3">
          {shown.map((row) => (
            <li key={row._id} className="rounded-[20px] border border-ago-line bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <StatusBadge tone={statusTone(row.status)} className="capitalize">
                  {row.status}
                </StatusBadge>
                <span className="text-[13px] tabular-nums text-ago-muted">
                  {new Date(row.createdAt).toLocaleString()}
                </span>
              </div>
              <p className="mt-2 line-clamp-2 text-[15px] text-ago-ink">{row.previewText || row.templateName}</p>
              <p className="mt-1 font-mono text-[13px] text-ago-muted">{row.toE164}</p>
              {row.error && <p className="mt-1 text-sm font-bold text-ago-red-deep">{row.error}</p>}
              <details className="mt-1">
                <summary className="inline-flex min-h-11 cursor-pointer items-center text-sm font-bold text-ago-green-deep">
                  Details
                </summary>
                <p className="text-[13px] text-ago-muted">
                  {row.messageType} · {row.templateName}
                  {row.relatedKind ? ` · ${row.relatedKind}` : ""}
                  {row.attempts ? ` · ${row.attempts} attempt${row.attempts === 1 ? "" : "s"}` : ""}
                </p>
              </details>
              {row.status !== "sent" && (
                <button
                  type="button"
                  onClick={() => onRetry(row._id)}
                  disabled={busyId === row._id}
                  className={cn(staffBtn.secondary, "mt-2 w-full sm:w-auto")}
                >
                  {busyId === row._id ? "Sending…" : "Retry"}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {moreRows}

      {data && data.total > data.limit && (
        <div className="flex items-center justify-between text-sm">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-ago-sand px-4 text-sm font-bold text-ago-ink transition-[transform,background-color] hover:bg-ago-green-tint active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Previous
          </button>
          <span className="text-ago-muted">
            Page {page} · {data.total} total
          </span>
          <button
            type="button"
            disabled={page * data.limit >= data.total}
            onClick={() => setPage((p) => p + 1)}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-ago-sand px-4 text-sm font-bold text-ago-ink transition-[transform,background-color] hover:bg-ago-green-tint active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

const statusTone = (status: string) =>
  status === "sent" ? "on" : status === "failed" ? "warn" : "neutral";

const Stat = ({ label, value }: { label: string; value?: number }) => (
  <div>
    <p className="text-xs uppercase tracking-[0.06em] text-ago-muted">{label}</p>
    <p className="mt-1 font-heading text-xl font-semibold tabular-nums">
      {value ?? "—"}
    </p>
  </div>
);

export default WhatsAppTab;
