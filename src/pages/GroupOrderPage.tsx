import { useEffect, useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { Store, Users } from "lucide-react";
import { useAuth } from "@/auth/AuthProvider";
import { apiFetch } from "@/api/apiFetch";
import AccountShell from "@/components/account/AccountShell";
import StatusPill from "@/components/StatusPill";
import { redButtonClass } from "@/lib/formStyles";
import { cn } from "@/lib/utils";

type GroupMember = { _id?: string; name: string; subtotal?: number | string };
type Group = {
  _id: string;
  code: string;
  status: string;
  restaurant?: { restaurantName?: string };
  host?: { _id?: string } | string;
  members?: GroupMember[];
};

/**
 * v1 host_pays only — each_pays needs MoMo intents.
 */
const GroupOrderPage = () => {
  const { code } = useParams();
  const { isAuthenticated, user } = useAuth();
  const [group, setGroup] = useState<Group | null>(null);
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

  const hostId = group && (typeof group.host === "string" ? group.host : group.host?._id);
  const members = group?.members || [];
  const groupTotal = members.reduce((sum, m) => sum + Number(m.subtotal || 0), 0);

  return (
    <AccountShell
      title="One bill · host pays"
      subtitle="Friends add items; you settle once. Split-each is coming when MoMo intents are live."
      backTo={isAuthenticated ? "/user-profile" : null}
    >
      {loading ? (
        <div className="mt-6 h-56 rounded-[22px] bg-ago-sand motion-safe:animate-pulse" aria-busy="true">
          <p className="sr-only">Loading…</p>
        </div>
      ) : group ? (
        <section className="mt-6 overflow-hidden rounded-[22px] border border-ago-line">
          <div className="flex items-center gap-3 bg-ago-green p-5 text-white">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-ago-green-soft">
              <Store className="size-6" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-2xl font-extrabold tracking-[-0.02em]">
                {group.restaurant?.restaurantName || "Shop"}
              </p>
              <p className="font-mono text-sm text-white/85">{group.code}</p>
            </div>
            <StatusPill status={group.status} />
          </div>
          <div className="p-5">
            <h2 className="flex items-center gap-2 font-bold">
              <Users className="size-4 text-ago-green" aria-hidden />
              Who’s in ({members.length})
            </h2>
            <ul className="mt-3 divide-y divide-ago-line">
              {members.map((m) => (
                <li key={m._id || m.name} className="flex items-center justify-between gap-3 py-2.5">
                  <span className="flex items-center gap-2.5">
                    <span className="flex size-9 items-center justify-center rounded-full bg-ago-sun text-sm font-bold">
                      {(m.name || "?").slice(0, 1).toUpperCase()}
                    </span>
                    {m.name}
                  </span>
                  <span className="tabular-nums">₵{Number(m.subtotal).toFixed(2)}</span>
                </li>
              ))}
            </ul>
            {members.length > 0 && (
              <p className="mt-2 flex items-baseline justify-between border-t border-ago-line pt-3">
                <span className="font-bold">Group total</span>
                <span className="font-display text-2xl font-extrabold tabular-nums">₵{groupTotal.toFixed(2)}</span>
              </p>
            )}
            {String(hostId) === String(user?._id) && group.status === "open" && (
              <button
                type="button"
                className={cn(redButtonClass, "mt-5")}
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
                  if (body.leftOut?.length) {
                    toast.warning(`Not included, sold out or off the menu: ${body.leftOut.join(", ")}`);
                  }
                  setGroup(body.group);
                }}
              >
                Close & place order
              </button>
            )}
          </div>
        </section>
      ) : (
        <div className="mt-6 rounded-[22px] bg-ago-sand px-5 py-10 text-center">
          <span className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-ago-sun">
            <Users className="size-6" aria-hidden />
          </span>
          <p className="font-display text-2xl font-extrabold tracking-[-0.02em]">Join a group</p>
          <p className="mx-auto mt-2 max-w-sm text-[15px] text-ago-muted">
            Open a group from a shop (coming) or join with a code in the link, like{" "}
            <code className="rounded-md bg-white px-1.5 py-0.5 font-mono text-ago-ink">/group/LUNCH-XXXX</code>
          </p>
        </div>
      )}
    </AccountShell>
  );
};

export default GroupOrderPage;
