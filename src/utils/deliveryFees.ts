/**
 * Customer-facing delivery fee helpers.
 * Same-area + cross-area matrix load from /api/config/delivery.
 */

export const BASE_DELIVERY_FEE_GHS_FALLBACK = 8;

let runtimeBaseFeeGhs = BASE_DELIVERY_FEE_GHS_FALLBACK;
let runtimeCrossArea: Record<string, number> = {};
let runtimeAreas: Array<{ slug: string; name: string }> = [];

/** @deprecated Prefer getBaseDeliveryFeeGhs() */
export let BASE_DELIVERY_FEE_GHS = runtimeBaseFeeGhs;

export const FEE_MIN_GHS = 1;
export const FEE_MAX_GHS = 30;

export const DELIVERY_FEE_PALAS_TOWN = BASE_DELIVERY_FEE_GHS;
export const DELIVERY_FEE_DEFAULT = BASE_DELIVERY_FEE_GHS;

export const getBaseDeliveryFeeGhs = (): number => runtimeBaseFeeGhs;

export const setBaseDeliveryFeeGhs = (fee: number) => {
  if (!Number.isFinite(fee) || fee < 0) return;
  runtimeBaseFeeGhs = fee;
  BASE_DELIVERY_FEE_GHS = fee;
};

export const setCrossAreaFeesGhs = (fees: Record<string, number>) => {
  runtimeCrossArea = { ...fees };
};

export const setLaunchAreas = (areas: Array<{ slug: string; name: string }>) => {
  runtimeAreas = areas.slice();
};

export const getLaunchAreas = () => runtimeAreas;

export const crossAreaFeeKey = (fromSlug: string, toSlug: string) =>
  `${fromSlug}:${toSlug}`;

/** Map area display name → slug using loaded launch areas. */
export const slugFromAreaName = (name?: string | null): string | null => {
  if (!name) return null;
  const n = name.trim().toLowerCase();
  const hit = runtimeAreas.find(
    (a) => a.name.toLowerCase() === n || a.slug === n || a.slug.replace(/-/g, " ") === n
  );
  return hit?.slug || null;
};

export const quoteFeeBySlug = (
  sellerSlug?: string | null,
  deliverToSlug?: string | null
): number | null => {
  if (!sellerSlug || !deliverToSlug) return null;
  if (sellerSlug === deliverToSlug) return getBaseDeliveryFeeGhs();
  const fee = runtimeCrossArea[crossAreaFeeKey(sellerSlug, deliverToSlug)];
  if (typeof fee !== "number" || !Number.isFinite(fee)) return null;
  if (fee < FEE_MIN_GHS || fee > FEE_MAX_GHS) return null;
  return fee;
};

/** Quote using shop area name/slug and customer deliver-to slug. */
export const quoteDeliveryForShop = (
  shopAreaNameOrSlug?: string | null,
  deliverToSlug?: string | null
): number | null => {
  if (!deliverToSlug || deliverToSlug === "all") return getBaseDeliveryFeeGhs();
  const seller =
    slugFromAreaName(shopAreaNameOrSlug) ||
    (shopAreaNameOrSlug?.includes("-") ? shopAreaNameOrSlug : null);
  if (!seller) return getBaseDeliveryFeeGhs();
  return quoteFeeBySlug(seller, deliverToSlug) ?? getBaseDeliveryFeeGhs();
};

export const calculateDeliveryFee = (_areaName?: string): number => {
  return getBaseDeliveryFeeGhs();
};

export const getDeliveryFeeInfo = (_areaName?: string): string => {
  return `Delivery from ₵${getBaseDeliveryFeeGhs().toFixed(2)}`;
};
