import { useState, Suspense, lazy, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { persistHomeAreaId, readStoredHomeAreaId, useGeoAreas, ALL_AREAS_ID } from "@/api/geoApi";
import { SearchState } from "@/types";
import CuisineFilter from "@/components/CuisineFilter";
import { PageSkeleton } from "@/components/loading";
import { Filter, X } from "lucide-react";
import { useAuth } from "@/auth/AuthProvider";
import apiClient from "@/lib/apiClient";
import { cuisineList } from "@/config/restaurant-options-config";
import { cn } from "@/lib/utils";
import DeliverToPrompt, { useDeliverToModalOpen } from "@/components/DeliverToPrompt";
import { useBaseDeliveryFeeGhs } from "@/api/DeliveryConfigApi";

const SearchControls = lazy(() => import("@/components/search/SearchControls"));
const SearchResults = lazy(() => import("@/components/search/SearchResults"));

const SearchAreaPage = () => {
  const [searchState, setSearchState] = useState<SearchState>({
    searchQuery: "",
    page: 1,
    selectedCuisines: [],
    sortOption: "bestMatch",
  });

  const [isExpanded, setIsExpanded] = useState(false);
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

  if (isLoadingAreas) {
    return (
      <div className="flex min-h-[calc(100vh-120px)] items-center justify-center bg-paper">
        <PageSkeleton showHeader showStats={false} showTabs={false} showTable />
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-120px)] bg-paper py-6 text-ink">
      <div className="container mx-auto max-w-7xl px-4">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-balance font-heading text-3xl font-semibold">
              {isAllAreas
                ? "Shops in all areas"
                : buyFrom === "any"
                  ? "Shops we can reach"
                  : shopsHeadingName
                    ? `Shops in ${shopsHeadingName}`
                    : "Shops"}
            </h1>
            <p className="mt-2 text-pretty text-ink/70">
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
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[280px_1fr]">
          <aside className="hidden space-y-6 lg:block">
            <div className="overflow-hidden rounded-[4px] border border-divider bg-white">
              <div className="border-b border-divider p-5">
                <h2 className="flex items-center text-lg font-semibold">
                  <Filter className="mr-2 size-5 text-gold" aria-hidden />
                  Filters
                  {searchState.selectedCuisines.length > 0 && (
                    <span className="ml-2 rounded-[3px] border border-gold px-2 py-0.5 text-xs tabular-nums text-gold-deep">
                      {searchState.selectedCuisines.length}
                    </span>
                  )}
                </h2>
              </div>
              <div className="max-h-[calc(100vh-280px)] overflow-y-auto p-5">
                <CuisineFilter
                  selectedCuisines={searchState.selectedCuisines}
                  onChange={setSelectedCuisines}
                  isExpanded={isExpanded}
                  onExpandedClick={() => setIsExpanded((prev) => !prev)}
                />
              </div>
              {searchState.selectedCuisines.length > 0 && (
                <div className="border-t border-divider bg-paper p-4">
                  <button
                    type="button"
                    onClick={() => setSelectedCuisines([])}
                    className="flex items-center text-sm font-medium text-gold-deep"
                  >
                    <X className="mr-1 size-4" aria-hidden />
                    Clear all filters
                  </button>
                </div>
              )}
            </div>
          </aside>

          <main className="space-y-6">
            {!isAllAreas && (
              <p className="text-sm text-ink/70">
                Delivering to <strong>{selectedAreaName}</strong> · same-area{" "}
                <span className="tabular-nums text-gold-deep">₵{sameAreaFee.toFixed(0)}</span>
                . Change <em>Buy from</em> anytime — other-area fees show on each shop.
              </p>
            )}
            <Suspense
              fallback={
                <PageSkeleton
                  showHeader={false}
                  showStats={false}
                  showTabs={false}
                  showTable={false}
                />
              }
            >
              <SearchControls
                selectedArea={selectedArea}
                onAreaChange={handleAreaSelection}
                areas={areas}
                buyFrom={buyFrom}
                onBuyFromChange={handleBuyFromChange}
                searchQuery={searchState.searchQuery}
                onSearchSubmit={handleItemSearchSubmit}
                selectedCuisines={searchState.selectedCuisines}
                onCuisinesChange={setSelectedCuisines}
                showMobileFilters={showMobileFilters}
                onShowMobileFilters={setShowMobileFilters}
              />
            </Suspense>

            {selectedArea && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {cuisineList.slice(0, 12).map((cuisine) => {
                  const on = searchState.selectedCuisines.includes(cuisine);
                  return (
                    <button
                      key={cuisine}
                      type="button"
                      onClick={() =>
                        setSelectedCuisines(
                          on
                            ? searchState.selectedCuisines.filter((c) => c !== cuisine)
                            : [...searchState.selectedCuisines, cuisine]
                        )
                      }
                      className={cn("chip shrink-0", !on && "chip-muted")}
                    >
                      {cuisine}
                    </button>
                  );
                })}
              </div>
            )}

            {showMobileFilters && (
              <div className="fixed inset-0 z-50 flex justify-end bg-stone-950/50 lg:hidden">
                <div
                  ref={mobileFiltersRef}
                  role="dialog"
                  aria-modal="true"
                  aria-label="Filters"
                  tabIndex={-1}
                  className="flex h-full w-80 flex-col bg-white shadow-xl"
                >
                  <div className="flex items-center justify-between border-b border-divider p-4">
                    <h3 className="text-lg font-semibold">Filters</h3>
                    <button
                      type="button"
                      aria-label="Close filters"
                      onClick={() => setShowMobileFilters(false)}
                      className="rounded-[4px] p-2 hover:bg-gold/10"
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
                  <div className="grid grid-cols-2 gap-3 border-t border-divider p-4">
                    <button
                      type="button"
                      onClick={() => setSelectedCuisines([])}
                      className="rounded-[4px] border border-divider px-4 py-2.5"
                    >
                      Clear all
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowMobileFilters(false)}
                      className="rounded-[4px] border border-gold px-4 py-2.5 font-heading font-semibold text-gold-deep"
                    >
                      Apply filters
                    </button>
                  </div>
                </div>
              </div>
            )}

            <Suspense
              fallback={
                <PageSkeleton
                  showHeader={false}
                  showStats={false}
                  showTabs={false}
                  showTable
                />
              }
            >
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
          </main>
        </div>
      </div>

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
