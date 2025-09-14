import { useSearchRestaurants } from "@/api/RestaurantApi";
import SearchResultCard from "@/components/SearchResultCard";
import SearchResultCardSkeleton from "@/components/SearchResultCardSkeleton";
import { SearchState } from "@/pages/SearchPage";
import { MapPin, Store, Search } from "lucide-react";

interface SearchResultsProps {
  searchState: SearchState;
  selectedArea: string;
  onClearSearch: () => void;
  onAreaChange: (area: string) => void;
}

const SearchResults = ({ 
  searchState, 
  selectedArea, 
  onClearSearch, 
  onAreaChange 
}: SearchResultsProps) => {
  const {
    results,
    isLoading: isLoadingResults,
  } = useSearchRestaurants(searchState, selectedArea || undefined);

  const isAreaSelected = !!selectedArea;
  const isSearchingOrFiltering = searchState.searchQuery || searchState.selectedCuisines.length > 0;

  if (!isAreaSelected) {
    // Case 1: No area selected
    return (
      <div className="bg-white rounded-xl shadow-md border border-gray-200 p-12 text-center">
        <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <MapPin className="w-10 h-10 text-orange-500" />
        </div>
        <h3 className="text-2xl font-bold text-gray-900 mb-3">Select a Shopping Area</h3>
        <p className="text-gray-600 mb-6 max-w-md mx-auto">
          Choose an area from the dropdown above to explore shops and products available in your location.
        </p>
      </div>
    );
  }

  if (!isSearchingOrFiltering) {
    // Case 2: Area selected, no search/filter
    return (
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
                onClick={() => onAreaChange("")}
                className="px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors shadow-md"
              >
                Change Area
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Case 3: Area selected with search/filter
  return (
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
              onClick={onClearSearch}
              className="px-6 py-3 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors shadow-md"
            >
              Clear Search
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchResults;
