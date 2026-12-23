import { useGetMyJobs } from "@/api/OrderApi";
import { Link, useNavigate, useParams } from "react-router-dom";
import OrderStatusDetail from "@/components/OrderStatusDetail";
import { summariseJobs, type JobSummary } from "@/lib/jobs";
import { friendlyWhen } from "@/lib/when";
import OrderStatusHeader from "@/components/OrderStatusHeader";
import OrderStatusSkeleton from "@/components/OrderStatusSkeleton";
import StatusPill from "@/components/StatusPill";
import FallbackImage from "@/components/FallbackImage";
import { ghanaWaMe } from "@/utils/ghanaPhone";
import { Order } from "@/types";
import {
  ArrowLeft,
  Banknote,
  Bike,
  ChevronRight,
  ClipboardList,
  Flame,
  HeartPulse,
  LifeBuoy,
  MessageCircle,
  Phone,
  Receipt,
  Search,
  Star,
  Store,
  Trash2,
  X,
  type LucideIcon,
} from "lucide-react";
import { ReactNode, useMemo } from "react";
import { isAwaitingShop } from "@/lib/orderStage";
import { cn } from "@/lib/utils";
import { NARROW_COLUMN, PAGE_FRAME } from "@/components/layout/PageContainer";

/** Icon art for non-shop jobs; colours follow the homepage service tiles. */
const KIND_ART: Record<string, { icon: LucideIcon; cls: string }> = {
  Gas: { icon: Flame, cls: "bg-ago-green text-white" },
  Wellness: { icon: HeartPulse, cls: "bg-ago-sun text-ago-ink" },
  Request: { icon: Bike, cls: "bg-ago-sun text-ago-ink" },
  MoMo: { icon: Banknote, cls: "bg-ago-ink text-ago-sun" },
  Bin: { icon: Trash2, cls: "bg-ago-ink text-ago-sun" },
};

const Page = ({ children, narrow }: { children: ReactNode; narrow?: boolean }) => (
  <div className="w-full flex-1 bg-white font-friendly text-ago-ink">
    <div className={cn(PAGE_FRAME, "pb-12 pt-3")}>
      {/* Empty states and single-job views read best as one centred card. */}
      {narrow ? <div className={cn(NARROW_COLUMN, "mx-auto")}>{children}</div> : children}
    </div>
  </div>
);

const BackToOrders = () => (
  <Link
    to="/order-status"
    className="mb-3 inline-flex h-11 items-center gap-1.5 text-sm font-bold text-ago-green no-underline hover:text-ago-green-deep"
  >
    <ArrowLeft className="size-4" aria-hidden />
    All orders
  </Link>
);

const EmptyCard = ({
  icon: Icon,
  title,
  body,
  action,
}: {
  icon: LucideIcon;
  title: string;
  body?: string;
  action: ReactNode;
}) => (
  <div className="rounded-[22px] bg-ago-sand px-5 py-12 text-center">
    <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-full bg-ago-sun">
      <Icon className="size-7" aria-hidden />
    </div>
    <h1 className="font-display text-[28px] font-extrabold tracking-[-0.02em]">{title}</h1>
    {body && <p className="mx-auto mt-2 max-w-sm text-pretty text-[15px] text-ago-muted">{body}</p>}
    <div className="mt-6">{action}</div>
  </div>
);

const redButton =
  "inline-flex h-12 items-center rounded-[14px] bg-ago-red px-6 text-[15px] font-bold text-white no-underline transition-transform hover:bg-ago-red-deep hover:text-white active:scale-[0.96]";

const OrderStatusPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { jobs, isLoading } = useGetMyJobs();
  const orders = jobs?.shopOrders;

  const all = useMemo(() => summariseJobs(jobs), [jobs]);
  const active = all.filter((j) => j.active);
  const past = all.filter((j) => !j.active);

  const selectedShop = orders?.find((o) => o._id === id);
  const selectedOther = all.find((j) => j.id === id && j.kind !== "Shop");

  if (isLoading) {
    return (
      <Page>
        <OrderStatusSkeleton />
      </Page>
    );
  }

  if (id && selectedOther && !selectedShop) {
    const art = KIND_ART[selectedOther.kind] || { icon: ClipboardList, cls: "bg-ago-sun text-ago-ink" };
    const Icon = art.icon;
    return (
      <Page narrow>
        <BackToOrders />
        <section className="rounded-[28px] bg-ago-green p-5 text-white sm:p-8">
          <div className="flex items-center gap-4">
            <span className={cn("flex size-16 shrink-0 items-center justify-center rounded-full", art.cls)}>
              <Icon className="size-8" aria-hidden />
            </span>
            <div className="min-w-0">
              <span className="inline-block rounded-full bg-ago-sun px-3 py-1 text-xs font-bold text-ago-ink">
                {selectedOther.kind}
              </span>
              <h1 className="mt-1.5 break-words font-display text-[30px] font-extrabold leading-tight tracking-[-0.03em] sm:text-4xl">
                {selectedOther.title}
              </h1>
            </div>
          </div>
          <p className="mt-3 text-[15px] text-white/85">
            {[selectedOther.detail, friendlyWhen(selectedOther.createdAt)].filter(Boolean).join(" · ")}
          </p>
          <p className="mt-4 flex flex-wrap items-center gap-2 text-[15px]">
            Status <StatusPill status={selectedOther.status} className="text-sm" />
            {typeof selectedOther.amount === "number" && (
              <span className="ml-auto font-display text-2xl font-extrabold tabular-nums">
                ₵{selectedOther.amount.toFixed(2)}
              </span>
            )}
          </p>
        </section>
        {selectedOther.kind === "Gas" && (
          <p className="mt-4 flex items-start gap-2.5 rounded-2xl bg-ago-sun-tint px-4 py-3.5 text-[15px]">
            <Receipt className="mt-0.5 size-5 shrink-0 text-ago-sun-deep" aria-hidden />
            {selectedOther.status === "delivered" ? (
              <span>
                Ask the rider for the <strong>plant receipt</strong> before they leave — so you
                confirm the exact fill amount.
              </span>
            ) : (
              <span>When the cylinder comes back, ask for the plant receipt.</span>
            )}
          </p>
        )}
      </Page>
    );
  }

  if (id && selectedShop) {
    return <ShopOrderTrack order={selectedShop} />;
  }

  if (id && !selectedShop && !selectedOther) {
    return (
      <Page narrow>
        <EmptyCard
          icon={Search}
          title="We no find that order"
          body="It may belong to another account, or the link is old."
          action={
            <Link to="/order-status" className={redButton}>
              See all orders
            </Link>
          }
        />
      </Page>
    );
  }

  if (all.length === 0) {
    return (
      <Page narrow>
        <EmptyCard
          icon={ClipboardList}
          title="No orders yet"
          body="Shop the market or send a rider — we go bring am."
          action={
            <button type="button" onClick={() => navigate("/")} className={redButton}>
              Start an order
            </button>
          }
        />
      </Page>
    );
  }

  return (
    <Page>
      <h1 className="font-display text-[34px] font-extrabold tracking-[-0.03em] lg:text-5xl">
        Your orders
      </h1>
      <p className="mt-1 text-pretty text-[15px] text-ago-muted lg:text-[17px]">
        Shop orders, gas, wellness, requests, MoMo and bins in one list.
      </p>

      {active.length > 0 && (
        <JobSection
          title="Happening now"
          live
        >
          {active.map((job) => (
            <JobRow key={job.id} job={job} />
          ))}
        </JobSection>
      )}

      {past.length > 0 && (
        <JobSection title="Past orders">
          {past.map((job) => (
            <JobRow key={job.id} job={job} />
          ))}
        </JobSection>
      )}
    </Page>
  );
};

const JobSection = ({
  title,
  live,
  children,
}: {
  title: string;
  live?: boolean;
  children: ReactNode;
}) => (
  <section className="mt-8">
    <h2 className="flex items-center gap-2.5 font-display text-[22px] font-extrabold tracking-[-0.02em] lg:text-[26px]">
      {live && (
        <span className="relative flex size-2.5" aria-hidden>
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-ago-green opacity-60 motion-reduce:animate-none" />
          <span className="relative inline-flex size-2.5 rounded-full bg-ago-green" />
        </span>
      )}
      {title}
    </h2>
    <div className="mt-3 grid gap-3 lg:grid-cols-2">{children}</div>
  </section>
);

const JobRow = ({ job }: { job: JobSummary }) => {
  const art =
    job.kind === "Shop" ? { icon: Store, cls: "bg-ago-green-tint text-ago-green-deep" } : KIND_ART[job.kind];
  const Icon = art?.icon || ClipboardList;
  const when = friendlyWhen(job.createdAt);

  return (
    <Link
      to={job.to}
      className="group flex items-center gap-3 rounded-[22px] border border-ago-line bg-white p-3.5 text-ago-ink no-underline transition-[border-color,transform] hover:border-ago-green hover:text-ago-ink active:scale-[0.98]"
    >
      <div className="size-14 shrink-0 overflow-hidden rounded-2xl">
        <FallbackImage
          srcs={[job.image]}
          className="size-full object-cover"
          fallback={
            <div className={cn("flex size-full items-center justify-center", art?.cls || "bg-ago-sand")}>
              <Icon className="size-6" aria-hidden />
            </div>
          }
        />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-bold leading-snug">{job.title}</p>
        <p className="truncate text-sm text-ago-muted">
          {[job.detail, when].filter(Boolean).join(" · ")}
        </p>
        <div className="mt-1.5 flex items-center gap-2">
          <StatusPill status={job.status} />
          {typeof job.amount === "number" && (
            <span className="ml-auto font-display text-[17px] font-extrabold tabular-nums">
              ₵{job.amount.toFixed(2)}
            </span>
          )}
        </div>
      </div>
      <ChevronRight
        className="size-5 shrink-0 text-ago-muted transition-transform group-hover:translate-x-0.5"
        aria-hidden
      />
    </Link>
  );
};

const ShopOrderTrack = ({ order }: { order: Order }) => {
  const riderPhone = order.deliveryPersonnel?.phoneNumber as string | undefined;
  const canned = `Ago — order ${String(order._id).slice(-6).toUpperCase()} from ${order.restaurant?.restaurantName || "the shop"}. I dey wait.`;
  const wa = ghanaWaMe(riderPhone, canned);
  const awaitingPrices = Boolean(order.awaitingPriceConfirmation);
  const finished =
    Boolean(order.cancellation?.cancelledAt) ||
    ["paid", "delivered", "cancelled", "rejected"].includes(order.status);
  // Free cancel ends when the shop accepts (`received`). Exception: while
  // custom-item prices are unconfirmed the final price was never agreed, so
  // cancel stays open. Mirrors customerCanCancelOrder in the backend.
  const canCancel =
    !finished && (isAwaitingShop(order) || awaitingPrices);
  const cancelLocked = !finished && !canCancel;
  const canRate = order.status === "delivered" && !order.rating;

  const action =
    "inline-flex h-11 items-center gap-1.5 rounded-xl px-4 text-sm font-bold no-underline transition-transform active:scale-[0.96]";

  return (
    <Page>
      <BackToOrders />
      <OrderStatusHeader order={order} />

      <div className="mt-4 flex flex-wrap gap-2">
        {canRate && (
          <Link
            to={`/order-status/${order._id}/rate`}
            className={cn(action, "bg-ago-red text-white hover:bg-ago-red-deep hover:text-white")}
          >
            <Star className="size-4" aria-hidden />
            Rate this order
          </Link>
        )}
        {riderPhone && (
          <a
            href={`tel:${riderPhone}`}
            className={cn(action, "bg-ago-ink text-white hover:bg-ago-green-deep hover:text-white")}
          >
            <Phone className="size-4" aria-hidden />
            Call rider
          </a>
        )}
        {wa && (
          <a
            href={wa}
            target="_blank"
            rel="noreferrer"
            className={cn(action, "bg-ago-green text-white hover:bg-ago-green-deep hover:text-white")}
          >
            <MessageCircle className="size-4" aria-hidden />
            WhatsApp rider
          </a>
        )}
        {canCancel && (
          <Link
            to={`/order-status/${order._id}/cancel`}
            className={cn(action, "border border-ago-ink bg-white text-ago-ink hover:bg-ago-sun hover:text-ago-ink")}
          >
            <X className="size-4" aria-hidden />
            Cancel
          </Link>
        )}
        {cancelLocked && (
          <span
            className={cn(action, "cursor-not-allowed border border-ago-line bg-ago-sand text-ago-muted")}
            aria-disabled="true"
            title="The shop has accepted this order"
          >
            <X className="size-4" aria-hidden />
            Cancel
          </span>
        )}
        <Link
          to={`/help?orderId=${order._id}`}
          className={cn(action, "bg-ago-sand text-ago-ink hover:bg-ago-green-tint hover:text-ago-ink")}
        >
          <LifeBuoy className="size-4" aria-hidden />
          Help
        </Link>
        {cancelLocked && (
          <p className="basis-full text-sm text-ago-muted">
            Shop don accept this order, so you can&apos;t cancel am here. If something is wrong,
            tap Help and we&apos;ll sort it out with the shop.
          </p>
        )}
      </div>

      <div className="mt-6">
        <OrderStatusDetail order={order} />
      </div>
    </Page>
  );
};

export default OrderStatusPage;
