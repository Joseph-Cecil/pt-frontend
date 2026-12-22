import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { useToggleLedgerPaid, type LedgerKind } from "@/api/AdminApi";
import ResponsiveTable from "@/components/staff/ResponsiveTable";
import { StatusBadge } from "@/components/staff/StaffUi";
import { staffBtn } from "@/components/staff/staffStyles";
import { ChevronDown } from "lucide-react";

export type LedgerRow = {
  id: string;
  name: string;
  detail: string;
  amountGhs: number;
  isPaid: boolean;
  paidAt: string | null;
};

export type LedgerWeek = {
  weekStart: string;
  weekEnd: string;
  label: string;
  totalGhs: number;
  paidGhs: number;
  unpaidGhs: number;
  rows: LedgerRow[];
};

const money = (n: number | undefined | null) => `₵${Number(n || 0).toFixed(2)}`;

/** Week-grouped paid/unpaid ledger (shelf fees, bin collector fees, handler pay). */
const LedgerSection = ({
  kind,
  kicker,
  title,
  description,
  weeks,
  paidLabel,
  emptyText,
  actions,
  defaultOpen = false,
}: {
  kind: LedgerKind;
  kicker: string;
  title: string;
  description: string;
  weeks: LedgerWeek[];
  /** Status word when isPaid — "Collected" for money owed to Ago, "Paid" for money Ago pays out. */
  paidLabel: string;
  emptyText: string;
  actions?: ReactNode;
  /** Ledgers start collapsed so long Finance pages lead with the summary. */
  defaultOpen?: boolean;
}) => {
  const { toggle } = useToggleLedgerPaid();
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [openWeek, setOpenWeek] = useState<string | null>(null);
  const unpaidTotal = weeks.reduce((sum, w) => sum + (w.unpaidGhs || 0), 0);

  const onToggle = async (row: LedgerRow) => {
    setTogglingId(row.id);
    try {
      await toggle(kind, row.id);
      toast.success(row.isPaid ? `${row.name} marked unpaid` : `${row.name} marked ${paidLabel.toLowerCase()}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update");
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <details open={defaultOpen} className="group rounded-[20px] border border-ago-line bg-white">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0">
          <span className="kicker block">{kicker}</span>
          <span className="block font-display text-lg font-extrabold tracking-[-0.02em] text-ago-ink">{title}</span>
          <span className="block text-sm tabular-nums text-ago-muted">
            {weeks.length
              ? `${weeks.length} week${weeks.length === 1 ? "" : "s"} · ${money(unpaidTotal)} unpaid`
              : "Nothing this period"}
          </span>
        </span>
        <ChevronDown className="size-5 shrink-0 text-ago-muted transition-transform group-open:rotate-180" aria-hidden />
      </summary>
      <div className="border-t border-ago-line px-4 pb-4 pt-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <p className="max-w-2xl text-sm text-ago-muted">{description}</p>
        {actions}
      </div>

      {!weeks.length && <p className="mt-4 text-[15px] text-ago-muted">{emptyText}</p>}

      <ul className="mt-4 divide-y divide-ago-line border-t border-ago-line">
        {weeks.map((week, index) => {
          const key = String(week.weekStart);
          const isOpen = openWeek === key || (openWeek === null && index === 0);
          return (
            <li key={key} className="py-3">
              <button
                type="button"
                className="flex w-full items-start justify-between gap-3 text-left"
                onClick={() => setOpenWeek(isOpen ? "__closed__" : key)}
              >
                <div>
                  <p className="font-heading font-semibold">{week.label}</p>
                  <p className="mt-0.5 text-xs text-ago-muted">
                    {week.rows.length} row{week.rows.length === 1 ? "" : "s"} · unpaid{" "}
                    {money(week.unpaidGhs)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-heading text-lg font-semibold tabular-nums text-ago-green-deep">
                    {money(week.totalGhs)}
                  </p>
                  <p className="text-xs text-ago-muted">
                    {money(week.paidGhs)} {paidLabel.toLowerCase()}
                  </p>
                </div>
              </button>

              {isOpen && (
                <ResponsiveTable
                  className="mt-3"
                  caption={week.label}
                  rows={week.rows}
                  rowKey={(row) => String(row.id)}
                  columns={[
                    {
                      key: "name",
                      header: "Name",
                      primary: true,
                      cell: (row) => (
                        <>
                          <span className="block">{row.name}</span>
                          {row.detail && <span className="block text-[13px] font-normal text-ago-muted">{row.detail}</span>}
                        </>
                      ),
                    },
                    { key: "amount", header: "Amount", align: "right", amount: true, cell: (row) => money(row.amountGhs) },
                    {
                      key: "status",
                      header: "Status",
                      cell: (row) => (
                        <StatusBadge tone={row.isPaid ? "on" : "warn"}>{row.isPaid ? paidLabel : "Unpaid"}</StatusBadge>
                      ),
                    },
                  ]}
                  actions={(row) => (
                    <button
                      type="button"
                      disabled={togglingId === row.id}
                      className={row.isPaid ? staffBtn.secondary : staffBtn.primary}
                      onClick={() => void onToggle(row)}
                    >
                      {togglingId === row.id ? "Saving…" : row.isPaid ? "Undo" : `Mark ${paidLabel.toLowerCase()}`}
                    </button>
                  )}
                />
              )}
            </li>
          );
        })}
      </ul>
      </div>
    </details>
  );
};

export default LedgerSection;
