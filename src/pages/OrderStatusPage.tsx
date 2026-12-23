import { useGetMyJobs } from "@/api/OrderApi";
import { Link, useNavigate, useParams } from "react-router-dom";
import OrderStatusDetail from "@/components/OrderStatusDetail";
import { getOrderGrandTotal } from "@/utils/orderTotals";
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

type OtherJob = {
  id: string;
  kind: string;
  title: string;
  status: string;
  createdAt: string;
};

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

  const otherJobs = useMemo(() => {
    const rows: OtherJob[] = [];
    for (const o of jobs?.gasOrders || []) {
      rows.push({
        id: o._id,
        kind: "Gas",
        title: o.trackingId || "Gas refill",
        status: o.status,
        createdAt: o.createdAt,
      });
    }
    for (const o of jobs?.wellnessOrders || []) {
      rows.push({
        id: o._id,
        kind: "Wellness",
        title: o.trackingId || "Wellness order",
        status: o.status,
        createdAt: o.createdAt,
      });
    }
    for (const o of jobs?.staticOrders || []) {
      rows.push({
        id: o._id,
        kind: "Request",
        title: o.trackingId || o.staticOrder || "Send a rider",
        status: o.status,
        createdAt: o.createdAt,
      });
    }
    for (const o of jobs?.mobileMoney || []) {
      rows.push({
        id: o._id,
        kind: "MoMo",
        title: o.trackingId || "Mobile money",
        status: o.status,
        createdAt: o.createdAt,
      });
    }
    for (const o of jobs?.binRequests || []) {
      rows.push({
        id: o._id,
        kind: "Bin",
        title: o.trackingId || "Bin collection",
        status: o.status,
        createdAt: o.createdAt,
      });
    }
    rows.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return rows;
  }, [jobs]);

  const { activeOrders, pastOrders } = useMemo(() => {
    if (!orders) return { activeOrders: [] as Order[], pastOrders: [] as Order[] };
    const active = orders.filter((order) => order.status !== "delivered");
    const past = orders.filter((order) => order.status === "delivered");
    active.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return { activeOrders: active, pastOrders: past };
  }, [orders]);

  const selectedShop = orders?.find((o) => o._id === id);
  const selectedOther = otherJobs.find((j) => j.id === id);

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
          <p className="mt-5 flex items-center gap-2 text-[15px]">
            Status <StatusPill status={selectedOther.status} className="text-sm" />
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

  if (activeOrders.length === 0 && pastOrders.length === 0 && otherJobs.length === 0) {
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

      {activeOrders.length > 0 && (
        <JobSection title="Active">
          {activeOrders.map((order) => (
            <JobRow
              key={order._id}
              to={`/order-status/${order._id}`}
              kicker="Shop"
              title={order.restaurant?.restaurantName || "Shop order"}
              status={order.cancellation?.cancelledAt ? "cancelled" : order.status}
              amount={getOrderGrandTotal(order)}
              image={order.restaurant?.imageUrl}
            />
          ))}
        </JobSection>
      )}

      {otherJobs.length > 0 && (
        <JobSection title="Other services">
          {otherJobs.map((job) => (
            <JobRow
              key={job.id}
              to={`/order-status/${job.id}`}
              kicker={job.kind}
              title={job.title}
              status={job.status}
            />
          ))}
        </JobSection>
      )}

      {pastOrders.length > 0 && (
        <JobSection title="Delivered">
          {pastOrders.map((order) => (
            <JobRow
              key={order._id}
              to={`/order-status/${order._id}`}
              kicker="Shop"
              title={order.restaurant?.restaurantName || "Shop order"}
              status={order.status}
              amount={getOrderGrandTotal(order)}
              image={order.restaurant?.imageUrl}
            />
          ))}
        </JobSection>
      )}
    </Page>
  );
};

const JobSection = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="mt-8">
    <h2 className="font-display text-[22px] font-extrabold tracking-[-0.02em] lg:text-[26px]">{title}</h2>
    <div className="mt-3 grid gap-3 lg:grid-cols-2">{children}</div>
  </section>
);

const JobRow = ({
  to,
  kicker,
  title,
  status,
  amount,
  image,
}: {
  to: string;
  kicker: string;
  title: string;
  status: string;
  amount?: number;
  image?: string;
}) => {
  const art = kicker === "Shop" ? { icon: Store, cls: "bg-ago-green-tint text-ago-green-deep" } : KIND_ART[kicker];
  const Icon = art?.icon || ClipboardList;

  return (
    <Link
      to={to}
      className="group flex items-center gap-3 rounded-[22px] border border-ago-line bg-white p-3.5 text-ago-ink no-underline transition-colors hover:border-ago-green hover:text-ago-ink"
    >
      <div className="size-14 shrink-0 overflow-hidden rounded-2xl">
        <FallbackImage
          srcs={[image]}
          className="size-full object-cover"
          fallback={
            <div className={cn("flex size-full items-center justify-center", art?.cls || "bg-ago-sand")}>
              <Icon className="size-6" aria-hidden />
            </div>
          }
        />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-bold uppercase tracking-[0.08em] text-ago-muted">{kicker}</p>
        <p className="truncate font-bold leading-snug">{title}</p>
        <StatusPill status={status} className="mt-1" />
      </div>
      {typeof amount === "number" && (
        <span className="shrink-0 font-display text-lg font-extrabold tabular-nums">
          ₵{amount.toFixed(2)}
        </span>
      )}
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
