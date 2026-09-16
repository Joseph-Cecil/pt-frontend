/**
 * Live polling cadence for react-query.
 * Phase 14: stop the global 5s hammer — back off when the tab is hidden.
 */
export const LIVE_POLL_MS = {
  orders: 15_000,
  jobs: 20_000,
  vendorOrders: 15_000,
  rider: 12_000,
  handler: 20_000,
} as const;

/** Returns false when the document is hidden so polls pause. */
export const livePollInterval = (ms: number): number | false => {
  if (typeof document !== "undefined" && document.hidden) {
    return false;
  }
  return ms;
};
