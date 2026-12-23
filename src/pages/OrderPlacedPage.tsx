import { Link, useParams, useSearchParams } from "react-router-dom";
import { Bike, Check, MessageCircle, Store, type LucideIcon } from "lucide-react";
import { useEffect } from "react";
import FallbackImage from "@/components/FallbackImage";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";
import { NARROW_COLUMN, NARROW_GRID, PAGE_FRAME, STICKY_ASIDE } from "@/components/layout/PageContainer";

const NEXT_STEPS: { icon: LucideIcon; title: string; body: string }[] = [
  { icon: Store, title: "The shop accepts", body: "They check your items and start preparing." },
  { icon: Bike, title: "A rider picks it up", body: "We assign a rider close to the shop." },
  { icon: Check, title: "We bring am", body: "Straight to your gate. Pay the rider if it's cash or MoMo." },
];

const OrderPlacedPage = () => {
  const { orderId } = useParams();
  const [params] = useSearchParams();
  const code = params.get("code") || orderId || "";

  useEffect(() => {
    haptic("success");
  }, []);

  return (
    <div className="w-full flex-1 bg-white font-friendly text-ago-ink">
      <div className={cn(PAGE_FRAME, NARROW_GRID, "pb-12 pt-3")}>
        {/* Celebration */}
        <section className={cn("relative overflow-hidden rounded-[28px] bg-ago-green px-5 pb-6 pt-8 text-center text-white sm:px-8 sm:pt-10 lg:rounded-[32px] lg:pb-10", STICKY_ASIDE)}>
          <span className="mx-auto flex size-20 items-center justify-center rounded-full bg-ago-sun text-ago-green-deep ring-8 ring-ago-green-soft motion-safe:animate-[ago-pop_500ms_cubic-bezier(0.2,0,0,1.4)_both]">
            <Check className="size-10" strokeWidth={3} aria-hidden />
          </span>
          <h1 className="mt-6 text-balance font-display text-[40px] font-extrabold leading-[0.98] tracking-[-0.03em] sm:text-[52px]">
            Amee!
            <br />
            <span className="text-ago-sun">We don hear you.</span>
          </h1>
          <p className="mx-auto mt-3 max-w-sm text-pretty text-[15px] leading-relaxed sm:text-base">
            Your order is placed. Sit back, we dey come.
          </p>
          {code && (
            <p className="mx-auto mt-5 inline-flex flex-col items-center rounded-2xl border-2 border-dashed border-white/40 px-5 py-2.5">
              <span className="text-xs font-bold uppercase tracking-[0.08em] text-white/80">
                Your order code
              </span>
              <span className="font-display text-2xl font-extrabold tracking-[0.08em] tabular-nums">
                {code.slice(-8).toUpperCase()}
              </span>
            </p>
          )}
          <div className="mx-auto mt-6 h-36 max-w-sm overflow-hidden rounded-[18px] sm:h-44">
            <FallbackImage
              srcs={["/home/rider.webp"]}
              className="size-full object-cover"
              fallback={
                <div className="flex size-full items-center justify-center bg-ago-green-soft">
                  <Bike className="size-12" strokeWidth={1.5} aria-hidden />
                </div>
              }
            />
          </div>
        </section>

        <div className={cn(NARROW_COLUMN, "mt-6 lg:mt-0")}>
        {/* What happens next */}
        <section className="rounded-[22px] border border-ago-line p-5 lg:p-6">
          <h2 className="font-display text-xl font-extrabold tracking-[-0.02em] lg:text-[22px]">
            What happens next
          </h2>
          <ol className="mt-4 space-y-4">
            {NEXT_STEPS.map((step, i) => {
              const Icon = step.icon;
              return (
                <li key={step.title} className="flex items-start gap-3">
                  <span
                    className={
                      i === 0
                        ? "flex size-11 shrink-0 items-center justify-center rounded-full bg-ago-green text-white"
                        : "flex size-11 shrink-0 items-center justify-center rounded-full bg-ago-sand text-ago-ink"
                    }
                  >
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <span className="pt-0.5">
                    <span className="block font-bold">{step.title}</span>
                    <span className="block text-sm text-ago-muted">{step.body}</span>
                  </span>
                </li>
              );
            })}
          </ol>
          <p className="mt-5 flex items-start gap-2.5 rounded-2xl bg-ago-green-tint px-3.5 py-3 text-sm text-ago-green-deep">
            <MessageCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
            We go ping you on WhatsApp when the shop accepts and when the rider dey come.
          </p>
        </section>

        <div className="mt-6 flex flex-col items-center gap-2">
          <Link
            to={orderId ? `/order-status/${orderId}` : "/order-status"}
            className="flex h-12 w-full items-center justify-center rounded-xl bg-ago-red text-[15px] font-bold text-white no-underline transition-transform hover:bg-ago-red-deep hover:text-white active:scale-[0.97]"
          >
            Track it
          </Link>
          <Link
            to="/"
            className="flex h-11 items-center px-3 text-sm font-bold text-ago-green no-underline hover:text-ago-green-deep"
          >
            Back home
          </Link>
        </div>
        </div>
      </div>
    </div>
  );
};

export default OrderPlacedPage;
