import { useState } from "react";
import { toast } from "sonner";
import { useAgentFloats, useTopUpAgentFloat } from "@/api/AdminApi";
import ResponsiveTable from "@/components/staff/ResponsiveTable";
import { EmptyState, StaffSkeleton } from "@/components/staff/StaffUi";
import { staffBtn, staffField, staffInput } from "@/components/staff/staffStyles";
import { cn } from "@/lib/utils";

const AgentFloatPanel = () => {
  const { data, isLoading } = useAgentFloats();
  const { topUp } = useTopUpAgentFloat();
  const [amounts, setAmounts] = useState<Record<string, string>>({});
  const floats = data?.floats ?? [];

  const submit = async (agentId: string) => {
    const amountGhs = Number(amounts[agentId]);
    if (!amountGhs) return;
    try {
      await topUp({ agentId, amountGhs });
      toast.success("Float topped up");
      setAmounts((prev) => ({ ...prev, [agentId]: "" }));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Top-up failed");
    }
  };

  return (
    <section className="mt-6">
      <p className="kicker">MoMo float</p>
      <h3 className="mt-1 font-heading text-xl font-semibold">Agent balances</h3>
      {isLoading ? (
        <StaffSkeleton className="mt-3" rows={2} />
      ) : floats.length === 0 ? (
        <EmptyState>No delivery agents yet. Riders appear here once they sign up.</EmptyState>
      ) : (
        <ResponsiveTable
          className="mt-4"
          caption="Agent float balances"
          rows={floats}
          rowKey={(row: any) => row.agent._id}
          columns={[
            { key: "agent", header: "Agent", primary: true, cell: (row: any) => row.agent.name },
            { key: "area", header: "Area", cell: (row: any) => row.agent.areaName || "—" },
            {
              key: "balance",
              header: "Balance",
              align: "right",
              amount: true,
              cell: (row: any) => (
                <span className={row.low ? "text-ago-red-deep" : undefined}>
                  ₵{Number(row.balanceGhs).toFixed(2)}
                  {row.low ? <span className="ml-1.5 align-middle text-xs font-bold uppercase">Low</span> : null}
                </span>
              ),
            },
          ]}
          actions={(row: any) => (
            <div className="flex items-end gap-2 md:w-64">
              <label className={cn(staffField, "flex-1 text-left")}>
                <span className="md:sr-only">Top up (₵)</span>
                <input
                  className={cn(staffInput, "tabular-nums md:h-11")}
                  inputMode="decimal"
                  aria-label={`Top up amount for ${row.agent.name}`}
                  placeholder="0.00"
                  value={amounts[row.agent._id] || ""}
                  onChange={(e) => setAmounts((prev) => ({ ...prev, [row.agent._id]: e.target.value }))}
                />
              </label>
              <button type="button" className={cn(staffBtn.primary, "md:min-h-11")} onClick={() => void submit(row.agent._id)}>
                Add
              </button>
            </div>
          )}
        />
      )}
    </section>
  );
};

export default AgentFloatPanel;
