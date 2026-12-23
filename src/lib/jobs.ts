import type { MyJobs } from "@/api/OrderApi";
import { Order } from "@/types";
import { getOrderGrandTotal } from "@/utils/orderTotals";
import { realPhoto } from "@/lib/photos";

export type JobKind = "Shop" | "Gas" | "Wellness" | "Request" | "MoMo" | "Bin";

export type JobSummary = {
  id: string;
  kind: JobKind;
  title: string;
  /** Second line: what was ordered, in a few words. */
  detail?: string;
  status: string;
  createdAt: string;
  amount?: number;
  image?: string;
  active: boolean;
  to: string;
};

/** Statuses after which nothing more will happen to a job, across every service. */
const FINISHED = new Set([
  "delivered",
  "completed",
  "collected",
  "cancelled",
  "canceled",
  "rejected",
  "failed",
  "expired",
]);

export const isFinished = (status?: string) => !status || FINISHED.has(status);

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

const money = (n: unknown) => (typeof n === "number" && Number.isFinite(n) ? n : undefined);

const MOMO_TYPE: Record<string, string> = {
  deposit: "Deposit",
  cashin: "Cash in",
  withdraw: "Withdrawal",
  cashout: "Cash out",
};

const shopSummary = (o: Order): JobSummary => {
  const status = o.cancellation?.cancelledAt ? "cancelled" : o.status;
  const items = o.cartItems || [];
  const count = items.reduce((n, i) => n + (Number(i.quantity) || 1), 0);
  const first = items[0]?.name;
  return {
    id: o._id,
    kind: "Shop",
    title: o.restaurant?.restaurantName || "Shop order",
    detail: first
      ? items.length > 1
        ? `${first} + ${plural(count - (Number(items[0].quantity) || 1), "more item")}`
        : `${Number(items[0].quantity) > 1 ? `${items[0].quantity} × ` : ""}${first}`
      : undefined,
    status,
    createdAt: o.createdAt,
    amount: getOrderGrandTotal(o),
    image: realPhoto(o.restaurant?.imageUrl),
    active: !isFinished(status),
    to: `/order-status/${o._id}`,
  };
};

/* eslint-disable @typescript-eslint/no-explicit-any */
const gasSummary = (o: any): JobSummary => {
  const items: any[] = o.items || [];
  const cylinders = items.reduce((n, i) => n + (Number(i.quantity) || 1), 0);
  const sizes = Array.from(new Set(items.map((i) => i.size).filter(Boolean)));
  return {
    id: o._id,
    kind: "Gas",
    title: cylinders > 0 ? `Gas refill · ${plural(cylinders, "cylinder")}` : "Gas refill",
    detail: sizes.length ? sizes.join(", ") : undefined,
    status: o.status,
    createdAt: o.createdAt,
    amount: money(o.totalAmount),
    active: !isFinished(o.status),
    to: `/order-status/${o._id}`,
  };
};

const wellnessSummary = (o: any): JobSummary => {
  const items: any[] = o.items || [];
  const first = items[0]?.productName;
  return {
    id: o._id,
    kind: "Wellness",
    title: first ? (items.length > 1 ? `${first} + ${items.length - 1} more` : first) : "Wellness order",
    detail: "Pharmacy & wellness",
    status: o.status,
    createdAt: o.createdAt,
    amount: money(o.totalAmount),
    active: !isFinished(o.status),
    to: `/order-status/${o._id}`,
  };
};

const requestSummary = (o: any): JobSummary => {
  const text = typeof o.staticOrder === "string" ? o.staticOrder.trim() : "";
  return {
    id: o._id,
    kind: "Request",
    title: text ? (text.length > 60 ? `${text.slice(0, 57)}…` : text) : "Rider errand",
    detail: "Send a rider",
    status: o.status,
    createdAt: o.createdAt,
    active: !isFinished(o.status),
    to: `/order-status/${o._id}`,
  };
};

const momoSummary = (o: any): JobSummary => {
  const type = MOMO_TYPE[o.type] || "Mobile money";
  const amount = money(o.amount);
  return {
    id: o._id,
    kind: "MoMo",
    title: amount !== undefined ? `${type} · ₵${amount.toFixed(2)}` : type,
    detail: o.network ? `${o.network} MoMo` : undefined,
    status: o.status,
    createdAt: o.createdAt,
    active: !isFinished(o.status),
    to: `/order-status/${o._id}`,
  };
};

const binSummary = (o: any): JobSummary => ({
  id: o._id,
  kind: "Bin",
  title:
    o.loadType === "full_skip"
      ? "Bin pickup · full skip"
      : `Bin pickup · ${plural(Number(o.bagCount) || 1, "bag")}`,
  detail: "Waste collection",
  status: o.status,
  createdAt: o.createdAt,
  amount: money(o.feeGhs),
  active: !isFinished(o.status),
  to: `/order-status/${o._id}`,
});
/* eslint-enable @typescript-eslint/no-explicit-any */

const LIVE_HEADLINE: Record<string, string> = {
  pending: "Order sent",
  placed: "Order placed",
  received: "Shop has your order",
  seen: "Shop has your order",
  preparing: "Being prepared",
  packaging: "Being packed",
  readyForPickup: "Ready for the rider",
  processing: "Being processed",
  assigned: "Rider assigned",
  inProgress: "Rider on the job",
  in_progress: "Rider on the job",
  outForDelivery: "On the way to you",
  enroute: "On the way to you",
  dispatched: "On the way to you",
  paid: "On the way to you",
};

/** Short, friendly line for where a live job is right now. */
export const liveHeadline = (status: string) => LIVE_HEADLINE[status] || "In progress";

const newestFirst = (a: JobSummary, b: JobSummary) =>
  new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();

/** Every job the customer has, newest first, as rows a person can read. */
export function summariseJobs(jobs?: MyJobs): JobSummary[] {
  if (!jobs) return [];
  return [
    ...(jobs.shopOrders || []).map(shopSummary),
    ...(jobs.gasOrders || []).map(gasSummary),
    ...(jobs.wellnessOrders || []).map(wellnessSummary),
    ...(jobs.staticOrders || []).map(requestSummary),
    ...(jobs.mobileMoney || []).map(momoSummary),
    ...(jobs.binRequests || []).map(binSummary),
  ].sort(newestFirst);
}
