import { Order } from "@/types";
import { Bike, Check, ChefHat, Clock, Package, Store, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import FallbackImage from "@/components/FallbackImage";
import { realPhoto } from "@/lib/photos";
import { statusLabel } from "@/lib/statusLabel";

type Props = {
  order: Order;
};

const STEPS: { id: string; label: string; match: string[]; icon: LucideIcon }[] = [
  { id: "placed", label: "Placed", match: ["pending", "placed", "received"], icon: Store },
  { id: "preparing", label: "Preparing", match: ["preparing", "seen"], icon: ChefHat },
  { id: "ready", label: "Ready", match: ["readyForPickup"], icon: Package },
  { id: "delivering", label: "On the way", match: ["outForDelivery", "inProgress", "paid"], icon: Bike },
  { id: "delivered", label: "Delivered", match: ["delivered"], icon: Check },
];

/** Green hero for a shop order: status, ETA and a 5-step tracker. */
const OrderStatusHeader = ({ order }: Props) => {
  const getExpectedDelivery = () => {
    const created = new Date(order.createdAt);
    created.setMinutes(created.getMinutes() + (order.restaurant?.estimateDeliveryTime || 30));
    const hours = created.getHours();
    const minutes = created.getMinutes();
    const paddedMinutes = minutes < 10 ? `0${minutes}` : minutes;
    return `${hours}:${paddedMinutes}`;
  };

  const cancelled = Boolean(order.cancellation?.cancelledAt);
  const delivered = order.status === "delivered";
  const currentStep = Math.max(
    0,
    STEPS.findIndex((step) => step.match.includes(order.status))
  );
  const StepIcon = STEPS[currentStep].icon;

  return (
    <section className="rounded-[28px] bg-ago-green p-5 text-white sm:p-8 lg:rounded-[32px] lg:p-10">
      <div className="flex items-center gap-3">
        <div className="size-12 shrink-0 overflow-hidden rounded-2xl sm:size-14">
          <FallbackImage
            srcs={[realPhoto(order.restaurant?.imageUrl)]}
            className="size-full object-cover"
            fallback={
              <div className="flex size-full items-center justify-center bg-ago-green-soft">
                <Store className="size-6" strokeWidth={1.75} aria-hidden />
              </div>
            }
          />
        </div>
        <div className="min-w-0">
          <p className="truncate font-bold">{order.restaurant?.restaurantName || "Shop order"}</p>
          <p className="text-sm tabular-nums text-white/80">
            Order #{String(order._id).slice(-8).toUpperCase()}
          </p>
        </div>
      </div>

      <div className="mt-6 flex items-center gap-4">
        <span
          className={cn(
            "flex size-16 shrink-0 items-center justify-center rounded-full sm:size-20",
            cancelled ? "bg-ago-ink text-white" : "bg-ago-sun text-ago-ink"
          )}
        >
          <StepIcon className="size-8 sm:size-10" strokeWidth={2} aria-hidden />
        </span>
        <div className="min-w-0">
          <h1 className="font-display text-[34px] font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-5xl">
            {cancelled ? "Cancelled" : statusLabel(order.status)}
          </h1>
          {!cancelled && !delivered && (
            <p className="mt-1 flex items-center gap-1.5 text-[15px] sm:text-base">
              <Clock className="size-4 text-ago-sun" aria-hidden />
              Expected by{" "}
              <span className="font-bold tabular-nums text-ago-sun">{getExpectedDelivery()}</span>
            </p>
          )}
          {delivered && <p className="mt-1 text-[15px] sm:text-base">Enjoy! We brought am.</p>}
        </div>
      </div>

      {!cancelled && (
        <ol className="mt-7 grid grid-cols-5 gap-1.5" aria-label="Order progress">
          {STEPS.map((step, index) => {
            const done = index <= currentStep;
            const current = index === currentStep;
            return (
              <li key={step.id} aria-current={current ? "step" : undefined}>
                <span
                  className={cn(
                    "block h-2 rounded-full transition-colors",
                    done ? "bg-ago-sun" : "bg-white/25"
                  )}
                />
                <span
                  className={cn(
                    "mt-2 block text-[11px] leading-tight sm:text-xs",
                    current ? "font-bold text-white" : done ? "text-white/90" : "text-white/65"
                  )}
                >
                  {step.label}
                </span>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
};

export default OrderStatusHeader;
