import { useState } from "react";
import { toast } from "sonner";
import { useAdminFinance, useTogglePayoutPaid, type FinancePeriod } from "@/api/AdminApi";

const PERIODS: { id: FinancePeriod; label: string }[] = [
  { id: "week", label: "Weekly" },
  { id: "month", label: "Monthly" },
  { id: "year", label: "Annually" },
];

const money = (n: number | undefined | null) => `₵${Number(n || 0).toFixed(2)}`;
const pct = (n: number | undefined | null) => `${Math.round(Number(n || 0) * 100)}%`;

const FinanceTab = () => {
  const [period, setPeriod] = useState<FinancePeriod>("week");
  const [offset, setOffset] = useState(0);
  const [openWeek, setOpenWeek] = useState<string | null>(null);
  const { data, isLoading, isError, error, refetch, isFetching } = useAdminFinance(
    period,
    offset
  );
  const { toggle: togglePaid } = useTogglePayoutPaid();
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const s = data?.summary;
  const rates = data?.rates;
  const lines = data?.lines ? Object.values(data.lines) : [];
  const payrollWeeks = data?.payrollWeeks || [];
  const jobsCompletedTotal = (
    Object.values(data?.jobsCompleted || {}) as unknown[]
  ).reduce<number>((sum, n) => sum + Number(n || 0), 0);

  const onTogglePaid = async (payoutId: string, name: string, currentlyPaid: boolean) => {
    setTogglingId(payoutId);
    try {
      await togglePaid(payoutId);
      toast.success(
        currentlyPaid ? `Marked ${name} unpaid` : `Marked ${name} paid for this week`
      );
      await refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update");
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="kicker">Finance</p>
        <h2 className="font-heading text-xl font-semibold">Platform earnings</h2>
        <p className="mt-1 max-w-2xl text-sm text-ink/65">
          AgoDeliver’s money — delivery and service fees, gas fill and wellness goods, shopping
          fees, ads, and shelf fees. Shop item sales are pass-through and are not counted as
          platform income.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1 border border-divider p-0.5">
          {PERIODS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setPeriod(p.id);
                setOffset(0);
                setOpenWeek(null);
              }}
              className={`h-9 px-3 font-heading text-sm ${
                period === p.id
                  ? "border border-gold bg-white text-gold-deep"
                  : "text-ink/55"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="h-9 border border-divider px-3 text-sm"
            onClick={() => {
              setOffset((o) => o - 1);
              setOpenWeek(null);
            }}
          >
            ← Prev
          </button>
          <p className="min-w-[10rem] text-center font-heading text-sm font-semibold">
            {data?.period?.label || "…"}
          </p>
          <button
            type="button"
            disabled={offset >= 0}
            className="h-9 border border-divider px-3 text-sm disabled:opacity-40"
            onClick={() => {
              setOffset((o) => Math.min(0, o + 1));
              setOpenWeek(null);
            }}
          >
            Next →
          </button>
          {offset !== 0 && (
            <button
              type="button"
              className="h-9 border border-gold px-3 text-sm text-gold-deep"
              onClick={() => {
                setOffset(0);
                setOpenWeek(null);
              }}
            >
              Current
            </button>
          )}
        </div>
      </div>

      {(isLoading || isFetching) && (
        <p className="text-sm text-ink/55">Loading finance…</p>
      )}
      {isError && (
        <p className="text-sm text-red-700">
          {(error as Error)?.message || "Failed to load"}{" "}
          <button type="button" className="underline" onClick={() => void refetch()}>
            Retry
          </button>
        </p>
      )}

      {data && (
        <>
          <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Owner keep (Ago)"
              value={money(s?.ownerKeepGhs)}
              hint="Platform share of fees + gas/wellness goods + shopping + ads + shelf accrual"
              emphasize
            />
            <StatCard
              label="Rider entitlement"
              value={money(s?.riderEntitlementGhs)}
              hint={`Fees ${money(s?.feeRiderShareGhs)} + tips ${money(s?.tipsToRidersGhs)}`}
            />
            <StatCard
              label="Paid to riders"
              value={money(s?.ridersPaidGhs)}
              hint={`${data.payouts?.paidRows ?? 0} payout rows marked paid`}
            />
            <StatCard
              label="Still owed to riders"
              value={money(s?.ridersUnpaidGhs)}
              hint="From payout ledger weeks in this period"
            />
          </section>

          {/* Pay employees by week — primary owner action */}
          <section className="rounded-[4px] border border-gold/40 bg-white px-4 py-4">
            <p className="kicker">Payroll</p>
            <h3 className="font-heading text-lg font-semibold">Pay employees by week</h3>
            <p className="mt-1 text-sm text-ink/65">
              Each Mon–Sun week lists what every rider earned and whether you’ve paid them.
              Open a week to see the breakdown, then mark paid when you settle.
            </p>

            {!payrollWeeks.length && (
              <p className="mt-4 text-sm text-ink/50">
                No rider work in this {period}. Try another week or period.
              </p>
            )}

            <ul className="mt-4 divide-y divide-divider border-t border-divider">
              {payrollWeeks.map((week: any, index: number) => {
                const key = String(week.weekStart);
                const isOpen = openWeek === key || (openWeek === null && index === 0);
                return (
                  <li key={key} className="py-3">
                    <button
                      type="button"
                      className="flex w-full items-start justify-between gap-3 text-left"
                      onClick={() =>
                        setOpenWeek(isOpen ? `__closed__` : key)
                      }
                    >
                      <div>
                        <p className="font-heading font-semibold">{week.label}</p>
                        <p className="mt-0.5 text-xs text-ink/55">
                          {week.employeeCount} employee
                          {week.employeeCount === 1 ? "" : "s"} · unpaid{" "}
                          {money(week.totalUnpaidGhs)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-heading text-lg font-semibold tabular-nums text-gold-deep">
                          {money(week.totalOwedGhs)}
                        </p>
                        <p className="text-xs text-ink/50">
                          {money(week.totalPaidGhs)} paid
                        </p>
                      </div>
                    </button>

                    {isOpen && (
                      <div className="mt-3 overflow-x-auto border border-divider">
                        {week.employees.length === 0 ? (
                          <p className="px-3 py-4 text-sm text-ink/50">No earnings this week.</p>
                        ) : (
                          <table className="w-full min-w-[32rem] text-left text-sm">
                            <thead className="border-b border-divider bg-paper/80 text-xs uppercase tracking-wide text-ink/50">
                              <tr>
                                <th className="px-3 py-2 font-normal">Employee</th>
                                <th className="px-3 py-2 font-normal">Jobs</th>
                                <th className="px-3 py-2 font-normal tabular-nums">Pay</th>
                                <th className="px-3 py-2 font-normal">Status</th>
                                <th className="px-3 py-2 font-normal" />
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-divider">
                              {week.employees.map((emp: any) => {
                                const jobs =
                                  (emp.breakdown?.shopOrders?.count || 0) +
                                  (emp.breakdown?.staticOrders?.count || 0) +
                                  (emp.breakdown?.gasOrders?.count || 0) +
                                  (emp.breakdown?.wellnessOrders?.count || 0) +
                                  (emp.breakdown?.mobileMoneyTransactions?.count || 0);
                                return (
                                  <tr key={emp.payoutId}>
                                    <td className="px-3 py-3">
                                      <p className="font-medium">{emp.name}</p>
                                      {emp.phone && (
                                        <p className="text-xs text-ink/50">{emp.phone}</p>
                                      )}
                                      <p className="mt-1 text-xs text-ink/45">
                                        Shop {money(emp.breakdown?.shopOrders?.earnings)}
                                        {(emp.breakdown?.tipsInShopEarningsGhs || 0) > 0
                                          ? ` (tips ${money(emp.breakdown.tipsInShopEarningsGhs)})`
                                          : ""}{" "}
                                        · Static {money(emp.breakdown?.staticOrders?.earnings)} ·
                                        Gas {money(emp.breakdown?.gasOrders?.earnings)} ·
                                        Wellness {money(emp.breakdown?.wellnessOrders?.earnings)} ·
                                        MoMo {money(emp.breakdown?.mobileMoneyTransactions?.earnings)}
                                      </p>
                                    </td>
                                    <td className="px-3 py-3 tabular-nums">{jobs}</td>
                                    <td className="px-3 py-3 font-heading font-semibold tabular-nums">
                                      {money(emp.amountDueGhs)}
                                    </td>
                                    <td className="px-3 py-3">
                                      <span
                                        className={
                                          emp.isPaid
                                            ? "text-xs uppercase tracking-wide text-emerald-700"
                                            : "text-xs uppercase tracking-wide text-amber-800"
                                        }
                                      >
                                        {emp.isPaid ? "Paid" : "Unpaid"}
                                      </span>
                                    </td>
                                    <td className="px-3 py-3 text-right">
                                      <button
                                        type="button"
                                        disabled={togglingId === emp.payoutId}
                                        className="h-8 border border-gold px-2 font-heading text-xs font-semibold text-gold-deep disabled:opacity-50"
                                        onClick={() =>
                                          void onTogglePaid(
                                            emp.payoutId,
                                            emp.name,
                                            Boolean(emp.isPaid)
                                          )
                                        }
                                      >
                                        {togglingId === emp.payoutId
                                          ? "…"
                                          : emp.isPaid
                                            ? "Undo paid"
                                            : "Mark paid"}
                                      </button>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                            <tfoot className="border-t border-ink/15 bg-paper/60">
                              <tr>
                                <td className="px-3 py-2 font-heading font-semibold" colSpan={2}>
                                  Week total
                                </td>
                                <td className="px-3 py-2 font-heading font-semibold tabular-nums">
                                  {money(week.totalOwedGhs)}
                                </td>
                                <td className="px-3 py-2 text-xs text-ink/55" colSpan={2}>
                                  {money(week.totalUnpaidGhs)} still to pay
                                </td>
                              </tr>
                            </tfoot>
                          </table>
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="rounded-[4px] border border-divider bg-white px-4 py-4">
            <h3 className="font-heading text-lg font-semibold">How the split works</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink/70">
              <li>
                Riders get <strong>{pct(rates?.deliverySharePct)}</strong> of delivery fees
                (shop / static / gas / wellness) and{" "}
                <strong>{pct(rates?.mmSharePct)}</strong> of MoMo fees. Tips are{" "}
                <strong>100%</strong> rider.
              </li>
              <li>
                Ago keeps <strong>{pct(rates?.platformDeliveryPct)}</strong> of those delivery
                fees and <strong>{pct(rates?.platformMmPct)}</strong> of MoMo fees, plus{" "}
                <strong>100%</strong> of gas fill and wellness goods, static shopping fees, bin
                fees, paid ads, and weekly shop shelf fees.
              </li>
              <li>
                Change shares under <strong>Payouts</strong>. Use the payroll section above to
                settle each employee weekly.
              </li>
            </ul>
          </section>

          <section>
            <h3 className="font-heading text-lg font-semibold">Revenue by line</h3>
            <p className="mt-1 text-sm text-ink/60">
              Gross = fees charged in period. Platform / rider = split of that gross.
            </p>
            <div className="mt-3 overflow-x-auto border border-divider">
              <table className="w-full min-w-[36rem] text-left text-sm">
                <thead className="border-b border-divider bg-white text-xs uppercase tracking-wide text-ink/50">
                  <tr>
                    <th className="px-3 py-2 font-normal">Line</th>
                    <th className="px-3 py-2 font-normal tabular-nums">Jobs</th>
                    <th className="px-3 py-2 font-normal tabular-nums">Gross</th>
                    <th className="px-3 py-2 font-normal tabular-nums">Riders</th>
                    <th className="px-3 py-2 font-normal tabular-nums">Ago</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-divider">
                  {lines.map((line: any) => (
                    <tr key={line.label} className="bg-paper/40">
                      <td className="px-3 py-3">
                        <p className="font-medium">{line.label}</p>
                        {line.note && (
                          <p className="mt-0.5 text-xs text-ink/50">{line.note}</p>
                        )}
                        {line.tipsGhs != null && line.tipsGhs > 0 && (
                          <p className="mt-0.5 text-xs text-ink/55">
                            Tips (100% rider): {money(line.tipsGhs)}
                          </p>
                        )}
                      </td>
                      <td className="px-3 py-3 tabular-nums">{line.count}</td>
                      <td className="px-3 py-3 tabular-nums">{money(line.grossGhs)}</td>
                      <td className="px-3 py-3 tabular-nums">{money(line.riderShareGhs)}</td>
                      <td className="px-3 py-3 font-medium tabular-nums text-gold-deep">
                        {money(line.platformShareGhs)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="border-t border-ink/20 bg-white font-heading">
                  <tr>
                    <td className="px-3 py-3">Totals (activity)</td>
                    <td className="px-3 py-3 tabular-nums">
                      {jobsCompletedTotal}
                    </td>
                    <td className="px-3 py-3 tabular-nums">
                      {money(
                        (s?.grossServiceFeesGhs || 0) +
                          (s?.grossGoodsGhs || 0) +
                          (data.lines?.adverts?.grossGhs || 0) +
                          (data.lines?.weeklyShopFees?.grossGhs || 0)
                      )}
                    </td>
                    <td className="px-3 py-3 tabular-nums">{money(s?.riderEntitlementGhs)}</td>
                    <td className="px-3 py-3 tabular-nums text-gold-deep">
                      {money(s?.ownerKeepGhs)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </section>

          <section className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-[4px] border border-divider bg-white px-4 py-4">
              <h3 className="font-heading text-lg font-semibold">Not Ago income</h3>
              <p className="mt-1 text-sm text-ink/60">
                Money that passes through but belongs to vendors or customers.
              </p>
              <dl className="mt-4 space-y-2 text-sm">
                <Row
                  label="Shop item sales (vendor)"
                  value={money(data.vendorPassThrough?.shopItemSalesGhs)}
                />
                <Row label="MoMo transfer amounts" value="Excluded" />
                <Row label="Static goods estimate" value="Excluded" />
              </dl>
              <p className="mt-3 text-xs text-ink/50">{data.vendorPassThrough?.note}</p>
            </div>

            <div className="rounded-[4px] border border-gold/40 bg-white px-4 py-4">
              <h3 className="font-heading text-lg font-semibold">Owner snapshot</h3>
              <p className="mt-2 text-sm text-ink/70">
                For this {period} (<strong>{data.period.label}</strong>), the system generated{" "}
                <strong className="tabular-nums text-gold-deep">{money(s?.ownerKeepGhs)}</strong>{" "}
                for Ago. Riders earned{" "}
                <strong className="tabular-nums">{money(s?.riderEntitlementGhs)}</strong>; you’ve
                marked <strong className="tabular-nums">{money(s?.ridersPaidGhs)}</strong> paid
                and <strong className="tabular-nums">{money(s?.ridersUnpaidGhs)}</strong> still
                unpaid. After those rider payments, net balance (incl. accrued shelf fees) is{" "}
                <strong className="tabular-nums text-gold-deep">
                  {money(s?.ownerAfterRiderPaymentsGhs)}
                </strong>
                .
              </p>
              <p className="mt-2 text-xs text-ink/50">{s?.ownerKeepNote}</p>
            </div>
          </section>
        </>
      )}
    </div>
  );
};

const StatCard = ({
  label,
  value,
  hint,
  emphasize,
}: {
  label: string;
  value: string;
  hint?: string;
  emphasize?: boolean;
}) => (
  <div
    className={`rounded-[4px] border px-4 py-3 ${
      emphasize ? "border-gold/50 bg-white" : "border-divider bg-white"
    }`}
  >
    <p className="text-[11px] uppercase tracking-[0.12em] text-ink/45">{label}</p>
    <p
      className={`mt-1 font-heading text-2xl font-semibold tabular-nums ${
        emphasize ? "text-gold-deep" : ""
      }`}
    >
      {value}
    </p>
    {hint && <p className="mt-1 text-xs text-ink/50">{hint}</p>}
  </div>
);

const Row = ({ label, value }: { label: string; value: string }) => (
  <div className="flex items-baseline justify-between gap-3 border-b border-divider/70 py-1.5">
    <dt className="text-ink/60">{label}</dt>
    <dd className="tabular-nums font-medium">{value}</dd>
  </div>
);

export default FinanceTab;
