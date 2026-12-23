import { useCallback, useEffect, useMemo, useState } from "react";
import { apiFetch } from "@/api/apiFetch";
import { toast } from "sonner";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Flame, HeartPulse, Loader2, Package, RefreshCw } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/auth/AuthProvider";
import ResponsiveTable from "@/components/staff/ResponsiveTable";
import { StaffSkeleton, StatusBadge } from "@/components/staff/StaffUi";
import { staffBtn, staffField, staffInput } from "@/components/staff/staffStyles";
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
          <p className="mt-1 text-sm text-ago-muted">
            {pendingCount > 0
              ? `${pendingCount} order${pendingCount === 1 ? "" : "s"} waiting to be actioned`
              : "Nothing waiting"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select value={type} onValueChange={(v) => setType(v as ServiceType)}>
            <SelectTrigger className="h-11 w-36 rounded-xl border-ago-line bg-white text-base">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="gas">Gas</SelectItem>
              <SelectItem value="wellness">Wellness</SelectItem>
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="h-11 w-40 rounded-xl border-ago-line bg-white text-base">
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
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-ago-green px-4 text-sm font-bold text-white transition-[transform,background-color] hover:bg-ago-green-deep active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw className={`size-4 ${isLoading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {type === "gas" && <GasCylindersPanel />}

      {isLoading ? (
        <StaffSkeleton className="mt-4" />
      ) : orders.length === 0 ? (
        <div className="mt-6 border-t border-ago-line py-10 text-center">
          <Package className="mx-auto mb-3 size-10 text-ago-muted" aria-hidden />
          <p className="font-heading font-medium text-ago-ink">No {type} orders here</p>
          <p className="mt-1 text-sm text-ago-muted">
            {statusFilter === "all"
              ? "Orders will appear as customers place them."
              : `Nothing with status "${statusFilter}".`}
          </p>
        </div>
      ) : (
        <ResponsiveTable
          className="mt-4"
          caption={`${type} orders`}
          rows={orders}
          rowKey={(order: any) => order._id}
          columns={[
            {
              key: "tracking",
              header: "Tracking",
              primary: true,
              cell: (order: any) => (
                <>
                  <span className="block font-mono">{order.trackingId}</span>
                  <span className="block text-[13px] font-normal tabular-nums text-ago-muted">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </span>
                </>
              ),
            },
            { key: "contact", header: "Contact", cell: (order: any) => order.phoneNumber },
            { key: "address", header: "Deliver to", className: "max-w-[16rem]", cell: (order: any) => order.deliveryAddress },
            { key: "total", header: "Total", align: "right", amount: true, cell: (order: any) => money(order.totalAmount) },
            {
              key: "status",
              header: "Status",
              cell: (order: any) => <StatusBadge tone="neutral" className="capitalize">{order.status}</StatusBadge>,
            },
            ...(type === "wellness"
              ? [
                  {
                    key: "contents",
                    header: "Contents",
                    cell: (order: any) =>
                      revealed[order._id] ? (
                        <span className="block max-w-[14rem] text-[13px] text-ago-muted">
                          {(revealed[order._id].items || [])
                            .map((i: any) => `${i.quantity}× ${i.productName}`)
                            .join(", ") || "No SKUs"}
                          {revealed[order._id].customRequest ? ` · ${revealed[order._id].customRequest}` : ""}
                        </span>
                      ) : (
                        <span className="text-[13px] text-ago-muted">Hidden</span>
                      ),
                  },
                ]
              : []),
          ]}
          actions={(order: any) => (
            <>
              {order.deliveryPersonnel ? (
                String(order.deliveryPersonnel._id ?? order.deliveryPersonnel) ===
                String(user?._id) ? (
                  <span className="text-[13px] font-bold text-ago-green-deep">
                    Assigned to you
                  </span>
                ) : (
                  <span className="text-[13px] text-ago-muted">
                    Rider: {order.deliveryPersonnel.name || "Assigned"}
                  </span>
                )
              ) : (
                !["delivered", "cancelled"].includes(order.status) && (
                  <button
                    type="button"
                    className={`${staffBtn.secondary} disabled:opacity-50`}
                    disabled={takingId === order._id}
                    onClick={() => void takeJob(order)}
                  >
                    {takingId === order._id ? "Taking…" : "Do it myself"}
                  </button>
                )
              )}
              <label className="flex flex-col gap-1.5 text-left text-sm font-bold text-ago-ink md:w-40">
                <span className="md:sr-only">Move to</span>
                <Select
                  value={order.status}
                  disabled={updatingId === order._id}
                  onValueChange={(v) => updateStatus(order._id, v)}
                >
                  <SelectTrigger className="h-12 w-full rounded-xl border-ago-line bg-white text-base md:h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUSES[type].map((st) => (
                      <SelectItem key={st} value={st}>
                        {st}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </label>
              {type === "wellness" && !revealed[order._id] &&
                (revealId === order._id ? (
                  <div className="grid gap-2 text-left md:w-56">
                    <label className={staffField}>
                      Reason (saved to the audit log)
                      <Input
                        value={revealReason}
                        onChange={(e) => setRevealReason(e.target.value)}
                        className={staffInput}
                      />
                    </label>
                    <button type="button" className={staffBtn.primary} onClick={() => void revealContents(order._id)}>
                      Reveal contents
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className={staffBtn.secondary}
                    onClick={() => {
                      setRevealId(order._id);
                      setRevealReason("");
                    }}
                  >
                    Reveal contents…
                  </button>
                ))}
            </>
          )}
        />
      )}
    </section>
  );
};

export default ServiceOrderManager;
