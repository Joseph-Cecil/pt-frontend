import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useGetAreas, useGetShopsByArea } from "@/api/RestaurantApi";
import SearchBar, { SearchForm } from "@/components/SearchBar";
import CustomDropdown from "./CustomDropdown";
import { MapPin, Store, Filter, X } from "lucide-react";

interface SearchControlsProps {
  selectedArea: string;
  onAreaChange: (area: string) => void;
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
  searchQuery,
  onSearchSubmit,
  selectedCuisines,
  onCuisinesChange,
  showMobileFilters,
  onShowMobileFilters
}: SearchControlsProps) => {
  const { areas, isLoading: isLoadingAreas } = useGetAreas();
  const { shops } = useGetShopsByArea(selectedArea);

  const areaOptions = areas?.map(area => ({ value: area, label: area })) || [];
  const shopOptions = shops?.map(shop => ({ value: shop._id, label: shop.restaurantName })) || [];
  const hasActiveFilters = selectedCuisines.length > 0;

  return (
    <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200">
      <div className="flex items-center justify-between mb-5">
        <h4 className="text-lg font-semibold text-gray-900">Find Shops & Items</h4>
        
        {/* Mobile Filter Toggle */}
        <button
          onClick={() => onShowMobileFilters(true)}
          className="lg:hidden flex items-center gap-2 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm transition-colors"
        >
          <Filter className="w-4 h-4" />
          Filters
          {hasActiveFilters && (
            <span className="bg-orange-500 text-white text-xs px-1.5 py-0.5 rounded-full">
              {selectedCuisines.length}
            </span>
          )}
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
        {/* Area Dropdown */}
        <CustomDropdown
          value={selectedArea}
          onChange={onAreaChange}
          options={areaOptions}
          placeholder="Select an area to begin"
          icon={MapPin}
          label="Shopping Area"
        />

        {/* Shop Dropdown */}
        <CustomDropdown
          value=""
          onChange={(shopId) => {
            if (shopId) {
              const navigate = useNavigate();
              navigate(`/detail/${shopId}`);
            }
          }}
          options={shopOptions}
          placeholder={selectedArea ? "Select a shop (optional)" : "Select an area first"}
          disabled={!selectedArea || !shopOptions || shopOptions.length === 0}
          icon={Store}
          label="Shop (Optional)"
        />
      </div>

      {/* Item Search Bar */}
      <SearchBar
        searchQuery={searchQuery}
        onSubmit={onSearchSubmit}
        placeHolder={selectedArea ? `Search for items in ${selectedArea}...` : "Select an area to begin searching"}
      />
    </div>
  );
};

export default SearchControls;
