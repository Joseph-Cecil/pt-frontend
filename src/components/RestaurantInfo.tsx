import { Restaurant } from "@/types";
import { Bike, Clock, MapPin } from "lucide-react";
import { useBaseDeliveryFeeGhs } from "@/api/DeliveryConfigApi";

type Props = {
  restaurant: Restaurant;
};

/** Delivery facts and what the shop sells, shown under the cover photo. */
const RestaurantInfo = ({ restaurant }: Props) => {
  const deliveryFee = useBaseDeliveryFeeGhs();
  const pill = "inline-flex h-9 items-center gap-1.5 rounded-full bg-ago-sand px-3 text-sm font-medium";

  return (
    <div className="font-friendly text-ago-ink">
      <div className="flex flex-wrap gap-2 tabular-nums">
        <span className={pill}>
          <Clock className="size-4 text-ago-green" aria-hidden />
          {restaurant.estimateDeliveryTime || 20} min
        </span>
        <span className={pill}>
          <Bike className="size-4 text-ago-green" aria-hidden />
          From ₵{deliveryFee} delivery
        </span>
        {restaurant.areaName && (
          <span className={pill}>
            <MapPin className="size-4 text-ago-green" aria-hidden />
            {restaurant.areaName}
          </span>
        )}
      </div>
      {restaurant.cuisines?.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {restaurant.cuisines.map((cuisine) => (
            <span
              key={cuisine}
              className="rounded-full bg-ago-green-tint px-3 py-1 text-sm font-bold text-ago-green-deep"
            >
              {cuisine}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

export default RestaurantInfo;
