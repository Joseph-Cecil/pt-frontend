import { useEffect, useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "@/auth/AuthProvider";
import { apiFetch } from "@/api/apiFetch";

/**
 * v1 host_pays only — each_pays needs MoMo intents.
 */
const GroupOrderPage = () => {
  const { code } = useParams();
  const { isAuthenticated, user } = useAuth();
  const [group, setGroup] = useState<any | null>(null);
  const [loading, setLoading] = useState(Boolean(code));

  useEffect(() => {
    if (!code) return;
    apiFetch(`/api/group-orders/${encodeURIComponent(code)}`)
      .then(async (res) => {
        if (!res.ok) throw new Error("Not found");
        setGroup(await res.json());
      })
      .catch(() => toast.error("Group not found"))
      .finally(() => setLoading(false));
  }, [code]);

  if (!isAuthenticated && !code) {
    return <Navigate to="/login?returnTo=/group" replace />;
  }

  return (
    <div className="mx-auto max-w-xl text-ink">
        <p className="kicker">Group order</p>
        <h1 className="font-heading text-3xl font-semibold">One bill · host pays</h1>
        <p className="mt-2 text-sm text-ink/70">
          Friends add items; you settle once. Split-each is coming when MoMo intents are live.
        </p>

        {loading ? (
          <p className="mt-6 text-sm text-ink/60">Loading…</p>
        ) : group ? (
          <div className="mt-6 rounded-[4px] border border-divider bg-white p-4">
            <p className="font-mono text-sm">{group.code}</p>
            <p className="font-heading text-xl font-semibold">
              {group.restaurant?.restaurantName || "Shop"}
            </p>
            <p className="text-sm capitalize text-ink/60">{group.status}</p>
            <ul className="mt-3 space-y-1 text-sm">
              {(group.members || []).map((m: any) => (
                <li key={m._id || m.name}>
                  {m.name} · ₵{Number(m.subtotal).toFixed(2)}
                </li>
              ))}
            </ul>
            {String(group.host?._id || group.host) === String(user?._id) && group.status === "open" && (
              <button
                type="button"
                className="mt-4 flex h-11 w-full items-center justify-center rounded-[4px] border border-gold font-heading font-semibold text-gold-deep"
                onClick={async () => {
                  const res = await apiFetch(`/api/group-orders/${group._id}/close`, {
                    method: "POST",
                    body: "{}",
                  });
                  const body = await res.json().catch(() => null);
                  if (!res.ok) {
                    toast.error(body?.message || "Could not close");
                    return;
                  }
                  toast.success("Order placed");
                  setGroup(body.group);
                }}
              >
                Close & place order
              </button>
            )}
          </div>
        ) : (
          <p className="mt-6 text-sm text-ink/70">
            Open a group from a shop (coming) or join with a code in the URL:{" "}
            <code>/group/LUNCH-XXXX</code>
          </p>
        )}
    </div>
  );
};

export default GroupOrderPage;
