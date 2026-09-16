import { Order } from "@/types";
import { ORDER_STATUS } from "@/config/order-status-config";
import { Clock, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  order: Order;
};

const STEPS = [
  { id: "placed", label: "Placed", match: ["pending", "placed", "received"] },
  { id: "preparing", label: "Preparing", match: ["preparing", "seen"] },
  { id: "ready", label: "Ready", match: ["readyForPickup"] },
  { id: "delivering", label: "On the way", match: ["outForDelivery", "inProgress", "paid"] },
  { id: "delivered", label: "Delivered", match: ["delivered"] },
];

const OrderStatusHeader = ({ order }: Props) => {
  const getExpectedDelivery = () => {
    const created = new Date(order.createdAt);
    created.setMinutes(created.getMinutes() + (order.restaurant?.estimateDeliveryTime || 30));
    const hours = created.getHours();
    const minutes = created.getMinutes();
    const paddedMinutes = minutes < 10 ? `0${minutes}` : minutes;
    return `${hours}:${paddedMinutes}`;
  };

  const statusInfo = ORDER_STATUS.find((o) => o.value === order.status) || ORDER_STATUS[0];
  const currentStep = Math.max(
    0,
    STEPS.findIndex((step) => step.match.includes(order.status))
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="kicker">Order status</p>
          <h2 className="font-heading text-xl font-semibold">{statusInfo.label}</h2>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Clock className="size-4 text-gold" aria-hidden />
          <span>
            Expected by <span className="tabular-nums">{getExpectedDelivery()}</span>
          </span>
        </div>
      </div>

      <ol className="grid grid-cols-5 gap-1">
        {STEPS.map((step, index) => {
          const done = index <= currentStep;
          const current = index === currentStep;
          return (
            <li key={step.id} className="text-center">
              <div
                className={cn(
                  "mx-auto flex size-8 items-center justify-center rounded-[4px] border font-heading text-sm tabular-nums",
                  current
                    ? "border-gold text-gold-deep"
                    : done
                      ? "border-ink/30 text-ink"
                      : "border-divider text-ink/35"
                )}
              >
                {String(index + 1).padStart(2, "0")}
              </div>
              <span
                className={cn(
                  "mt-1 hidden text-[11px] sm:block",
                  current ? "text-gold-deep" : "text-ink/55"
                )}
              >
                {step.label}
              </span>
            </li>
          );
        })}
      </ol>

      {order.deliveryDetails && (
        <div className="flex items-start gap-2 text-sm">
          <MapPin className="mt-0.5 size-4 text-gold" aria-hidden />
          <div>
            <div className="font-medium">Delivery address</div>
            <div className="text-ink/65">
              {order.deliveryDetails.streetName}, {order.deliveryDetails.areaName}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderStatusHeader;
