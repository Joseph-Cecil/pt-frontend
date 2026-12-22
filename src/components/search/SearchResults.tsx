import { Link } from "react-router-dom";
import { useDirectorySearch } from "@/api/RestaurantApi";
import { ALL_AREAS_ID } from "@/api/geoApi";
import SearchResultCard from "@/components/SearchResultCard";
import SearchResultCardSkeleton from "@/components/SearchResultCardSkeleton";
import { SearchState } from "@/types";
import { Search, Store } from "lucide-react";
import { useGeoAreas } from "@/api/geoApi";

interface SearchResultsProps {
  searchState: SearchState;
  selectedArea: string;
  selectedAreaName?: string;
  shopsAreaName?: string;
  buyFrom: string;
  onClearSearch: () => void;
  onAreaChange: (area: string) => void;
}

const SearchResults = ({
  searchState,
  selectedArea,
  selectedAreaName,
  shopsAreaName,
  buyFrom,
  onClearSearch,
  onAreaChange,
}: SearchResultsProps) => {
  const isAll = !selectedArea || selectedArea === ALL_AREAS_ID;
  const { areas } = useGeoAreas();
  const deliverToSlug = isAll
    ? null
    : areas.find((a) => a._id === selectedArea)?.slug || null;
  const { results, isLoading: isLoadingResults } = useDirectorySearch(
    searchState,
    isAll ? ALL_AREAS_ID : selectedArea,
    isAll ? "any" : buyFrom
  );

  const deliverLabel = isAll ? "all areas" : selectedAreaName || "your area";
  const shopsLabel = isAll ? "all areas" : shopsAreaName || deliverLabel;
  const isSearchingOrFiltering =
    !!searchState.searchQuery || searchState.selectedCuisines.length > 0;

  const total = results?.pagination?.total ?? 0;
  const heading = isSearchingOrFiltering
    ? searchState.searchQuery
      ? `Results for “${searchState.searchQuery}”`
      : "Filtered shops"
    : isAll
      ? "Shops in all areas"
      : buyFrom === "any"
        ? "Shops we can reach"
        : `Shops in ${shopsLabel}`;

  const riderLink = `/make-request${
    searchState.searchQuery ? `?q=${encodeURIComponent(searchState.searchQuery)}` : ""
  }`;

  return (
    <section className="font-friendly text-ago-ink" aria-busy={isLoadingResults}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 lg:mb-5">
        <h2 className="min-w-0 font-display text-[22px] font-extrabold tracking-[-0.02em] lg:text-[28px]">
          {heading}
        </h2>
        {!isLoadingResults && (
          <span className="rounded-full bg-ago-green-tint px-3 py-1 text-sm font-bold tabular-nums text-ago-green-deep">
            {total} {isSearchingOrFiltering ? (total === 1 ? "result" : "results") : total === 1 ? "shop" : "shops"}
          </span>
        )}
      </div>

      {isLoadingResults ? (
        <SearchResultCardSkeleton />
      ) : results?.data && results.data.length > 0 ? (
        <div className="grid grid-cols-1 gap-x-5 gap-y-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
          {results.data.map((restaurant) => (
            <SearchResultCard
              key={(restaurant as any)._id}
              restaurant={restaurant as any}
              deliverToSlug={deliverToSlug}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-[22px] bg-ago-sand px-5 py-12 text-center lg:rounded-3xl">
          <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-ago-sun text-ago-ink">
            {isSearchingOrFiltering ? (
              <Search className="size-7" aria-hidden />
            ) : (
              <Store className="size-7" aria-hidden />
            )}
          </div>
          <h3 className="font-display text-2xl font-extrabold tracking-[-0.02em]">
            {isSearchingOrFiltering ? "We no find that" : "No shops here yet"}
          </h3>
          <p className="mx-auto mt-2 max-w-md text-pretty text-[15px] text-ago-muted">
            {isSearchingOrFiltering
              ? `Nothing matched${
                  searchState.searchQuery ? ` “${searchState.searchQuery}”` : ""
                } in ${shopsLabel}. Send a rider — e go buy am for you.`
              : `We couldn’t find shops for ${shopsLabel}. Try another area or send a rider.`}
          </p>
          <div className="mt-6 flex flex-col items-center gap-2">
            <Link
              to={riderLink}
              className="inline-flex h-12 items-center rounded-[14px] bg-ago-red px-6 text-[15px] font-bold text-white no-underline transition-transform hover:bg-ago-red-deep hover:text-white active:scale-[0.96]"
            >
              Send a rider for it
            </Link>
            <button
              type="button"
              onClick={
                isSearchingOrFiltering
                  ? onClearSearch
                  : () => onAreaChange(ALL_AREAS_ID)
              }
              className="h-11 px-3 text-sm font-bold text-ago-green hover:text-ago-green-deep"
            >
              {isSearchingOrFiltering ? "Clear search" : "Browse all areas"}
            </button>
          </div>
        </div>
      )}
    </section>
  );
};

export default SearchResults;
