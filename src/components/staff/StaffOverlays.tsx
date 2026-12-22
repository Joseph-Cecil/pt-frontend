import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { staffBtn } from "./staffStyles";

/** Bottom sheet on phones, centred dialog on larger screens. */
export const BottomSheet = ({
  open,
  onClose,
  title,
  children,
  labelledBy = "staff-sheet-title",
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  labelledBy?: string;
}) => {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const previous = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      previous?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;
  return createPortal(
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-ago-ink/60 font-friendly sm:items-center sm:p-4"
      role="presentation"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[85dvh] w-full max-w-md overflow-y-auto rounded-t-[28px] bg-white p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] text-ago-ink shadow-xl outline-none sm:rounded-[28px]"
      >
        <div className="flex items-start justify-between gap-3">
          <h2 id={labelledBy} className="font-display text-[22px] font-extrabold leading-tight tracking-[-0.02em]">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-ago-sand hover:bg-ago-green-tint"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </div>,
    document.body
  );
};

type ConfirmOptions = {
  title: string;
  body?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  /** Red confirm button for destructive actions. */
  danger?: boolean;
};

/**
 * Promise-based confirmation: `if (await confirm({...})) doIt()`.
 * Render `dialog` once in the component.
 */
export function useConfirm() {
  const [state, setState] = useState<(ConfirmOptions & { resolve: (ok: boolean) => void }) | null>(null);

  const confirm = useCallback(
    (options: ConfirmOptions) => new Promise<boolean>((resolve) => setState({ ...options, resolve })),
    []
  );

  const close = (ok: boolean) => {
    state?.resolve(ok);
    setState(null);
  };

  const dialog = (
    <BottomSheet open={Boolean(state)} onClose={() => close(false)} title={state?.title ?? ""} labelledBy="staff-confirm-title">
      {state?.body ? <div className="text-[15px] leading-relaxed text-ago-muted">{state.body}</div> : null}
      <div className="mt-5 grid gap-2.5">
        <button
          type="button"
          onClick={() => close(true)}
          className={cn(state?.danger ? staffBtn.dangerSolid : staffBtn.primary, "w-full")}
        >
          {state?.confirmLabel ?? "Confirm"}
        </button>
        <button type="button" onClick={() => close(false)} className={cn(staffBtn.secondary, "w-full")}>
          {state?.cancelLabel ?? "Cancel"}
        </button>
      </div>
    </BottomSheet>
  );

  return { confirm, dialog };
}
