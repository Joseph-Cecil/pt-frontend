import { Link } from "react-router-dom";
import { ArrowRight, Loader2, Store } from "lucide-react";
import type { Restaurant } from "@/types";
import type { ServiceIntent } from "@/lib/homeSearchIntent";
import { riderPathForQuery, shopsPathForQuery } from "@/lib/homeSearchIntent";
import { useBaseDeliveryFeeGhs } from "@/api/DeliveryConfigApi";
import { formatFee, quoteDeliveryForShop } from "@/utils/deliveryFees";
import ShopPhoto from "@/components/ShopPhoto";

type Props = {
  query: string;
  loading: boolean;
  shops: Restaurant[];
  /** Customer's area; without one, shops show the same-area fee. */
  deliverToSlug?: string | null;
  serviceSuggestions: ServiceIntent[];
  onPickService: (intent: ServiceIntent) => void;
  onClose: () => void;
};

const HomeSearchResults = ({
  query,
  loading,
  shops,
  deliverToSlug,
  serviceSuggestions,
  onPickService,
  onClose,
}: Props) => {
  const baseFee = useBaseDeliveryFeeGhs();
  const q = query.trim();
  const hasShops = shops.length > 0;
  const empty = !loading && !hasShops && serviceSuggestions.length === 0;

  return (
    <div
      className="mt-2 overflow-hidden rounded-[22px] bg-white font-friendly shadow-xl ring-1 ring-black/5"
      role="listbox"
      aria-label="Search results"
    >
      {serviceSuggestions.length > 0 && (
        <div className="border-b border-ago-line px-3 py-3">
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-ago-muted">Services</p>
          <ul className="mt-1.5 space-y-0.5">
            {serviceSuggestions.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => onPickService(s)}
                  className="flex w-full items-center justify-between gap-2 rounded-xl px-2 py-2 text-left hover:bg-ago-green-tint"
                >
                  <span>
                    <span className="block font-display text-[15px] font-extrabold">{s.label}</span>
                    <span className="block text-[13px] text-ago-muted tabular-nums">{s.hint}</span>
                  </span>
                  <ArrowRight className="size-4 shrink-0 text-ago-green" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="px-3 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-ago-muted">
            {hasShops ? "Shops & items" : "Shops"}
          </p>
          {loading && <Loader2 className="size-3.5 animate-spin text-ago-green" aria-hidden />}
        </div>

        {hasShops ? (
          <ul className="mt-1.5 divide-y divide-ago-line">
            {shops.slice(0, 6).map((shop) => (
              <li key={shop._id}>
                <Link
                  to={`/detail/${shop._id}`}
                  onClick={onClose}
                  className="flex items-center gap-3 py-2.5 rounded-xl px-1 text-ago-ink no-underline hover:bg-ago-sand hover:text-ago-ink"
                >
                  <div className="size-12 shrink-0 overflow-hidden rounded-xl">
                    <ShopPhoto
                      src={shop.imageUrl}
                      icon={Store}
                      hints={[shop.category, ...(shop.cuisines || []), shop.restaurantName]}
                      className="size-full object-cover"
                    />
                  </div>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-display text-[15px] font-extrabold">
                      {shop.restaurantName}
                    </span>
                    <span className="block text-[13px] text-ago-muted tabular-nums">
                      {shop.areaName}
                      {shop.estimateDeliveryTime
                        ? ` · ${shop.estimateDeliveryTime} min`
                        : ""}{" "}
                      · ₵{formatFee(quoteDeliveryForShop(shop.areaName, deliverToSlug) ?? baseFee)}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : !loading ? (
          <div className="py-4 text-center">
            <Store className="mx-auto size-6 text-ago-green" aria-hidden />
            <p className="mt-2 text-sm text-ago-muted">
              {empty
                ? `We no find “${q}” in shops near you.`
                : "No matching shops for that yet."}
            </p>
          </div>
        ) : (
          <p className="py-4 text-center text-sm text-ago-muted">Searching…</p>
        )}

        {hasShops && (
          <Link
            to={shopsPathForQuery(q)}
            onClick={onClose}
            className="mt-1 flex h-10 items-center justify-center text-sm font-bold text-ago-green no-underline hover:text-ago-green-deep"
          >
            See all shop results →
          </Link>
        )}
      </div>

      <div className="border-t border-ago-line bg-ago-sand px-3 py-3">
        <p className="text-sm text-ago-ink-soft">
          {hasShops
            ? "Or send a rider — e go buy am from anywhere."
            : "Want us to buy it for you anyway?"}
        </p>
        <Link
          to={riderPathForQuery(q)}
          onClick={onClose}
          className="mt-2 flex h-11 items-center justify-center rounded-xl bg-ago-sun font-bold text-ago-ink no-underline transition-transform hover:text-ago-ink active:scale-[0.97]"
        >
          Send a rider{q ? ` for “${q.length > 28 ? `${q.slice(0, 28)}…` : q}”` : ""}
        </Link>
      </div>
    </div>
  );
};

export default HomeSearchResults;
