import { useState, Suspense, lazy } from "react";
import { useGetAreas } from "@/api/RestaurantApi";
import { SearchState } from "./SearchPage";
import TutorialTrigger from "@/components/TutorialTrigger";
import CuisineFilter from "@/components/CuisineFilter";
import { PageSkeleton } from "@/components/loading";
import LazyWrapper from "@/components/LazyWrapper";

// Lazy load components
const SearchControls = lazy(() => import("@/components/search/SearchControls"));
const SearchResults = lazy(() => import("@/components/search/SearchResults"));

const SearchAreaPage = () => {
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

  const handleItemSearchSubmit = (searchFormData: any) => {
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

  const handleClearSearch = () => {
    setSearchState(prev => ({ 
      ...prev, 
      searchQuery: "", 
      selectedCuisines: [], 
      page: 1 
    }));
  };

  if (isLoadingAreas) {
    return (
      <div className="min-h-[calc(100vh-120px)] flex items-center justify-center">
        <PageSkeleton 
          showHeader={true}
          showStats={false}
          showTabs={false}
          showTable={true}
        />
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-120px)] bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Page Header with Tutorial Trigger */}
        <div className="mb-8 flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Shop Directory</h1>
            <p className="text-gray-600">
              {selectedArea 
                ? `Browsing shops in ${selectedArea}${searchState.searchQuery ? ` • Showing results for "${searchState.searchQuery}"` : ''}`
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
          <aside className="hidden lg:block space-y-6">
            {/* Filters Section */}
            <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden">
              <div className="p-5 border-b border-gray-100">
                <h4 className="text-lg font-semibold text-gray-900 flex items-center">
                  <svg className="w-5 h-5 mr-2 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                  </svg>
                  Filters
                  {searchState.selectedCuisines.length > 0 && (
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
              {searchState.selectedCuisines.length > 0 && (
                <div className="p-4 bg-gray-50 border-t border-gray-100">
                  <button
                    onClick={() => setSelectedCuisines([])}
                    className="text-sm text-orange-600 hover:text-orange-700 font-medium flex items-center"
                  >
                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    Clear all filters
                  </button>
                </div>
              )}
            </div>
          </aside>

          {/* Main Content */}
          <main className="space-y-6">
            {/* Search Controls */}
            <Suspense fallback={<PageSkeleton showHeader={false} showStats={false} showTabs={false} showTable={false} />}>
              <SearchControls
                selectedArea={selectedArea}
                onAreaChange={handleAreaSelection}
                searchQuery={searchState.searchQuery}
                onSearchSubmit={handleItemSearchSubmit}
                selectedCuisines={searchState.selectedCuisines}
                onCuisinesChange={setSelectedCuisines}
                showMobileFilters={showMobileFilters}
                onShowMobileFilters={setShowMobileFilters}
              />
            </Suspense>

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
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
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
            <Suspense fallback={<PageSkeleton showHeader={false} showStats={false} showTabs={false} showTable={true} />}>
              <SearchResults
                searchState={searchState}
                selectedArea={selectedArea}
                onClearSearch={handleClearSearch}
                onAreaChange={handleAreaSelection}
              />
            </Suspense>
          </main>
        </div>
      </div>
    </div>
  );
};

export default SearchAreaPage;
