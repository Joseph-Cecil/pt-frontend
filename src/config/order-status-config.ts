import { OrderStatus } from "@/types";

type OrderStatusInfo = {
    label: string;
    value: OrderStatus;
    progressValue: number;
}

export const ORDER_STATUS: OrderStatusInfo[] = [
  { label: "Pending", value: "pending", progressValue: 10 },
  { label: "Placed", value: "placed", progressValue: 20 },
  { label: "Received", value: "received", progressValue: 25 },
  { label: "Preparing", value: "preparing", progressValue: 35 },
  { label: "Ready for Pickup", value: "readyForPickup", progressValue: 45 },
  { label: "Seen", value: "seen", progressValue: 50 },
  { label: "Out for Delivery", value: "outForDelivery", progressValue: 70 },
  { label: "Paid", value: "paid", progressValue: 85 },
  { label: "Delivered", value: "delivered", progressValue: 100 },
];
