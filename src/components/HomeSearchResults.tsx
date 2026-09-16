import { Link } from "react-router-dom";
import { ArrowRight, Loader2, Store } from "lucide-react";
import type { Restaurant } from "@/types";
import type { ServiceIntent } from "@/lib/homeSearchIntent";
import { riderPathForQuery, shopsPathForQuery } from "@/lib/homeSearchIntent";
import { useBaseDeliveryFeeGhs } from "@/api/DeliveryConfigApi";

type Props = {
  query: string;
  loading: boolean;
  shops: Restaurant[];
  serviceSuggestions: ServiceIntent[];
  onPickService: (intent: ServiceIntent) => void;
  onClose: () => void;
};

const HomeSearchResults = ({
  query,
  loading,
  shops,
  serviceSuggestions,
  onPickService,
  onClose,
}: Props) => {
  const deliveryFee = useBaseDeliveryFeeGhs();
  const q = query.trim();
  const hasShops = shops.length > 0;
  const empty = !loading && !hasShops && serviceSuggestions.length === 0;

  return (
    <div
      className="mt-2 overflow-hidden rounded-[4px] border border-divider bg-white shadow-sm"
      role="listbox"
      aria-label="Search results"
    >
      {serviceSuggestions.length > 0 && (
        <div className="border-b border-divider px-3 py-2.5">
          <p className="text-[10px] uppercase tracking-[0.16em] text-ink/50">Services</p>
          <ul className="mt-1.5 space-y-0.5">
            {serviceSuggestions.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => onPickService(s)}
                  className="flex w-full items-center justify-between gap-2 rounded-[4px] px-2 py-2 text-left hover:bg-gold/10"
                >
                  <span>
                    <span className="block font-heading text-[15px] font-semibold">{s.label}</span>
                    <span className="block text-xs text-ink/60">{s.hint}</span>
                  </span>
                  <ArrowRight className="size-4 shrink-0 text-gold" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="px-3 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[10px] uppercase tracking-[0.16em] text-ink/50">
            {hasShops ? "Shops & items" : "Shops"}
          </p>
          {loading && <Loader2 className="size-3.5 animate-spin text-gold" aria-hidden />}
        </div>

        {hasShops ? (
          <ul className="mt-1.5 divide-y divide-divider">
            {shops.slice(0, 6).map((shop) => (
              <li key={shop._id}>
                <Link
                  to={`/detail/${shop._id}`}
                  onClick={onClose}
                  className="flex items-center gap-3 py-2.5 no-underline text-ink hover:bg-gold/[0.06]"
                >
                  <div className="plate size-12 shrink-0 overflow-hidden">
                    <img
                      src={shop.imageUrl}
                      alt=""
                      className="size-full object-cover"
                      loading="lazy"
                    />
                  </div>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-heading text-[15px] font-semibold">
                      {shop.restaurantName}
                    </span>
                    <span className="block text-xs text-ink/60">
                      {shop.areaName}
                      {shop.estimateDeliveryTime
                        ? ` · ${shop.estimateDeliveryTime} min`
                        : ""}{" "}
                      · ₵{deliveryFee}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : !loading ? (
          <div className="py-4 text-center">
            <Store className="mx-auto size-6 text-gold" aria-hidden />
            <p className="mt-2 text-sm text-ink/70">
              {empty
                ? `We no find “${q}” in shops near you.`
                : "No matching shops for that yet."}
            </p>
          </div>
        ) : (
          <p className="py-4 text-center text-sm text-ink/50">Searching…</p>
        )}

        {hasShops && (
          <Link
            to={shopsPathForQuery(q)}
            onClick={onClose}
            className="mt-1 flex h-10 items-center justify-center text-sm text-gold-deep no-underline"
          >
            See all shop results →
          </Link>
        )}
      </div>

      <div className="border-t border-divider bg-paper px-3 py-3">
        <p className="text-sm text-ink/75">
          {hasShops
            ? "Or send a rider — e go buy am from anywhere."
            : "Want us to buy it for you anyway?"}
        </p>
        <Link
          to={riderPathForQuery(q)}
          onClick={onClose}
          className="mt-2 flex h-11 items-center justify-center rounded-[4px] border border-gold font-heading font-semibold text-gold-deep no-underline"
        >
          Send a rider{q ? ` for “${q.length > 28 ? `${q.slice(0, 28)}…` : q}”` : ""}
        </Link>
      </div>
    </div>
  );
};

export default HomeSearchResults;
