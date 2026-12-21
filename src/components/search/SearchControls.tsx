import { useNavigate } from "react-router-dom";
import { useGetShopsByArea } from "@/api/RestaurantApi";
import type { GeoArea } from "@/api/geoApi";
import { ALL_AREAS_ID } from "@/api/geoApi";
import CustomDropdown from "./CustomDropdown";
import { MapPin, Store } from "lucide-react";

interface SearchControlsProps {
  selectedArea: string;
  onAreaChange: (area: string) => void;
  areas: GeoArea[];
  buyFrom: string;
  onBuyFromChange: (value: string) => void;
}

/** Where to deliver, where to buy from, and a quick jump to one shop. */
const SearchControls = ({
  selectedArea,
  onAreaChange,
  areas,
  buyFrom,
  onBuyFromChange,
}: SearchControlsProps) => {
  const navigate = useNavigate();
  const isAll = !selectedArea || selectedArea === ALL_AREAS_ID;
  const selected = isAll ? undefined : areas.find((a) => a._id === selectedArea);
  const buyFromArea =
    buyFrom === "same" || buyFrom === "any"
      ? selected
      : areas.find((a) => a._id === buyFrom) || selected;
  const { shops } = useGetShopsByArea(
    isAll || buyFrom === "any" ? undefined : buyFromArea?.name
  );

  const areaOptions = [
    { value: ALL_AREAS_ID, label: "All areas" },
    ...areas.map((area) => ({ value: area._id, label: area.name })),
  ];
  const buyFromOptions = [
    {
      value: "same",
      label: selected ? `This area (${selected.name})` : "This area (pick an area first)",
    },
    { value: "any", label: "Anywhere we can reach" },
    ...areas
      .filter((a) => a._id !== selectedArea)
      .map((area) => ({ value: area._id, label: area.name })),
  ];
  const shopOptions =
    shops?.map((shop) => ({ value: shop._id, label: shop.restaurantName })) || [];

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
      <CustomDropdown
        value={isAll ? ALL_AREAS_ID : selectedArea}
        onChange={onAreaChange}
        options={areaOptions}
        placeholder="Where should we bring it?"
        icon={MapPin}
        label="Deliver to"
      />

      <CustomDropdown
        value={buyFrom}
        onChange={onBuyFromChange}
        options={buyFromOptions}
        placeholder="Buy from"
        disabled={isAll}
        icon={Store}
        label="Buy from"
      />

      <div className="sm:col-span-2 lg:col-span-1">
        <CustomDropdown
          value=""
          onChange={(shopId) => {
            if (shopId) navigate(`/detail/${shopId}`);
          }}
          options={shopOptions}
          placeholder={
            isAll
              ? "Jump to a shop (optional)"
              : selectedArea
                ? "Jump to a shop (optional)"
                : "Select your area first"
          }
          disabled={shopOptions.length === 0}
          icon={Store}
          label="Jump to a shop"
        />
      </div>
    </div>
  );
};

export default SearchControls;
