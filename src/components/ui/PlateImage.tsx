import { useState } from "react";
import { cn } from "@/lib/utils";

export type PlateKind = "shop" | "food" | "rider" | "gas" | "parcel" | "generic";

const FALLBACKS: Record<PlateKind, string> = {
  shop: "/plates/shop.svg",
  food: "/plates/food.svg",
  rider: "/plates/rider.svg",
  gas: "/plates/gas.svg",
  parcel: "/plates/parcel.svg",
  generic: "/plates/generic.svg",
};

type PlateImageProps = {
  src?: string | null;
  alt: string;
  kind?: PlateKind;
  className?: string;
  imgClassName?: string;
};

/**
 * Classical photo surface: surface mat + hairline + sepia via `.plate`.
 * Falls back to a local SVG plate when the asset is missing.
 */
const PlateImage = ({
  src,
  alt,
  kind = "generic",
  className,
  imgClassName,
}: PlateImageProps) => {
  const [broken, setBroken] = useState(false);
  const resolved = !src || broken ? FALLBACKS[kind] : src;

  return (
    <div className={cn("plate overflow-hidden bg-surface", className)}>
      <img
        src={resolved}
        alt={alt}
        loading="lazy"
        decoding="async"
        onError={() => setBroken(true)}
        className={cn("size-full object-cover", imgClassName)}
      />
    </div>
  );
};

export default PlateImage;
