import { Navigate } from "react-router-dom";
import { toast } from "sonner";
import { Gift, Share2, ShoppingBag, UserPlus } from "lucide-react";
import { useAuth } from "@/auth/AuthProvider";
import { useReferralStats } from "@/api/MeApi";
import AccountShell from "@/components/account/AccountShell";

const ReferralPage = () => {
  const { isAuthenticated } = useAuth();
  const { data, isLoading } = useReferralStats();

  if (!isAuthenticated) return <Navigate to="/login?returnTo=/referral" replace />;

  const discountPct = data?.refereeFirstOrderDiscountPct ?? 50;
  const needed = data?.referralsNeeded ?? 2;
  const towardNext = data?.towardNextFreeDelivery ?? 0;
  const freeEarned = data?.freeDeliveriesEarned ?? 0;
  const qualified = data?.qualifiedReferrals ?? 0;

  const steps = [
    { icon: Share2, title: "Share your code", body: "Send it on WhatsApp, or anywhere your people are." },
    { icon: UserPlus, title: "They sign up with it", body: `They get ${discountPct}% off delivery on their first order.` },
    { icon: ShoppingBag, title: `Every ${needed} delivered orders`, body: "When 2 of your referrals get their first order delivered, you earn 1 free delivery in your neighbourhood." },
  ];

  const code = data?.referralCode;
  const share = code
    ? `Use my AGO Deliver code ${code} to get ${discountPct}% off delivery on your first order. ${window.location.origin}/login?ref=${encodeURIComponent(code)}`
    : "";

  return (
    <AccountShell
      title="Bring your people"
      subtitle={`Every ${needed} friends whose first order is delivered → 1 free neighbourhood delivery for you, and ${discountPct}% off delivery for them.`}
    >
      {isLoading ? (
        <div className="mt-6 h-60 rounded-[28px] bg-ago-sand motion-safe:animate-pulse" aria-busy="true">
          <p className="sr-only">Loading…</p>
        </div>
      ) : (
        <>
          <section className="mt-6 rounded-[28px] bg-ago-ink p-5 text-white sm:p-8">
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-2xl bg-white/10 p-4">
                <p className="font-display text-3xl font-extrabold tabular-nums text-ago-sun sm:text-4xl">
                  {data?.friendsJoined ?? 0}
                </p>
                <p className="text-xs text-white/85 sm:text-sm">friends joined</p>
              </div>
              <div className="rounded-2xl bg-white/10 p-4">
                <p className="font-display text-3xl font-extrabold tabular-nums text-ago-sun sm:text-4xl">
                  {towardNext}/{needed}
                </p>
                <p className="text-xs text-white/85 sm:text-sm">to next free delivery</p>
              </div>
              <div className="rounded-2xl bg-white/10 p-4">
                <p className="font-display text-3xl font-extrabold tabular-nums text-ago-sun sm:text-4xl">
                  {freeEarned}
                </p>
                <p className="text-xs text-white/85 sm:text-sm">free deliveries earned</p>
              </div>
            </div>
            {qualified > 0 && (
              <p className="mt-3 text-xs text-white/75">
                {qualified} completed {qualified === 1 ? "referral" : "referrals"} so far · Free deliveries apply automatically on same-neighbourhood orders.
              </p>
            )}
            {code && (
              <>
                <p className="mt-6 text-xs font-bold uppercase tracking-[0.08em] text-white/70">Your code</p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <code className="rounded-xl border-2 border-dashed border-white/30 px-4 py-2.5 font-mono text-xl font-bold tracking-[0.1em]">
                    {code}
                  </code>
                  <button
                    type="button"
                    className="inline-flex h-12 items-center gap-2 rounded-xl bg-ago-red px-5 text-[15px] font-bold text-white transition-transform hover:bg-ago-red-deep active:scale-[0.96]"
                    onClick={async () => {
                      try {
                        if (navigator.share) await navigator.share({ text: share });
                        else {
                          await navigator.clipboard.writeText(share);
                          toast.success("Invite copied — paste it to a friend");
                        }
                      } catch {
                        /* ignore */
                      }
                    }}
                  >
                    <Share2 className="size-4" aria-hidden />
                    Share
                  </button>
                </div>
              </>
            )}
          </section>

          <section className="mt-5 rounded-[22px] border border-ago-line p-5 lg:p-6">
            <h2 className="flex items-center gap-2 font-display text-xl font-extrabold tracking-[-0.02em]">
              <Gift className="size-5 text-ago-green" aria-hidden />
              How it works
            </h2>
            <ol className="mt-4 space-y-4">
              {steps.map(({ icon: Icon, title, body }, i) => (
                <li key={title} className="flex items-start gap-3">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-ago-green-tint text-ago-green-deep">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <span className="pt-0.5">
                    <span className="block font-bold">
                      {i + 1}. {title}
                    </span>
                    <span className="block text-sm text-ago-muted">{body}</span>
                  </span>
                </li>
              ))}
            </ol>
          </section>
        </>
      )}
    </AccountShell>
  );
};

export default ReferralPage;
