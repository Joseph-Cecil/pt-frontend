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

/**
 * Options for a query that polls while the app is on screen.
 *
 * - The interval pauses whenever the page is hidden (react-query checks its
 *   focus manager, which follows `visibilitychange`, before every tick).
 * - Coming back to the foreground refetches at once if the data is older
 *   than one interval, instead of waiting out the next tick.
 *
 * Spread it into the query options: `useQuery(key, fn, { ...liveQuery(15_000) })`.
 */
export const liveQuery = (ms: number) => ({
  refetchInterval: ms,
  refetchIntervalInBackground: false,
  // Typed structurally so it fits every query's generic Query<…> signature.
  refetchOnWindowFocus: (query: { state: { dataUpdatedAt: number } }) =>
    Date.now() - query.state.dataUpdatedAt >= ms,
});
