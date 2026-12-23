const FIRST_STATUSES = ["pending", "placed"];

/**
 * True while the shop has not accepted, so it can still accept or reject and
 * the customer can still cancel. A rider can mark an order "seen" before the
 * shop has looked at it. Mirrors isAwaitingShop in the backend.
 */
export const isAwaitingShop = (order: {
  status?: string;
  acceptedAt?: unknown;
  statusHistory?: Array<{ status?: string }>;
}): boolean => {
  const status = order.status || "pending";
  if (FIRST_STATUSES.includes(status)) return true;
  if (status !== "seen" || order.acceptedAt) return false;
  return !(order.statusHistory || []).some((h) => h.status === "received");
};
