import { Link } from "react-router-dom";
import { useMyShopPayouts } from "@/api/ShopPayoutApi";
import StaffShell from "@/components/staff/StaffShell";
import { EmptyState, StaffSkeleton, StatusBadge, useShowMore } from "@/components/staff/StaffUi";
import { staffBtn, staffCard } from "@/components/staff/staffStyles";

const VendorPayoutsPage = () => {
  const { data, isLoading } = useMyShopPayouts();
  const momo = data?.momoPayout;
  const pending = (data?.payouts || []).filter((p) => !p.isPaid).length;
  const { visible: shownWeeks, button: moreWeeks } = useShowMore(data?.payouts || [], 8);

  return (
    <StaffShell
      role="Vendor"
      title="Order payouts"
      subtitle="Full item totals sent to your MoMo. No commission skim — Ago’s fee is the weekly platform charge. Delivery fees are not on this statement."
      actions={
        <Link to="/manage-shop" className="inline-flex min-h-11 items-center rounded-xl bg-white/10 px-4 text-sm font-bold text-white no-underline hover:bg-white/15 hover:text-white">
          ← Shop
        </Link>
      }
      stats={[
        { label: "Weeks", value: String(data?.payouts?.length ?? 0) },
        { label: "Pending", value: String(pending) },
        {
          label: "Shop keep",
          value: "100%",
        },
      ]}
    >
      {momo?.number && (
        <p className="mb-4 rounded-2xl bg-ago-sand px-4 py-3 text-[15px]">
          Paid to MoMo · {momo.network} <strong className="tabular-nums">{momo.number}</strong>
          {momo.accountName ? ` · ${momo.accountName}` : ""}
        </p>
      )}

      {isLoading && <StaffSkeleton rows={3} />}

      <ul className="grid gap-3 lg:grid-cols-2">
        {shownWeeks.map((p) => (
          <li key={p._id} className={staffCard}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-bold">
                  {new Date(p.weekStart).toLocaleDateString()} – {new Date(p.weekEnd).toLocaleDateString()}
                </p>
                <p className="text-sm tabular-nums text-ago-muted">
                  {p.ordersCount} orders · items ₵{p.grossSalesGhs.toFixed(2)}
                </p>
              </div>
              <p className="shrink-0 font-display text-2xl font-extrabold tabular-nums">₵{p.amountDue.toFixed(2)}</p>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <StatusBadge tone={p.isPaid ? "on" : "warn"}>{p.isPaid ? "Paid" : "Pending"}</StatusBadge>
              {p.momoRef && <span className="text-sm text-ago-muted">Ref {p.momoRef}</span>}
            </div>
            {p.lines?.length > 0 && (
              <details className="mt-1">
                <summary className="inline-flex min-h-11 cursor-pointer items-center text-sm font-bold text-ago-green-deep">
                  Order lines ({p.lines.length})
                </summary>
                <ul className="space-y-1.5 text-sm">
                  {p.lines.slice(0, 8).map((l) => (
                    <li key={String(l.orderId)} className="flex justify-between tabular-nums">
                      <span>#{l.trackingHint || String(l.orderId).slice(-6)}</span>
                      <span>₵{l.netGhs.toFixed(2)}</span>
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </li>
        ))}
      </ul>
      {moreWeeks}
      {!isLoading && !(data?.payouts || []).length && (
        <EmptyState
          action={
            <Link to="/manage-shop" className={staffBtn.secondary}>
              Back to your shop
            </Link>
          }
        >
          No payout weeks yet — they appear after your first delivered orders.
        </EmptyState>
      )}
    </StaffShell>
  );
};

export default VendorPayoutsPage;
