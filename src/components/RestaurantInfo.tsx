import { Restaurant } from "@/types";
import { useBaseDeliveryFeeGhs } from "@/api/DeliveryConfigApi";

type Props = {
  restaurant: Restaurant;
};

const RestaurantInfo = ({ restaurant }: Props) => {
  const deliveryFee = useBaseDeliveryFeeGhs();
  return (
    <div>
      <h1 className="text-balance font-heading text-3xl font-semibold leading-tight">
        {restaurant.restaurantName}
      </h1>
      <p className="mt-1 text-pretty text-sm text-ink/65">
        {[restaurant.location, restaurant.areaName].filter(Boolean).join(" · ")}
      </p>
      {restaurant.cuisines?.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {restaurant.cuisines.map((cuisine) => (
            <span key={cuisine} className="chip">
              {cuisine}
            </span>
          ))}
        </div>
      )}
      <p className="mt-2 text-xs tabular-nums text-ink/55">
        From ₵{deliveryFee} delivery
      </p>
    </div>
  );
};

export default RestaurantInfo;
