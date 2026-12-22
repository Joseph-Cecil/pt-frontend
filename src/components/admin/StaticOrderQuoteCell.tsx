import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useQuoteStaticOrder } from "@/api/StaticOrderApi";
import { useDeliveryConfig } from "@/api/DeliveryConfigApi";

const StaticOrderQuoteCell = ({ order }: { order: any }) => {
  const { quoteStaticOrder, isLoading } = useQuoteStaticOrder();
  const { data: fees } = useDeliveryConfig();
  const defaultShop = fees?.staticShoppingFeeGhs ?? 10;
  const defaultDel = fees?.staticDeliveryFeeGhs ?? 8;

  const [goods, setGoods] = useState(String(order.quote?.goodsEstimateGhs ?? ""));
  const [shopping, setShopping] = useState(
    String(order.quote?.shoppingFeeGhs ?? defaultShop)
  );
  const [delivery, setDelivery] = useState(
    String(order.quote?.deliveryFeeGhs ?? defaultDel)
  );

  useEffect(() => {
    if (order.quote?.shoppingFeeGhs == null) setShopping(String(defaultShop));
    if (order.quote?.deliveryFeeGhs == null) setDelivery(String(defaultDel));
  }, [defaultShop, defaultDel, order.quote?.shoppingFeeGhs, order.quote?.deliveryFeeGhs]);

  const goodsN = Number(goods);
  const shopN = Number(shopping);
  const delN = Number(delivery);
  const total =
    [goodsN, shopN, delN].every((n) => Number.isFinite(n))
      ? goodsN + shopN + delN
      : null;

  const send = async () => {
    if (![goodsN, shopN, delN].every((n) => Number.isFinite(n) && n >= 0) || goodsN <= 0) {
      toast.error("Enter goods estimate and fees (₵)");
      return;
    }
    try {
      await quoteStaticOrder({
        orderId: order._id,
        goodsEstimateGhs: goodsN,
        shoppingFeeGhs: shopN,
        deliveryFeeGhs: delN,
      });
      toast.success("Quote sent to customer");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Quote failed");
    }
  };

  const quoted = order.quote?.status === "sent" || order.quote?.status === "accepted";

  return (
    <div className="space-y-3 rounded-[4px] border border-ago-line bg-white p-3 text-sm">
      {order.quote?.status && (
        <p className="text-xs capitalize text-ago-green-deep">
          Quote {order.quote.status}
          {order.quote.totalGhs != null
            ? ` · ₵${Number(order.quote.totalGhs).toFixed(2)}`
            : ""}
        </p>
      )}

      <label className="block">
        <span className="text-xs uppercase tracking-wide text-ago-ink/55">
          Goods estimate (₵)
        </span>
        <input
          type="number"
          min={0}
          inputMode="decimal"
          className="mt-1 h-10 w-full rounded-[4px] border border-ago-line px-3 tabular-nums"
          placeholder="e.g. 40"
          value={goods}
          onChange={(e) => setGoods(e.target.value)}
        />
        <span className="mt-0.5 block text-xs text-ago-ink/50">
          What you expect the items to cost at the shop
        </span>
      </label>

      <div className="grid grid-cols-2 gap-2">
        <label className="block">
          <span className="text-xs uppercase tracking-wide text-ago-ink/55">
            Shopping fee (₵)
          </span>
          <input
            type="number"
            min={0}
            inputMode="decimal"
            className="mt-1 h-10 w-full rounded-[4px] border border-ago-line px-3 tabular-nums"
            value={shopping}
            onChange={(e) => setShopping(e.target.value)}
          />
          <span className="mt-0.5 block text-xs text-ago-ink/50">Rider shopping fee</span>
        </label>
        <label className="block">
          <span className="text-xs uppercase tracking-wide text-ago-ink/55">
            Delivery fee (₵)
          </span>
          <input
            type="number"
            min={0}
            inputMode="decimal"
            className="mt-1 h-10 w-full rounded-[4px] border border-ago-line px-3 tabular-nums"
            value={delivery}
            onChange={(e) => setDelivery(e.target.value)}
          />
          <span className="mt-0.5 block text-xs text-ago-ink/50">Drop-off fee</span>
        </label>
      </div>

      {total != null && (
        <p className="text-sm tabular-nums text-ago-ink/80">
          Customer total ≈ <strong>₵{total.toFixed(2)}</strong>
          <span className="text-ago-ink/50"> (goods + shopping + delivery)</span>
        </p>
      )}

      <button
        type="button"
        disabled={isLoading}
        onClick={() => void send()}
        className="h-10 w-full rounded-[4px] border border-ago-green font-heading font-semibold text-ago-green-deep disabled:opacity-50"
      >
        {isLoading ? "Sending…" : quoted ? "Update quote" : "Send quote"}
      </button>
    </div>
  );
};

export default StaticOrderQuoteCell;
