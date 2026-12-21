import { cn } from "@/lib/utils";
import { statusLabel } from "@/lib/statusLabel";

const DONE = ["delivered", "paid", "completed", "collected", "approved", "active"];
const STOPPED = ["cancelled", "canceled", "rejected", "failed", "expired"];

/** Status pill: green when done, black when stopped, yellow while in progress. */
const StatusPill = ({ status, className }: { status: string; className?: string }) => {
  const key = status.toLowerCase();
  const tone = DONE.includes(key)
    ? "bg-ago-green-tint text-ago-green-deep"
    : STOPPED.includes(key)
      ? "bg-ago-ink text-white"
      : "bg-ago-sun text-ago-ink";

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold",
        tone,
        className
      )}
    >
      {statusLabel(status)}
    </span>
  );
};

export default StatusPill;
