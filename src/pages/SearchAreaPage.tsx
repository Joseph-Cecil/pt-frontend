import SearchBar, { SearchForm } from "@/components/SearchBar";
import { useGetAreas, useGetShopsByArea, useSearchRestaurants } from "@/api/RestaurantApi";
import { useNavigate } from "react-router-dom";
import SearchResultCard from "@/components/SearchResultCard";
import CuisineFilter from "@/components/CuisineFilter";
import SearchResultCardSkeleton from "@/components/SearchResultCardSkeleton";
import { useState, useRef, useEffect } from "react";
import { SearchState } from "./SearchPage";
import { ChevronDown, MapPin, Store, Check, Search, TrendingUp, Clock, Star, ShoppingBag, ArrowRight } from "lucide-react";

// Custom Dropdown Component (keeping your existing one)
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
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label}
        </label>
      )}
      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        className={`
          w-full px-4 py-3 text-left bg-white border rounded-lg shadow-sm
          flex items-center justify-between gap-2 transition-all duration-200
          ${disabled 
            ? 'border-gray-200 bg-gray-50 cursor-not-allowed opacity-60' 
            : 'border-gray-300 hover:border-orange-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 cursor-pointer'
          }
          ${isOpen && !disabled ? 'border-orange-500 ring-2 ring-orange-500/20' : ''}
        `}
        disabled={disabled}
      >
        <div className="flex items-center gap-2 flex-1">
          {Icon && <Icon className="w-5 h-5 text-gray-400" />}
          <span className={selectedOption ? 'text-gray-900' : 'text-gray-500'}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </div>
        <ChevronDown 
          className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} 
        />
      </button>

      {isOpen && !disabled && (
        <div className="absolute z-50 w-full mt-2 bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden">
          <div className="max-h-60 overflow-y-auto">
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

// Initial Search State Component
const InitialSearchState = ({ areaName, onSearch }: { areaName: string; onSearch: (query: string) => void }) => {
  const popularSearches = ["Indomie", "Fried Rice", "Bag of Water", "Beans", "Waakye", "Fruits"];
  const quickFilters = [
    { icon: Store, label: "Sekina", color: "text-orange-500 bg-orange-50" },
    { icon: Star, label: "Sunday Special", color: "text-blue-500 bg-blue-50" },
    { icon: TrendingUp, label: "Sisoko Fried Rice", color: "text-yellow-500 bg-yellow-50" },
    { icon: ShoppingBag, label: "Abegko Store", color: "text-green-500 bg-green-50" },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="text-center py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          What do you need today?
        </h1>
        <p className="text-gray-600">
          Find anything you need from shops in {areaName}
        </p>
      </div>

      {/* Quick Filters */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-gray-900">Popular Shops</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {quickFilters.map((filter, index) => (
            <button
              key={index}
              className={`${filter.color} p-4 rounded-xl flex flex-col items-center gap-2 hover:scale-105 transition-transform`}
            >
              <filter.icon className="w-6 h-6" />
              <span className="text-sm font-medium">{filter.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Popular Searches */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-gray-900">Popular Searches</h2>
        <div className="flex flex-wrap gap-3">
          {popularSearches.map((search) => (
            <button
              key={search}
              onClick={() => onSearch(search)}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-full text-sm font-medium text-gray-700 transition-colors"
            >
              {search}
            </button>
          ))}
        </div>
      </div>

      {/* Illustration */}
      <div className="flex justify-center py-8">
        <div className="relative">
          <div className="w-64 h-64 bg-orange-100 rounded-full flex items-center justify-center">
            <Search className="w-24 h-24 text-orange-400" />
          </div>
          <div className="absolute -top-4 -right-4 w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center animate-bounce">
            <span className="text-2xl">🛍️</span>
          </div>
          <div className="absolute -bottom-4 -left-4 w-16 h-16 bg-green-100 rounded-full flex items-center justify-center animate-bounce delay-150">
            <span className="text-xl">📦</span>
          </div>
          <div className="absolute top-1/2 -right-8 w-14 h-14 bg-red-100 rounded-full flex items-center justify-center animate-bounce delay-300">
            <span className="text-lg">🛒</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// Welcome Component for initial state
const WelcomeSection = ({ onAreaSelect }: { onAreaSelect: (area: string) => void }) => {
  const popularAreas = ["Downtown", "Midtown", "Uptown", "Westside", "Eastside"];

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="text-center py-12 px-4 bg-gradient-to-br from-orange-50 to-white rounded-2xl">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Find Everything You Need
        </h1>
        <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
          Choose an area to discover shops and get anything delivered to your door
        </p>
        
        {/* Animated Illustration */}
        <div className="relative h-48 flex items-center justify-center">
          <div className="absolute animate-bounce">
            <div className="w-32 h-32 bg-orange-100 rounded-full flex items-center justify-center">
              <Search className="w-16 h-16 text-orange-500" />
            </div>
          </div>
          <div className="absolute -left-8 top-0 animate-float">
            <span className="text-4xl">🛍️</span>
          </div>
          <div className="absolute -right-8 top-0 animate-float-delayed">
            <span className="text-4xl">📦</span>
          </div>
          <div className="absolute left-12 bottom-0 animate-float">
            <span className="text-4xl">🛒</span>
          </div>
          <div className="absolute right-12 bottom-0 animate-float-delayed">
            <span className="text-4xl">🏪</span>
          </div>
        </div>
      </div>

      {/* Quick Area Selection */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-900">Popular Shopping Areas</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {popularAreas.map((area) => (
            <button
              key={area}
              onClick={() => onAreaSelect(area)}
              className="group p-4 bg-white border border-gray-200 rounded-xl hover:border-orange-400 hover:shadow-md transition-all duration-200"
            >
              <MapPin className="w-5 h-5 text-gray-400 group-hover:text-orange-500 mb-2" />
              <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900">{area}</span>
            </button>
          ))}
        </div>
      </div>

      {/* CTA Section */}
      <div className="text-center py-8">
        <p className="text-gray-600 mb-4">Ready to shop?</p>
        <div className="flex items-center justify-center gap-2 text-orange-600">
          <span className="font-medium">Select an area above to get started</span>
          <ArrowRight className="w-5 h-5 animate-pulse" />
        </div>
      </div>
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
  const { areas, isLoading } = useGetAreas();
  const [selectedArea, setSelectedArea] = useState<string>("");
  const { shops } = useGetShopsByArea(selectedArea);
  const { results } = useSearchRestaurants(searchState, selectedArea || undefined);

  const setSelectedCusines = (selectedCuisines: string[]) => {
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

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <SearchResultCardSkeleton />
      </div>
    );
  }

  const handleSearchSubmit = (searchFormValues: SearchForm) => {
    // Instead of navigating away, update the query and show results instantly
    setSearchState((prev) => ({ ...prev, searchQuery: searchFormValues.searchQuery, page: 1 }));
  };

  const handleQuickAreaSelect = (area: string) => {
    setSelectedArea(area);
  };

  // Transform data for dropdown options
  const areaOptions = areas.map(area => ({ value: area, label: area }));
  const shopOptions = shops.map(shop => ({ value: shop._id, label: shop.restaurantName }));

  const hasSearched = searchState.searchQuery || searchState.selectedCuisines.length > 0;

  return (
    <div className="min-h-[calc(100vh-200px)] bg-gray-50">
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6">
          {/* Filters Sidebar */}
          <aside className="hidden lg:block h-fit">
            <div className="sticky top-20 bg-white rounded-xl shadow-sm border border-gray-100 p-5">
              <h4 className="text-md font-semibold text-gray-900 mb-4">Filter Results</h4>
              <div className="max-h-[calc(100vh-200px)] overflow-y-auto">
                <CuisineFilter
                  selectedCuisines={searchState.selectedCuisines}
                  onChange={setSelectedCusines}
                  isExpanded={isExpanded}
                  onExpandedClick={() =>
                    setIsExpanded((prevIsExpanded) => !prevIsExpanded)
                  }
                />
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <main className="space-y-6">
            {/* Search Controls */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <h4 className="text-md font-semibold text-gray-900 mb-4">Find Items</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <CustomDropdown
                  value={selectedArea}
                  onChange={setSelectedArea}
                  options={areaOptions}
                  placeholder="Choose an area"
                  icon={MapPin}
                  label="Shopping Area"
                />
                
                <CustomDropdown
                  value=""
                  onChange={(shopId) => {
                    if (shopId) {
                      navigate(`/detail/${shopId}`);
                    }
                  }}
                  options={shopOptions}
                  placeholder={selectedArea ? "Choose a Shop" : "Select area first"}
                  disabled={!selectedArea}
                  icon={Store}
                  label="Shop (Optional)"
                />
              </div>

              <SearchBar 
                placeHolder={selectedArea ? `Search for items in ${selectedArea}` : "Select area to begin"} 
                onSubmit={handleSearchSubmit} 
              />
            </div>

            {/* Content Area */}
            {!selectedArea && !hasSearched ? (
              <WelcomeSection onAreaSelect={handleQuickAreaSelect} />
            ) : selectedArea && !hasSearched ? (
              // Show initial state, but also render shops/results immediately to reduce confusion
              <>
                <InitialSearchState areaName={selectedArea} onSearch={handleQuickSearch} />
                {results?.data && results.data.length > 0 && (
                  <div className="space-y-4 mt-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900">Shops in {selectedArea}</h3>
                      <span className="text-sm text-gray-600">{results.data.length} results</span>
                    </div>
                    <div className="space-y-3">
                      {results.data.map((restaurant) => (
                        <SearchResultCard key={(restaurant as any)._id} restaurant={restaurant as any} />
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <>
                {selectedArea && results?.data && results.data.length > 0 ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900">
                        Shops in {selectedArea}
                      </h3>
                      <span className="text-sm text-gray-600">
                        {results.data.length} results
                      </span>
                    </div>
                    
                    <div className="space-y-3">
                      {results.data.map((restaurant) => (
                        <SearchResultCard key={(restaurant as any)._id} restaurant={restaurant as any} />
                      ))}
                    </div>
                  </div>
                ) : selectedArea && (
                  <div className="bg-white rounded-xl p-12 text-center">
                    <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Store className="w-10 h-10 text-gray-400" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                      No shops found
                    </h3>
                    <p className="text-gray-600 mb-6">
                      We couldn't find any shops in {selectedArea}. Try selecting a different area.
                    </p>
                    <button
                      onClick={() => setSelectedArea("")}
                      className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
                    >
                      Change Area
                    </button>
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default SearchAreaPage;