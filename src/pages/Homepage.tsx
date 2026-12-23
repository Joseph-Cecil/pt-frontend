import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Banknote,
  Bike,
  ChevronDown,
  Clock,
  Flame,
  HeartPulse,
  MapPin,
  MessageCircle,
  Search,
  Star,
  Store,
  Trash2,
  X,
  type LucideIcon,
} from "lucide-react";
import { useAuth } from "@/auth/AuthProvider";
import { persistHomeAreaId, readStoredHomeAreaId, useGeoAreas, ALL_AREAS_ID } from "@/api/geoApi";
import { useDirectorySearch } from "@/api/RestaurantApi";
import { serveAds, type ServedAd } from "@/api/adsApi";
import { usePublicBannerConfig } from "@/api/BannerApi";
import { usePublicReviews } from "@/api/ReviewApi";
import { useQuery } from "react-query";
import { useBaseDeliveryFeeGhs } from "@/api/DeliveryConfigApi";
import { formatFee, quoteDeliveryForShop } from "@/utils/deliveryFees";
import { cn } from "@/lib/utils";
import SponsoredSlideshow, { type SponsoredSlide } from "@/components/SponsoredSlideshow";
import HomeSearchResults from "@/components/HomeSearchResults";
import DeliverToPrompt, { useDeliverToModalOpen } from "@/components/DeliverToPrompt";
import PromoPopup from "@/components/promo/PromoPopup";
import FallbackImage from "@/components/FallbackImage";
import ShopPhoto, { PhotoPlaceholder } from "@/components/ShopPhoto";
import { realPhoto } from "@/lib/photos";
import { useDebounce } from "@/hooks/useDebounce";
import {
  matchStrongServiceIntent,
  suggestServiceIntents,
  type ServiceIntent,
} from "@/lib/homeSearchIntent";
import type { Restaurant } from "@/types";
import { PAGE_FRAME } from "@/components/layout/PageContainer";

/**
 * Optional photos live in /public/home. Drop a file with the matching name in
 * and it shows up; until then each spot falls back to coloured icon art.
 */
const HOME_IMG = {
  rider: "/home/rider.webp",
  vendor: "/home/vendor.webp",
} as const;

/**
 * Hero collage defaults in slot order (long card, top-right, bottom-right;
 * phones show only the first). Paid adverts for shops in the selected
 * delivery area take these slots first, left to right; the remaining slots
 * fall back to these photos. Unpaid shop photos never appear here.
 */
const HERO_DEFAULTS = ["/home/hero-market.jpg", "/home/hero-shop.jpg", "/home/hero-pharmacy.jpg"];

type HeroTile = { src: string; ad?: ServedAd };

type Service = {
  id: string;
  title: string;
  desc: (count?: number) => string;
  to: string;
  icon: LucideIcon;
  image: string;
  /** Icon badge colours; full class strings so Tailwind can see them. */
  badge: string;
};

const SERVICES: Service[] = [
  {
    id: "shop",
    title: "Shop the market",
    desc: (count) =>
      count && count > 0 ? `${count} vendors open` : "Chop bars, provisions, pharmacies",
    to: "/search/areaName",
    icon: Store,
    image: "/home/services/shop.webp",
    badge: "bg-ago-green text-white",
  },
  {
    id: "rider",
    title: "Send a rider",
    desc: () => "Type am, we go buy am. No account",
    to: "/make-request",
    icon: Bike,
    image: "/home/services/rider.webp",
    badge: "bg-ago-sun text-ago-ink",
  },
  {
    id: "momo",
    title: "MoMo to your door",
    desc: () => "Cash in, cash out · agent comes",
    to: "/mobile-money/request",
    icon: Banknote,
    image: "/home/services/momo.webp",
    badge: "bg-ago-ink text-ago-sun",
  },
  {
    id: "gas",
    title: "Gas refill",
    desc: () => "Fill empty · pay what you have",
    to: "/gas-fill",
    icon: Flame,
    image: "/home/services/gas.webp",
    badge: "bg-ago-green text-white",
  },
  {
    id: "wellness",
    title: "Wellness",
    desc: () => "Protection & care · plain packaging",
    to: "/wellness",
    icon: HeartPulse,
    image: "/home/services/wellness.webp",
    badge: "bg-ago-sun text-ago-ink",
  },
  {
    id: "bin",
    title: "Bin collection",
    desc: () => "Bags or full skip · pickup at your gate",
    to: "/bin",
    icon: Trash2,
    image: "/home/services/bin.webp",
    badge: "bg-ago-ink text-ago-sun",
  },
];

const IconArt = ({ icon: Icon, className, iconClass }: { icon: LucideIcon; className?: string; iconClass?: string }) => (
  <div className={cn("flex size-full items-center justify-center", className)}>
    <Icon className={cn("size-1/2 max-h-16 max-w-16", iconClass)} strokeWidth={1.75} aria-hidden />
  </div>
);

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
  const areaWrapRef = useRef<HTMLDivElement>(null);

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
  const nearby = useMemo(() => (nearbyResults?.data || []) as Restaurant[], [nearbyResults]);
  // Open shops lead the grid; a stable sort keeps the API's order otherwise.
  // Eight so xl's four columns fill two rows; smaller screens show six.
  const featuredShops = useMemo(
    () => [...nearby].sort((a, b) => Number(b.isOpen === true) - Number(a.isOpen === true)).slice(0, 8),
    [nearby]
  );
  const shopCount = nearbyResults?.pagination?.total ?? 0;
  const [failedHero, setFailedHero] = useState<string[]>([]);

  // Category bubbles come from what nearby vendors actually sell.
  const categories = useMemo(() => {
    const seen = new Map<string, string | undefined>();
    for (const shop of nearby) {
      for (const c of shop.cuisines || []) {
        const name = c.trim();
        if (name && !seen.has(name)) seen.set(name, realPhoto(shop.imageUrl));
      }
    }
    return Array.from(seen, ([name, image]) => ({ name, image })).slice(0, 10);
  }, [nearby]);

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

  const { data: sponsoredAds } = useQuery(
    ["homeAds", area?.name || "all"],
    () => serveAds("home_plate", area?.name),
    { enabled: true }
  );
  const { data: bannerConfig } = usePublicBannerConfig();
  const { data: reviewsData } = usePublicReviews(6);
  const approvedReviews = reviewsData?.reviews || [];
  const totalReviews = reviewsData?.totalCount || 0;
  const averageRating = reviewsData?.averageScore || 0;

  // Paid adverts for shops in the selected area fill the hero slots first
  // (long card, then top-right, then bottom-right); the defaults fill the
  // rest. Anything that fails to load drops out and the next photo in.
  const heroTiles = useMemo<HeroTile[]>(() => {
    const tiles: HeroTile[] = (sponsoredAds || [])
      .filter((ad) => ad.imageUrl && !failedHero.includes(ad.imageUrl))
      .slice(0, 3)
      .map((ad) => ({ src: ad.imageUrl, ad }));
    for (const src of HERO_DEFAULTS) {
      if (tiles.length >= 3) break;
      if (failedHero.includes(src) || tiles.some((t) => t.src === src)) continue;
      tiles.push({ src });
    }
    return tiles;
  }, [sponsoredAds, failedHero]);

  const sponsoredSlides = useMemo(() => {
    const slides: SponsoredSlide[] = [];
    for (const ad of sponsoredAds || []) {
      if (!ad.imageUrl) continue;
      slides.push({
        id: `ad-${ad.id}`,
        imageUrl: ad.imageUrl,
        imageAlt: ad.imageAlt,
        headline: ad.headline || ad.restaurantName || "Sponsored",
        href: ad.vendorId ? `/detail/${ad.vendorId}` : "/search/areaName",
      });
    }
    for (const advert of bannerConfig?.adverts || []) {
      if (!advert.isActive || !advert.imageUrl) continue;
      const headline = advert.title || "Featured";
      // Different promos can share one festive artwork, so only a true repeat
      // (same picture and same headline) is skipped.
      if (slides.some((s) => s.imageUrl === advert.imageUrl && s.headline === headline)) continue;
      slides.push({
        id: `banner-${advert._id}`,
        imageUrl: advert.imageUrl,
        imageAlt: advert.imageAlt,
        headline,
        href: advert.redirectLink || "/search/areaName",
      });
    }
    return slides;
  }, [sponsoredAds, bannerConfig]);

  const completed = user?.completedOrdersCount ?? 0;
  const towardFive = completed % 5;
  const remaining = towardFive === 0 && completed > 0 ? 0 : 5 - towardFive;
  const progress = towardFive === 0 && completed > 0 ? 5 : towardFive;

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!searchWrapRef.current?.contains(e.target as Node)) setSearchOpen(false);
      if (!areaWrapRef.current?.contains(e.target as Node)) setPickingArea(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSearchOpen(false);
        setPickingArea(false);
      }
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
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

  const pickArea = (id: string) => {
    persistHomeAreaId(id);
    setAreaId(id);
    setPickingArea(false);
  };

  return (
    <div className="w-full flex-1 bg-white font-friendly text-ago-ink">
      <div className={cn(PAGE_FRAME, "pb-12 pt-3")}>
        {/* Deliver to */}
        <div ref={areaWrapRef} className="relative">
          <button
            type="button"
            onClick={() => setPickingArea((v) => !v)}
            aria-expanded={pickingArea}
            className="flex h-11 items-center gap-2 rounded-full bg-ago-sand px-4 text-left transition-transform active:scale-[0.97]"
          >
            <MapPin className="size-[18px] text-ago-green" strokeWidth={2.2} aria-hidden />
            <span className="flex flex-col leading-tight">
              <span className="text-[11px] text-ago-muted">Deliver to</span>
              <span className="text-[15px] font-bold">
                {area ? `${area.name}, Accra` : "All areas, Accra"}
              </span>
            </span>
            <ChevronDown className="size-4" aria-hidden />
          </button>
          {pickingArea && (
            <div className="absolute left-0 top-full z-30 mt-2 w-64 overflow-hidden rounded-2xl border border-ago-line bg-white shadow-lg">
              <ul className="max-h-64 overflow-y-auto overscroll-contain p-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <li>
                  <button
                    type="button"
                    className={cn(
                      "flex w-full rounded-xl px-3 py-2.5 text-left text-[15px] hover:bg-ago-sand",
                      !area && "bg-ago-green-tint font-bold text-ago-green-deep"
                    )}
                    onClick={() => pickArea(ALL_AREAS_ID)}
                  >
                    All areas
                  </button>
                </li>
                {areas.map((a) => (
                  <li key={a._id}>
                    <button
                      type="button"
                      className={cn(
                        "flex w-full rounded-xl px-3 py-2.5 text-left text-[15px] hover:bg-ago-sand",
                        area?._id === a._id && "bg-ago-green-tint font-bold text-ago-green-deep"
                      )}
                      onClick={() => pickArea(a._id)}
                    >
                      {a.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Hero */}
        <section
          className={cn(
            "mt-3 grid items-center gap-6 rounded-[28px] bg-ago-green p-5 text-white sm:p-8 lg:gap-10 lg:rounded-[32px] lg:p-12",
            heroTiles.length > 0 && "lg:grid-cols-2"
          )}
        >
          <div className="flex min-w-0 flex-col gap-3 lg:gap-4">
            <span className="self-start rounded-full bg-ago-sun px-3 py-1 text-xs font-bold text-ago-ink sm:text-sm">
              Akwaaba · Accra
            </span>
            <h1 className="font-display text-[34px] font-extrabold leading-[0.98] tracking-[-0.03em] sm:text-5xl lg:text-6xl">
              Ugo Deliver,
              <br />
              <span className="text-ago-sun">Yeah, AgoDeliver.</span>
            </h1>
            <p className="max-w-[30rem] text-[15px] leading-relaxed sm:text-lg">
              Waakye, gas, MoMo, anything. From the big shops and the small stalls around you, to
              your gate.
            </p>
            {area && (
              <p className="text-sm">
                Delivery in <strong>{area.name}</strong> from{" "}
                <span className="rounded-md bg-ago-green-deep px-1.5 py-0.5 font-bold tabular-nums text-ago-sun">
                  ₵{formatFee(deliveryFee)}
                </span>
                . Other neighbourhoods may cost more, shown on each shop.
              </p>
            )}

            <div ref={searchWrapRef} className="mt-1 max-w-[34rem]">
              <form onSubmit={onSearch}>
                <div className="flex h-14 items-center gap-2.5 rounded-[18px] bg-white pl-4 pr-1.5 text-ago-ink ring-ago-sun focus-within:ring-4 sm:h-16 sm:pl-5 sm:pr-2">
                  <Search className="size-5 shrink-0 text-ago-muted" strokeWidth={2.2} aria-hidden />
                  <input
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setSearchOpen(true);
                    }}
                    onFocus={() => setSearchOpen(true)}
                    placeholder="Waakye, gas, kenkey, anything…"
                    className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-ago-muted"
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
                      className="flex size-10 items-center justify-center rounded-xl text-ago-muted hover:bg-ago-sand hover:text-ago-ink"
                    >
                      <X className="size-4" aria-hidden />
                    </button>
                  )}
                  <button
                    type="submit"
                    className="h-11 shrink-0 rounded-xl bg-ago-red px-4 text-[15px] font-bold text-white transition-transform hover:bg-ago-red-deep active:scale-[0.96] sm:h-12 sm:px-6"
                  >
                    Find
                  </button>
                </div>
              </form>

              {showResults && (
                <div className="text-ago-ink">
                  <HomeSearchResults
                    query={query}
                    loading={catalogActive && catalogLoading}
                    shops={matchedShops}
                    deliverToSlug={area?.slug}
                    serviceSuggestions={
                      matchStrongServiceIntent(query)
                        ? [matchStrongServiceIntent(query)!]
                        : serviceSuggestions
                    }
                    onPickService={goService}
                    onClose={() => setSearchOpen(false)}
                  />
                </div>
              )}
            </div>

            <Link
              to="/on-whatsapp"
              className="inline-flex h-11 items-center gap-2 self-start rounded-full bg-ago-green-deep px-4 text-sm font-bold text-white no-underline hover:text-white sm:text-[15px]"
            >
              <MessageCircle className="size-[18px]" aria-hidden />
              Order on WhatsApp instead
            </Link>
          </div>

          {heroTiles.length > 0 && (
            <div
              className={cn(
                "grid h-[190px] grid-cols-1 gap-3.5 sm:h-[260px] lg:h-[414px]",
                heroTiles.length === 2 && "lg:grid-cols-2",
                heroTiles.length === 3 && "lg:grid-cols-2 lg:grid-rows-2"
              )}
            >
              {heroTiles.map((tile, i) => {
                const ad = tile.ad;
                const tileClass = cn(
                  "relative overflow-hidden rounded-[18px] bg-ago-green-deep lg:rounded-3xl",
                  // Phones show one photo; desktop shows the collage.
                  i > 0 && "hidden lg:block",
                  i === 0 && heroTiles.length === 3 && "lg:row-span-2"
                );
                const img = (
                  <img
                    src={tile.src}
                    alt={ad ? ad.headline || ad.restaurantName || "Sponsored" : ""}
                    decoding="async"
                    className="size-full object-cover"
                    onError={() =>
                      setFailedHero((f) => (f.includes(tile.src) ? f : [...f, tile.src]))
                    }
                  />
                );
                if (ad) {
                  return (
                    <Link
                      key={ad.id}
                      to={ad.vendorId ? `/detail/${ad.vendorId}` : "/search/areaName"}
                      className={cn(tileClass, "group block no-underline")}
                      aria-label={`Sponsored: ${ad.restaurantName || ad.headline || "shop"}`}
                    >
                      {img}
                      <span className="absolute bottom-2.5 left-2.5 max-w-[calc(100%-1.25rem)] truncate rounded-full bg-ago-ink/85 px-3 py-1 text-xs font-bold text-white backdrop-blur-sm">
                        Sponsored{ad.restaurantName ? ` · ${ad.restaurantName}` : ""}
                      </span>
                    </Link>
                  );
                }
                return (
                  <div key={tile.src} className={tileClass}>
                    {img}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Services */}
        <section id="services" className="mt-8 scroll-mt-24 lg:mt-14">
          <h2 className="font-display text-[22px] font-extrabold tracking-[-0.02em] lg:text-[34px]">
            What you need today?
          </h2>
          <div className="mt-3.5 grid grid-cols-2 gap-3 sm:gap-4 lg:mt-5 lg:grid-cols-3 lg:gap-5">
            {SERVICES.map((s) => (
              <Link
                key={s.id}
                to={s.to}
                onClick={(e) => {
                  if (s.id === "shop") {
                    e.preventDefault();
                    goShops();
                  }
                }}
                className="group relative isolate flex min-h-[188px] flex-col justify-end gap-1 overflow-hidden rounded-[22px] bg-ago-ink-soft p-3.5 text-white no-underline transition-transform hover:-translate-y-0.5 hover:text-white active:scale-[0.97] sm:min-h-[220px] sm:p-5 lg:min-h-[240px] lg:rounded-3xl lg:p-6"
              >
                <div className="absolute inset-0 -z-10">
                  <FallbackImage
                    srcs={[s.image]}
                    className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                    fallback={
                      <IconArt icon={s.icon} className="bg-ago-ink-soft text-white/20" iconClass="size-20" />
                    }
                  />
                </div>
                {/* Scrim keeps the white text readable on any photo */}
                <span
                  aria-hidden
                  className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/45 to-black/0"
                />
                <span
                  aria-hidden
                  className={cn(
                    "absolute left-3 top-3 flex size-9 items-center justify-center rounded-full sm:left-4 sm:top-4 lg:size-11",
                    s.badge
                  )}
                >
                  <s.icon className="size-[18px] lg:size-5" strokeWidth={2.2} />
                </span>
                <span className="font-display text-lg font-extrabold leading-tight sm:text-xl lg:text-2xl">
                  {s.title}
                </span>
                <span className="text-[13px] leading-snug text-white/90 sm:text-sm lg:text-[15px]">
                  {s.id === "shop" ? s.desc(shopCount) : s.desc()}
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Sponsored sits right after Services so advertisers get real visibility */}
        <SponsoredSlideshow slides={sponsoredSlides} />

        {/* Near you */}
        {nearby.length > 0 && (
          <section className="mt-8 lg:mt-14">
            <div className="flex items-end justify-between gap-3">
              <div className="min-w-0">
                <h2 className="font-display text-[22px] font-extrabold tracking-[-0.02em] lg:text-[34px]">
                  {area ? `Near you in ${area.name}` : "Popular in Accra"}
                </h2>
                <p className="text-sm text-ago-muted lg:text-[17px]">
                  Real people, real stalls, right around you.
                </p>
              </div>
              <button
                type="button"
                onClick={() => goShops()}
                className="flex h-11 shrink-0 items-center gap-1 text-sm font-bold text-ago-green hover:text-ago-green-deep lg:text-base"
              >
                See all <ArrowRight className="size-4" aria-hidden />
              </button>
            </div>
            <div className="mt-3.5 grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-4 sm:gap-y-6 lg:mt-5 lg:grid-cols-3 lg:gap-x-6 lg:gap-y-8 xl:grid-cols-4 [&>*:nth-child(n+7)]:hidden xl:[&>*:nth-child(n+7)]:block">
              {featuredShops.map((shop) => (
                <Link
                  key={shop._id}
                  to={`/detail/${shop._id}`}
                  className="group min-w-0 text-ago-ink no-underline hover:text-ago-ink"
                >
                  <div className="relative aspect-[4/3] overflow-hidden rounded-[18px] bg-ago-sand sm:aspect-[16/10] sm:rounded-[22px] lg:rounded-3xl">
                    <ShopPhoto
                      src={shop.imageUrl}
                      className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      fallback={
                        <PhotoPlaceholder
                          icon={Store}
                          hints={[shop.category, ...(shop.cuisines || []), shop.restaurantName]}
                          label={shop.restaurantName}
                        />
                      }
                    />
                    {shop.isOpen === true && (
                      <span className="absolute left-2 top-2 rounded-full bg-white px-2.5 py-1 text-xs font-bold text-ago-green-deep shadow-sm">
                        Open now
                      </span>
                    )}
                    {shop.isOpen === false && (
                      <span className="absolute left-2 top-2 rounded-full bg-ago-ink px-2.5 py-1 text-xs font-bold text-white">
                        Closed
                      </span>
                    )}
                  </div>
                  <p className="mt-2.5 line-clamp-2 font-display text-base font-extrabold leading-snug tracking-[-0.01em] sm:truncate sm:text-lg lg:text-xl">
                    {shop.restaurantName}
                  </p>
                  {shop.cuisines?.length > 0 && (
                    <p className="truncate text-[13px] text-ago-muted sm:text-sm lg:text-[15px]">
                      {shop.cuisines.slice(0, 3).join(" · ")}
                      {shop.areaName ? ` · ${shop.areaName}` : ""}
                    </p>
                  )}
                  <p className="mt-1 flex items-center gap-1.5 text-[13px] font-medium tabular-nums sm:text-sm lg:text-[15px]">
                    <Clock className="size-3.5 shrink-0 text-ago-muted sm:size-4" aria-hidden />
                    {shop.estimateDeliveryTime || 20} min · ₵
                    {formatFee(quoteDeliveryForShop(shop.areaName, area?.slug) ?? deliveryFee)} delivery
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Categories */}
        {categories.length > 0 && (
          <section className="mt-8 lg:mt-14">
            <h2 className="font-display text-[22px] font-extrabold tracking-[-0.02em] lg:text-[34px]">
              Shop by what you need
            </h2>
            <div className="-mx-4 mt-3.5 flex gap-3.5 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:-mx-6 sm:px-6 lg:mx-0 lg:mt-5 lg:grid lg:grid-cols-10 lg:gap-4 lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden">
              {categories.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => goShops(c.name)}
                  className="flex w-[76px] shrink-0 flex-col items-center gap-1.5 text-center text-[13px] font-semibold transition-transform active:scale-[0.96] lg:w-auto lg:text-[15px]"
                >
                  <span className="block size-[72px] overflow-hidden rounded-full lg:size-[84px]">
                    <FallbackImage
                      srcs={[c.image]}
                      className="size-full object-cover"
                      fallback={<PhotoPlaceholder hints={[c.name]} className="p-0" iconClass="size-1/2" />}
                    />
                  </span>
                  <span className="line-clamp-2 w-full">{c.name}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Loyalty */}
        <section className="mt-6 flex items-center gap-4 rounded-[22px] bg-ago-sun p-[18px] lg:mt-10 lg:gap-6 lg:rounded-[28px] lg:p-8">
          <div className="flex min-w-0 flex-1 flex-col items-start gap-2 lg:gap-3">
            <span className="text-xs font-bold uppercase tracking-[0.08em] text-ago-sun-deep">
              {user ? `${progress} of 5 orders` : "Small gift"}
            </span>
            <h3 className="font-display text-[22px] font-extrabold leading-[1.1] tracking-[-0.02em] lg:text-[32px]">
              {!user
                ? "Every 5th delivery is free"
                : remaining === 0
                  ? "Your next delivery is free"
                  : `${remaining} more order${remaining === 1 ? "" : "s"}, then delivery is free`}
            </h3>
            {user ? (
              <div className="flex gap-1.5" aria-hidden>
                {[0, 1, 2, 3, 4].map((i) => (
                  <span
                    key={i}
                    className={cn(
                      "h-2.5 w-7 rounded-full",
                      i < progress ? "bg-ago-ink" : "bg-ago-sun-soft"
                    )}
                  />
                ))}
              </div>
            ) : (
              <Link
                to="/login"
                className="inline-flex h-11 items-center rounded-xl bg-ago-red px-[18px] text-sm font-bold text-white no-underline transition-transform hover:bg-ago-red-deep hover:text-white active:scale-[0.96]"
              >
                Sign up free
              </Link>
            )}
          </div>
          <div className="h-[124px] w-[104px] shrink-0 overflow-hidden rounded-2xl lg:h-[190px] lg:w-[160px]">
            <FallbackImage
              srcs={[HOME_IMG.rider]}
              className="size-full object-cover"
              fallback={<IconArt icon={Bike} className="bg-ago-sun-soft text-ago-ink" />}
            />
          </div>
        </section>

        {/* Customer Reviews */}
        <section className="mt-8 lg:mt-14">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-[22px] font-extrabold tracking-[-0.02em] lg:text-[34px]">
                What people are saying
              </h2>
              {totalReviews > 0 && (
                <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-ago-muted">
                  <Star className="size-4 fill-ago-sun text-ago-sun-deep" aria-hidden />
                  <span className="text-ago-ink">{averageRating.toFixed(1)}</span>
                  <span>
                    from {totalReviews} approved review{totalReviews === 1 ? "" : "s"}
                  </span>
                </p>
              )}
            </div>
            <div className="flex items-center gap-3">
              <Link
                to="/reviews"
                className="inline-flex h-10 items-center gap-1 rounded-full border border-ago-line px-4 text-sm font-bold text-ago-ink no-underline transition-colors hover:border-ago-green hover:text-ago-green-deep"
              >
                {totalReviews > 0 ? "Read all & write a review" : "Write a review"}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
          </div>

          {approvedReviews.length > 0 ? (
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:mt-5 lg:grid-cols-3">
              {approvedReviews.map((review) => (
                <article
                  key={review._id}
                  className="flex flex-col justify-between rounded-[22px] border border-ago-line bg-white p-5"
                >
                  <div>
                    <div className="flex items-center gap-0.5" aria-label={`${review.score} out of 5 stars`}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          className={cn(
                            "size-4",
                            n <= review.score
                              ? "fill-ago-sun text-ago-sun-deep"
                              : "fill-transparent text-ago-line"
                          )}
                          strokeWidth={1.75}
                          aria-hidden
                        />
                      ))}
                    </div>
                    <p className="mt-3 line-clamp-4 text-[15px] leading-relaxed text-ago-ink">
                      “{review.comment}”
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-ago-line/70 pt-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-ago-ink">
                        {review.authorName}
                      </p>
                      <p className="truncate text-xs text-ago-muted">
                        {[review.shopName, review.serviceType, review.areaName]
                          .filter(Boolean)
                          .join(" · ") || "AgoDeliver customer"}
                      </p>
                    </div>
                    {review.verifiedOrder && (
                      <span className="shrink-0 rounded-full bg-ago-green-tint px-2.5 py-0.5 text-[11px] font-bold text-ago-green-deep">
                        Verified
                      </span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-[22px] border border-ago-line bg-ago-wash/60 p-5">
              <div>
                <p className="font-display text-lg font-extrabold text-ago-ink">
                  Tried AgoDeliver? Tell your neighbours.
                </p>
                <p className="mt-0.5 text-sm text-ago-muted">
                  Leave a quick review — once approved by our team, it will show up right here.
                </p>
              </div>
              <Link
                to="/reviews"
                className="inline-flex h-11 items-center rounded-xl bg-ago-green px-4 text-sm font-bold text-white no-underline transition-transform hover:bg-ago-green-deep hover:text-white active:scale-[0.97]"
              >
                Write the first review
              </Link>
            </div>
          )}
        </section>

        {/* Sell with us */}
        <section className="mt-8 grid items-center gap-4 rounded-3xl bg-ago-ink p-5 text-white sm:grid-cols-[1fr_auto] sm:gap-6 lg:mt-14 lg:rounded-[28px] lg:p-8">
          <div className="flex flex-col items-start gap-2.5 lg:gap-3">
            <span className="rounded-full bg-ago-sun px-3 py-1 text-xs font-bold uppercase tracking-[0.06em] text-ago-ink">
              For vendors
            </span>
            <h3 className="font-display text-2xl font-extrabold leading-[1.1] tracking-[-0.02em] lg:text-[32px]">
              Sell from your stall. <span className="text-ago-sun">No shop? No wahala.</span>
            </h3>
            <p className="max-w-[34rem] text-sm leading-relaxed lg:text-base">
              Chop bar, kiosk, table top or your own kitchen. List it free and riders come to you.
            </p>
            <Link
              to="/manage-shop"
              className="mt-1 inline-flex h-12 items-center rounded-[14px] bg-ago-red px-5 text-[15px] font-bold text-white no-underline transition-transform hover:bg-ago-red-deep hover:text-white active:scale-[0.96]"
            >
              Start selling
            </Link>
          </div>
          <div className="hidden overflow-hidden rounded-2xl sm:block sm:h-[190px] sm:w-[200px] lg:rounded-[20px]">
            <FallbackImage
              srcs={[HOME_IMG.vendor]}
              className="size-full object-cover"
              fallback={<IconArt icon={Store} className="bg-ago-ink-soft text-ago-sun" />}
            />
          </div>
        </section>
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
      <PromoPopup hold={areaModalOpen} />
    </div>
  );
}

export default Homepage;
