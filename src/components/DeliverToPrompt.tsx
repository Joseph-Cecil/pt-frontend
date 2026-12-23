import { useEffect, useState } from "react";
import { MapPin, X } from "lucide-react";
import type { GeoArea } from "@/api/geoApi";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { formatFee } from "@/utils/deliveryFees";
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
      className="fixed inset-0 z-[60] flex items-end justify-center bg-ago-ink/60 p-4 font-friendly sm:items-center"
      role="presentation"
      onClick={onDismiss}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="deliver-to-title"
        className="flex max-h-[calc(100dvh-2rem)] w-full max-w-md flex-col overflow-hidden rounded-[28px] bg-white p-5 text-ago-ink shadow-xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ago-green text-white">
              <MapPin className="size-4" aria-hidden />
            </div>
            <div>
              <p
                id="deliver-to-title"
                className="font-display text-[22px] font-extrabold leading-tight tracking-[-0.02em]"
              >
                Where should we bring it?
              </p>
              <p className="mt-1.5 text-sm text-ago-muted">
                Pick your area so we show the right delivery price. Same neighbourhood is{" "}
                <strong className="tabular-nums">₵{formatFee(sameAreaFeeGhs)}</strong>. Buying
                from another area may cost more — you’ll see that on each shop.
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={onDismiss}
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ago-sand text-ago-ink hover:bg-ago-green-tint"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>

        <div className="mt-4 grid min-h-0 flex-1 grid-cols-1 gap-2 overflow-y-auto overscroll-contain [scrollbar-width:none] sm:grid-cols-2 [&::-webkit-scrollbar]:hidden">
          {areas.map((a) => (
            <button
              key={a._id}
              type="button"
              onClick={() => onSelect(a._id)}
              className={cn(
                "h-12 rounded-2xl bg-ago-sand px-4 text-left text-[15px] font-bold transition-transform active:scale-[0.97]",
                "hover:bg-ago-green-tint hover:text-ago-green-deep"
              )}
            >
              {a.name}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onDismiss}
          className="mt-4 w-full shrink-0 text-center text-sm font-bold text-ago-green hover:text-ago-green-deep"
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
