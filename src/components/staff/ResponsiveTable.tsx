import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { EmptyState, useShowMore } from "./StaffUi";

export type Column<T> = {
  key: string;
  header: ReactNode;
  cell: (row: T) => ReactNode;
  align?: "left" | "right";
  /** Card title on phones. */
  primary?: boolean;
  /** Shown top-right on the phone card; money is never truncated. */
  amount?: boolean;
  /** Leave out of the phone card's detail list. */
  hideOnCard?: boolean;
  className?: string;
};

/**
 * Data table from md up; below md each row becomes a card: title, amount on
 * the right, details underneath, and actions as full-width buttons. Long lists
 * show `pageSize` rows and a "Show more" button.
 */
function ResponsiveTable<T>({
  rows,
  columns,
  rowKey,
  actions,
  empty = "Nothing here yet.",
  pageSize = 10,
  caption,
  className,
}: {
  rows: T[];
  columns: Column<T>[];
  rowKey: (row: T, index: number) => string;
  /** Row actions; on phones they stack full-width inside the card. */
  actions?: (row: T) => ReactNode;
  empty?: ReactNode;
  pageSize?: number;
  caption?: string;
  className?: string;
}) {
  const { visible, button } = useShowMore(rows, pageSize);
  if (rows.length === 0) return <EmptyState>{empty}</EmptyState>;

  const primary = columns.find((c) => c.primary) ?? columns[0];
  const amount = columns.find((c) => c.amount);
  const details = columns.filter((c) => c !== primary && c !== amount && !c.hideOnCard);

  return (
    <div className={className}>
      {/* Phones: cards */}
      <ul className="space-y-3 md:hidden">
        {visible.map((row, i) => (
          <li key={rowKey(row, i)} className="rounded-[20px] border border-ago-line bg-white p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 text-[15px] font-bold leading-snug text-ago-ink">{primary.cell(row)}</div>
              {amount ? (
                <div className="shrink-0 whitespace-nowrap text-right font-display text-lg font-extrabold tabular-nums text-ago-ink">
                  {amount.cell(row)}
                </div>
              ) : null}
            </div>
            {details.length > 0 && (
              <dl className="mt-2 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1.5 text-sm">
                {details.map((c) => (
                  <div key={c.key} className="contents">
                    <dt className="text-ago-muted">{c.header}</dt>
                    <dd className="min-w-0 break-words text-right text-ago-ink">{c.cell(row)}</dd>
                  </div>
                ))}
              </dl>
            )}
            {actions ? <div className="mt-3 grid gap-2 [&>*]:w-full">{actions(row)}</div> : null}
          </li>
        ))}
      </ul>

      {/* md and up: table */}
      <div className="hidden overflow-x-auto rounded-[20px] border border-ago-line md:block">
        <table className="w-full text-left text-sm">
          {caption ? <caption className="sr-only">{caption}</caption> : null}
          <thead className="bg-ago-sand">
            <tr>
              {columns.map((c) => (
                <th
                  key={c.key}
                  scope="col"
                  className={cn(
                    "whitespace-nowrap px-4 py-3 text-xs font-bold uppercase tracking-[0.06em] text-ago-muted",
                    c.align === "right" && "text-right"
                  )}
                >
                  {c.header}
                </th>
              ))}
              {actions ? (
                <th scope="col" className="px-4 py-3 text-right text-xs font-bold uppercase tracking-[0.06em] text-ago-muted">
                  <span className="sr-only">Actions</span>
                </th>
              ) : null}
            </tr>
          </thead>
          <tbody className="divide-y divide-ago-line">
            {visible.map((row, i) => (
              <tr key={rowKey(row, i)} className="align-top">
                {columns.map((c) => (
                  <td
                    key={c.key}
                    className={cn(
                      "px-4 py-3 text-ago-ink",
                      c.align === "right" && "whitespace-nowrap text-right tabular-nums",
                      c.primary && "font-bold",
                      c.className
                    )}
                  >
                    {c.cell(row)}
                  </td>
                ))}
                {actions ? (
                  <td className="px-4 py-2.5 text-right">
                    <div className="flex flex-wrap justify-end gap-2">{actions(row)}</div>
                  </td>
                ) : null}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {button}
    </div>
  );
}

export default ResponsiveTable;
