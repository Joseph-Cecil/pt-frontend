import { Order } from "@/types";
import { Calendar, Check, Clock, Copy, MapPin, Phone, User } from "lucide-react";
import { useState } from "react";
import { getOrderDeliveryFee, getOrderGrandTotal } from "@/utils/orderTotals";
import { formatAddress } from "@/lib/utils";

type Props = {
  order: Order;
};

const card = "rounded-[22px] border border-ago-line bg-white p-5 lg:p-6";

/** Items, delivery details and payment for one shop order. */
const OrderStatusDetail = ({ order }: Props) => {
  const [copied, setCopied] = useState(false);

  const formatCurrency = (amount: number) => amount.toFixed(2);

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  const copyOrderId = () => {
    navigator.clipboard.writeText(order._id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const subtotal = order.cartItems.reduce(
    (sum, item) => sum + Number(item.price) * Number(item.quantity),
    0
  );
  // Read the fee from the order rather than deriving it: totalAmount is the
  // items subtotal, so subtracting one from the other always gave zero.
  const deliveryFee = getOrderDeliveryFee(order);
  const grandTotal = getOrderGrandTotal(order);

  return (
    <div className="grid gap-4 font-friendly text-ago-ink lg:grid-cols-[1fr_360px] lg:gap-6">
      <div className="space-y-4">
        {/* Items */}
        <section className={card}>
          <h2 className="font-display text-xl font-extrabold tracking-[-0.02em] lg:text-[22px]">
            Your order
          </h2>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ago-muted">
            <button
              type="button"
              onClick={copyOrderId}
              className="inline-flex h-11 items-center gap-1.5 font-bold text-ago-green hover:text-ago-green-deep"
              aria-label="Copy order ID"
            >
              #{order._id.substring(order._id.length - 8).toUpperCase()}
              {copied ? (
                <Check className="size-4" aria-hidden />
              ) : (
                <Copy className="size-3.5" aria-hidden />
              )}
              <span aria-live="polite" className="font-medium">
                {copied ? "Copied" : ""}
              </span>
            </button>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="size-4" aria-hidden />
              {formatDate(order.createdAt)}
            </span>
          </div>
          <ul className="mt-2 divide-y divide-ago-line">
            {order.cartItems.map((item, index) => (
              <li key={index} className="flex items-center justify-between gap-3 py-3">
                <span className="flex min-w-0 items-center gap-2.5">
                  <span className="flex h-7 min-w-8 shrink-0 items-center justify-center rounded-full bg-ago-green-tint px-2 text-sm font-bold tabular-nums text-ago-green-deep">
                    {item.quantity}×
                  </span>
                  <span className="font-medium">{item.name}</span>
                </span>
                {item.price && (
                  <span className="shrink-0 tabular-nums">
                    ₵{formatCurrency(Number(item.price) * Number(item.quantity))}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>

        {/* Delivery */}
        {order.deliveryDetails && (
          <section className={card}>
            <h2 className="font-display text-xl font-extrabold tracking-[-0.02em] lg:text-[22px]">
              Delivering to
            </h2>
            <ul className="mt-4 space-y-3 text-[15px]">
              <li className="flex items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-ago-sand">
                  <User className="size-4" aria-hidden />
                </span>
                {order.deliveryDetails.name}
              </li>
              <li className="flex items-center gap-3 tabular-nums">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-ago-sand">
                  <Phone className="size-4" aria-hidden />
                </span>
                {order.deliveryDetails.phoneNumber}
              </li>
              <li className="flex items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-ago-green-tint text-ago-green-deep">
                  <MapPin className="size-4" aria-hidden />
                </span>
                {formatAddress(order.deliveryDetails)}
              </li>
            </ul>
          </section>
        )}
      </div>

      {/* Payment */}
      <section className="h-fit rounded-[22px] bg-ago-sand p-5 lg:sticky lg:top-24 lg:p-6">
        <h2 className="font-display text-xl font-extrabold tracking-[-0.02em] lg:text-[22px]">
          Payment
        </h2>
        <dl className="mt-4 space-y-2.5 text-[15px]">
          <div className="flex justify-between tabular-nums">
            <dt>Items</dt>
            <dd>₵{formatCurrency(subtotal)}</dd>
          </div>
          {deliveryFee > 0 && (
            <div className="flex justify-between tabular-nums">
              <dt>Delivery</dt>
              <dd>₵{formatCurrency(deliveryFee)}</dd>
            </div>
          )}
          <div className="flex items-baseline justify-between border-t border-ago-ink/10 pt-3">
            <dt className="font-bold">Total</dt>
            <dd className="font-display text-[28px] font-extrabold tabular-nums">
              ₵{formatCurrency(grandTotal)}
            </dd>
          </div>
        </dl>
        <p className="mt-4">
          {order.paidAmount ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-ago-green px-3 py-1.5 text-sm font-bold text-white">
              <Check className="size-4" aria-hidden />
              Paid ₵{formatCurrency(order.paidAmount)}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-ago-sun px-3 py-1.5 text-sm font-bold text-ago-ink">
              <Clock className="size-4" aria-hidden />
              Payment pending
            </span>
          )}
        </p>
      </section>
    </div>
  );
};

export default OrderStatusDetail;
