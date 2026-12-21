import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronDown, MapPin, MessageCircle, Search, X } from "lucide-react";
import { useAuth } from "@/auth/AuthProvider";
import { persistHomeAreaId, readStoredHomeAreaId, useGeoAreas, ALL_AREAS_ID } from "@/api/geoApi";
import { useDirectorySearch } from "@/api/RestaurantApi";
import { serveAd } from "@/api/adsApi";
import { usePublicBannerConfig } from "@/api/BannerApi";
import { useQuery } from "react-query";
import { useBaseDeliveryFeeGhs } from "@/api/DeliveryConfigApi";
import { cn } from "@/lib/utils";
import SponsoredSlideshow, { type SponsoredSlide } from "@/components/SponsoredSlideshow";
import HomeSearchResults from "@/components/HomeSearchResults";
import DeliverToPrompt, { useDeliverToModalOpen } from "@/components/DeliverToPrompt";
import { useDebounce } from "@/hooks/useDebounce";
import {
  matchStrongServiceIntent,
  suggestServiceIntents,
  type ServiceIntent,
} from "@/lib/homeSearchIntent";
import type { Restaurant } from "@/types";

const SERVICES = [
  {
    n: "01",
    title: "Shop the market",
    desc: (count?: number) =>
      count && count > 0 ? `${count} vendors open` : "Chop bars, provisions, pharmacies",
    to: () => "/search/areaName",
  },
  {
    n: "02",
    title: "Send a rider",
    desc: (_count?: number) => "Type am, we go buy am. No account",
    to: () => "/make-request",
  },
  {
    n: "03",
    title: "MoMo to your door",
    desc: (_count?: number) => "Cash in, cash out · agent comes",
    to: () => "/mobile-money/request",
  },
  {
    n: "04",
    title: "Gas refill",
    desc: (_count?: number) => "Fill empty · pay what you have",
    to: () => "/gas-fill",
  },
  {
    n: "05",
    title: "Wellness",
    desc: (_count?: number) => "Protection & care · plain packaging",
    to: () => "/wellness",
  },
  {
    n: "06",
    title: "Bin collection",
    desc: (_count?: number) => "Bags or full skip · pickup at your gate",
    to: () => "/bin",
  },
] as const;

function Homepage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const deliveryFee = useBaseDeliveryFeeGhs();
  const { areas } = useGeoAreas();
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [pickingArea, setPickingArea] = useState(false);
  const [areaId, setAreaId] = useState(readStoredHomeAreaId() || ALL_AREAS_ID);
  const searchWrapRef = useRef<HTMLDivElement>(null);

  const area = useMemo(() => {
    if (!areaId || areaId === ALL_AREAS_ID) return null;
    const fromProfile = user?.homeAreaId;
    return (
      areas.find((a) => a._id === areaId) ||
      areas.find((a) => a._id === fromProfile) ||
      areas.find((a) => a.name === user?.areaName) ||
      null
    );
  }, [areas, areaId, user]);

  const { open: areaModalOpen, dismiss: dismissAreaModal } = useDeliverToModalOpen(
    Boolean(area)
  );

  const deliverTo = area?._id || ALL_AREAS_ID;
  const buyFromMode = area ? "same" : "any";

  const debouncedQuery = useDebounce(query.trim(), 280);
  const catalogActive = debouncedQuery.length >= 2 && !matchStrongServiceIntent(debouncedQuery);

  const nearbyState = {
    searchQuery: "",
    page: 1,
    selectedCuisines: [] as string[],
    sortOption: "lastUpdated",
  };
  const { results: nearbyResults } = useDirectorySearch(nearbyState, deliverTo, buyFromMode);
  const nearby = (nearbyResults?.data || []) as Restaurant[];
  const shopCount = nearbyResults?.pagination?.total ?? 0;

  const catalogState = {
    searchQuery: catalogActive ? debouncedQuery : "",
    page: 1,
    selectedCuisines: [] as string[],
    sortOption: "bestMatch",
  };
  const { results: catalogResults, isLoading: catalogLoading } = useDirectorySearch(
    catalogState,
    deliverTo,
    buyFromMode,
    { enabled: catalogActive }
  );
  const matchedShops = catalogActive
    ? ((catalogResults?.data || []) as Restaurant[])
    : [];

  const serviceSuggestions = useMemo(
    () => (debouncedQuery.length >= 2 ? suggestServiceIntents(debouncedQuery) : []),
    [debouncedQuery]
  );

  const showResults =
    searchOpen &&
    query.trim().length >= 2 &&
    (catalogActive || serviceSuggestions.length > 0 || Boolean(matchStrongServiceIntent(query)));

  const { data: sponsored } = useQuery(
    ["homeAd", area?.name || "all"],
    () => serveAd("home_plate", area?.name),
    { enabled: true }
  );
  const { data: bannerConfig } = usePublicBannerConfig();

  const sponsoredSlides = useMemo(() => {
    const slides: SponsoredSlide[] = [];
    if (sponsored?.imageUrl) {
      slides.push({
        id: `ad-${sponsored.id}`,
        imageUrl: sponsored.imageUrl,
        headline: sponsored.headline || sponsored.restaurantName || "Sponsored",
        href: sponsored.vendorId ? `/detail/${sponsored.vendorId}` : "/search/areaName",
      });
    }
    for (const advert of bannerConfig?.adverts || []) {
      if (!advert.isActive || !advert.imageUrl) continue;
      if (slides.some((s) => s.imageUrl === advert.imageUrl)) continue;
      slides.push({
        id: `banner-${advert._id}`,
        imageUrl: advert.imageUrl,
        headline: advert.title || "Featured",
        href: advert.redirectLink || "/search/areaName",
      });
    }
    return slides;
  }, [sponsored, bannerConfig]);

  const completed = user?.completedOrdersCount ?? 0;
  const towardFive = completed % 5;
  const remaining = towardFive === 0 && completed > 0 ? 0 : 5 - towardFive;
  const showLoyalty = Boolean(user);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!searchWrapRef.current?.contains(e.target as Node)) setSearchOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const goShops = (q?: string) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (area?._id) {
      params.set("deliverTo", area._id);
      params.set("buyFrom", "same");
    }
    navigate(`/search/areaName${params.toString() ? `?${params}` : ""}`);
  };

  const goService = (intent: ServiceIntent) => {
    setSearchOpen(false);
    if (intent.id === "rider" && query.trim()) {
      navigate(`/make-request?q=${encodeURIComponent(query.trim())}`);
      return;
    }
    navigate(intent.path);
  };

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) {
      goShops();
      return;
    }
    const intent = matchStrongServiceIntent(q);
    if (intent) {
      goService(intent);
      return;
    }
    setSearchOpen(true);
    // Keep them on home with results; Enter with shops also offers "see all"
    if (matchedShops.length === 1 && !catalogLoading && debouncedQuery === q) {
      navigate(`/detail/${matchedShops[0]._id}`);
      return;
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-10 pt-2 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={() => setPickingArea((v) => !v)}
        className="flex items-center gap-1.5 text-sm text-ink/70"
      >
        <MapPin className="size-3.5 text-gold" aria-hidden />
        <span>{area ? `${area.name} · Accra` : "All areas · Accra"}</span>
        <ChevronDown className="size-3.5" aria-hidden />
      </button>
      {pickingArea && (
        <ul className="mt-2 max-h-48 overflow-auto rounded-[4px] border border-divider bg-white">
          <li>
            <button
              type="button"
              className={cn(
                "flex w-full px-3 py-2.5 text-left text-sm hover:bg-gold/10",
                !area && "bg-gold/10 text-gold-deep"
              )}
              onClick={() => {
                persistHomeAreaId(ALL_AREAS_ID);
                setAreaId(ALL_AREAS_ID);
                setPickingArea(false);
              }}
            >
              All areas
            </button>
          </li>
          {areas.map((a) => (
            <li key={a._id}>
              <button
                type="button"
                className={cn(
                  "flex w-full px-3 py-2.5 text-left text-sm hover:bg-gold/10",
                  area?._id === a._id && "bg-gold/10 text-gold-deep"
                )}
                onClick={() => {
                  persistHomeAreaId(a._id);
                  setAreaId(a._id);
                  setPickingArea(false);
                }}
              >
                {a.name}
              </button>
            </li>
          ))}
        </ul>
      )}

      <h1 className="mt-4 text-balance font-heading text-[38px] font-normal leading-[1.02] sm:text-5xl">
        Say Ago.
        <br />
        <span className="italic text-gold-deep">We bring am.</span>
      </h1>

      {area && (
        <p className="mt-3 text-sm text-ink/70">
          Delivery in <strong>{area.name}</strong>:{" "}
          <span className="tabular-nums text-gold-deep">₵{deliveryFee.toFixed(0)}</span> same
          area. Other neighbourhoods may cost more — shown on each shop.
        </p>
      )}

      <div ref={searchWrapRef} className="relative mt-4">
        <form onSubmit={onSearch}>
          <label className="flex items-center gap-2.5 rounded-[4px] border border-gold bg-white px-3.5 py-3">
            <Search className="size-[18px] shrink-0 text-gold" aria-hidden />
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSearchOpen(true);
              }}
              onFocus={() => setSearchOpen(true)}
              placeholder="Waakye, gas, momo, anything…"
              className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-ink/45"
              aria-label="Search shops, items, or services"
              autoComplete="off"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setQuery("");
                  setSearchOpen(false);
                }}
                className="rounded-[4px] p-1 text-ink/50 hover:bg-gold/10 hover:text-ink"
              >
                <X className="size-4" aria-hidden />
              </button>
            )}
          </label>
        </form>

        {showResults && (
          <HomeSearchResults
            query={query}
            loading={catalogActive && catalogLoading}
            shops={matchedShops}
            serviceSuggestions={
              matchStrongServiceIntent(query)
                ? [matchStrongServiceIntent(query)!]
                : serviceSuggestions
            }
            onPickService={goService}
            onClose={() => setSearchOpen(false)}
          />
        )}
      </div>

      <Link
        to="/on-whatsapp"
        className="mt-2.5 flex items-center justify-center gap-2 rounded-[4px] border border-divider bg-surface px-3 py-2.5 no-underline"
      >
        <MessageCircle className="size-4 text-ink/70" aria-hidden />
        <span className="font-heading text-[15px] font-semibold">Order on WhatsApp instead</span>
      </Link>

      <SponsoredSlideshow slides={sponsoredSlides} />

      <p className="kicker mb-1 mt-6">What you need today</p>
      <div className="divide-y divide-divider border-t border-divider">
        {SERVICES.map((row) => (
          <Link
            key={row.n}
            to={row.n === "01" ? "/search/areaName" : row.to()}
            onClick={(e) => {
              if (row.n === "01") {
                e.preventDefault();
                goShops();
              }
            }}
            className="flex items-center gap-3.5 py-3.5 no-underline text-ink hover:bg-gold/[0.08]"
          >
            <span className="w-6 font-heading text-[19px] tabular-nums text-gold">{row.n}</span>
            <span className="min-w-0 flex-1">
              <span className="block font-heading text-lg font-semibold">{row.title}</span>
              <span className="block text-[13px] text-ink/65">
                {row.n === "01" ? row.desc(shopCount) : row.desc(0)}
              </span>
            </span>
            <span className="text-gold" aria-hidden>
              →
            </span>
          </Link>
        ))}
      </div>

      {showLoyalty && (
        <div className="mt-6 rounded-[4px] border border-gold bg-white px-3.5 py-3.5">
          <div className="flex items-baseline justify-between gap-3">
            <p className="font-heading text-[17px] font-semibold text-gold-deep">
              {remaining === 0
                ? "Your next delivery is free"
                : `${remaining} more order${remaining === 1 ? "" : "s"}, delivery is free`}
            </p>
            <p className="text-xs tabular-nums text-gold-deep">
              {towardFive === 0 && completed > 0 ? 5 : towardFive} / 5
            </p>
          </div>
          <div className="mt-2 h-[3px] rounded-sm bg-surface">
            <div
              className="h-[3px] rounded-sm bg-gold"
              style={{
                width: `${((towardFive === 0 && completed > 0 ? 5 : towardFive) / 5) * 100}%`,
              }}
            />
          </div>
        </div>
      )}

      {area && (
        <>
          <p className="kicker mb-2.5 mt-7">Open now in {area.name}</p>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {nearby.map((shop) => (
              <Link
                key={shop._id}
                to={`/detail/${shop._id}`}
                className="w-[150px] shrink-0 no-underline text-ink"
              >
                <div className="plate h-[106px] overflow-hidden">
                  <img
                    src={shop.imageUrl}
                    alt=""
                    className="size-full object-cover"
                    loading="lazy"
                  />
                </div>
                <p className="mt-2 font-heading text-[17px] font-semibold leading-tight">
                  {shop.restaurantName}
                </p>
                <p className="text-xs text-ink/65">
                  {shop.estimateDeliveryTime || 20} min · ₵{deliveryFee} delivery
                </p>
              </Link>
            ))}
          </div>
        </>
      )}

      <div className="mt-10 hidden gap-4 border-t border-divider pt-8 lg:grid lg:grid-cols-5">
        {SERVICES.map((row) => (
          <button
            key={row.n}
            type="button"
            onClick={() => (row.n === "01" ? goShops() : navigate(row.to()))}
            className="border-r border-divider px-2 py-2 text-left last:border-r-0"
          >
            <div className="font-heading text-xl tabular-nums text-gold">{row.n}</div>
            <div className="mt-2 font-heading text-xl font-semibold">{row.title}</div>
            <div className="mt-1 text-sm text-ink/65">
              {row.n === "01" ? row.desc(shopCount) : row.desc(0)}
            </div>
          </button>
        ))}
      </div>

      <DeliverToPrompt
        open={areaModalOpen}
        areas={areas}
        sameAreaFeeGhs={deliveryFee}
        onSelect={(id) => {
          persistHomeAreaId(id);
          setAreaId(id);
          dismissAreaModal();
        }}
        onDismiss={dismissAreaModal}
      />
    </div>
  );
}

export default Homepage;
