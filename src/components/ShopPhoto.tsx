import type { ReactNode } from "react";
import {
  Flame,
  Pill,
  Shirt,
  ShoppingBasket,
  Smartphone,
  Soup,
  Store,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import FallbackImage from "@/components/FallbackImage";
import { realPhoto } from "@/lib/photos";
import { cn } from "@/lib/utils";

type Look = { icon: LucideIcon; tile: string; label: string };

/**
 * Placeholder looks by what a shop sells, so a pharmacy and a chop bar don't
 * share one tile. Matched against category, cuisines and name, first hit wins.
 * Full class strings so Tailwind can see them.
 */
const LOOKS: { match: RegExp; look: Look }[] = [
  {
    match: /gas|lpg|cylinder|fuel/i,
    look: { icon: Flame, tile: "bg-ago-ink text-ago-sun", label: "text-white" },
  },
  {
    match: /pharm|chemist|drug|health|care|wellness|clinic/i,
    look: { icon: Pill, tile: "bg-ago-green text-white", label: "text-white" },
  },
  {
    match: /electr|phone|tech|gadget|computer|laptop/i,
    look: { icon: Smartphone, tile: "bg-ago-ink-soft text-white", label: "text-white" },
  },
  {
    match: /hardware|tool|build|plumb/i,
    look: { icon: Wrench, tile: "bg-ago-sand text-ago-ink", label: "text-ago-ink" },
  },
  {
    match: /fashion|cloth|accessor|beauty|salon|shoe/i,
    look: { icon: Shirt, tile: "bg-ago-sun text-ago-ink", label: "text-ago-ink" },
  },
  {
    match: /provision|grocer|produce|market|mart|supermarket/i,
    look: { icon: ShoppingBasket, tile: "bg-ago-green-tint text-ago-green-deep", label: "text-ago-ink" },
  },
  {
    match: /chop|food|rice|waakye|kenkey|snack|street|kitchen|restaurant|local|drink|bake|bread/i,
    look: { icon: Soup, tile: "bg-ago-sun-tint text-ago-sun-deep", label: "text-ago-ink" },
  },
];

const DEFAULT_LOOK: Look = {
  icon: ShoppingBasket,
  tile: "bg-ago-sun-tint text-ago-sun-deep",
  label: "text-ago-ink",
};

const SHOP_DEFAULT: Look = { ...DEFAULT_LOOK, icon: Store };

/** Pick a placeholder look from whatever describes the shop or item. */
export function placeholderLook(hints: (string | undefined | null)[], fallback = DEFAULT_LOOK): Look {
  const text = hints.filter(Boolean).join(" ");
  return LOOKS.find((l) => l.match.test(text))?.look ?? fallback;
}

/** Branded "no photo yet" tile for shops and items. */
export const PhotoPlaceholder = ({
  icon,
  hints,
  label,
  className,
  iconClass,
}: {
  /** Forces an icon; otherwise it comes from `hints`. */
  icon?: LucideIcon;
  /** Category, cuisines, name: used to vary the tint and icon. */
  hints?: (string | undefined | null)[];
  /** Optional name shown under the icon on larger tiles. */
  label?: string;
  className?: string;
  iconClass?: string;
}) => {
  const look = placeholderLook(hints ?? [], icon === Store ? SHOP_DEFAULT : DEFAULT_LOOK);
  const Icon = hints?.length ? look.icon : icon ?? look.icon;

  return (
    <div
      className={cn(
        "flex size-full flex-col items-center justify-center gap-2 p-3",
        look.tile,
        className
      )}
    >
      <Icon className={cn("size-1/3 max-h-14 max-w-14", iconClass)} strokeWidth={1.75} aria-hidden />
      {label && (
        <span
          className={cn(
            "hidden max-w-full text-center font-display text-base font-extrabold leading-tight tracking-[-0.01em] sm:line-clamp-2",
            look.label
          )}
        >
          {label}
        </span>
      )}
    </div>
  );
};

type Props = {
  src?: string | null;
  alt?: string;
  className?: string;
  /** Overrides the default placeholder tile. */
  fallback?: ReactNode;
  icon?: LucideIcon;
  hints?: (string | undefined | null)[];
  label?: string;
};

/** A vendor's own photo; stock or missing images get the branded placeholder. */
const ShopPhoto = ({ src, alt, className, fallback, icon, hints, label }: Props) => (
  <FallbackImage
    srcs={[realPhoto(src)]}
    alt={alt}
    className={className}
    fallback={fallback ?? <PhotoPlaceholder icon={icon} hints={hints} label={label} />}
  />
);

export default ShopPhoto;
