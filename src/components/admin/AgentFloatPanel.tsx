import { useState } from "react";
import { toast } from "sonner";
import { useAgentFloats, useTopUpAgentFloat } from "@/api/AdminApi";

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
        <p className="mt-3 text-sm text-ago-ink/50">Loading floats…</p>
      ) : floats.length === 0 ? (
        <p className="mt-3 text-sm text-ago-ink/50">No delivery agents yet.</p>
      ) : (
        <div className="mt-4 overflow-x-auto border-t border-ago-line">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-ago-line text-left text-ago-ink/50">
                <th className="py-2 pr-3 font-heading font-medium">Agent</th>
                <th className="py-2 pr-3 font-heading font-medium">Area</th>
                <th className="py-2 pr-3 font-heading font-medium">Balance</th>
                <th className="py-2 font-heading font-medium">Top up</th>
              </tr>
            </thead>
            <tbody>
              {floats.map((row: any) => (
                <tr key={row.agent._id} className="border-b border-ago-line last:border-0">
                  <td className="py-2 pr-3 font-heading">{row.agent.name}</td>
                  <td className="py-2 pr-3">{row.agent.areaName || "—"}</td>
                  <td
                    className={`py-2 pr-3 tabular-nums ${
                      row.low ? "text-ago-red-deep" : "text-ago-ink"
                    }`}
                  >
                    ₵{Number(row.balanceGhs).toFixed(2)}
                    {row.low ? " · low" : ""}
                  </td>
                  <td className="py-2">
                    <div className="flex gap-1">
                      <input
                        className="h-8 w-24 rounded-[4px] border border-ago-line bg-white px-2 tabular-nums"
                        placeholder="₵"
                        value={amounts[row.agent._id] || ""}
                        onChange={(e) =>
                          setAmounts((prev) => ({ ...prev, [row.agent._id]: e.target.value }))
                        }
                      />
                      <button
                        type="button"
                        className="h-8 border border-ago-green px-2 font-heading text-ago-green-deep"
                        onClick={() => void submit(row.agent._id)}
                      >
                        Add
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export default AgentFloatPanel;
