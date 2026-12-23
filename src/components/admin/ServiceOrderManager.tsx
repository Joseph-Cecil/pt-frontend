import { useCallback, useEffect, useMemo, useState } from "react";
import { apiFetch } from "@/api/apiFetch";
import { useAuth } from "@/auth/AuthProvider";
import { toast } from "sonner";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Flame, HeartPulse, Loader2, Package, RefreshCw } from "lucide-react";
import { Input } from "@/components/ui/input";
import GasCylindersPanel from "@/components/admin/GasCylindersPanel";

type ServiceType = "gas" | "wellness";

const STATUSES: Record<ServiceType, string[]> = {
  gas: ["pending", "processing", "enroute", "delivered", "cancelled"],
  wellness: ["pending", "processing", "packaging", "dispatched", "delivered", "cancelled"],
};

const money = (n: number) => `₵${Number(n || 0).toFixed(2)}`;

const SELF_FULFIL_REASON = "Admin fulfilling this order personally";

const ServiceOrderManager = () => {
  const { user } = useAuth();
  const [type, setType] = useState<ServiceType>("gas");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [orders, setOrders] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [takingId, setTakingId] = useState<string | null>(null);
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

  const revealContents = async (orderId: string, reasonOverride?: string) => {
    const reason = (reasonOverride ?? revealReason).trim();
    if (reason.length < 8) {
      toast.error("Write a reason (8+ characters) before opening contents");
      return;
    }
    try {
      const res = await apiFetch(
        `/api/admin/wellness-orders/${orderId}/contents?reason=${encodeURIComponent(reason)}`
      );
      const body = await res.json().catch(() => null);
      if (!res.ok) throw new Error(body?.message || "Could not open contents");
      setRevealed((prev) => ({ ...prev, [orderId]: body }));
      if (!reasonOverride) toast.success("Contents logged to the audit trail");
    } catch (err: any) {
      toast.error(err?.message || "Could not open contents");
    }
  };

  // No rider around? The admin takes the job himself: assign it to his own
  // account and (wellness) open the contents with the fulfilment reason
  // written to the same audit log.
  const takeJob = async (order: any) => {
    if (!user?._id) {
      toast.error("Sign in as admin to take this job yourself");
      return;
    }
    setTakingId(order._id);
    try {
      const res = await apiFetch(`/api/admin/service-orders/${type}/${order._id}`, {
        method: "PATCH",
        body: JSON.stringify({ deliveryPersonnelId: user._id }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.message || "Could not take this job");
      }
      toast.success("It's yours — pack it, then move it through the statuses");
      if (type === "wellness" && !revealed[order._id]) {
        await revealContents(order._id, SELF_FULFIL_REASON);
      }
      await load();
    } catch (err: any) {
      toast.error(err?.message || "Could not take this job");
    } finally {
      setTakingId(null);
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
          <h3 className="mt-1 flex items-center gap-2 font-heading text-xl font-semibold text-ago-ink">
            {type === "gas" ? (
              <Flame className="size-5 text-ago-green" aria-hidden />
            ) : (
              <HeartPulse className="size-5 text-ago-green" aria-hidden />
            )}
            {type === "gas" ? "Gas orders" : "Wellness orders"}
          </h3>
          <p className="mt-1 text-sm text-ago-ink/50">
            {pendingCount > 0
              ? `${pendingCount} order${pendingCount === 1 ? "" : "s"} waiting to be actioned`
              : "Nothing waiting"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select value={type} onValueChange={(v) => setType(v as ServiceType)}>
            <SelectTrigger className="h-8 w-36 rounded-[4px] border-ago-line bg-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="gas">Gas</SelectItem>
              <SelectItem value="wellness">Wellness</SelectItem>
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="h-8 w-40 rounded-[4px] border-ago-line bg-white">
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
            className="inline-flex size-8 items-center justify-center border border-ago-green text-ago-green-deep"
          >
            <RefreshCw className={`size-4 ${isLoading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {type === "gas" && <GasCylindersPanel />}

      {isLoading ? (
        <p className="mt-4 flex items-center text-sm text-ago-ink/50">
          <Loader2 className="mr-2 size-4 animate-spin" aria-hidden /> Loading orders…
        </p>
      ) : orders.length === 0 ? (
        <div className="mt-6 border-t border-ago-line py-10 text-center">
          <Package className="mx-auto mb-3 size-10 text-ago-ink/20" aria-hidden />
          <p className="font-heading font-medium text-ago-ink">No {type} orders here</p>
          <p className="mt-1 text-sm text-ago-ink/50">
            {statusFilter === "all"
              ? "Orders will appear as customers place them."
              : `Nothing with status "${statusFilter}".`}
          </p>
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto border-t border-ago-line">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-ago-line text-left text-ago-ink/50">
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
                <tr key={order._id} className="align-top border-b border-ago-line last:border-0">
                  <td className="py-2 pr-3 font-mono text-xs text-ago-ink">{order.trackingId}</td>
                  <td className="py-2 pr-3 whitespace-nowrap tabular-nums text-ago-ink/60">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </td>
                  <td className="py-2 pr-3 text-ago-ink">{order.phoneNumber}</td>
                  <td className="max-w-[16rem] py-2 pr-3 text-ago-ink">{order.deliveryAddress}</td>
                  <td className="py-2 pr-3 text-right font-heading font-semibold tabular-nums text-ago-ink">
                    {money(order.totalAmount)}
                  </td>
                  <td className="py-2 pr-3 font-heading capitalize text-ago-ink">{order.status}</td>
                  <td className="py-2 pr-3">
                    <div className="flex flex-col items-start gap-1.5">
                      <Select
                        value={order.status}
                        disabled={updatingId === order._id}
                        onValueChange={(v) => updateStatus(order._id, v)}
                      >
                        <SelectTrigger className="h-8 w-36 rounded-[4px] border-ago-line bg-white">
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
                      {order.deliveryPersonnel ? (
                        String(order.deliveryPersonnel._id ?? order.deliveryPersonnel) ===
                        String(user?._id) ? (
                          <span className="text-xs font-bold text-ago-green-deep">
                            Assigned to you
                          </span>
                        ) : (
                          <span className="text-xs text-ago-ink/50">
                            Rider: {order.deliveryPersonnel.name || "Assigned"}
                          </span>
                        )
                      ) : (
                        !["delivered", "cancelled"].includes(order.status) && (
                          <button
                            type="button"
                            className="h-8 border border-ago-green px-2 font-heading text-ago-green-deep disabled:opacity-50"
                            disabled={takingId === order._id}
                            onClick={() => void takeJob(order)}
                          >
                            {takingId === order._id ? "Taking…" : "Do it myself"}
                          </button>
                        )
                      )}
                    </div>
                  </td>
                  {type === "wellness" && (
                    <td className="py-2">
                      {revealed[order._id] ? (
                        <p className="max-w-[14rem] text-xs text-ago-ink/80">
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
                            className="h-8 w-40 rounded-[4px] border-ago-line bg-white"
                          />
                          <button
                            type="button"
                            className="h-8 border border-ago-green px-2 font-heading text-ago-green-deep"
                            onClick={() => void revealContents(order._id)}
                          >
                            Reveal
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="h-8 border border-ago-green px-2 font-heading text-ago-green-deep"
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
