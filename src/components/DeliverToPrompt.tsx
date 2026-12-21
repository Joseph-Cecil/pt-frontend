import { useEffect, useState } from "react";
import { MapPin, X } from "lucide-react";
import type { GeoArea } from "@/api/geoApi";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { cn } from "@/lib/utils";

type Props = {
  open: boolean;
  areas: GeoArea[];
  sameAreaFeeGhs: number;
  onSelect: (areaId: string) => void;
  onDismiss: () => void;
};

/**
 * Modal soft-gate: ask where to deliver. Closes after pick or dismiss.
 */
const DeliverToPrompt = ({
  open,
  areas,
  sameAreaFeeGhs,
  onSelect,
  onDismiss,
}: Props) => {
  const panelRef = useFocusTrap<HTMLDivElement>(open, onDismiss);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-ink/50 p-4 sm:items-center"
      role="presentation"
      onClick={onDismiss}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="deliver-to-title"
        className="w-full max-w-md rounded-[4px] border border-divider bg-paper p-5 shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-[4px] border border-gold text-gold-deep">
              <MapPin className="size-4" aria-hidden />
            </div>
            <div>
              <p
                id="deliver-to-title"
                className="font-heading text-xl font-semibold leading-tight"
              >
                Where should we bring it?
              </p>
              <p className="mt-1.5 text-sm text-ink/70">
                Pick your area so we show the right delivery price. Same neighbourhood is{" "}
                <strong className="tabular-nums">₵{sameAreaFeeGhs.toFixed(0)}</strong>. Buying
                from another area may cost more — you’ll see that on each shop.
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={onDismiss}
            className="rounded-[4px] p-1 text-ink/50 hover:bg-gold/10 hover:text-ink"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>

        <div className="mt-4 grid max-h-[40vh] grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2">
          {areas.map((a) => (
            <button
              key={a._id}
              type="button"
              onClick={() => onSelect(a._id)}
              className={cn(
                "h-11 rounded-[4px] border border-divider px-3 text-left text-sm font-medium",
                "hover:border-gold hover:bg-gold/10 hover:text-gold-deep"
              )}
            >
              {a.name}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onDismiss}
          className="mt-4 w-full text-center text-sm text-ink/55 underline"
        >
          Keep browsing all areas for now
        </button>
      </div>
    </div>
  );
};

/** Show once per session until an area is chosen (or dismissed). */
export const useDeliverToModalOpen = (hasArea: boolean) => {
  const [dismissed, setDismissed] = useState(() => {
    try {
      return sessionStorage.getItem("ago.deliverToPromptDismissed") === "1";
    } catch {
      return false;
    }
  });

  const dismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem("ago.deliverToPromptDismissed", "1");
    } catch {
      /* ignore */
    }
  };

  return {
    open: !hasArea && !dismissed,
    dismiss,
  };
};

export default DeliverToPrompt;
