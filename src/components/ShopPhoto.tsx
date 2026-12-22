import type { ReactNode } from "react";
import { ShoppingBasket, type LucideIcon } from "lucide-react";
import FallbackImage from "@/components/FallbackImage";
import { realPhoto } from "@/lib/photos";
import { cn } from "@/lib/utils";

/** Warm sun basket tile: the honest "no photo yet" look for shops and items. */
export const PhotoPlaceholder = ({
  icon: Icon = ShoppingBasket,
  label,
  className,
  iconClass,
}: {
  icon?: LucideIcon;
  /** Optional name shown under the icon on larger tiles. */
  label?: string;
  className?: string;
  iconClass?: string;
}) => (
  <div
    className={cn(
      "flex size-full flex-col items-center justify-center gap-2 bg-ago-sun-tint p-3 text-ago-sun-deep",
      className
    )}
  >
    <Icon className={cn("size-1/3 max-h-14 max-w-14", iconClass)} strokeWidth={1.75} aria-hidden />
    {label && (
      <span className="hidden max-w-full text-center font-display sm:line-clamp-2 text-base font-extrabold leading-tight tracking-[-0.01em] text-ago-ink">
        {label}
      </span>
    )}
  </div>
);

type Props = {
  src?: string | null;
  alt?: string;
  className?: string;
  /** Overrides the default basket tile. */
  fallback?: ReactNode;
  icon?: LucideIcon;
  label?: string;
};

/** A vendor's own photo; stock or missing images get the branded placeholder. */
const ShopPhoto = ({ src, alt, className, fallback, icon, label }: Props) => (
  <FallbackImage
    srcs={[realPhoto(src)]}
    alt={alt}
    className={className}
    fallback={fallback ?? <PhotoPlaceholder icon={icon} label={label} />}
  />
);

export default ShopPhoto;
