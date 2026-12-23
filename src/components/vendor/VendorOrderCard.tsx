import { useState } from "react";
import { Order } from "@/types";
import { getOrderGrandTotal } from "@/utils/orderTotals";
import {
  useUpdateMyRestaurantOrder,
  useRejectRestaurantOrder,
  useConfirmCustomItemPrices,
} from "@/api/MyRestaurantApi";
import { isAwaitingShop } from "@/lib/orderStage";
import { cn } from "@/lib/utils";
import { StatusBadge } from "@/components/staff/StaffUi";
import { staffBtn, staffCard, staffField, staffInput } from "@/components/staff/staffStyles";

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
    <article className={cn(staffCard, incoming && "border-2 border-ago-green")}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display text-xl font-extrabold tracking-[-0.02em]">#{code}</h3>
        <div className="flex flex-wrap gap-1.5">
          <StatusBadge tone={rejected ? "off" : incoming ? "warn" : "on"} className="capitalize">
            {rejected ? "Rejected" : incoming ? "New" : order.status === "readyForPickup" ? "Ready" : order.status}
          </StatusBadge>
          <StatusBadge tone="neutral">{channel}</StatusBadge>
        </div>
      </div>
      <p className="mt-1 text-[15px] text-ago-muted">
        {order.deliveryDetails?.name} · {new Date(order.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
      </p>
      <ul className="mt-3 space-y-1.5 text-[15px]">
        {(order.cartItems || []).map((i) => (
          <li key={i.menuItemId} className="flex justify-between gap-4">
            <span>
              <strong>{i.quantity}×</strong> {i.name}
            </span>
            <span className="tabular-nums">₵{(Number(i.price) * Number(i.quantity)).toFixed(2)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 flex items-baseline justify-between border-t border-ago-line pt-3">
        <span className="text-sm font-bold text-ago-muted">Total</span>
        <span className="font-display text-2xl font-extrabold tabular-nums">₵{getOrderGrandTotal(order).toFixed(2)}</span>
      </p>

      {awaiting && (
        <button
          type="button"
          disabled={confirming}
          className={cn(staffBtn.outline, "mt-3 w-full")}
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
          {confirming ? "Confirming…" : "Confirm custom prices as listed"}
        </button>
      )}

      <div className="mt-4 grid gap-2">
        {incoming && (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={isLoading}
              className={cn(staffBtn.primary, "min-h-14 text-base")}
              onClick={() => void updateRestaurantStatus({ orderId: order._id, status: "received" })}
            >
              {isLoading ? "Accepting…" : "Accept"}
            </button>
            <button
              type="button"
              aria-expanded={showReject}
              className={cn(staffBtn.danger, "min-h-14 text-base")}
              onClick={() => setShowReject((v) => !v)}
            >
              Reject
            </button>
          </div>
        )}
        {order.status === "received" && (
          <button
            type="button"
            disabled={isLoading}
            className={cn(staffBtn.primary, "min-h-14 w-full text-base")}
            onClick={() => void updateRestaurantStatus({ orderId: order._id, status: "preparing" })}
          >
            Start preparing
          </button>
        )}
        {order.status === "preparing" && (
          <button
            type="button"
            disabled={isLoading || awaiting}
            className={cn(staffBtn.primary, "min-h-14 w-full text-base")}
            onClick={() => void updateRestaurantStatus({ orderId: order._id, status: "readyForPickup" })}
          >
            Ready for rider
          </button>
        )}
        <button type="button" className={cn(staffBtn.secondary, "w-full")} onClick={printTicket}>
          Print ticket
        </button>
      </div>

      {showReject && incoming && (
        <div className="mt-3 space-y-3 rounded-2xl bg-ago-red-tint p-3">
          <label className={staffField}>
            Why are you rejecting it?
            <input
              className={staffInput}
              placeholder="Sold out, closing early…"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </label>
          <button
            type="button"
            disabled={rejecting || reason.trim().length < 2}
            className={cn(staffBtn.dangerSolid, "w-full")}
            onClick={() =>
              void rejectOrder({ orderId: order._id, reason: reason.trim() }).then(() => {
                setShowReject(false);
                setReason("");
              })
            }
          >
            {rejecting ? "Rejecting…" : "Confirm reject"}
          </button>
        </div>
      )}
    </article>
  );
};

export default VendorOrderCard;
