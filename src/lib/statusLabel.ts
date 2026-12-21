import { ORDER_STATUS } from "@/config/order-status-config";

/** Human label for any job status: shop statuses from config, others title-cased. */
export const statusLabel = (status: string) =>
  ORDER_STATUS.find((s) => s.value === status)?.label ||
  status
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/^\w/, (c) => c.toUpperCase());
