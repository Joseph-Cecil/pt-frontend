import { Restaurant } from "@/types";
import { Link } from "react-router-dom";
import { Bike, Clock, Store } from "lucide-react";
import { useBaseDeliveryFeeGhs } from "@/api/DeliveryConfigApi";
import { quoteDeliveryForShop } from "@/utils/deliveryFees";
import FallbackImage from "@/components/FallbackImage";

type Props = {
  restaurant: Restaurant & { sponsored?: boolean };
  /** Customer deliver-to area slug; when missing/all, shows same-area base fee. */
  deliverToSlug?: string | null;
};

const SearchResultCard = ({ restaurant, deliverToSlug }: Props) => {
  const baseFee = useBaseDeliveryFeeGhs();
  const shopArea =
    (restaurant as any).areaName ||
    (restaurant as any).area?.name ||
    restaurant.location;
  const quoted = quoteDeliveryForShop(shopArea, deliverToSlug || null);
  const deliveryFee = quoted ?? baseFee;
  const crossArea =
    Boolean(deliverToSlug && deliverToSlug !== "all") &&
    quoted != null &&
    quoted !== baseFee;
  const sponsored = Boolean(restaurant.sponsored);
  const sells = restaurant.cuisines?.length
    ? restaurant.cuisines.slice(0, 3).join(" · ")
    : restaurant.category || "Shop";

  return (
    <Link
      to={`/detail/${restaurant._id}`}
      className="group flex min-w-0 flex-col gap-1 text-ago-ink no-underline hover:text-ago-ink"
    >
      <div className="relative h-44 overflow-hidden rounded-[18px] bg-ago-sand sm:h-40 lg:rounded-[22px]">
        <FallbackImage
          srcs={[restaurant.imageUrl]}
          className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          fallback={
            <div className="flex size-full items-center justify-center bg-ago-green-tint text-ago-green-deep">
              <Store className="size-10" strokeWidth={1.75} aria-hidden />
            </div>
          }
        />
        <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
          {restaurant.isOpen === true && (
            <span className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-ago-green-deep">
              Open now
            </span>
          )}
          {restaurant.isOpen === false && (
            <span className="rounded-full bg-ago-ink px-2.5 py-1 text-xs font-bold text-white">
              Closed
            </span>
          )}
          {sponsored && (
            <span className="rounded-full bg-ago-sun px-2.5 py-1 text-xs font-bold text-ago-ink">
              Sponsored
            </span>
          )}
        </div>
      </div>
      <h3 className="mt-2 truncate text-[17px] font-bold leading-snug">
        {restaurant.restaurantName}
      </h3>
      <p className="truncate text-[13px] text-ago-muted">
        {sells}
        {shopArea ? ` · ${shopArea}` : ""}
      </p>
      <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] font-medium tabular-nums">
        <span className="inline-flex items-center gap-1">
          <Clock className="size-3.5 text-ago-muted" aria-hidden />
          {restaurant.estimateDeliveryTime || 20} min
        </span>
        <span className="inline-flex items-center gap-1">
          <Bike className="size-3.5 text-ago-muted" aria-hidden />₵{deliveryFee.toFixed(0)}
          {crossArea ? " · other area" : " delivery"}
        </span>
      </p>
    </Link>
  );
};

export default SearchResultCard;
