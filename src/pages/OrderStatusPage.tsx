import { useGetMyJobs } from "@/api/OrderApi";
import { Link, useNavigate, useParams } from "react-router-dom";
import OrderStatusDetail from "@/components/OrderStatusDetail";
import { getOrderGrandTotal } from "@/utils/orderTotals";
import OrderStatusHeader from "@/components/OrderStatusHeader";
import OrderStatusSkeleton from "@/components/OrderStatusSkeleton";
import { ghanaWaMe } from "@/utils/ghanaPhone";
import { Order } from "@/types";
import { Phone, MessageCircle } from "lucide-react";
import { useMemo } from "react";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1590846406792-0adc7f938f1d?auto=format&fit=crop&w=985&q=80";

type OtherJob = {
  id: string;
  kind: string;
  title: string;
  status: string;
  createdAt: string;
};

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
      <div className="mx-auto max-w-4xl text-ink">
        <OrderStatusSkeleton />
      </div>
    );
  }

  if (id && selectedOther && !selectedShop) {
    return (
      <div className="mx-auto max-w-lg text-ink">
        <p className="kicker">{selectedOther.kind}</p>
        <h1 className="font-heading text-3xl font-semibold">{selectedOther.title}</h1>
        <p className="mt-2 capitalize text-ink/70">{selectedOther.status}</p>
        {selectedOther.kind === "Gas" && selectedOther.status === "delivered" && (
          <p className="mt-4 rounded-[4px] border border-gold/40 bg-white px-3 py-3 text-sm text-ink/80">
            Ask the rider for the <strong>plant receipt</strong> before they leave — so you confirm
            the exact fill amount.
          </p>
        )}
        {selectedOther.kind === "Gas" && selectedOther.status !== "delivered" && (
          <p className="mt-4 text-sm text-ink/65">
            When the cylinder comes back, ask for the plant receipt.
          </p>
        )}
      </div>
    );
  }

  if (id && selectedShop) {
    return (
      <ShopOrderTrack
        order={selectedShop}
        onImageError={(e) => {
          e.currentTarget.src = FALLBACK_IMAGE;
        }}
      />
    );
  }

  if (id && !selectedShop && !selectedOther) {
    return (
      <div className="mx-auto max-w-lg text-center text-ink">
        <h1 className="font-heading text-2xl font-semibold">We no find that order</h1>
        <Link to="/order-status" className="mt-4 inline-block text-gold-deep">
          All jobs
        </Link>
      </div>
    );
  }

  if (activeOrders.length === 0 && pastOrders.length === 0 && otherJobs.length === 0) {
    return (
      <div className="mx-auto max-w-lg text-center text-ink">
        <h1 className="font-heading text-3xl font-semibold">No jobs yet</h1>
        <p className="mt-2 text-pretty text-ink/65">
          Shop the market or send a rider — we go bring am.
        </p>
        <button
          type="button"
          onClick={() => navigate("/")}
          className="mt-6 inline-flex h-11 items-center rounded-[4px] border border-gold px-5 font-heading font-semibold text-gold-deep"
        >
          Go home
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl text-ink">
        <h1 className="font-heading text-3xl font-semibold">Your jobs</h1>
        <p className="mt-1 text-pretty text-ink/65">
          Shop orders, gas, wellness, requests, and MoMo in one list.
        </p>

        <div className="mt-6 divide-y divide-divider border-y border-divider">
          {activeOrders.map((order) => (
            <JobRow
              key={order._id}
              to={`/order-status/${order._id}`}
              kicker="Shop"
              title={order.restaurant?.restaurantName || "Shop order"}
              status={order.status}
              amount={getOrderGrandTotal(order)}
            />
          ))}
          {otherJobs.map((job) => (
            <JobRow
              key={job.id}
              to={`/order-status/${job.id}`}
              kicker={job.kind}
              title={job.title}
              status={job.status}
            />
          ))}
          {pastOrders.map((order) => (
            <JobRow
              key={order._id}
              to={`/order-status/${order._id}`}
              kicker="Shop"
              title={order.restaurant?.restaurantName || "Shop order"}
              status={order.status}
              amount={getOrderGrandTotal(order)}
            />
          ))}
        </div>
    </div>
  );
};

const JobRow = ({
  to,
  kicker,
  title,
  status,
  amount,
}: {
  to: string;
  kicker: string;
  title: string;
  status: string;
  amount?: number;
}) => (
  <Link to={to} className="flex items-center justify-between gap-3 py-3.5 no-underline text-ink hover:bg-gold/[0.08]">
    <div className="min-w-0">
      <p className="text-[10px] uppercase tracking-[0.16em] text-gold-deep">{kicker}</p>
      <p className="font-heading text-lg font-semibold leading-tight">{title}</p>
      <p className="text-xs capitalize text-ink/60">{status}</p>
    </div>
    {typeof amount === "number" && (
      <span className="tabular-nums text-sm">₵{amount.toFixed(2)}</span>
    )}
  </Link>
);

const ShopOrderTrack = ({
  order,
  onImageError,
}: {
  order: Order;
  onImageError: (e: React.SyntheticEvent<HTMLImageElement, Event>) => void;
}) => {
  const riderPhone = order.deliveryPersonnel?.phoneNumber as string | undefined;
  const canned = `Ago — order ${String(order._id).slice(-6).toUpperCase()} from ${order.restaurant?.restaurantName || "the shop"}. I dey wait.`;
  const wa = ghanaWaMe(riderPhone, canned);

  return (
    <div className="mx-auto max-w-4xl text-ink">
        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <OrderStatusHeader order={order} />
            <div className="mt-4 flex flex-wrap gap-2">
              {riderPhone && (
                <a
                  href={`tel:${riderPhone}`}
                  className="inline-flex h-10 items-center gap-1.5 rounded-[4px] border border-gold px-3 text-sm text-gold-deep no-underline"
                >
                  <Phone className="size-3.5" aria-hidden />
                  Call rider
                </a>
              )}
              {wa && (
                <a
                  href={wa}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-10 items-center gap-1.5 rounded-[4px] border border-gold px-3 text-sm text-gold-deep no-underline"
                >
                  <MessageCircle className="size-3.5" aria-hidden />
                  WhatsApp rider
                </a>
              )}
              {!order.cancellation?.cancelledAt &&
                order.status !== "delivered" &&
                order.status !== "paid" && (
                  <Link
                    to={`/order-status/${order._id}/cancel`}
                    className="inline-flex h-10 items-center rounded-[4px] border border-divider px-3 text-sm text-ink no-underline"
                  >
                    Cancel
                  </Link>
                )}
              {order.status === "delivered" && !order.rating && (
                <Link
                  to={`/order-status/${order._id}/rate`}
                  className="inline-flex h-10 items-center rounded-[4px] border border-gold px-3 text-sm text-gold-deep no-underline"
                >
                  Rate
                </Link>
              )}
              <Link
                to={`/help?orderId=${order._id}`}
                className="inline-flex h-10 items-center rounded-[4px] border border-divider px-3 text-sm text-ink no-underline"
              >
                Help
              </Link>
            </div>
            <div className="mt-6">
              <OrderStatusDetail order={order} />
            </div>
          </div>
          <div className="plate overflow-hidden">
            <img
              src={order.restaurant?.imageUrl || FALLBACK_IMAGE}
              onError={onImageError}
              className="h-[220px] w-full object-cover lg:h-full lg:min-h-[280px]"
              alt={order.restaurant?.restaurantName || "Shop"}
            />
          </div>
        </div>
    </div>
  );
};

export default OrderStatusPage;
