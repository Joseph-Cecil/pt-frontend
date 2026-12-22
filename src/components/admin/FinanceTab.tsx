import { useState } from "react";
import { toast } from "sonner";
import {
  useAdminFinance,
  useChargeShopFeesWeek,
  useTogglePayoutPaid,
  type FinancePeriod,
} from "@/api/AdminApi";
import LedgerSection from "./LedgerSection";
import ResponsiveTable from "@/components/staff/ResponsiveTable";
import { staffBtn } from "@/components/staff/staffStyles";
import { Disclosure, StaffSkeleton, StatusBadge } from "@/components/staff/StaffUi";

const PERIODS: { id: FinancePeriod; label: string }[] = [
  { id: "week", label: "Weekly" },
  { id: "month", label: "Monthly" },
  { id: "year", label: "Annually" },
];

const money = (n: number | undefined | null) => {
  const v = Number(n || 0);
  return `${v < 0 ? "−" : ""}₵${Math.abs(v).toFixed(2)}`;
};
const pct = (n: number | undefined | null) => `${Math.round(Number(n || 0) * 100)}%`;

const jobCount = (emp: any) =>
  (emp.breakdown?.shopOrders?.count || 0) +
  (emp.breakdown?.staticOrders?.count || 0) +
  (emp.breakdown?.gasOrders?.count || 0) +
  (emp.breakdown?.wellnessOrders?.count || 0) +
  (emp.breakdown?.mobileMoneyTransactions?.count || 0);

const FinanceTab = () => {
  const [period, setPeriod] = useState<FinancePeriod>("week");
  const [offset, setOffset] = useState(0);
  const [openWeek, setOpenWeek] = useState<string | null>(null);
  const { data, isLoading, isError, error, refetch, isFetching } = useAdminFinance(
    period,
    offset
  );
  const { toggle: togglePaid } = useTogglePayoutPaid();
  const { charge: chargeShopFees } = useChargeShopFeesWeek();
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [charging, setCharging] = useState(false);
  const ledgers = data?.ledgers;

  const onChargeShelfWeek = async () => {
    if (!data?.period?.start) return;
    const periodStart = new Date(data.period.start);
    const when = periodStart > new Date() ? new Date() : periodStart;
    setCharging(true);
    try {
      const r = await chargeShopFees(when.toISOString());
      toast.success(`Charged ${r.shops} shops ₵${r.amountGhs} for that week`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not charge");
    } finally {
      setCharging(false);
    }
  };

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
        <p className="mt-1 max-w-2xl text-sm text-ago-muted">
          AgoDeliver’s money — its share of delivery and MoMo fees, shopping fees, ads, and
          collected shelf and bin fees, minus handler pay. Shop items, gas fill and wellness
          goods are pass-through and are not counted as platform income.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1 border border-ago-line p-0.5">
          {PERIODS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setPeriod(p.id);
                setOffset(0);
                setOpenWeek(null);
              }}
              aria-pressed={period === p.id}
              className={`min-h-11 shrink-0 rounded-full px-4 text-[15px] transition-colors ${
                period === p.id
                  ? "bg-ago-green font-bold text-white"
                  : "bg-ago-sand font-medium text-ago-ink hover:bg-ago-green-tint"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-ago-sand px-4 text-sm font-bold text-ago-ink transition-[transform,background-color] hover:bg-ago-green-tint active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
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
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-ago-sand px-4 text-sm font-bold text-ago-ink transition-[transform,background-color] hover:bg-ago-green-tint active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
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
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-ago-green px-4 text-sm font-bold text-white transition-[transform,background-color] hover:bg-ago-green-deep active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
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
        <StaffSkeleton rows={4} />
      )}
      {isError && (
        <p className="text-sm text-ago-red-deep">
          {(error as Error)?.message || "Failed to load"}{" "}
          <button type="button" className="underline" onClick={() => void refetch()}>
            Retry
          </button>
        </p>
      )}

      {data && (
        <>
          <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard
              label="Owner keep (Ago)"
              value={money(s?.ownerKeepGhs)}
              hint={`Fee share + shopping + ads + collected shelf/bin fees − handler pay ${money(
                s?.handlerPayGhs
              )}`}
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
          <section className="rounded-[20px] border border-ago-green/40 bg-white px-4 py-4">
            <p className="kicker">Payroll</p>
            <h3 className="font-heading text-lg font-semibold">Pay employees by week</h3>
            <p className="mt-1 text-sm text-ago-muted">
              Each Mon–Sun week lists what every rider earned and whether you’ve paid them.
              Open a week to see the breakdown, then mark paid when you settle.
            </p>

            {!payrollWeeks.length && (
              <p className="mt-4 text-sm text-ago-muted">
                No rider work in this {period}. Try another week or period.
              </p>
            )}

            <ul className="mt-4 divide-y divide-ago-line border-t border-ago-line">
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
                        <p className="mt-0.5 text-xs text-ago-muted">
                          {week.employeeCount} employee
                          {week.employeeCount === 1 ? "" : "s"} · unpaid{" "}
                          {money(week.totalUnpaidGhs)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-heading text-lg font-semibold tabular-nums text-ago-green-deep">
                          {money(week.totalOwedGhs)}
                        </p>
                        <p className="text-xs text-ago-muted">
                          {money(week.totalPaidGhs)} paid
                        </p>
                      </div>
                    </button>

                    {isOpen && (
                      <div className="mt-3">
                        <ResponsiveTable
                          caption={`Payroll for ${week.label}`}
                          rows={week.employees}
                          rowKey={(emp: any) => String(emp.payoutId)}
                          empty="No earnings this week."
                          columns={[
                            {
                              key: "name",
                              header: "Employee",
                              primary: true,
                              cell: (emp: any) => (
                                <>
                                  <span className="block">{emp.name}</span>
                                  {emp.phone && (
                                    <span className="block text-[13px] font-normal text-ago-muted">{emp.phone}</span>
                                  )}
                                </>
                              ),
                            },
                            { key: "jobs", header: "Jobs", align: "right", cell: (emp: any) => jobCount(emp) },
                            { key: "pay", header: "Pay", align: "right", amount: true, cell: (emp: any) => money(emp.amountDueGhs) },
                            {
                              key: "status",
                              header: "Status",
                              cell: (emp: any) => (
                                <StatusBadge tone={emp.isPaid ? "on" : "warn"}>{emp.isPaid ? "Paid" : "Unpaid"}</StatusBadge>
                              ),
                            },
                            {
                              key: "split",
                              header: "Split",
                              cell: (emp: any) => (
                                <span className="text-[13px] text-ago-muted">
                                  Shop {money(emp.breakdown?.shopOrders?.earnings)}
                                  {(emp.breakdown?.tipsInShopEarningsGhs || 0) > 0
                                    ? ` (tips ${money(emp.breakdown.tipsInShopEarningsGhs)})`
                                    : ""}{" "}
                                  · Static {money(emp.breakdown?.staticOrders?.earnings)} · Gas{" "}
                                  {money(emp.breakdown?.gasOrders?.earnings)} · Wellness{" "}
                                  {money(emp.breakdown?.wellnessOrders?.earnings)} · MoMo{" "}
                                  {money(emp.breakdown?.mobileMoneyTransactions?.earnings)}
                                </span>
                              ),
                            },
                          ]}
                          actions={(emp: any) => (
                            <button
                              type="button"
                              disabled={togglingId === emp.payoutId}
                              className={emp.isPaid ? staffBtn.secondary : staffBtn.primary}
                              onClick={() => void onTogglePaid(emp.payoutId, emp.name, Boolean(emp.isPaid))}
                            >
                              {togglingId === emp.payoutId ? "Saving…" : emp.isPaid ? "Undo paid" : "Mark paid"}
                            </button>
                          )}
                        />
                        {week.employees.length > 0 && (
                          <p className="mt-3 flex flex-wrap items-baseline justify-between gap-2 rounded-2xl bg-ago-sand px-4 py-3 text-sm">
                            <span className="font-bold">Week total</span>
                            <span className="tabular-nums">
                              <strong className="font-display text-lg">{money(week.totalOwedGhs)}</strong>
                              <span className="text-ago-muted"> · {money(week.totalUnpaidGhs)} still to pay</span>
                            </span>
                          </p>
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>

          <LedgerSection
            kind="handlerPay"
            kicker="Payroll"
            title="Pay handlers by week"
            description={`Each handler earns ${pct(
              rates?.handlerSharePct
            )} of Ago’s share from their team’s jobs (delivery and MoMo fee splits plus shopping fees). Goods and tips are excluded.`}
            weeks={ledgers?.handlerPay?.weeks || []}
            paidLabel="Paid"
            emptyText={`No handler team work in this ${period}.`}
          />

          <LedgerSection
            kind="shopFee"
            kicker="Receivable"
            title="Shop shelf fees"
            description={`₵${Number(rates?.weeklyShopFeeGhs ?? 0).toFixed(
              0
            )} per verified, enabled shop each week. The current week is charged automatically; earlier weeks only when you charge them. Only collected fees count as Ago income.`}
            weeks={ledgers?.shopFees?.weeks || []}
            paidLabel="Collected"
            emptyText={`No shelf fees charged in this ${period}.`}
            actions={
              offset !== 0 && period === "week" ? (
                <button
                  type="button"
                  disabled={charging}
                  className="shrink-0 inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-ago-green px-4 text-sm font-bold text-white transition-[transform,background-color] hover:bg-ago-green-deep active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
                  onClick={() => void onChargeShelfWeek()}
                >
                  {charging ? "Charging…" : "Charge this week"}
                </button>
              ) : undefined
            }
          />

          <LedgerSection
            kind="binFee"
            kicker="Receivable"
            title="Bin booking fees owed"
            description={`Collectors take the booking fee on arrival and owe Ago ${pct(
              rates?.binPlatformFeePct
            )} of each week’s total. Their gate price for taking the bin is theirs. Only collected fees count as Ago income.`}
            weeks={ledgers?.binFees?.weeks || []}
            paidLabel="Collected"
            emptyText={`No bins collected in this ${period}.`}
          />

          <Disclosure summary="How the split works">
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ago-muted">
              <li>
                Riders get <strong>{pct(rates?.deliverySharePct)}</strong> of delivery fees
                (shop / static / gas / wellness) and{" "}
                <strong>{pct(rates?.mmSharePct)}</strong> of MoMo fees. Tips are{" "}
                <strong>100%</strong> rider.
              </li>
              <li>
                Ago keeps <strong>{pct(rates?.platformDeliveryPct)}</strong> of those delivery
                fees and <strong>{pct(rates?.platformMmPct)}</strong> of MoMo fees, plus{" "}
                <strong>100%</strong> of static shopping fees, paid ads, and collected shelf fees.
              </li>
              <li>
                Ago gets <strong>{pct(rates?.binPlatformFeePct)}</strong> of bin booking fees,
                paid weekly by collectors (their gate price is theirs). Handlers earn{" "}
                <strong>{pct(rates?.handlerSharePct)}</strong> of Ago’s share from their team.
              </li>
              <li>
                Gas fill and wellness goods go to the plant / supplier — Ago earns only the
                delivery fee on those jobs.
              </li>
              <li>
                Change shares and rates under <strong>Payouts</strong>. Use the sections above to
                settle each week.
              </li>
            </ul>
          </Disclosure>

          <Disclosure summary="Revenue by line">
            <p className="mt-1 text-sm text-ago-muted">
              Gross = fees charged in period. Riders / collectors and Ago = split of that gross;
              for shelf and bin fees, Ago shows only what was collected.
            </p>
            <ResponsiveTable
              className="mt-3"
              caption="Revenue by line"
              rows={lines}
              rowKey={(line: any) => line.label}
              pageSize={20}
              columns={[
                {
                  key: "line",
                  header: "Line",
                  primary: true,
                  cell: (line: any) => (
                    <>
                      <span className="block">{line.label}</span>
                      {line.note && <span className="block text-[13px] font-normal text-ago-muted">{line.note}</span>}
                      {line.tipsGhs != null && line.tipsGhs > 0 && (
                        <span className="block text-[13px] font-normal text-ago-muted">
                          Tips (100% rider): {money(line.tipsGhs)}
                        </span>
                      )}
                    </>
                  ),
                },
                { key: "jobs", header: "Jobs", align: "right", cell: (line: any) => line.count },
                { key: "gross", header: "Gross", align: "right", cell: (line: any) => money(line.grossGhs) },
                { key: "riders", header: "Riders / collectors", align: "right", cell: (line: any) => money(line.riderShareGhs) },
                { key: "ago", header: "Ago", align: "right", amount: true, cell: (line: any) => money(line.platformShareGhs) },
              ]}
            />
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 rounded-2xl bg-ago-sand px-4 py-3 text-sm sm:grid-cols-4">
              <div>
                <dt className="text-ago-muted">Jobs</dt>
                <dd className="font-bold tabular-nums">{jobsCompletedTotal}</dd>
              </div>
              <div>
                <dt className="text-ago-muted">Gross</dt>
                <dd className="font-bold tabular-nums">
                  {money(
                    (s?.grossServiceFeesGhs || 0) +
                      (data.lines?.adverts?.grossGhs || 0) +
                      (data.lines?.weeklyShopFees?.grossGhs || 0)
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-ago-muted">Riders / collectors</dt>
                <dd className="font-bold tabular-nums">
                  {money((s?.riderEntitlementGhs || 0) + (data.lines?.binFees?.riderShareGhs || 0))}
                </dd>
              </div>
              <div>
                <dt className="text-ago-muted">Ago keeps</dt>
                <dd className="font-display text-lg font-extrabold tabular-nums text-ago-green-deep">{money(s?.ownerKeepGhs)}</dd>
              </div>
            </dl>
          </Disclosure>

          <Disclosure summary="Owner snapshot and pass-through money">
            <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-[20px] border border-ago-line bg-white px-4 py-4">
              <h3 className="font-heading text-lg font-semibold">Not Ago income</h3>
              <p className="mt-1 text-sm text-ago-muted">
                Money that passes through but belongs to vendors, suppliers or customers.
              </p>
              <dl className="mt-4 space-y-2 text-sm">
                <Row
                  label="Shop item sales (vendor)"
                  value={money(data.vendorPassThrough?.shopItemSalesGhs)}
                />
                <Row
                  label="Gas fill (plant)"
                  value={money(data.vendorPassThrough?.gasGoodsGhs)}
                />
                <Row
                  label="Wellness goods (supplier)"
                  value={money(data.vendorPassThrough?.wellnessGoodsGhs)}
                />
                <Row label="MoMo transfer amounts" value="Excluded" />
                <Row label="Static goods estimate" value="Excluded" />
              </dl>
              <p className="mt-3 text-xs text-ago-muted">{data.vendorPassThrough?.note}</p>
            </div>

            <div className="rounded-[20px] border border-ago-green/40 bg-white px-4 py-4">
              <h3 className="font-heading text-lg font-semibold">Owner snapshot</h3>
              <p className="mt-2 text-sm text-ago-muted">
                For this {period} (<strong>{data.period.label}</strong>), the system generated{" "}
                <strong className="tabular-nums text-ago-green-deep">{money(s?.ownerKeepGhs)}</strong>{" "}
                for Ago. Riders earned{" "}
                <strong className="tabular-nums">{money(s?.riderEntitlementGhs)}</strong>; you’ve
                marked <strong className="tabular-nums">{money(s?.ridersPaidGhs)}</strong> paid
                and <strong className="tabular-nums">{money(s?.ridersUnpaidGhs)}</strong> still
                unpaid. Handler pay is{" "}
                <strong className="tabular-nums">{money(s?.handlerPayGhs)}</strong> (
                {money(s?.handlerUnpaidGhs)} unpaid). Still to collect: shelf fees{" "}
                <strong className="tabular-nums">{money(s?.shelfFeesOutstandingGhs)}</strong>, bin
                fees <strong className="tabular-nums">{money(s?.binFeesOutstandingGhs)}</strong>.
                Cash left after rider and handler payments is{" "}
                <strong className="tabular-nums text-ago-green-deep">
                  {money(s?.ownerAfterRiderPaymentsGhs)}
                </strong>
                .
              </p>
              <p className="mt-2 text-xs text-ago-muted">{s?.ownerKeepNote}</p>
            </div>
            </div>
          </Disclosure>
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
    className={`rounded-[20px] border px-4 py-3 ${
      emphasize ? "border-ago-green/50 bg-white" : "border-ago-line bg-white"
    }`}
  >
    <p className="text-xs uppercase tracking-[0.06em] text-ago-muted">{label}</p>
    <p
      className={`mt-1 font-heading text-2xl font-semibold tabular-nums ${
        emphasize ? "text-ago-green-deep" : ""
      }`}
    >
      {value}
    </p>
    {hint && <p className="mt-1 text-xs text-ago-muted">{hint}</p>}
  </div>
);

const Row = ({ label, value }: { label: string; value: string }) => (
  <div className="flex items-baseline justify-between gap-3 border-b border-ago-line/70 py-1.5">
    <dt className="text-ago-muted">{label}</dt>
    <dd className="tabular-nums font-medium">{value}</dd>
  </div>
);

export default FinanceTab;
