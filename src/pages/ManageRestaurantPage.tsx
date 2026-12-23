import { useMemo, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useQueryClient } from "react-query";
import { toast } from "sonner";
import { useAuth } from "@/auth/AuthProvider";
import {
  useGetMyRestaurant,
  useGetMyRestaurantOrders,
  useUpdateMyRestaurant,
} from "@/api/MyRestaurantApi";
import BecomeVendorWizard from "@/components/vendor/BecomeVendorWizard";
import VendorOrderCard from "@/components/vendor/VendorOrderCard";
import BookAdPanel from "@/components/vendor/BookAdPanel";
import PlateImage from "@/components/ui/PlateImage";
import { MenuItem, Restaurant } from "@/types";
import { isAwaitingShop } from "@/lib/orderStage";
import { cn } from "@/lib/utils";
import { PAGE_FRAME, STICKY_ASIDE } from "@/components/layout/PageContainer";

type Tab = "home" | "orders" | "menu";

const ManageRestaurantPage = () => {
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const { restaurant, isLoading } = useGetMyRestaurant();
  const { orders } = useGetMyRestaurantOrders(Boolean(restaurant));
  const { updateRestaurant, isLoading: saving } = useUpdateMyRestaurant();
  const [tab, setTab] = useState<Tab>("home");

  if (!isAuthenticated) return <Navigate to="/login?returnTo=/manage-shop" replace />;

  if (isLoading && !restaurant) {
    return <div className="bg-white px-4 py-16 text-center text-ago-ink">Loading…</div>;
  }

  if (!restaurant) {
    return (
      <BecomeVendorWizard
        onCreated={() => {
          void queryClient.invalidateQueries("fetchMyRestaurant");
        }}
      />
    );
  }

  return (
    <VendorHub
      restaurant={restaurant}
      orders={orders || []}
      tab={tab}
      setTab={setTab}
      saving={saving}
      updateRestaurant={updateRestaurant}
    />
  );
};

type HubProps = {
  restaurant: Restaurant;
  orders: any[];
  tab: Tab;
  setTab: (t: Tab) => void;
  saving: boolean;
  updateRestaurant: (fd: FormData) => void;
};

const VendorHub = ({
  restaurant,
  orders,
  tab,
  setTab,
  saving,
  updateRestaurant,
}: HubProps) => {
  const actionable = useMemo(
    () =>
      orders.filter(
        (o) =>
          !o.rejection?.rejectedAt &&
          (isAwaitingShop(o) || ["received", "preparing", "readyForPickup"].includes(o.status))
      ),
    [orders]
  );

  const delivered = useMemo(
    () => orders.filter((o) => o.status === "delivered" || o.status === "paid"),
    [orders]
  );

  const revenue = delivered.reduce((s, o) => s + (Number(o.totalAmount) || 0), 0);
  const acceptPct = Math.round((restaurant.acceptRate ?? 1) * 100);
  const rejectPct = Math.round((restaurant.rejectionRate ?? 0) * 100);
  const prep = restaurant.avgPrepMinutes ?? restaurant.prepTimeMinutes ?? 20;

  const saveMenu = (items: MenuItem[], extras?: Partial<Restaurant>) => {
    const fd = new FormData();
    fd.append("restaurantName", restaurant.restaurantName);
    fd.append("phoneNumber", restaurant.phoneNumber);
    fd.append("areaName", restaurant.areaName);
    fd.append("location", restaurant.location);
    fd.append("estimateDeliveryTime", String(restaurant.estimateDeliveryTime || prep));
    (restaurant.cuisines || ["Other"]).forEach((c, i) => fd.append(`cuisines[${i}]`, c));
    items.forEach((item, i) => {
      // Keeps the item's identity, so carts and scheduled orders still find it.
      if (item._id) fd.append(`menuItems[${i}][_id]`, item._id);
      fd.append(`menuItems[${i}][name]`, item.name);
      fd.append(`menuItems[${i}][price]`, String(item.price));
      fd.append(`menuItems[${i}][soldOut]`, String(Boolean(item.soldOut)));
      if (item.description) fd.append(`menuItems[${i}][description]`, item.description);
      if (item.category) fd.append(`menuItems[${i}][category]`, item.category);
      if (item.imageUrl) fd.append(`menuItems[${i}][imageUrl]`, item.imageUrl);
    });
    const isOpen = extras?.isOpen ?? restaurant.isOpen;
    fd.append("isOpen", String(isOpen !== false));
    if (extras?.openingHours || restaurant.openingHours) {
      fd.append(
        "openingHours",
        JSON.stringify(extras?.openingHours || restaurant.openingHours)
      );
    }
    if (extras?.momoPayout || restaurant.momoPayout) {
      fd.append("momoPayout", JSON.stringify(extras?.momoPayout || restaurant.momoPayout));
    }
    if (extras?.prepTimeMinutes != null) {
      fd.append("prepTimeMinutes", String(extras.prepTimeMinutes));
    }
    updateRestaurant(fd);
  };

  const toggleOpen = () => {
    saveMenu(restaurant.menuItems || [], { isOpen: !restaurant.isOpen });
  };

  const toggleSoldOut = (id: string) => {
    const next = (restaurant.menuItems || []).map((m) =>
      m._id === id ? { ...m, soldOut: !m.soldOut } : m
    );
    saveMenu(next);
  };

  const setPrice = (id: string, price: number) => {
    if (!Number.isFinite(price) || price <= 0) {
      toast.error("Price must be greater than 0");
      return;
    }
    const next = (restaurant.menuItems || []).map((m) =>
      m._id === id ? { ...m, price } : m
    );
    saveMenu(next);
  };

  return (
    <div className="flex-1 bg-white text-ago-ink">
      <header className="border-b border-ago-ink bg-ago-ink py-5 text-white">
        <div className={cn(PAGE_FRAME, "flex items-start justify-between gap-3")}>
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-[0.16em] text-ago-green">Your shop</p>
            <h1 className="mt-1 text-balance font-heading text-3xl font-semibold">
              {restaurant.restaurantName}
            </h1>
            <p className="mt-1 text-sm text-white/70">
              {restaurant.areaName}
              {!restaurant.verified
                ? " · awaiting verification"
                : restaurant.disabled
                  ? " · deactivated by admin"
                  : ""}
            </p>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={toggleOpen}
            className={`shrink-0 border px-3 py-2 text-sm font-heading ${
              restaurant.isOpen !== false
                ? "border-ago-green text-ago-green"
                : "border-white/40 text-white/60"
            }`}
          >
            {restaurant.isOpen !== false ? "Shop open" : "Shop closed"}
          </button>
        </div>
      </header>

      <div className={cn(PAGE_FRAME, "py-6 lg:grid lg:grid-cols-[18rem_minmax(0,1fr)] lg:items-start lg:gap-10")}>
        <aside className={STICKY_ASIDE}>
          <PlateImage
            src={restaurant.imageUrl}
            alt={restaurant.restaurantName}
            kind="shop"
            className="mb-6 h-40 w-full lg:h-56"
          />
        </aside>
        <div className="min-w-0">

        <nav className="flex gap-1 border-b border-ago-line text-sm">
          {(
            [
              ["home", "Home"],
              ["orders", `Orders (${actionable.length})`],
              ["menu", "Menu"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex-1 border-b-2 py-3 font-heading ${
                tab === id ? "border-ago-green text-ago-green-deep" : "border-transparent text-ago-ink/50"
              }`}
            >
              {label}
            </button>
          ))}
        </nav>

        {tab === "home" && (
          <div className="mt-8">
            <div className="grid grid-cols-2 gap-4">
              <Stat label="Item sales" value={`₵${revenue.toFixed(0)}`} />
              <Stat label="Orders done" value={String(delivered.length)} />
              <Stat label="Accept rate" value={`${acceptPct}%`} />
              <Stat label="Avg prep" value={`${prep} min`} />
            </div>
            {rejectPct > 10 && (
              <p className="mt-4 rounded-[4px] border border-ago-line bg-white px-3 py-2 text-sm">
                Rejection rate {rejectPct}% — above 10% and your shop drops down the list.
              </p>
            )}
            <Link
              to="/vendor/payouts"
              className="mt-6 flex h-11 items-center justify-center border border-ago-green font-heading font-semibold text-ago-green-deep no-underline"
            >
              Order payouts
            </Link>
            <BookAdPanel restaurant={restaurant} />
          </div>
        )}

        {tab === "orders" && (
          <div className="mt-4">
            {actionable.length === 0 ? (
              <p className="py-12 text-center text-sm text-ago-ink/60">No open orders.</p>
            ) : (
              actionable.map((o) => <VendorOrderCard key={o._id} order={o} />)
            )}
          </div>
        )}

        {tab === "menu" && (
          <div className="mt-6">
            <p className="text-sm text-ago-ink/70">
              Hours {restaurant.openingHours?.open || "06:00"}–
              {restaurant.openingHours?.close || "20:00"} · tap sold-out when you run out
            </p>
            <ul className="mt-4 divide-y divide-ago-line border-t border-ago-line">
              {(restaurant.menuItems || []).map((item) => (
                <li key={item._id} className="flex items-center gap-3 py-3">
                  <PlateImage
                    src={item.imageUrl}
                    alt={item.name}
                    kind="food"
                    className="size-14 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-heading font-semibold">{item.name}</p>
                    <input
                      type="number"
                      step="0.5"
                      min="0.5"
                      className="mt-1 w-28 rounded-[4px] border border-ago-line bg-white px-2 py-1 text-sm tabular-nums"
                      defaultValue={item.price}
                      onBlur={(e) => {
                        const v = Number(e.target.value);
                        if (v !== item.price) setPrice(item._id, v);
                      }}
                    />
                  </div>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => toggleSoldOut(item._id)}
                    className={`shrink-0 border px-3 py-2 text-xs font-heading ${
                      item.soldOut ? "border-ago-ink text-ago-ink" : "border-ago-line text-ago-ink/50"
                    }`}
                  >
                    {item.soldOut ? "Sold out" : "In stock"}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        </div>
      </div>
    </div>
  );
};

const Stat = ({ label, value }: { label: string; value: string }) => (
  <div>
    <p className="text-xs uppercase tracking-[0.12em] text-ago-ink/50">{label}</p>
    <p className="mt-1 font-heading text-2xl font-semibold tabular-nums">{value}</p>
  </div>
);

export default ManageRestaurantPage;
