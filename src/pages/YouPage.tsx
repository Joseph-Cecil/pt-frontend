import { Link, Navigate } from "react-router-dom";
import { toast } from "sonner";
import {
  Bell,
  Bike,
  CalendarClock,
  ChevronRight,
  Gift,
  LifeBuoy,
  MapPin,
  Settings,
  Share2,
  Store,
  type LucideIcon,
} from "lucide-react";
import { useAuth } from "@/auth/AuthProvider";
import { useGetMyUser } from "@/api/MyUserApi";
import { useGetMyJobs } from "@/api/OrderApi";
import { useReferralStats } from "@/api/MeApi";
import { getOrderGrandTotal } from "@/utils/orderTotals";
import { LOYALTY_EVERY_N } from "@/utils/loyalty";
import FallbackImage from "@/components/FallbackImage";
import { cn } from "@/lib/utils";

const MENU: { to: string; label: string; hint: string; icon: LucideIcon }[] = [
  { to: "/places", label: "Places", hint: "Where we find you", icon: MapPin },
  { to: "/settings", label: "Settings", hint: "Name, phone, how we reach you", icon: Settings },
  { to: "/notifications", label: "Notifications", hint: "Order updates and news", icon: Bell },
  { to: "/scheduled", label: "Standing orders", hint: "Orders that repeat", icon: CalendarClock },
  { to: "/help", label: "Help", hint: "Talk to us", icon: LifeBuoy },
  { to: "/ride-with-us", label: "Ride with us", hint: "Earn as an Ago rider", icon: Bike },
];

const initials = (name?: string) =>
  (name || "A")
    .split(" ")
    .filter(Boolean)
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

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
    return (
      <div className="w-full flex-1 bg-white" aria-busy="true">
        <p className="sr-only">Loading…</p>
        <div className="mx-auto max-w-2xl space-y-4 px-4 pt-3 motion-safe:animate-pulse sm:px-6" aria-hidden>
          <div className="h-36 rounded-[28px] bg-ago-sand" />
          <div className="h-32 rounded-[22px] bg-ago-sand" />
          <div className="h-48 rounded-[22px] bg-ago-sand" />
        </div>
      </div>
    );
  }

  const share = async () => {
    const text = `Use my AGO Deliver code ${code} — we both get ₵10 when your first order lands. ${window.location.origin}/login?ref=${encodeURIComponent(code)}`;
    try {
      if (navigator.share) await navigator.share({ text });
      else {
        await navigator.clipboard.writeText(text);
        toast.success("Invite copied — paste it to a friend");
      }
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="w-full flex-1 bg-white font-friendly text-ago-ink">
      <div className="mx-auto w-full max-w-2xl space-y-5 px-4 pb-12 pt-3 sm:px-6">
        {/* Profile */}
        <section className="flex items-center gap-4 rounded-[28px] bg-ago-green p-5 text-white sm:p-7">
          <span className="flex size-16 shrink-0 items-center justify-center rounded-full bg-ago-sun font-display text-2xl font-extrabold text-ago-ink sm:size-20 sm:text-3xl">
            {initials(me?.name)}
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="truncate font-display text-[30px] font-extrabold leading-tight tracking-[-0.03em] sm:text-4xl">
              {me?.name || "Ago person"}
            </h1>
            <p className="truncate text-[15px] tabular-nums text-white/90">
              {me?.phoneNumber || me?.whatsappNumber || "Add your WhatsApp in settings"}
            </p>
          </div>
          <Link
            to="/settings"
            className="hidden h-11 shrink-0 items-center rounded-full bg-ago-green-deep px-4 text-sm font-bold text-white no-underline hover:text-ago-sun sm:inline-flex"
          >
            Edit
          </Link>
        </section>

        {/* Loyalty */}
        <section className="rounded-[22px] bg-ago-sun p-5 lg:p-6">
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-ago-sun-deep">
            Loyalty · {toward} of {LOYALTY_EVERY_N}
          </p>
          <h2 className="mt-1 font-display text-2xl font-extrabold leading-tight tracking-[-0.02em]">
            {toward === 0
              ? `Every ${LOYALTY_EVERY_N}th delivery is free`
              : `${LOYALTY_EVERY_N - toward} more and delivery is on us`}
          </h2>
          <div className="mt-3 flex gap-1.5" aria-hidden>
            {Array.from({ length: LOYALTY_EVERY_N }, (_, i) => (
              <span
                key={i}
                className={cn("h-2.5 flex-1 rounded-full", i < toward ? "bg-ago-ink" : "bg-ago-sun-soft")}
              />
            ))}
          </div>
          {credits > 0 && (
            <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-ago-green px-3 py-1.5 text-sm font-bold text-white">
              <Gift className="size-4" aria-hidden />
              {credits} free deliver{credits === 1 ? "y" : "ies"} waiting
            </p>
          )}
        </section>

        {/* Past orders */}
        <section>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-[22px] font-extrabold tracking-[-0.02em]">Past orders</h2>
            <Link
              to="/order-status"
              className="flex h-11 items-center text-sm font-bold text-ago-green no-underline hover:text-ago-green-deep"
            >
              All orders
            </Link>
          </div>
          <div className="mt-2 space-y-2.5">
            {past.length === 0 ? (
              <p className="rounded-[22px] bg-ago-sand px-5 py-6 text-center text-[15px] text-ago-muted">
                No delivered orders yet.
              </p>
            ) : (
              past.map((o) => (
                <div key={o._id} className="flex items-center gap-3 rounded-[22px] border border-ago-line p-3">
                  <div className="size-14 shrink-0 overflow-hidden rounded-2xl">
                    <FallbackImage
                      srcs={[o.restaurant?.imageUrl]}
                      className="size-full object-cover"
                      fallback={
                        <div className="flex size-full items-center justify-center bg-ago-green-tint text-ago-green-deep">
                          <Store className="size-6" aria-hidden />
                        </div>
                      }
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold">{o.restaurant?.restaurantName || "Shop"}</p>
                    <p className="text-sm tabular-nums text-ago-muted">
                      {new Date(o.createdAt).toLocaleDateString()} · ₵{getOrderGrandTotal(o).toFixed(2)}
                    </p>
                  </div>
                  <Link
                    to={`/detail/${o.restaurant?._id || ""}`}
                    className="inline-flex h-10 shrink-0 items-center rounded-full bg-ago-ink px-4 text-sm font-bold text-white no-underline transition-transform hover:bg-ago-green-deep hover:text-white active:scale-[0.96]"
                  >
                    Order again
                  </Link>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Referral */}
        <section className="rounded-[22px] bg-ago-ink p-5 text-white lg:p-6">
          <span className="inline-block rounded-full bg-ago-sun px-3 py-1 text-xs font-bold uppercase tracking-[0.06em] text-ago-ink">
            Bring your people
          </span>
          <h2 className="mt-2 font-display text-2xl font-extrabold tracking-[-0.02em]">
            ₵10 for you · <span className="text-ago-sun">₵10 for them</span>
          </h2>
          <p className="mt-1 text-[15px] text-white/85">
            {referral
              ? `${referral.friendsJoined} friend${referral.friendsJoined === 1 ? "" : "s"} joined · ₵${Number(referral.earnedGhs).toFixed(0)} earned so far`
              : "Share your code. First delivered order unlocks both credits."}
          </p>
          {code && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <code className="rounded-xl border-2 border-dashed border-white/30 px-4 py-2.5 font-mono text-lg font-bold tracking-[0.08em]">
                {code}
              </code>
              <button
                type="button"
                onClick={() => void share()}
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-ago-red px-5 text-[15px] font-bold text-white transition-transform hover:bg-ago-red-deep active:scale-[0.96]"
              >
                <Share2 className="size-4" aria-hidden />
                Share
              </button>
            </div>
          )}
          <Link
            to="/referral"
            className="mt-2 inline-flex h-11 items-center text-sm font-bold text-ago-sun no-underline hover:text-white"
          >
            Referral details →
          </Link>
        </section>

        {/* Menu */}
        <nav aria-label="Your account" className="overflow-hidden rounded-[22px] border border-ago-line">
          {MENU.map(({ to, label, hint, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="flex items-center gap-3 border-b border-ago-line px-4 py-3 text-ago-ink no-underline transition-colors last:border-b-0 hover:bg-ago-sand hover:text-ago-ink"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ago-green-tint text-ago-green-deep">
                <Icon className="size-5" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold">{label}</span>
                <span className="block text-sm text-ago-muted">{hint}</span>
              </span>
              <ChevronRight className="size-5 text-ago-muted" aria-hidden />
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
};

export default YouPage;
