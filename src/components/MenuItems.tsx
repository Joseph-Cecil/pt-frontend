import { MenuItem } from "@/types";
import { Plus, Minus, ShoppingBasket } from "lucide-react";
import { cn } from "@/lib/utils";
import FallbackImage from "@/components/FallbackImage";

type Props = {
  menuItem: MenuItem;
  addToCart: () => void;
  removeFromCart?: () => void;
  isInCart?: boolean;
  quantity?: number;
};

const MenuItems = ({
  menuItem,
  addToCart,
  removeFromCart,
  isInCart = false,
  quantity = 0,
}: Props) => {
  const soldOut = Boolean(menuItem.soldOut);

  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-[22px] border bg-white p-3 transition-colors",
        isInCart ? "border-ago-green bg-ago-green-tint/40" : "border-ago-line",
        soldOut && "opacity-60"
      )}
    >
      <div className="size-20 shrink-0 overflow-hidden rounded-2xl sm:size-[88px]">
        <FallbackImage
          srcs={[menuItem.imageUrl]}
          className="size-full object-cover"
          fallback={
            <div className="flex size-full items-center justify-center bg-ago-sun-tint text-ago-sun-deep">
              <ShoppingBasket className="size-8" strokeWidth={1.75} aria-hidden />
            </div>
          }
        />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-base font-bold leading-snug">{menuItem.name}</p>
        {menuItem.description ? (
          <p className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-ago-muted">
            {menuItem.description}
          </p>
        ) : null}
        <p className="mt-1 font-display text-lg font-extrabold tabular-nums">
          ₵{menuItem.price.toFixed(2)}
        </p>
      </div>
      {soldOut ? (
        <span className="shrink-0 rounded-full bg-ago-ink px-2.5 py-1 text-xs font-bold text-white">
          Sold out
        </span>
      ) : isInCart ? (
        <div className="flex shrink-0 items-center gap-1 rounded-full bg-white p-0.5 ring-1 ring-ago-green">
          <button
            type="button"
            aria-label={`Remove one ${menuItem.name}`}
            onClick={removeFromCart}
            className="flex size-10 items-center justify-center rounded-full text-ago-green-deep transition-transform hover:bg-ago-green-tint active:scale-[0.92]"
          >
            <Minus className="size-4" strokeWidth={2.5} aria-hidden />
          </button>
          <span className="min-w-5 text-center font-bold tabular-nums" aria-live="polite">
            {quantity}
          </span>
          <button
            type="button"
            aria-label={`Add one more ${menuItem.name}`}
            onClick={addToCart}
            className="flex size-10 items-center justify-center rounded-full bg-ago-green text-white transition-transform hover:bg-ago-green-deep active:scale-[0.92]"
          >
            <Plus className="size-4" strokeWidth={2.5} aria-hidden />
          </button>
        </div>
      ) : (
        <button
          type="button"
          aria-label={`Add ${menuItem.name}`}
          onClick={addToCart}
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-ago-green text-white transition-transform hover:bg-ago-green-deep active:scale-[0.92]"
        >
          <Plus className="size-5" strokeWidth={2.5} aria-hidden />
        </button>
      )}
    </div>
  );
};

export default MenuItems;
