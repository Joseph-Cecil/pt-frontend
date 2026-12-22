import { useSearchRestaurants } from "@/api/RestaurantApi";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import CuisineFilter from "@/components/CuisineFilter";
import PaginationSelector from "@/components/PaginationSelector";
import SearchBar, { SearchForm } from "@/components/SearchBar";
import SearchResultCard from "@/components/SearchResultCard";
import SearchResultCardSkeleton from "@/components/SearchResultCardSkeleton";
import SearchResultInfo from "@/components/SearchResultInfo";
import { SearchState } from "@/types";
import { useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { MapPin, Search, Filter, X } from "lucide-react";

export type { SearchState };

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
  const mobileFiltersRef = useFocusTrap<HTMLDivElement>(showMobileFilters, () =>
    setShowMobileFilters(false)
  );
  const [isExpanded, setIsExpanded] = useState(false);
  const { results, isLoading } = useSearchRestaurants(searchState, areaName);
  const hasSearched =
    !!searchState.searchQuery || searchState.selectedCuisines.length > 0;

  const setSelectedCusines = (selectedCuisines: string[]) => {
    setSearchState((prevState) => ({
      ...prevState,
      selectedCuisines,
      page: 1,
    }));
  };

  const setPage = (page: number) => {
    setSearchState((prevState) => ({ ...prevState, page }));
  };

  const setSearchQuery = (searchFormData: SearchForm) => {
    setSearchState((prevState) => ({
      ...prevState,
      searchQuery: searchFormData.searchQuery,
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
      <div className="min-h-[60vh] text-ago-ink">
          <SearchResultCardSkeleton />
      </div>
    );
  }

  if (!areaName) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-ago-ink">
        <div className="max-w-sm space-y-4 text-center">
          <MapPin className="mx-auto size-8 text-ago-green" aria-hidden />
          <h2 className="font-heading text-xl font-semibold">Select an area first</h2>
          <p className="text-sm text-ago-ink/70">Choose an area to start browsing shops.</p>
          <button
            type="button"
            onClick={() => navigate("/search/areaName")}
            className="inline-flex items-center gap-2 rounded-[4px] border border-ago-green px-4 py-2.5 font-heading font-semibold text-ago-green-deep"
          >
            Select area
          </button>
        </div>
      </div>
    );
  }

  const list = (
    <>
      <SearchResultInfo total={results?.pagination.total || 0} areaName={areaName} />
      {results?.data && results.data.length > 0 ? (
        <>
          <div className="grid grid-cols-1 gap-x-5 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
            {results.data.map((restaurant) => (
              <SearchResultCard key={restaurant._id} restaurant={restaurant} />
            ))}
          </div>
          {hasSearched && results.pagination.pages > 1 && (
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
        <div className="rounded-[4px] border border-ago-line bg-white py-12 text-center">
          <Search className="mx-auto mb-4 size-8 text-ago-green" aria-hidden />
          <h3 className="font-heading text-lg font-semibold">
            {hasSearched ? "We no find that" : "No shops found in this area"}
          </h3>
          <p className="mt-2 text-sm text-ago-ink/70">
            {hasSearched
              ? "Send a rider — e go buy am for you."
              : "Try another area or send a rider."}
          </p>
          <Link
            to={`/make-request${
              searchState.searchQuery
                ? `?q=${encodeURIComponent(searchState.searchQuery)}`
                : ""
            }`}
            className="mt-6 inline-flex h-11 items-center rounded-[4px] border border-ago-green px-5 font-heading font-semibold text-ago-green-deep no-underline"
          >
            Send a rider for it
          </Link>
          {hasSearched && (
            <button
              type="button"
              onClick={resetSearch}
              className="mt-3 block w-full text-sm text-ago-green-deep underline"
            >
              Clear search
            </button>
          )}
        </div>
      )}
    </>
  );

  return (
    <div className="min-h-[calc(100vh-200px)] text-ago-ink">
        <div className="mb-5 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm text-ago-ink/70">
              <MapPin className="size-4 text-ago-green" aria-hidden />
              <span>Shopping in</span>
              <span className="font-semibold text-ago-ink">{areaName}</span>
            </div>

            <button
              type="button"
              onClick={() => setShowMobileFilters(!showMobileFilters)}
              className="flex items-center gap-2 rounded-[4px] border border-ago-green px-3 py-1.5 text-sm text-ago-green-deep lg:hidden"
            >
              <Filter className="size-4" aria-hidden />
              Filters
              {searchState.selectedCuisines.length > 0 && (
                <span className="tabular-nums">{searchState.selectedCuisines.length}</span>
              )}
            </button>
          </div>

          <div>
            <SearchBar
              searchQuery={searchState.searchQuery}
              onSubmit={setSearchQuery}
              placeHolder="Search for items or shops"
              onReset={resetSearch}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[240px_1fr]">
          <aside className="hidden lg:block">
            <div
              className="sticky top-4 rounded-[4px] border border-ago-line bg-white p-4"
            >
              <CuisineFilter
                selectedCuisines={searchState.selectedCuisines}
                onChange={setSelectedCusines}
                isExpanded={isExpanded}
                onExpandedClick={() => setIsExpanded(!isExpanded)}
              />
            </div>
          </aside>

          {showMobileFilters && (
            <div className="fixed inset-0 z-50 bg-ago-ink/50 lg:hidden">
              <div
                ref={mobileFiltersRef}
                role="dialog"
                aria-modal="true"
                aria-label="Filters"
                tabIndex={-1}
                className="absolute right-0 top-0 h-full w-80 bg-white p-6"
              >
                <div className="mb-6 flex items-center justify-between">
                  <h2 className="font-heading text-lg font-semibold">Filters</h2>
                  <button
                    type="button"
                    aria-label="Close filters"
                    onClick={() => setShowMobileFilters(false)}
                    className="rounded-[4px] p-2 hover:bg-ago-green/10"
                  >
                    <X className="size-5" aria-hidden />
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

          <main className="space-y-4">{list}</main>
        </div>
    </div>
  );
};

export default SearchPage;
