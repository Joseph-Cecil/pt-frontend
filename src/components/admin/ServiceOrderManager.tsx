import { useCallback, useEffect, useMemo, useState } from "react";
import { apiFetch } from "@/api/apiFetch";
import { toast } from "sonner";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Flame, HeartPulse, Loader2, Package, RefreshCw } from "lucide-react";
import { Input } from "@/components/ui/input";

type ServiceType = "gas" | "wellness";

const STATUSES: Record<ServiceType, string[]> = {
  gas: ["pending", "processing", "enroute", "delivered", "cancelled"],
  wellness: ["pending", "processing", "packaging", "dispatched", "delivered", "cancelled"],
};

const money = (n: number) => `₵${Number(n || 0).toFixed(2)}`;

const ServiceOrderManager = () => {
  const [type, setType] = useState<ServiceType>("gas");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [orders, setOrders] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [revealId, setRevealId] = useState<string | null>(null);
  const [revealReason, setRevealReason] = useState("");
  const [revealed, setRevealed] = useState<Record<string, any>>({});

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      const query = statusFilter === "all" ? "" : `?status=${statusFilter}`;
      const [listRes, summaryRes] = await Promise.all([
        apiFetch(`/api/admin/service-orders/${type}${query}`),
        apiFetch(`/api/admin/service-orders/summary`),
      ]);
      if (!listRes.ok) throw new Error("Failed to load orders");
      const list = await listRes.json();
      setOrders(list.orders || []);
      if (summaryRes.ok) setSummary(await summaryRes.json());
    } catch (err: any) {
      toast.error(err?.message || "Failed to load service orders");
    } finally {
      setIsLoading(false);
    }
  }, [type, statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const revealContents = async (orderId: string) => {
    if (revealReason.trim().length < 8) {
      toast.error("Write a reason (8+ characters) before opening contents");
      return;
    }
    try {
      const res = await apiFetch(
        `/api/admin/wellness-orders/${orderId}/contents?reason=${encodeURIComponent(revealReason.trim())}`
      );
      const body = await res.json().catch(() => null);
      if (!res.ok) throw new Error(body?.message || "Could not open contents");
      setRevealed((prev) => ({ ...prev, [orderId]: body }));
      toast.success("Contents logged to the audit trail");
    } catch (err: any) {
      toast.error(err?.message || "Could not open contents");
    }
  };

  const updateStatus = async (orderId: string, status: string) => {
    setUpdatingId(orderId);
    try {
      const res = await apiFetch(`/api/admin/service-orders/${type}/${orderId}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.message || "Failed to update order");
      }
      toast.success(`Order marked ${status}`);
      await load();
    } catch (err: any) {
      toast.error(err?.message || "Failed to update order");
    } finally {
      setUpdatingId(null);
    }
  };

  const counts = useMemo(() => summary?.[type]?.counts ?? {}, [summary, type]);
  const pendingCount = counts.pending ?? 0;

  return (
    <section>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="kicker">Service orders</p>
          <h3 className="mt-1 flex items-center gap-2 font-heading text-xl font-semibold text-ink">
            {type === "gas" ? (
              <Flame className="size-5 text-gold" aria-hidden />
            ) : (
              <HeartPulse className="size-5 text-gold" aria-hidden />
            )}
            {type === "gas" ? "Gas orders" : "Wellness orders"}
          </h3>
          <p className="mt-1 text-sm text-ink/50">
            {pendingCount > 0
              ? `${pendingCount} order${pendingCount === 1 ? "" : "s"} waiting to be actioned`
              : "Nothing waiting"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select value={type} onValueChange={(v) => setType(v as ServiceType)}>
            <SelectTrigger className="h-8 w-36 rounded-[4px] border-divider bg-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="gas">Gas</SelectItem>
              <SelectItem value="wellness">Wellness</SelectItem>
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="h-8 w-40 rounded-[4px] border-divider bg-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {STATUSES[type].map((s) => (
                <SelectItem key={s} value={s}>
                  {s} {counts[s] ? `(${counts[s]})` : ""}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <button
            type="button"
            onClick={load}
            aria-label="Refresh orders"
            className="inline-flex size-8 items-center justify-center border border-gold text-gold-deep"
          >
            <RefreshCw className={`size-4 ${isLoading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {isLoading ? (
        <p className="mt-4 flex items-center text-sm text-ink/50">
          <Loader2 className="mr-2 size-4 animate-spin" aria-hidden /> Loading orders…
        </p>
      ) : orders.length === 0 ? (
        <div className="mt-6 border-t border-divider py-10 text-center">
          <Package className="mx-auto mb-3 size-10 text-ink/20" aria-hidden />
          <p className="font-heading font-medium text-ink">No {type} orders here</p>
          <p className="mt-1 text-sm text-ink/50">
            {statusFilter === "all"
              ? "Orders will appear as customers place them."
              : `Nothing with status "${statusFilter}".`}
          </p>
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto border-t border-divider">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-divider text-left text-ink/50">
                <th className="py-2 pr-3 font-heading font-medium">Tracking</th>
                <th className="py-2 pr-3 font-heading font-medium">Placed</th>
                <th className="py-2 pr-3 font-heading font-medium">Contact</th>
                <th className="py-2 pr-3 font-heading font-medium">Deliver to</th>
                <th className="py-2 pr-3 text-right font-heading font-medium">Total</th>
                <th className="py-2 pr-3 font-heading font-medium">Status</th>
                <th className="py-2 font-heading font-medium">Move to</th>
                {type === "wellness" && (
                  <th className="py-2 font-heading font-medium">Contents</th>
                )}
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order._id} className="align-top border-b border-divider last:border-0">
                  <td className="py-2 pr-3 font-mono text-xs text-ink">{order.trackingId}</td>
                  <td className="py-2 pr-3 whitespace-nowrap tabular-nums text-ink/60">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </td>
                  <td className="py-2 pr-3 text-ink">{order.phoneNumber}</td>
                  <td className="max-w-[16rem] py-2 pr-3 text-ink">{order.deliveryAddress}</td>
                  <td className="py-2 pr-3 text-right font-heading font-semibold tabular-nums text-ink">
                    {money(order.totalAmount)}
                  </td>
                  <td className="py-2 pr-3 font-heading capitalize text-ink">{order.status}</td>
                  <td className="py-2 pr-3">
                    <Select
                      value={order.status}
                      disabled={updatingId === order._id}
                      onValueChange={(v) => updateStatus(order._id, v)}
                    >
                      <SelectTrigger className="h-8 w-36 rounded-[4px] border-divider bg-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {STATUSES[type].map((s) => (
                          <SelectItem key={s} value={s}>
                            {s}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </td>
                  {type === "wellness" && (
                    <td className="py-2">
                      {revealed[order._id] ? (
                        <p className="max-w-[14rem] text-xs text-ink/80">
                          {(revealed[order._id].items || [])
                            .map((i: any) => `${i.quantity}× ${i.productName}`)
                            .join(", ") || "No SKUs"}
                          {revealed[order._id].customRequest
                            ? ` · ${revealed[order._id].customRequest}`
                            : ""}
                        </p>
                      ) : revealId === order._id ? (
                        <div className="space-y-1">
                          <Input
                            placeholder="Reason (audit)"
                            value={revealReason}
                            onChange={(e) => setRevealReason(e.target.value)}
                            className="h-8 w-40 rounded-[4px] border-divider bg-white"
                          />
                          <button
                            type="button"
                            className="h-8 border border-gold px-2 font-heading text-gold-deep"
                            onClick={() => void revealContents(order._id)}
                          >
                            Reveal
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="h-8 border border-gold px-2 font-heading text-gold-deep"
                          onClick={() => {
                            setRevealId(order._id);
                            setRevealReason("");
                          }}
                        >
                          Reveal…
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export default ServiceOrderManager;
