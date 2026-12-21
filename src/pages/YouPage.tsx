import { Link, Navigate } from "react-router-dom";
import { useAuth } from "@/auth/AuthProvider";
import { useGetMyUser } from "@/api/MyUserApi";
import { useGetMyJobs } from "@/api/OrderApi";
import { useReferralStats } from "@/api/MeApi";
import { getOrderGrandTotal } from "@/utils/orderTotals";
import { LOYALTY_EVERY_N } from "@/utils/loyalty";

const YouPage = () => {
  const { isAuthenticated, user } = useAuth();
  const { currentUser, isLoading } = useGetMyUser();
  const { jobs } = useGetMyJobs();
  const { data: referral } = useReferralStats();

  if (!isAuthenticated) return <Navigate to="/login?returnTo=/user-profile" replace />;

  const me = currentUser || (user as any);
  const completed = Number(me?.completedOrdersCount || 0);
  const toward = completed % LOYALTY_EVERY_N;
  const credits = Number(me?.freeDeliveryCredits || 0);
  const past = (jobs?.shopOrders || []).filter((o) => o.status === "delivered").slice(0, 5);
  const code = referral?.referralCode || me?.referralCode;

  if (isLoading && !me) {
    return <div className="bg-paper px-4 py-16 text-center text-ink">Loading…</div>;
  }

  return (
    <div className="min-h-[calc(100vh-200px)] bg-paper px-4 py-6 text-ink">
      <div className="mx-auto max-w-xl">
        <p className="kicker">You</p>
        <h1 className="font-heading text-3xl font-semibold text-balance">
          {me?.name || "Ago person"}
        </h1>
        <p className="mt-1 text-sm text-ink/70">
          {me?.phoneNumber || me?.whatsappNumber || "Add your WhatsApp in settings"}
        </p>

        <section className="mt-8 rounded-[4px] border border-divider bg-white p-4">
          <p className="text-xs uppercase tracking-[0.16em] text-gold-deep">Loyalty</p>
          <p className="mt-1 font-heading text-2xl font-semibold">
            Free delivery at {LOYALTY_EVERY_N} orders · {toward} / {LOYALTY_EVERY_N}
          </p>
          <p className="mt-1 text-sm text-ink/70">
            {LOYALTY_EVERY_N - toward === LOYALTY_EVERY_N
              ? "Start ordering — every fifth delivery is free."
              : `${LOYALTY_EVERY_N - toward} more and your next delivery is on us.`}
          </p>
          {credits > 0 && (
            <p className="mt-2 text-sm text-gold-deep">
              You have {credits} free deliver{credits === 1 ? "y" : "ies"} waiting.
            </p>
          )}
        </section>

        <section className="mt-8">
          <div className="flex items-baseline justify-between">
            <h2 className="font-heading text-xl font-semibold">Past orders</h2>
            <Link to="/order-status" className="text-sm text-gold-deep">
              All jobs
            </Link>
          </div>
          <div className="mt-3 divide-y divide-divider border-y border-divider">
            {past.length === 0 ? (
              <p className="py-6 text-sm text-ink/60">No delivered orders yet.</p>
            ) : (
              past.map((o) => (
                <div key={o._id} className="flex items-center justify-between gap-3 py-3.5">
                  <div className="min-w-0">
                    <p className="font-heading font-semibold">
                      {o.restaurant?.restaurantName || "Shop"}
                    </p>
                    <p className="text-xs text-ink/55">
                      {new Date(o.createdAt).toLocaleDateString()} · ₵
                      {getOrderGrandTotal(o).toFixed(2)}
                    </p>
                  </div>
                  <Link
                    to={`/detail/${o.restaurant?._id || ""}`}
                    className="shrink-0 rounded-[4px] border border-gold px-3 py-1.5 text-sm font-heading font-semibold text-gold-deep no-underline"
                  >
                    Again
                  </Link>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="mt-8 rounded-[4px] border border-divider bg-white p-4">
          <p className="text-xs uppercase tracking-[0.16em] text-gold-deep">Bring your people</p>
          <h2 className="mt-1 font-heading text-xl font-semibold">₵10 for you · ₵10 for them</h2>
          <p className="mt-1 text-sm text-ink/70">
            {referral
              ? `${referral.friendsJoined} friend${referral.friendsJoined === 1 ? "" : "s"} joined · ₵${Number(referral.earnedGhs).toFixed(0)} earned so far`
              : "Share your code. First delivered order unlocks both credits."}
          </p>
          {code && (
            <div className="mt-3 flex items-center gap-2">
              <code className="rounded-[4px] border border-divider bg-paper px-3 py-2 font-mono text-sm">
                {code}
              </code>
              <button
                type="button"
                className="h-10 rounded-[4px] border border-gold px-3 text-sm font-heading font-semibold text-gold-deep"
                onClick={async () => {
                  const text = `Use my AGO Deliver code ${code} — we both get ₵10 when your first order lands. ${window.location.origin}/login?ref=${encodeURIComponent(code)}`;
                  try {
                    if (navigator.share) await navigator.share({ text });
                    else {
                      await navigator.clipboard.writeText(text);
                    }
                  } catch {
                    /* ignore */
                  }
                }}
              >
                Share
              </button>
            </div>
          )}
          <Link to="/referral" className="mt-3 inline-block text-sm text-gold-deep">
            Referral details →
          </Link>
        </section>

        <nav className="mt-8 grid gap-2 text-sm">
          <Link to="/places" className="rounded-[4px] border border-divider bg-white px-4 py-3 text-ink no-underline">
            Places
          </Link>
          <Link to="/settings" className="rounded-[4px] border border-divider bg-white px-4 py-3 text-ink no-underline">
            Settings
          </Link>
          <Link to="/notifications" className="rounded-[4px] border border-divider bg-white px-4 py-3 text-ink no-underline">
            Notifications
          </Link>
          <Link to="/scheduled" className="rounded-[4px] border border-divider bg-white px-4 py-3 text-ink no-underline">
            Standing orders
          </Link>
          <Link to="/help" className="rounded-[4px] border border-divider bg-white px-4 py-3 text-ink no-underline">
            Help
          </Link>
          <Link to="/ride-with-us" className="rounded-[4px] border border-divider bg-white px-4 py-3 text-ink no-underline">
            Ride with us
          </Link>
        </nav>
      </div>
    </div>
  );
};

export default YouPage;
