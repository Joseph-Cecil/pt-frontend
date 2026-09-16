/**
 * Order total helpers.
 *
 * `order.totalAmount` is the items subtotal only — it does NOT include the
 * delivery or service fee. The figure the customer is quoted at checkout, is
 * billed for, and that the rider collects is `grandTotal`.
 *
 * Orders created before `grandTotal` existed are reconstructed from their parts,
 * so these helpers are safe to use against historical data.
 */

export const getOrderSubtotal = (order: any): number =>
  Number(order?.totalAmount ?? 0);

export const getOrderDeliveryFee = (order: any): number =>
  Number(order?.deliveryFee ?? 0);

export const getOrderServiceFee = (order: any): number =>
  Number(order?.serviceFee ?? 0);

/** What the customer owes: subtotal + delivery fee + service fee. */
export const getOrderGrandTotal = (order: any): number => {
  if (typeof order?.grandTotal === "number" && order.grandTotal > 0) {
    return order.grandTotal;
  }
  return (
    getOrderSubtotal(order) + getOrderDeliveryFee(order) + getOrderServiceFee(order)
  );
};

/** Amount still outstanding on an order. Never negative. */
export const getOrderBalanceDue = (order: any): number =>
  Math.max(0, getOrderGrandTotal(order) - Number(order?.paidAmount ?? 0));
