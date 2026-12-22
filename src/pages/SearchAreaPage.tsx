import { useState, Suspense, lazy, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { persistHomeAreaId, readStoredHomeAreaId, useGeoAreas, ALL_AREAS_ID } from "@/api/geoApi";
import { SearchState } from "@/types";
import CuisineFilter from "@/components/CuisineFilter";
import { PageSkeleton } from "@/components/loading";
import { Bike, SlidersHorizontal, X } from "lucide-react";
import { useAuth } from "@/auth/AuthProvider";
import apiClient from "@/lib/apiClient";
import { cuisineList } from "@/config/restaurant-options-config";
import { cn } from "@/lib/utils";
import DeliverToPrompt, { useDeliverToModalOpen } from "@/components/DeliverToPrompt";
import { useBaseDeliveryFeeGhs } from "@/api/DeliveryConfigApi";
import SearchBar from "@/components/SearchBar";
import SearchResultCardSkeleton from "@/components/SearchResultCardSkeleton";
import FallbackImage from "@/components/FallbackImage";
import { PAGE_FRAME } from "@/components/layout/PageContainer";

const SearchControls = lazy(() => import("@/components/search/SearchControls"));
const SearchResults = lazy(() => import("@/components/search/SearchResults"));

const SearchAreaPage = () => {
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
  const { areas, isLoading: isLoadingAreas } = useGeoAreas();
  const { token, user } = useAuth();
  const sameAreaFee = useBaseDeliveryFeeGhs();
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedArea, setSelectedArea] = useState(ALL_AREAS_ID);
  const [buyFrom, setBuyFrom] = useState("any");

  useEffect(() => {
    const q = searchParams.get("q");
    if (q) {
      setSearchState((prev) =>
        prev.searchQuery === q ? prev : { ...prev, searchQuery: q, page: 1 }
      );
    }
    const urlBuyFrom = searchParams.get("buyFrom");
    if (urlBuyFrom && urlBuyFrom !== buyFrom) {
      setBuyFrom(urlBuyFrom);
    }
    const urlDeliverTo = searchParams.get("deliverTo");
    if (urlDeliverTo && urlDeliverTo !== selectedArea) {
      setSelectedArea(urlDeliverTo);
      if (urlDeliverTo !== ALL_AREAS_ID) setBuyFrom(urlBuyFrom || "same");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- hydrate once from URL; later writes go through setters below
  }, []);

  useEffect(() => {
    if (searchParams.get("deliverTo")) return;
    if (selectedArea && selectedArea !== ALL_AREAS_ID) return;
    const stored = readStoredHomeAreaId();
    if (stored && areas.some((a) => a._id === stored)) {
      setSelectedArea(stored);
      setBuyFrom("same");
    }
  }, [areas, selectedArea, searchParams]);

  const syncSearchParams = (next: {
    deliverTo?: string;
    buyFrom?: string;
    q?: string;
  }) => {
    setSearchParams(
      (prev) => {
        const params = new URLSearchParams(prev);
        const deliverTo = next.deliverTo ?? selectedArea;
        const buy = next.buyFrom ?? buyFrom;
        const q = next.q ?? searchState.searchQuery;
        if (deliverTo && deliverTo !== ALL_AREAS_ID) params.set("deliverTo", deliverTo);
        else params.delete("deliverTo");
        if (buy && buy !== "same" && buy !== "any") params.set("buyFrom", buy);
        else if (buy === "any") params.set("buyFrom", "any");
        else params.delete("buyFrom");
        if (q) params.set("q", q);
        else params.delete("q");
        return params;
      },
      { replace: true }
    );
  };

  const isAllAreas = !selectedArea || selectedArea === ALL_AREAS_ID;
  const { open: areaModalOpen, dismiss: dismissAreaModal } = useDeliverToModalOpen(!isAllAreas);
  const selectedAreaName = isAllAreas
    ? "All areas"
    : areas.find((a) => a._id === selectedArea)?.name;
  const buyFromAreaName =
    buyFrom === "same" || buyFrom === "any"
      ? undefined
      : areas.find((a) => a._id === buyFrom)?.name;
  const shopsHeadingName = isAllAreas
    ? "all areas"
    : buyFrom === "any"
      ? "anywhere we can reach"
      : buyFromAreaName || selectedAreaName;

  const setSelectedCuisines = (selectedCuisines: string[]) => {
    setSearchState((prevState) => ({
      ...prevState,
      selectedCuisines,
      page: 1,
    }));
  };

  const handleBuyFromChange = (value: string) => {
    setBuyFrom(value);
    syncSearchParams({ buyFrom: value });
  };

  const handleAreaSelection = (areaId: string) => {
    const next = areaId || ALL_AREAS_ID;
    setSelectedArea(next);
    const nextBuy = next === ALL_AREAS_ID ? "any" : "same";
    setBuyFrom(nextBuy);
    persistHomeAreaId(next);
    if (next !== ALL_AREAS_ID) dismissAreaModal();
    syncSearchParams({ deliverTo: next, buyFrom: nextBuy, q: "" });
    if (token && next !== ALL_AREAS_ID && user?.name && user?.phoneNumber) {
      const area = areas.find((a) => a._id === next);
      apiClient
        .put(
          "/api/my/user",
          {
            name: user?.name,
            phoneNumber: user?.phoneNumber,
            areaName: area?.name,
            streetName: user?.streetName,
            houseNumber: user?.houseNumber,
            homeAreaId: next,
          },
          { token, showErrorToast: false }
        )
        .catch(() => {
          /* profile may be incomplete on first-run; local storage still holds the area */
        });
    }
    setSearchState({
      searchQuery: "",
      page: 1,
      selectedCuisines: [],
      sortOption: "bestMatch",
    });
  };

  const handleItemSearchSubmit = (searchFormData: { searchQuery: string }) => {
    const matchingArea = areas.find(
      (area) => area.name.toLowerCase() === searchFormData.searchQuery.toLowerCase()
    );

    if (matchingArea) {
      handleAreaSelection(matchingArea._id);
      return;
    }

    setSearchState((prev) => ({
      ...prev,
      searchQuery: searchFormData.searchQuery,
      page: 1,
    }));
    syncSearchParams({ q: searchFormData.searchQuery });
  };

  const handleClearSearch = () => {
    setSearchState((prev) => ({
      ...prev,
      searchQuery: "",
      selectedCuisines: [],
      page: 1,
    }));
    syncSearchParams({ q: "" });
  };

  const toggleCuisine = (cuisine: string) => {
    const on = searchState.selectedCuisines.includes(cuisine);
    setSelectedCuisines(
      on
        ? searchState.selectedCuisines.filter((c) => c !== cuisine)
        : [...searchState.selectedCuisines, cuisine]
    );
  };

  if (isLoadingAreas) {
    return (
      <div className="flex w-full flex-1 items-center justify-center bg-white py-12">
        <PageSkeleton showHeader showStats={false} showTabs={false} showTable />
      </div>
    );
  }

  const searchNearName =
    buyFrom === "same" || buyFrom === "any"
      ? selectedAreaName
      : buyFromAreaName || selectedAreaName;
  const searchPlaceholder = isAllAreas
    ? "Search shops and items in all areas…"
    : buyFrom === "any"
      ? "Search items anywhere we can reach…"
      : `Search items near ${searchNearName || "you"}…`;

  const [headingLead, headingHighlight] = isAllAreas
    ? ["Shops in", "all areas"]
    : buyFrom === "any"
      ? ["Shops we", "can reach"]
      : ["Shops in", shopsHeadingName || "your area"];

  const filterCount = searchState.selectedCuisines.length;
  const riderLink = `/make-request${
    searchState.searchQuery ? `?q=${encodeURIComponent(searchState.searchQuery)}` : ""
  }`;

  return (
    <div className="w-full flex-1 bg-white font-friendly text-ago-ink">
      <div className={cn(PAGE_FRAME, "pb-12 pt-3")}>
        {/* Hero */}
        <section className="rounded-[28px] bg-ago-green p-5 text-white sm:p-8 lg:rounded-[32px] lg:p-10">
          <span className="inline-block rounded-full bg-ago-sun px-3 py-1 text-xs font-bold text-ago-ink sm:text-sm">
            Shop the market
          </span>
          <h1 className="mt-3 text-balance font-display text-[34px] font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-5xl lg:text-[56px]">
            {headingLead} <span className="text-ago-sun">{headingHighlight}</span>
          </h1>
          <p className="mt-3 max-w-[40rem] text-pretty text-[15px] leading-relaxed sm:text-lg">
            {isAllAreas
              ? `Browsing everywhere${
                  searchState.searchQuery ? ` · showing “${searchState.searchQuery}”` : ""
                }. Pick your area anytime for delivery fees and nearby shops.`
              : `Delivering to ${selectedAreaName}${
                  buyFrom === "any"
                    ? " · buying from anywhere we can reach"
                    : buyFrom === "same"
                      ? ""
                      : ` · buying from ${buyFromAreaName || "another area"}`
                }${
                  searchState.searchQuery
                    ? ` · showing “${searchState.searchQuery}”`
                    : ""
                }`}
          </p>
          {!isAllAreas && (
            <p className="mt-2 text-sm">
              Same-area delivery{" "}
              <span className="rounded-md bg-ago-green-deep px-1.5 py-0.5 font-bold tabular-nums text-ago-sun">
                ₵{sameAreaFee.toFixed(0)}
              </span>
              . Other-area fees show on each shop.
            </p>
          )}
          <div className="mt-5 max-w-[40rem]">
            <SearchBar
              searchQuery={searchState.searchQuery}
              onSubmit={handleItemSearchSubmit}
              placeHolder={searchPlaceholder}
            />
          </div>
        </section>

        {/* Where to deliver and buy from */}
        <div className="mt-6 lg:mt-8">
          <Suspense fallback={<div className="h-[78px]" />}>
            <SearchControls
              selectedArea={selectedArea}
              onAreaChange={handleAreaSelection}
              areas={areas}
              buyFrom={buyFrom}
              onBuyFromChange={handleBuyFromChange}
            />
          </Suspense>
        </div>

        {/* Category chips */}
        <div className="-mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:-mx-6 sm:px-6 lg:mx-0 lg:flex-wrap lg:px-0 [&::-webkit-scrollbar]:hidden">
          <button
            type="button"
            onClick={() => setShowMobileFilters(true)}
            className="flex h-10 shrink-0 items-center gap-2 rounded-full bg-ago-ink px-4 text-sm font-bold text-white transition-transform active:scale-[0.96]"
          >
            <SlidersHorizontal className="size-4" aria-hidden />
            Filters
            {filterCount > 0 && (
              <span className="rounded-full bg-ago-sun px-1.5 text-xs tabular-nums text-ago-ink">
                {filterCount}
              </span>
            )}
          </button>
          <button
            type="button"
            aria-pressed={filterCount === 0}
            onClick={() => setSelectedCuisines([])}
            className={cn(
              "h-10 shrink-0 rounded-full px-4 text-sm transition-colors",
              filterCount === 0
                ? "bg-ago-green font-bold text-white"
                : "bg-ago-sand font-medium text-ago-ink hover:bg-ago-green-tint"
            )}
          >
            All
          </button>
          {cuisineList.slice(0, 12).map((cuisine) => {
            const on = searchState.selectedCuisines.includes(cuisine);
            return (
              <button
                key={cuisine}
                type="button"
                aria-pressed={on}
                onClick={() => toggleCuisine(cuisine)}
                className={cn(
                  "h-10 shrink-0 rounded-full px-4 text-sm transition-colors",
                  on
                    ? "bg-ago-green font-bold text-white"
                    : "bg-ago-sand font-medium text-ago-ink hover:bg-ago-green-tint"
                )}
              >
                {cuisine}
              </button>
            );
          })}
        </div>

        {/* Results */}
        <div className="mt-8 lg:mt-10">
          <Suspense fallback={<SearchResultCardSkeleton />}>
            <SearchResults
              searchState={searchState}
              selectedArea={selectedArea}
              selectedAreaName={selectedAreaName}
              shopsAreaName={shopsHeadingName}
              buyFrom={buyFrom}
              onClearSearch={handleClearSearch}
              onAreaChange={handleAreaSelection}
            />
          </Suspense>
        </div>

        {/* Send a rider */}
        <section className="mt-10 flex items-center gap-4 rounded-[22px] bg-ago-sun p-[18px] lg:mt-14 lg:gap-6 lg:rounded-[28px] lg:p-8">
          <div className="flex min-w-0 flex-1 flex-col items-start gap-2 lg:gap-3">
            <span className="text-xs font-bold uppercase tracking-[0.08em] text-ago-sun-deep">
              Can’t find it?
            </span>
            <h2 className="font-display text-[22px] font-extrabold leading-[1.1] tracking-[-0.02em] lg:text-[32px]">
              Type am, we go buy am.
            </h2>
            <p className="text-sm leading-relaxed lg:text-base">
              Send a rider to any shop, stall or market in Accra.
            </p>
            <Link
              to={riderLink}
              className="mt-1 inline-flex h-11 items-center rounded-xl bg-ago-ink px-5 text-sm font-bold text-white no-underline transition-transform hover:bg-ago-green-deep hover:text-white active:scale-[0.96]"
            >
              Send a rider
            </Link>
          </div>
          <div className="h-[124px] w-[104px] shrink-0 overflow-hidden rounded-2xl lg:h-[190px] lg:w-[160px]">
            <FallbackImage
              srcs={["/home/rider.webp"]}
              className="size-full object-cover"
              fallback={
                <div className="flex size-full items-center justify-center bg-ago-sun-soft">
                  <Bike className="size-10" strokeWidth={1.75} aria-hidden />
                </div>
              }
            />
          </div>
        </section>
      </div>

      {/* Filters sheet */}
      {showMobileFilters && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50">
          <div
            ref={mobileFiltersRef}
            role="dialog"
            aria-modal="true"
            aria-label="Filters"
            tabIndex={-1}
            className="flex h-full w-full max-w-sm flex-col bg-white font-friendly text-ago-ink shadow-xl sm:rounded-l-3xl"
          >
            <div className="flex items-center justify-between border-b border-ago-line px-5 py-4">
              <h3 className="font-display text-2xl font-extrabold tracking-[-0.02em]">Filters</h3>
              <button
                type="button"
                aria-label="Close filters"
                onClick={() => setShowMobileFilters(false)}
                className="flex size-11 items-center justify-center rounded-full bg-ago-sand hover:bg-ago-green-tint"
              >
                <X className="size-5" aria-hidden />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              <CuisineFilter
                selectedCuisines={searchState.selectedCuisines}
                onChange={setSelectedCuisines}
                isExpanded
                onExpandedClick={() => {}}
              />
            </div>
            <div className="grid grid-cols-2 gap-3 border-t border-ago-line p-4">
              <button
                type="button"
                onClick={() => setSelectedCuisines([])}
                className="h-12 rounded-xl border border-ago-ink bg-white font-bold text-ago-ink hover:bg-ago-sun"
              >
                Clear all
              </button>
              <button
                type="button"
                onClick={() => setShowMobileFilters(false)}
                className="h-12 rounded-xl bg-ago-red font-bold text-white transition-transform hover:bg-ago-red-deep active:scale-[0.96]"
              >
                Show shops
              </button>
            </div>
          </div>
        </div>
      )}

      <DeliverToPrompt
        open={areaModalOpen}
        areas={areas}
        sameAreaFeeGhs={sameAreaFee}
        onSelect={handleAreaSelection}
        onDismiss={dismissAreaModal}
      />
    </div>
  );
};

export default SearchAreaPage;
