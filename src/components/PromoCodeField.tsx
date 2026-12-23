import { useState } from "react";
import { Check, Tag, X } from "lucide-react";
import { apiFetch } from "@/api/apiFetch";
import { cn } from "@/lib/utils";

export type PromoService = "shop" | "gas" | "wellness" | "static" | "bin";

export type AppliedPromo = { code: string; name: string; discountPct: number };

/** Mirrors the server's rounding so the preview matches what gets charged. */
export const promoDiscountOn = (fee: number, promo: AppliedPromo | null) => {
  if (!promo || !(fee > 0)) return 0;
  return Math.min(fee, Math.round(fee * (promo.discountPct / 100) * 100) / 100);
};

export const usePromoCode = () => {
  const [promo, setPromo] = useState<AppliedPromo | null>(null);
  return { promo, setPromo, promoCode: promo?.code };
};

type Props = {
  service: PromoService;
  promo: AppliedPromo | null;
  onChange: (promo: AppliedPromo | null) => void;
  /** Shown under the field when a promo is applied, e.g. "off delivery". */
  appliesToLabel?: string;
  disabled?: boolean;
  className?: string;
};

const PromoCodeField = ({
  service,
  promo,
  onChange,
  appliesToLabel = "off delivery",
  disabled,
  className,
}: Props) => {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const apply = async () => {
    const clean = code.trim().toUpperCase();
    if (!clean) return;
    setChecking(true);
    setError(null);
    try {
      const res = await apiFetch(
        `/api/promos/validate?code=${encodeURIComponent(clean)}&service=${service}`
      );
      const body = await res.json().catch(() => ({}));
      if (!res.ok || !body.valid) {
        setError(body.message || "That code didn't work");
        return;
      }
      onChange({ code: body.code, name: body.name, discountPct: body.discountPct });
      setCode("");
      setOpen(false);
    } catch {
      setError("Couldn't check the code. Try again.");
    } finally {
      setChecking(false);
    }
  };

  if (promo) {
    return (
      <div
        className={cn(
          "flex items-center justify-between gap-3 rounded-2xl bg-ago-green-tint px-3.5 py-2.5",
          className
        )}
      >
        <span className="flex min-w-0 items-center gap-2 text-sm">
          <Check className="size-4 shrink-0 text-ago-green-deep" strokeWidth={3} aria-hidden />
          <span className="min-w-0 truncate">
            <span className="font-bold">{promo.code}</span> · {promo.discountPct}% {appliesToLabel}
          </span>
        </span>
        <button
          type="button"
          onClick={() => onChange(null)}
          disabled={disabled}
          aria-label={`Remove promo ${promo.code}`}
          className="flex size-9 shrink-0 items-center justify-center rounded-full text-ago-ink hover:bg-white/70"
        >
          <X className="size-4" aria-hidden />
        </button>
      </div>
    );
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        disabled={disabled}
        className={cn(
          "inline-flex h-11 items-center gap-2 text-sm font-bold text-ago-green hover:text-ago-green-deep disabled:opacity-50",
          className
        )}
      >
        <Tag className="size-4" aria-hidden />
        Have a promo code?
      </button>
    );
  }

  return (
    <div className={className}>
      <div className="flex gap-2">
        <input
          value={code}
          onChange={(e) => {
            setCode(e.target.value.toUpperCase());
            setError(null);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              void apply();
            }
          }}
          maxLength={24}
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          placeholder="PROMO CODE"
          aria-label="Promo code"
          aria-invalid={Boolean(error)}
          className="h-11 min-w-0 flex-1 rounded-xl border border-ago-line bg-white px-3.5 text-[15px] font-bold uppercase tracking-wide text-ago-ink outline-none placeholder:font-medium placeholder:text-ago-muted focus-visible:border-ago-green focus-visible:ring-4 focus-visible:ring-ago-green-tint"
        />
        <button
          type="button"
          onClick={() => void apply()}
          disabled={checking || !code.trim() || disabled}
          className="h-11 shrink-0 rounded-xl bg-ago-ink px-4 text-sm font-bold text-white transition-transform active:scale-[0.97] disabled:opacity-50"
        >
          {checking ? "Checking…" : "Apply"}
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-1.5 text-sm text-ago-red">
          {error}
        </p>
      )}
    </div>
  );
};

export default PromoCodeField;
