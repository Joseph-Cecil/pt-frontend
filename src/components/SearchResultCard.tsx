import { Restaurant } from "@/types";
import { Link } from "react-router-dom";
import { useBaseDeliveryFeeGhs } from "@/api/DeliveryConfigApi";
import { cn } from "@/lib/utils";

type Props = {
  restaurant: Restaurant & { sponsored?: boolean };
};

const SearchResultCard = ({ restaurant }: Props) => {
  const deliveryFee = useBaseDeliveryFeeGhs();
  const sponsored = Boolean(restaurant.sponsored);
  const category =
    restaurant.category ||
    restaurant.cuisines?.[0] ||
    "Shop";
  const subtitle = restaurant.cuisines?.length
    ? restaurant.cuisines.slice(0, 3).join(", ")
    : restaurant.location;

  return (
    <Link
      to={`/detail/${restaurant._id}`}
      className={cn(
        "flex items-center gap-3 border-b border-divider py-3.5 no-underline text-ink last:border-b-0 hover:bg-gold/[0.08]",
        sponsored && "rounded-[4px] border border-gold bg-white px-3 last:border-b"
      )}
    >
      <div className="plate h-[66px] w-[84px] shrink-0 overflow-hidden">
        <img
          src={restaurant.imageUrl}
          alt=""
          loading="lazy"
          className="size-full object-cover"
        />
      </div>
      <div className="min-w-0 flex-1">
        {sponsored && (
          <p className="mb-0.5 text-[10px] uppercase tracking-[0.18em] text-ink/50">Sponsored</p>
        )}
        <h3 className="font-heading text-lg font-semibold leading-tight">
          {restaurant.restaurantName}
        </h3>
        <p className="text-xs text-ink/65">
          {category}
          {subtitle ? ` · ${subtitle}` : ""}
        </p>
        <p className="mt-1 flex gap-3 text-xs tabular-nums text-ink/80">
          <span>{restaurant.estimateDeliveryTime || 20} min</span>
          <span>₵{deliveryFee}</span>
        </p>
      </div>
    </Link>
  );
};

export default SearchResultCard;
