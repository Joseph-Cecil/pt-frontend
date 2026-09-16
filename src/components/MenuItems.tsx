import { MenuItem } from "@/types";
import { Plus, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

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
        "flex items-center gap-3 border-b border-divider py-3.5 last:border-b-0",
        soldOut && "opacity-55"
      )}
    >
      {menuItem.imageUrl ? (
        <div className="plate h-[58px] w-[70px] shrink-0 overflow-hidden">
          <img src={menuItem.imageUrl} alt="" className="size-full object-cover" />
        </div>
      ) : null}
      <div className="min-w-0 flex-1">
        <p className="font-heading text-lg font-semibold leading-tight">{menuItem.name}</p>
        {menuItem.description ? (
          <p className="text-xs text-ink/65">{menuItem.description}</p>
        ) : null}
        <p className="mt-1 text-sm tabular-nums">₵{menuItem.price.toFixed(2)}</p>
      </div>
      {soldOut ? (
        <span className="text-xs uppercase tracking-wide text-ink/50">Sold out</span>
      ) : isInCart ? (
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Remove one"
            onClick={removeFromCart}
            className="flex size-[34px] items-center justify-center rounded-[4px] border border-gold"
          >
            <Minus className="size-4 text-gold" aria-hidden />
          </button>
          <span className="min-w-6 text-center text-sm tabular-nums">{quantity}</span>
          <button
            type="button"
            aria-label="Add one more"
            onClick={addToCart}
            className="flex size-[34px] items-center justify-center rounded-[4px] border border-gold"
          >
            <Plus className="size-4 text-gold" aria-hidden />
          </button>
        </div>
      ) : (
        <button
          type="button"
          aria-label={`Add ${menuItem.name}`}
          onClick={addToCart}
          className="flex size-[34px] items-center justify-center rounded-[4px] border border-gold"
        >
          <Plus className="size-4 text-gold" aria-hidden />
        </button>
      )}
    </div>
  );
};

export default MenuItems;
