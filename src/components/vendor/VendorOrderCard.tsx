import { isAwaitingShop } from "@/lib/orderStage";
import { useState } from "react";
import { Order } from "@/types";
import { getOrderGrandTotal } from "@/utils/orderTotals";
import {
  useUpdateMyRestaurantOrder,
  useRejectRestaurantOrder,
  useConfirmCustomItemPrices,
} from "@/api/MyRestaurantApi";

type Props = { order: Order };

const VendorOrderCard = ({ order }: Props) => {
  const { updateRestaurantStatus, isLoading } = useUpdateMyRestaurantOrder();
  const { rejectOrder, isLoading: rejecting } = useRejectRestaurantOrder();
  const { confirmPrices, isLoading: confirming } = useConfirmCustomItemPrices();
  const [reason, setReason] = useState("");
  const [showReject, setShowReject] = useState(false);

  const rejected = Boolean(order.rejection?.rejectedAt);
  const incoming = isAwaitingShop(order) && !rejected;
  const customItems = (order.cartItems || []).filter((i: any) => i.isCustom);
  const awaiting = Boolean((order as any).awaitingPriceConfirmation) && customItems.length > 0;
  const channel = order.channel === "whatsapp" ? "WhatsApp" : "App";
  const code = String(order._id).slice(-6).toUpperCase();

  const printTicket = () => {
    const w = window.open("", "_blank", "width=420,height=640");
    if (!w) return;
    const lines = (order.cartItems || [])
      .map((i) => `${i.quantity}× ${i.name}`)
      .join("<br/>");
    w.document.write(
      `<html><head><title>Ticket ${code}</title></head><body style="font-family:Georgia,serif;padding:16px">
      <h1>Ago · ${code}</h1>
      <p>${channel} · ${new Date(order.createdAt).toLocaleString()}</p>
      <p>${order.deliveryDetails?.name} · ${order.deliveryDetails?.phoneNumber}</p>
      <p>${order.deliveryDetails?.houseNumber} ${order.deliveryDetails?.streetName}, ${order.deliveryDetails?.areaName}</p>
      <hr/>${lines}<hr/>
      <p><strong>₵${getOrderGrandTotal(order).toFixed(2)}</strong></p>
      </body></html>`
    );
    w.document.close();
    w.print();
  };

  return (
    <article className="border-b border-ago-line py-5 text-ago-ink">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-heading text-xl font-semibold">#{code}</h3>
        <span className="text-xs uppercase tracking-wide text-ago-green-deep">{channel}</span>
      </div>
      <p className="mt-1 text-sm text-ago-ink/70">
        {order.deliveryDetails?.name} · {order.status}
        {rejected ? ` · rejected` : ""}
      </p>
      <ul className="mt-3 space-y-1 text-sm">
        {(order.cartItems || []).map((i) => (
          <li key={i.menuItemId} className="flex justify-between gap-4">
            <span>
              {i.quantity}× {i.name}
            </span>
            <span className="tabular-nums">₵{(Number(i.price) * Number(i.quantity)).toFixed(2)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-right font-heading text-lg tabular-nums">
        ₵{getOrderGrandTotal(order).toFixed(2)}
      </p>

      {awaiting && (
        <button
          type="button"
          disabled={confirming}
          className="mt-3 w-full border border-ago-green py-2 font-heading text-ago-green-deep"
          onClick={() =>
            void confirmPrices({
              orderId: order._id,
              prices: customItems.map((i: any) => ({
                menuItemId: i.menuItemId,
                price: Number(i.price),
              })),
            })
          }
        >
          Confirm custom prices as listed
        </button>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        {incoming && (
          <>
            <button
              type="button"
              disabled={isLoading}
              className="border border-ago-green px-4 py-2 font-heading text-sm text-ago-green-deep"
              onClick={() =>
                void updateRestaurantStatus({ orderId: order._id, status: "received" })
              }
            >
              Accept
            </button>
            <button
              type="button"
              className="border border-ago-line px-4 py-2 font-heading text-sm"
              onClick={() => setShowReject((v) => !v)}
            >
              Reject
            </button>
          </>
        )}
        {order.status === "received" && (
          <button
            type="button"
            disabled={isLoading}
            className="border border-ago-green px-4 py-2 font-heading text-sm text-ago-green-deep"
            onClick={() =>
              void updateRestaurantStatus({ orderId: order._id, status: "preparing" })
            }
          >
            Preparing
          </button>
        )}
        {order.status === "preparing" && (
          <button
            type="button"
            disabled={isLoading || awaiting}
            className="border border-ago-green px-4 py-2 font-heading text-sm text-ago-green-deep"
            onClick={() =>
              void updateRestaurantStatus({ orderId: order._id, status: "readyForPickup" })
            }
          >
            Ready for rider
          </button>
        )}
        <button
          type="button"
          className="border border-ago-line px-4 py-2 font-heading text-sm"
          onClick={printTicket}
        >
          Print ticket
        </button>
      </div>

      {showReject && incoming && (
        <div className="mt-3 space-y-2 border border-ago-line bg-white p-3">
          <input
            className="w-full border border-ago-line px-3 py-2 text-sm"
            placeholder="Reason (sold out, closing early…)"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
          <button
            type="button"
            disabled={rejecting || reason.trim().length < 2}
            className="w-full border border-ago-ink py-2 font-heading text-sm"
            onClick={() =>
              void rejectOrder({ orderId: order._id, reason: reason.trim() }).then(() => {
                setShowReject(false);
                setReason("");
              })
            }
          >
            Confirm reject
          </button>
        </div>
      )}
    </article>
  );
};

export default VendorOrderCard;
