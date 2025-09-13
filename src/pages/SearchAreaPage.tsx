import SearchBar, { SearchForm } from "@/components/SearchBar";
import { useGetAreas, useGetShopsByArea, useSearchRestaurants } from "@/api/RestaurantApi";
import { useNavigate } from "react-router-dom";
import SearchResultCard from "@/components/SearchResultCard";
import CuisineFilter from "@/components/CuisineFilter";
import SearchResultCardSkeleton from "@/components/SearchResultCardSkeleton";
import { useState, useRef, useEffect } from "react";
import { SearchState } from "./SearchPage";
import { ChevronDown, MapPin, Store, Check, Search, Filter, X } from "lucide-react";
import TutorialTrigger from "@/components/TutorialTrigger";

// Custom Dropdown Component with enhanced styling
const CustomDropdown = ({ 
  value, 
  onChange, 
  options, 
  placeholder, 
  disabled = false,
  icon: Icon,
  label
}: {
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  placeholder: string;
  disabled?: boolean;
  icon?: any;
  label?: string;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedOption = options.find(opt => opt.value === value);

  return (
    <div className="relative" ref={dropdownRef}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {label}
        </label>
      )}
      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        className={`
          w-full px-4 py-3.5 text-left bg-white border-2 rounded-xl
          flex items-center justify-between gap-2 transition-all duration-200
          ${disabled 
            ? 'border-gray-200 bg-gray-50 cursor-not-allowed opacity-60' 
            : 'border-gray-200 hover:border-orange-400 focus:border-orange-500 focus:shadow-md focus:shadow-orange-100 cursor-pointer'
          }
          ${isOpen && !disabled ? 'border-orange-500 shadow-md shadow-orange-100' : ''}
        `}
        disabled={disabled}
      >
        <div className="flex items-center gap-3 flex-1">
          {Icon && <Icon className={`w-5 h-5 ${selectedOption ? 'text-orange-500' : 'text-gray-400'}`} />}
          <span className={`${selectedOption ? 'text-gray-900 font-medium' : 'text-gray-500'} truncate`}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </div>
        <ChevronDown 
          className={`w-5 h-5 text-gray-400 transition-transform duration-300 ${isOpen ? 'rotate-180 text-orange-500' : ''}`} 
        />
      </button>

      {isOpen && !disabled && (
        <div className="absolute z-50 w-full mt-2 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden animate-fadeIn">
          <div className="max-h-64 overflow-y-auto">
            {options.length === 0 ? (
              <div className="px-4 py-3 text-sm text-gray-500 text-center">
                No options available
              </div>
            ) : (
              options.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => {
                    onChange(option.value);
                    setIsOpen(false);
                  }}
                  className={`
                    w-full px-4 py-3 text-left flex items-center justify-between
                    transition-colors duration-150
                    ${option.value === value 
                      ? 'bg-orange-50 text-orange-700 font-medium' 
                      : 'text-gray-700 hover:bg-gray-50'
                    }
                  `}
                >
                  <span>{option.label}</span>
                  {option.value === value && (
                    <Check className="w-4 h-4 text-orange-600" />
                  )}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const SearchAreaPage = () => {
  const navigate = useNavigate();
  const [searchState, setSearchState] = useState<SearchState>({
    searchQuery: "",
    page: 1,
    selectedCuisines: [],
    sortOption: "bestMatch",
  });

  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const { areas, isLoading: isLoadingAreas } = useGetAreas();
  const [selectedArea, setSelectedArea] = useState<string>("");
  const { shops } = useGetShopsByArea(selectedArea); 
  const {
    results,
    isLoading: isLoadingResults,
  } = useSearchRestaurants(searchState, selectedArea || undefined);

  const setSelectedCuisines = (selectedCuisines: string[]) => {
    setSearchState((prevState) => ({
      ...prevState,
      selectedCuisines,
      page: 1,
    }));
  };

  const handleQuickSearch = (query: string) => {
    setSearchState((prevState) => ({
      ...prevState,
      searchQuery: query,
      page: 1,
    }));
  };

  const handleAreaSelection = (area: string) => {
    setSelectedArea(area);
    setSearchState({ 
      searchQuery: "",
      page: 1,
      selectedCuisines: [],
      sortOption: "bestMatch",
    });
  };

  const handleItemSearchSubmit = (searchFormData: SearchForm) => {
    // If no area is selected yet, check if the search query matches an area name
    if (!selectedArea) {
      // Look for a matching area in the available areas
      const matchingArea = areas.find(area => 
        area.toLowerCase() === searchFormData.searchQuery.toLowerCase()
      );
      
      if (matchingArea) {
        // If a matching area is found, select it
        setSelectedArea(matchingArea);
        // Reset search state to show all shops in the new area
        setSearchState({
          searchQuery: "",
          page: 1,
          selectedCuisines: [],
          sortOption: "bestMatch",
        });
        return; // Return early since we've handled the area selection
      }
      
      // If no matching area is found and no area is selected, alert the user
      alert("Please select an area first or enter a valid area name");
      return;
    }
    
    // If an area is already selected, perform a normal item search
    setSearchState((prev) => ({
      ...prev,
      searchQuery: searchFormData.searchQuery,
      page: 1,
    }));
  };

  const areaOptions = areas?.map(area => ({ value: area, label: area })) || [];
  const shopOptions = shops?.map(shop => ({ value: shop._id, label: shop.restaurantName })) || [];

  if (isLoadingAreas) {
    return (
      <div className="min-h-[calc(100vh-120px)] flex items-center justify-center">
        <div className="w-full max-w-6xl">
          <SearchResultCardSkeleton />
        </div>
      </div>
    );
  }

  const isAreaSelected = !!selectedArea;
  const isSearchingOrFiltering = searchState.searchQuery || searchState.selectedCuisines.length > 0;
  const hasActiveFilters = searchState.selectedCuisines.length > 0;

  return (
    <div className="min-h-[calc(100vh-120px)] bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Page Header with Tutorial Trigger */}
        <div className="mb-8 flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Shop Directory</h1>
            <p className="text-gray-600">
              {isAreaSelected 
                ? `Browsing shops in ${selectedArea}${isSearchingOrFiltering ? ` • Showing results for "${searchState.searchQuery}"` : ''}`
                : 'Find shops and products near you by selecting an area'}
            </p>
          </div>
          <TutorialTrigger 
            page="search_area" 
            showButton={true}
            autoStart={true}
            delay={500}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-8">
          {/* Sidebar - Desktop */}
          <aside className="hidden lg:block space-y-6" data-tutorial="filters-section">
            {/* Filters Section */}
            <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden">
              <div className="p-5 border-b border-gray-100">
                <h4 className="text-lg font-semibold text-gray-900 flex items-center">
                  <Filter className="w-5 h-5 mr-2 text-orange-500" />
                  Filters
                  {hasActiveFilters && (
                    <span className="ml-2 bg-orange-500 text-white text-xs px-2 py-1 rounded-full">
                      {searchState.selectedCuisines.length}
                    </span>
                  )}
                </h4>
              </div>
              <div className="p-5 max-h-[calc(100vh-280px)] overflow-y-auto">
                <CuisineFilter
                  selectedCuisines={searchState.selectedCuisines}
                  onChange={setSelectedCuisines}
                  isExpanded={isExpanded}
                  onExpandedClick={() => setIsExpanded((prev) => !prev)}
                />
              </div>
              {hasActiveFilters && (
                <div className="p-4 bg-gray-50 border-t border-gray-100">
                  <button
                    onClick={() => setSelectedCuisines([])}
                    className="text-sm text-orange-600 hover:text-orange-700 font-medium flex items-center"
                  >
                    <X className="w-4 h-4 mr-1" /> Clear all filters
                  </button>
                </div>
              )}
            </div>
          </aside>

          {/* Main Content */}
          <main className="space-y-6">
            {/* Search Controls */}
            <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200">
              <div className="flex items-center justify-between mb-5">
                <h4 className="text-lg font-semibold text-gray-900">Find Shops & Items</h4>
                
                {/* Mobile Filter Toggle */}
                <button
                  onClick={() => setShowMobileFilters(true)}
                  className="lg:hidden flex items-center gap-2 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm transition-colors"
                  data-tutorial="mobile-filters-button"
                >
                  <Filter className="w-4 h-4" />
                  Filters
                  {hasActiveFilters && (
                    <span className="bg-orange-500 text-white text-xs px-1.5 py-0.5 rounded-full">
                      {searchState.selectedCuisines.length}
                    </span>
                  )}
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                {/* Area Dropdown */}
                <div data-tutorial="area-dropdown">
                  <CustomDropdown
                    value={selectedArea}
                    onChange={handleAreaSelection}
                    options={areaOptions}
                    placeholder="Select an area to begin"
                    icon={MapPin}
                    label="Shopping Area"
                  />
                </div>

                {/* Shop Dropdown */}
                <div data-tutorial="shop-dropdown">
                  <CustomDropdown
                    value=""
                    onChange={(shopId) => {
                      if (shopId) {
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
              </div>

              {/* Item Search Bar */}
              <div data-tutorial="search-bar">
                <SearchBar
                  searchQuery={searchState.searchQuery}
                  onSubmit={handleItemSearchSubmit}
                  placeHolder={selectedArea ? `Search for items in ${selectedArea}...` : "Select an area to begin searching"}
                />
              </div>
            </div>

            {/* Mobile Filters Overlay */}
            {showMobileFilters && (
              <div className="fixed inset-0 z-50 lg:hidden bg-black bg-opacity-50 flex justify-end">
                <div className="w-80 h-full bg-white shadow-xl animate-slideInRight">
                  <div className="p-4 border-b border-gray-200 flex justify-between items-center">
                    <h3 className="text-lg font-semibold">Filters</h3>
                    <button
                      onClick={() => setShowMobileFilters(false)}
                      className="p-2 hover:bg-gray-100 rounded-full"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="p-5 overflow-y-auto" style={{ height: 'calc(100% - 60px)' }}>
                    <CuisineFilter
                      selectedCuisines={searchState.selectedCuisines}
                      onChange={setSelectedCuisines}
                      isExpanded={true}
                      onExpandedClick={() => {}}
                    />
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-200">
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        onClick={() => setSelectedCuisines([])}
                        className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                      >
                        Clear All
                      </button>
                      <button
                        onClick={() => setShowMobileFilters(false)}
                        className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
                      >
                        Apply Filters
                      </button>
                    </div>
                    </div>
                </div>
              </div>
            )}

            {/* Content Area */}
            <div data-tutorial="shop-results">
              {!isAreaSelected ? (
                // Case 1: No area selected
                <div className="bg-white rounded-xl shadow-md border border-gray-200 p-12 text-center">
                  <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <MapPin className="w-10 h-10 text-orange-500" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-3">Select a Shopping Area</h3>
                  <p className="text-gray-600 mb-6 max-w-md mx-auto">
                    Choose an area from the dropdown above to explore shops and products available in your location.
                  </p>
                  <div className="flex flex-wrap justify-center gap-3 max-w-md mx-auto" data-tutorial="quick-areas">
                    {areaOptions.slice(0, 5).map((area) => (
                      <button
                        key={area.value}
                        onClick={() => handleAreaSelection(area.value)}
                        className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-full text-sm font-medium text-gray-700 transition-colors"
                      >
                        {area.label}
                      </button>
                    ))}
                  </div>
                </div>
              ) : !isSearchingOrFiltering ? (
                // Case 2: Area selected, no search/filter
                <div className="space-y-6">
                  <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center">
                        <MapPin className="w-5 h-5 text-orange-500 mr-2" />
                        <h3 className="text-xl font-bold text-gray-900">Shops in {selectedArea}</h3>
                      </div>
                      <span className="text-sm bg-gray-100 px-3 py-1 rounded-full text-gray-700 font-medium">
                        {results?.pagination?.total !== undefined ? results.pagination.total : 0} shops
                      </span>
                    </div>

                    {isLoadingResults ? (
                      <SearchResultCardSkeleton />
                    ) : results?.data && results.data.length > 0 ? (
                      <div className="space-y-4">
                        {results.data.map((restaurant) => (
                          <SearchResultCard 
                            key={(restaurant as any)._id} 
                            restaurant={restaurant as any} 
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                          <Store className="w-10 h-10 text-gray-400" />
                        </div>
                        <h3 className="text-xl font-semibold text-gray-900 mb-2">
                          No shops found
                        </h3>
                        <p className="text-gray-600 mb-6 max-w-md mx-auto">
                          We couldn't find any shops in {selectedArea}. Try selecting a different area.
                        </p>
                        <button
                          onClick={() => setSelectedArea("")}
                          className="px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors shadow-md"
                        >
                          Change Area
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                // Case 3: Area selected with search/filter
                <div className="space-y-6">
                  <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-xl font-bold text-gray-900 flex items-center">
                          <Search className="w-5 h-5 text-orange-500 mr-2" />
                          Results for "{searchState.searchQuery}"
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">
                          Searching in {selectedArea}
                          {searchState.selectedCuisines.length > 0 && ` • Filtered by ${searchState.selectedCuisines.length} categories`}
                        </p>
                      </div>
                      <span className="text-sm bg-gray-100 px-3 py-1 rounded-full text-gray-700 font-medium">
                        {results?.pagination?.total !== undefined ? results.pagination.total : 0} results
                      </span>
                    </div>

                    {isLoadingResults ? (
                      <SearchResultCardSkeleton />
                    ) : results?.data && results.data.length > 0 ? (
                      <div className="space-y-4">
                        {results.data.map((restaurant) => (
                          <SearchResultCard 
                            key={(restaurant as any)._id} 
                            restaurant={restaurant as any} 
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                          <Search className="w-10 h-10 text-gray-400" />
                        </div>
                        <h3 className="text-xl font-semibold text-gray-900 mb-2">
                          No results found
                        </h3>
                        <p className="text-gray-600 mb-6 max-w-md mx-auto">
                          We couldn't find any matches for "{searchState.searchQuery}" in {selectedArea}.
                          {searchState.selectedCuisines.length > 0 && " Try adjusting your filters or search terms."}
                        </p>
                        <button
                          onClick={() => {
                            setSearchState(prev => ({ ...prev, searchQuery: "", selectedCuisines: [], page: 1 }));
                          }}
                          className="px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors shadow-md"
                        >
                          Clear Search
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

// Add these animations to your global CSS or tailwind.config.js
// @keyframes fadeIn {
//   from { opacity: 0; }
//   to { opacity: 1; }
// }
// @keyframes slideInRight {
//   from { transform: translateX(100%); }
//   to { transform: translateX(0); }
// }
// .animate-fadeIn { animation: fadeIn 0.2s ease-out; }
// .animate-slideInRight { animation: slideInRight 0.3s ease-out; }

export default SearchAreaPage;