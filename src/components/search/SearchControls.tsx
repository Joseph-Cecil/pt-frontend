import { useNavigate } from "react-router-dom";
import { useGetShopsByArea } from "@/api/RestaurantApi";
import type { GeoArea } from "@/api/geoApi";
import { ALL_AREAS_ID } from "@/api/geoApi";
import SearchBar, { SearchForm } from "@/components/SearchBar";
import CustomDropdown from "./CustomDropdown";
import { MapPin, Store, Filter } from "lucide-react";

interface SearchControlsProps {
  selectedArea: string;
  onAreaChange: (area: string) => void;
  areas: GeoArea[];
  buyFrom: string;
  onBuyFromChange: (value: string) => void;
  searchQuery: string;
  onSearchSubmit: (searchFormData: SearchForm) => void;
  selectedCuisines: string[];
  onCuisinesChange: (cuisines: string[]) => void;
  showMobileFilters: boolean;
  onShowMobileFilters: (show: boolean) => void;
}

const SearchControls = ({
  selectedArea,
  onAreaChange,
  areas,
  buyFrom,
  onBuyFromChange,
  searchQuery,
  onSearchSubmit,
  selectedCuisines,
  onShowMobileFilters,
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
  const hasActiveFilters = selectedCuisines.length > 0;

  return (
    <div className="rounded-[4px] border border-divider bg-white p-5 sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="font-heading text-lg font-semibold">Find shops and items</h2>

        <button
          type="button"
          onClick={() => onShowMobileFilters(true)}
          className="flex items-center gap-2 rounded-[4px] border border-gold px-3 py-2 text-sm text-gold-deep lg:hidden"
        >
          <Filter className="size-4" aria-hidden />
          Filters
          {hasActiveFilters && (
            <span className="tabular-nums">{selectedCuisines.length}</span>
          )}
        </button>
      </div>

      <div className="mb-5 grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
        <CustomDropdown
          value={isAll ? ALL_AREAS_ID : selectedArea}
          onChange={onAreaChange}
          options={areaOptions}
          placeholder="Where should we bring it?"
          icon={MapPin}
          label="My area"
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
      </div>

      <div className="mb-5">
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
          label="Shop (optional)"
        />
      </div>

      <SearchBar
        searchQuery={searchQuery}
        onSubmit={onSearchSubmit}
        placeHolder={
          isAll
            ? "Search shops and items in all areas…"
            : buyFrom === "any"
              ? "Search for items anywhere we can reach..."
              : `Search for items near ${buyFromArea?.name || "you"}...`
        }
      />
    </div>
  );
};

export default SearchControls;
