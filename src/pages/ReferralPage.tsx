import { Navigate } from "react-router-dom";
import { useAuth } from "@/auth/AuthProvider";
import { useReferralStats } from "@/api/MeApi";

const ReferralPage = () => {
  const { isAuthenticated } = useAuth();
  const { data, isLoading } = useReferralStats();

  if (!isAuthenticated) return <Navigate to="/login?returnTo=/referral" replace />;

  const code = data?.referralCode;
  const share = code
    ? `Use my AGO Deliver code ${code} — we both get ₵10 when your first order lands. ${window.location.origin}/login?ref=${encodeURIComponent(code)}`
    : "";

  return (
    <div className="mx-auto max-w-xl text-ink">
        <p className="kicker">Referral</p>
        <h1 className="font-heading text-3xl font-semibold">Bring your people</h1>
        <p className="mt-2 text-sm text-ink/70">₵10 for you · ₵10 for them on their first delivered order.</p>

        {isLoading ? (
          <p className="mt-6 text-sm text-ink/60">Loading…</p>
        ) : (
          <>
            <p className="mt-6 font-heading text-2xl font-semibold">
              {data?.friendsJoined ?? 0} friends joined · ₵{Number(data?.earnedGhs || 0).toFixed(0)}{" "}
              earned so far
            </p>
            {code && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <code className="rounded-[4px] border border-divider bg-white px-4 py-2 font-mono">
                  {code}
                </code>
                <button
                  type="button"
                  className="h-10 rounded-[4px] border border-gold px-4 font-heading font-semibold text-gold-deep"
                  onClick={async () => {
                    try {
                      if (navigator.share) await navigator.share({ text: share });
                      else await navigator.clipboard.writeText(share);
                    } catch {
                      /* ignore */
                    }
                  }}
                >
                  Share
                </button>
              </div>
            )}
          </>
        )}
    </div>
  );
};

export default ReferralPage;
