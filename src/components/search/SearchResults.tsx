import { Link } from "react-router-dom";
import { useDirectorySearch } from "@/api/RestaurantApi";
import { ALL_AREAS_ID } from "@/api/geoApi";
import SearchResultCard from "@/components/SearchResultCard";
import SearchResultCardSkeleton from "@/components/SearchResultCardSkeleton";
import { SearchState } from "@/types";
import { MapPin, Store, Search } from "lucide-react";
import { useGeoAreas } from "@/api/geoApi";
import { useBaseDeliveryFeeGhs } from "@/api/DeliveryConfigApi";

interface SearchResultsProps {
  searchState: SearchState;
  selectedArea: string;
  selectedAreaName?: string;
  shopsAreaName?: string;
  buyFrom: string;
  onClearSearch: () => void;
  onAreaChange: (area: string) => void;
}

const panelClass = "rounded-[4px] border border-divider bg-white p-5";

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
  const sameAreaFee = useBaseDeliveryFeeGhs();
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

  return (
    <div className="space-y-6">
      <div className={panelClass}>
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-2 font-heading text-xl font-semibold">
              {isSearchingOrFiltering ? (
                <Search className="size-5 text-gold" aria-hidden />
              ) : (
                <MapPin className="size-5 text-gold" aria-hidden />
              )}
              {heading}
            </h3>
            <p className="mt-1 text-sm text-ink/55">
              {isSearchingOrFiltering
                ? `Delivering to ${deliverLabel}${
                    !isAll &&
                    buyFrom !== "same" &&
                    buyFrom !== "any" &&
                    shopsLabel !== deliverLabel
                      ? ` · buying from ${shopsLabel}`
                      : buyFrom === "any" || isAll
                        ? " · buying from anywhere we can reach"
                        : ""
                  }${
                    searchState.selectedCuisines.length > 0
                      ? ` · ${searchState.selectedCuisines.length} categories`
                      : ""
                  }`
                : isAll
                  ? "Pick an area when you’re ready — delivery fees use your neighbourhood"
                  : `Delivering to ${deliverLabel} · same-area ₵${sameAreaFee.toFixed(0)}${
                      buyFrom !== "same" ? " · other-area fees shown on each shop" : ""
                    }`}
            </p>
          </div>
          <span className="rounded-full border border-gold px-3 py-1 text-sm font-medium tabular-nums text-gold-deep">
            {total} {isSearchingOrFiltering ? "results" : "shops"}
          </span>
        </div>

        {isLoadingResults ? (
          <SearchResultCardSkeleton />
        ) : results?.data && results.data.length > 0 ? (
          <div className="divide-y divide-divider">
            {results.data.map((restaurant) => (
              <SearchResultCard
                key={(restaurant as any)._id}
                restaurant={restaurant as any}
                deliverToSlug={deliverToSlug}
              />
            ))}
          </div>
        ) : (
          <div className="py-12 text-center">
            <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-[4px] border border-gold text-gold">
              {isSearchingOrFiltering ? (
                <Search className="size-8" aria-hidden />
              ) : (
                <Store className="size-8" aria-hidden />
              )}
            </div>
            <h3 className="font-heading text-lg font-semibold text-ink">
              {isSearchingOrFiltering ? "We no find that" : "No shops found"}
            </h3>
            <p className="mx-auto mt-2 max-w-md text-pretty text-sm text-ink/70">
              {isSearchingOrFiltering
                ? `Nothing matched${
                    searchState.searchQuery ? ` “${searchState.searchQuery}”` : ""
                  } in ${shopsLabel}. Send a rider — e go buy am for you.`
                : `We couldn’t find shops for ${shopsLabel}. Try another area or send a rider.`}
            </p>
            <div className="mt-6 flex flex-col items-center gap-3">
              <Link
                to={`/make-request${
                  searchState.searchQuery
                    ? `?q=${encodeURIComponent(searchState.searchQuery)}`
                    : ""
                }`}
                className="inline-flex h-11 items-center rounded-[4px] border border-gold bg-transparent px-5 font-heading font-semibold text-gold-deep no-underline"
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
                className="text-sm text-gold-deep underline"
              >
                {isSearchingOrFiltering ? "Clear search" : "Browse all areas"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchResults;
