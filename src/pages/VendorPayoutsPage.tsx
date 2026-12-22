import { Link } from "react-router-dom";
import { useMyShopPayouts } from "@/api/ShopPayoutApi";
import StaffShell from "@/components/staff/StaffShell";

const VendorPayoutsPage = () => {
  const { data, isLoading } = useMyShopPayouts();
  const momo = data?.momoPayout;
  const pending = (data?.payouts || []).filter((p) => !p.isPaid).length;

  return (
    <StaffShell
      role="Vendor"
      title="Order payouts"
      subtitle="Full item totals sent to your MoMo. No commission skim — Ago’s fee is the weekly platform charge. Delivery fees are not on this statement."
      actions={
        <Link to="/manage-shop" className="border border-ago-green px-3 py-2 text-sm font-heading text-ago-green no-underline">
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
        <p className="mb-6 rounded-[4px] border border-ago-line bg-white px-3 py-2 text-sm">
          MoMo · {momo.network} {momo.number}
          {momo.accountName ? ` · ${momo.accountName}` : ""}
        </p>
      )}

      {isLoading && <p className="text-sm text-ago-ink/60">Loading…</p>}

      <ul className="divide-y divide-ago-line border-t border-ago-line lg:grid lg:grid-cols-2 lg:gap-x-10 lg:divide-y-0 lg:[&>li]:border-b lg:[&>li]:border-ago-line">
        {(data?.payouts || []).map((p) => (
          <li key={p._id} className="py-5">
            <div className="flex justify-between gap-3">
              <div>
                <p className="font-heading text-lg font-semibold">
                  {new Date(p.weekStart).toLocaleDateString()} –{" "}
                  {new Date(p.weekEnd).toLocaleDateString()}
                </p>
                <p className="text-xs tabular-nums text-ago-ink/60">
                  {p.ordersCount} orders · items ₵{p.grossSalesGhs.toFixed(2)}
                </p>
              </div>
              <div className="text-right">
                <p className="font-heading text-xl tabular-nums">₵{p.amountDue.toFixed(2)}</p>
                <p className="text-xs uppercase tracking-[0.12em] text-ago-green-deep">
                  {p.isPaid ? "Paid" : "Pending"}
                </p>
                {p.momoRef && <p className="text-xs text-ago-ink/50">Ref {p.momoRef}</p>}
              </div>
            </div>
            {p.lines?.length > 0 && (
              <ul className="mt-3 space-y-1 text-xs text-ago-ink/70">
                {p.lines.slice(0, 8).map((l) => (
                  <li key={String(l.orderId)} className="flex justify-between tabular-nums">
                    <span>#{l.trackingHint || String(l.orderId).slice(-6)}</span>
                    <span>₵{l.netGhs.toFixed(2)}</span>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
      {!isLoading && !(data?.payouts || []).length && (
        <p className="mt-8 text-sm text-ago-ink/60">No payout weeks yet — deliver orders first.</p>
      )}
    </StaffShell>
  );
};

export default VendorPayoutsPage;
