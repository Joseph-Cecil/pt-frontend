import { useSearchRestaurants } from "@/api/RestaurantApi";
import CuisineFilter from "@/components/CuisineFilter";
import PaginationSelector from "@/components/PaginationSelector";
import SearchBar, { SearchForm } from "@/components/SearchBar";
import SearchResultCard from "@/components/SearchResultCard";
import SearchResultCardSkeleton from "@/components/SearchResultCardSkeleton";
import SearchResultInfo from "@/components/SearchResultInfo";
import TutorialTrigger from "@/components/TutorialTrigger";
import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { MapPin, Search, Filter, X, Store, ShoppingBag, Star, TrendingUp } from "lucide-react";

export type SearchState = {
  searchQuery: string;
  page: number;
  selectedCuisines: string[];
  sortOption: string;
};

// Component for initial state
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

const SearchPage = () => {
  const { areaName } = useParams();
  const navigate = useNavigate();
  const [searchState, setSearchState] = useState<SearchState>({
    searchQuery: "",
    page: 1,
    selectedCuisines: [],
    sortOption: "bestMatch",
  });
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const { results, isLoading } = useSearchRestaurants(searchState, areaName);

  const hasSearched = searchState.searchQuery || searchState.selectedCuisines.length > 0;

  const setSelectedCusines = (selectedCuisines: string[]) => {
    setSearchState((prevState) => ({
      ...prevState,
      selectedCuisines,
      page: 1,
    }));
  };

  const setPage = (page: number) => {
    setSearchState((prevState) => ({
      ...prevState,
      page,
    }));
  };

  const setSearchQuery = (searchFormData: SearchForm) => {
    setSearchState((prevState) => ({
      ...prevState,
      searchQuery: searchFormData.searchQuery,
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

  const resetSearch = () => {
    setSearchState((prevState) => ({
      ...prevState,
      searchQuery: "",
      page: 1,
    }));
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-6 min-h-[60vh]">
        <SearchResultCardSkeleton />
      </div>
    );
  }

  if (!areaName) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <div className="text-center space-y-4 max-w-sm">
          <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto">
            <MapPin className="w-8 h-8 text-orange-500" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900">Select an area first</h2>
          <p className="text-sm text-gray-600">
            Please choose an area to start browsing shops.
          </p>
          <button
            onClick={() => navigate("/search/areaName")}
            className="inline-flex items-center gap-2 px-4 py-2 bg-orange-500 text-white text-sm rounded-lg hover:bg-orange-600 transition-colors"
          >
            <MapPin className="w-4 h-4" />
            Select Area
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-200px)]">
      <TutorialTrigger page="search" />
      <div className="container mx-auto px-4 py-4 max-w-7xl">
        {/* Compact Header */}
        <div className="mb-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm">
              <MapPin className="w-4 h-4 text-gray-500" />
              <span className="text-gray-600">Shopping in</span>
              <span className="font-medium text-gray-900">{areaName}</span>
            </div>
            
            {/* Mobile filter toggle */}
            <button
              onClick={() => setShowMobileFilters(!showMobileFilters)}
              className="lg:hidden flex items-center gap-2 px-3 py-1.5 text-sm border border-gray-300 rounded-lg"
            >
              <Filter className="w-4 h-4" />
              Filters
              {searchState.selectedCuisines.length > 0 && (
                <span className="bg-orange-500 text-white text-xs px-1.5 py-0.5 rounded-full">
                  {searchState.selectedCuisines.length}
                </span>
              )}
            </button>
          </div>
          
          <div data-tutorial="search-header">
            <SearchBar
              searchQuery={searchState.searchQuery}
              onSubmit={setSearchQuery}
              placeHolder="Search for items or shops"
              onReset={resetSearch}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-6">
          {/* Desktop Filters */}
          <aside className="hidden lg:block">
            <div 
              className="sticky top-4 bg-white rounded-lg border border-gray-200 p-4"
              data-tutorial="filters"
            >
              <CuisineFilter
                selectedCuisines={searchState.selectedCuisines}
                onChange={setSelectedCusines}
                isExpanded={isExpanded}
                onExpandedClick={() => setIsExpanded(!isExpanded)}
              />
            </div>
          </aside>

          {/* Mobile Filters */}
          {showMobileFilters && (
            <div className="lg:hidden fixed inset-0 z-50 bg-black bg-opacity-50">
              <div className="absolute right-0 top-0 h-full w-80 bg-white p-6 shadow-xl">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-lg font-semibold">Filters</h2>
                  <button
                    onClick={() => setShowMobileFilters(false)}
                    className="p-2 hover:bg-gray-100 rounded-lg"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <CuisineFilter
                  selectedCuisines={searchState.selectedCuisines}
                  onChange={setSelectedCusines}
                  isExpanded={isExpanded}
                  onExpandedClick={() => setIsExpanded(!isExpanded)}
                />
              </div>
            </div>
          )}

          {/* Results or Initial State */}
          <main className="space-y-4">
            {!hasSearched ? (
              // Show all shops in the area by default
              <>
                <SearchResultInfo
                  total={results?.pagination.total || 0}
                  areaName={areaName}
                />
                {results?.data && results.data.length > 0 ? (
                  <div 
                    className="space-y-3"
                    data-tutorial="restaurant-card"
                  >
                    {results.data.map((restaurant) => (
                      <SearchResultCard key={restaurant._id} restaurant={restaurant} />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Search className="w-8 h-8 text-gray-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No shops found in this area</h3>
                    <p className="text-gray-600 mb-4">Try selecting a different area or check back later.</p>
                  </div>
                )}
              </>
            ) : (
              <>
                <SearchResultInfo
                  total={results?.pagination.total || 0}
                  areaName={areaName}
                />
                {results?.data && results.data.length > 0 ? (
                  <>
                    <div className="space-y-3">
                      {results.data.map((restaurant) => (
                        <SearchResultCard key={restaurant._id} restaurant={restaurant} />
                      ))}
                    </div>
                    {results.pagination.pages > 1 && (
                      <div className="pt-6">
                        <PaginationSelector
                          page={results.pagination.page}
                          pages={results.pagination.pages}
                          onPageChange={setPage}
                        />
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Search className="w-8 h-8 text-gray-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No results found</h3>
                    <p className="text-gray-600 mb-4">Try adjusting your search or filters</p>
                    <button
                      onClick={resetSearch}
                      className="text-orange-500 hover:text-orange-600 font-medium"
                    >
                      Clear search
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

export default SearchPage;