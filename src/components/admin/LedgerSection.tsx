import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { useToggleLedgerPaid, type LedgerKind } from "@/api/AdminApi";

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
}) => {
  const { toggle } = useToggleLedgerPaid();
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [openWeek, setOpenWeek] = useState<string | null>(null);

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
    <section className="rounded-[4px] border border-ago-line bg-white px-4 py-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="kicker">{kicker}</p>
          <h3 className="font-heading text-lg font-semibold">{title}</h3>
          <p className="mt-1 max-w-2xl text-sm text-ago-ink/65">{description}</p>
        </div>
        {actions}
      </div>

      {!weeks.length && <p className="mt-4 text-sm text-ago-ink/50">{emptyText}</p>}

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
                  <p className="mt-0.5 text-xs text-ago-ink/55">
                    {week.rows.length} row{week.rows.length === 1 ? "" : "s"} · unpaid{" "}
                    {money(week.unpaidGhs)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-heading text-lg font-semibold tabular-nums text-ago-green-deep">
                    {money(week.totalGhs)}
                  </p>
                  <p className="text-xs text-ago-ink/50">
                    {money(week.paidGhs)} {paidLabel.toLowerCase()}
                  </p>
                </div>
              </button>

              {isOpen && (
                <div className="mt-3 overflow-x-auto border border-ago-line">
                  <table className="w-full min-w-[32rem] text-left text-sm">
                    <tbody className="divide-y divide-ago-line">
                      {week.rows.map((row) => (
                        <tr key={row.id}>
                          <td className="px-3 py-3">
                            <p className="font-medium">{row.name}</p>
                            {row.detail && <p className="mt-0.5 text-xs text-ago-ink/50">{row.detail}</p>}
                          </td>
                          <td className="px-3 py-3 font-heading font-semibold tabular-nums">
                            {money(row.amountGhs)}
                          </td>
                          <td className="px-3 py-3">
                            <span
                              className={
                                row.isPaid
                                  ? "text-xs uppercase tracking-wide text-ago-green-deep"
                                  : "text-xs uppercase tracking-wide text-ago-sun-deep"
                              }
                            >
                              {row.isPaid ? paidLabel : "Unpaid"}
                            </span>
                          </td>
                          <td className="px-3 py-3 text-right">
                            <button
                              type="button"
                              disabled={togglingId === row.id}
                              className="h-8 border border-ago-green px-2 font-heading text-xs font-semibold text-ago-green-deep disabled:opacity-50"
                              onClick={() => void onToggle(row)}
                            >
                              {togglingId === row.id ? "…" : row.isPaid ? "Undo" : `Mark ${paidLabel.toLowerCase()}`}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default LedgerSection;
