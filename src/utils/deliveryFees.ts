/**
 * Customer-facing delivery fee helpers.
 * Base fee is loaded from admin Settings (`defaultDeliveryFee`) via /api/config/delivery.
 * Keep in lockstep with `pt-backend/src/utils/deliveryFees.ts`.
 */

/** Fallback until /api/config/delivery loads (matches historical default). */
export const BASE_DELIVERY_FEE_GHS_FALLBACK = 8;

let runtimeBaseFeeGhs = BASE_DELIVERY_FEE_GHS_FALLBACK;

/** @deprecated Prefer getBaseDeliveryFeeGhs() — this is the last synced value. */
export let BASE_DELIVERY_FEE_GHS = runtimeBaseFeeGhs;

export const FEE_MIN_GHS = 1;
export const FEE_MAX_GHS = 30;

/** @deprecated Use getBaseDeliveryFeeGhs. */
export const DELIVERY_FEE_PALAS_TOWN = BASE_DELIVERY_FEE_GHS;
/** @deprecated Use getBaseDeliveryFeeGhs. */
export const DELIVERY_FEE_DEFAULT = BASE_DELIVERY_FEE_GHS;

export const getBaseDeliveryFeeGhs = (): number => runtimeBaseFeeGhs;

export const setBaseDeliveryFeeGhs = (fee: number) => {
  if (!Number.isFinite(fee) || fee < 0) return;
  runtimeBaseFeeGhs = fee;
  BASE_DELIVERY_FEE_GHS = fee;
};

const FEE_MATRIX_GHS: Record<string, Record<string, number>> = {
  "palas-town": { "palas-town": 8, tesano: 15, abeka: 15, achimota: 22, "pig-farm": 15 },
  tesano: { "palas-town": 15, tesano: 8, abeka: 15, achimota: 22, "pig-farm": 22 },
  abeka: { "palas-town": 15, tesano: 15, abeka: 8, achimota: 15, "pig-farm": 15 },
  achimota: { "palas-town": 22, tesano: 22, abeka: 15, achimota: 8, "pig-farm": 22 },
  "pig-farm": { "palas-town": 15, tesano: 22, abeka: 15, achimota: 22, "pig-farm": 8 },
};

export const quoteFeeBySlug = (sellerSlug?: string, deliverToSlug?: string): number | null => {
  if (!sellerSlug || !deliverToSlug) return null;
  if (sellerSlug === deliverToSlug) return getBaseDeliveryFeeGhs();
  const fee = FEE_MATRIX_GHS[sellerSlug]?.[deliverToSlug];
  if (typeof fee !== "number") return null;
  if (fee < FEE_MIN_GHS || fee > FEE_MAX_GHS) return null;
  return fee;
};

export const calculateDeliveryFee = (_areaName?: string): number => {
  return getBaseDeliveryFeeGhs();
};

export const getDeliveryFeeInfo = (_areaName?: string): string => {
  return `Delivery from ₵${getBaseDeliveryFeeGhs().toFixed(2)}`;
};
