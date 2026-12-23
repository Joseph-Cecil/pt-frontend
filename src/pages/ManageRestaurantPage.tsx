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
import { Banknote, ClipboardList, Home, UtensilsCrossed } from "lucide-react";
import { StaffTabs } from "@/components/staff/StaffShell";
import { StaffBottomNav, type StaffNavItem } from "@/components/staff/StaffNav";
import { useConfirm } from "@/components/staff/StaffOverlays";
import { EmptyState, StaffSkeleton, StaffSwitch, StatusBadge } from "@/components/staff/StaffUi";
import { STAFF_NAV_PAD, staffBtn, staffCard, staffField, staffHeading, staffInput } from "@/components/staff/staffStyles";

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
    return (
      <div className={cn(PAGE_FRAME, "flex-1 py-6")}>
        <StaffSkeleton rows={3} />
      </div>
    );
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

  const { confirm, dialog } = useConfirm();
  const isOpen = restaurant.isOpen !== false;

  const onToggleOpen = async (next: boolean) => {
    if (!next) {
      const ok = await confirm({
        title: "Close your shop?",
        body: "Customers stop seeing you in search and can’t order until you open again. Orders already in stay open.",
        confirmLabel: "Close shop",
        danger: true,
      });
      if (!ok) return;
    }
    toggleOpen();
  };

  const navItems: StaffNavItem[] = [
    { id: "home", label: "Home", icon: Home },
    { id: "orders", label: "Orders", icon: ClipboardList, badge: actionable.length },
    { id: "menu", label: "Menu", icon: UtensilsCrossed },
  ];

  const orderList = (
    <div className="grid gap-3 lg:grid-cols-2">
      {actionable.map((o) => (
        <VendorOrderCard key={o._id} order={o} />
      ))}
    </div>
  );

  return (
    <div className={cn("flex-1 bg-white text-ago-ink", STAFF_NAV_PAD)}>
      <header className="border-b border-ago-ink bg-ago-ink pb-4 pt-3 text-white sm:py-5">
        <div className={PAGE_FRAME}>
          <div className="flex items-center gap-3">
            {/* Phones: a small thumbnail instead of the big photo. */}
            <PlateImage
              src={restaurant.imageUrl}
              alt=""
              kind="shop"
              className="size-12 shrink-0 rounded-xl lg:hidden"
            />
            <div className="min-w-0 flex-1">
              <span className="inline-block rounded-full bg-ago-sun px-2.5 py-0.5 text-xs font-bold uppercase tracking-[0.06em] text-ago-ink">
                Your shop
              </span>
              <h1 className="mt-1 truncate font-display text-[26px] font-extrabold leading-tight tracking-[-0.03em] sm:text-4xl">
                {restaurant.restaurantName}
              </h1>
              <p className="text-sm text-ago-line">
                {restaurant.areaName}
                {!restaurant.verified ? " · awaiting verification" : restaurant.disabled ? " · deactivated by admin" : ""}
              </p>
            </div>
          </div>
          <div
            className={cn(
              "mt-3 flex items-center justify-between gap-3 rounded-2xl px-4 py-2 transition-colors",
              isOpen ? "bg-ago-green/25" : "bg-white/10"
            )}
          >
            <StatusBadge tone={isOpen ? "on" : "off"} onDark>
              {isOpen ? "Shop open" : "Shop closed"}
            </StatusBadge>
            <StaffSwitch
              label="Shop open"
              checked={isOpen}
              busy={saving}
              onChange={(next) => void onToggleOpen(next)}
              onText="Open"
              offText="Closed"
              onDark
              size="lg"
            />
          </div>
        </div>
      </header>

      <div className={cn(PAGE_FRAME, "py-5 lg:grid lg:grid-cols-[18rem_minmax(0,1fr)] lg:items-start lg:gap-10 lg:py-6")}>
        <aside className={cn("hidden lg:block", STICKY_ASIDE)}>
          <PlateImage src={restaurant.imageUrl} alt={restaurant.restaurantName} kind="shop" className="h-56 w-full rounded-[20px]" />
        </aside>
        <div className="min-w-0">
          <StaffTabs
            className="hidden lg:flex"
            tabs={navItems.map((n) => ({ id: n.id, label: n.badge ? `${n.label} (${n.badge})` : n.label }))}
            active={tab}
            onChange={(id) => setTab(id as Tab)}
          />

          {tab === "home" && (
            <div className="space-y-5 lg:mt-6">
              {/* New and in-progress orders first: that's the work. */}
              <section>
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className={staffHeading}>
                    {actionable.length ? `Orders to handle (${actionable.length})` : "Orders to handle"}
                  </h2>
                  {actionable.length > 2 && (
                    <button type="button" onClick={() => setTab("orders")} className="min-h-11 text-sm font-bold text-ago-green-deep">
                      See all →
                    </button>
                  )}
                </div>
                <div className="mt-3">
                  {actionable.length === 0 ? (
                    <EmptyState>No orders waiting. New ones show up here first.</EmptyState>
                  ) : (
                    <div className="grid gap-3 lg:grid-cols-2">
                      {actionable.slice(0, 2).map((o) => (
                        <VendorOrderCard key={o._id} order={o} />
                      ))}
                    </div>
                  )}
                </div>
              </section>

              <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <ShopStat label="Item sales" value={`₵${revenue.toFixed(0)}`} />
                <ShopStat label="Orders done" value={String(delivered.length)} />
                <ShopStat label="Accept rate" value={`${acceptPct}%`} />
                <ShopStat label="Avg prep" value={`${prep} min`} />
              </section>
              {rejectPct > 10 && (
                <p className="rounded-2xl bg-ago-sun-tint px-4 py-3 text-[15px] text-ago-ink">
                  Rejection rate <strong>{rejectPct}%</strong> — above 10% and your shop drops down the list.
                </p>
              )}
              <Link to="/vendor/payouts" className={cn(staffBtn.secondary, "w-full justify-between sm:w-auto")}>
                <span className="inline-flex items-center gap-2">
                  <Banknote className="size-5" aria-hidden />
                  Order payouts
                </span>
                <span aria-hidden>→</span>
              </Link>
              <BookAdPanel restaurant={restaurant} />
            </div>
          )}

          {tab === "orders" && (
            <section className="lg:mt-6">
              <h2 className={staffHeading}>Open orders ({actionable.length})</h2>
              <div className="mt-3">{actionable.length === 0 ? <EmptyState>No open orders right now.</EmptyState> : orderList}</div>
            </section>
          )}

          {tab === "menu" && (
            <section className="lg:mt-6">
              <h2 className={staffHeading}>Menu</h2>
              <p className="mt-1 text-[15px] text-ago-muted">
                Hours {restaurant.openingHours?.open || "06:00"}–{restaurant.openingHours?.close || "20:00"} · switch an item
                to sold out when you run out.
              </p>
              {(restaurant.menuItems || []).length === 0 ? (
                <div className="mt-4">
                  <EmptyState>No menu items yet.</EmptyState>
                </div>
              ) : (
                <ul className="mt-4 grid gap-3 lg:grid-cols-2">
                  {(restaurant.menuItems || []).map((item) => (
                    <li key={item._id} className={cn(staffCard, item.soldOut && "bg-ago-sand")}>
                      <div className="flex items-start gap-3">
                        <PlateImage src={item.imageUrl} alt="" kind="food" className="size-16 shrink-0 rounded-xl" />
                        <div className="min-w-0 flex-1">
                          <p className="text-base font-bold">{item.name}</p>
                          {item.soldOut && <StatusBadge tone="off" className="mt-1">Sold out</StatusBadge>}
                        </div>
                      </div>
                      <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
                        <label className={cn(staffField, "w-32")}>
                          Price (₵)
                          <input
                            type="number"
                            inputMode="decimal"
                            step="0.5"
                            min="0.5"
                            className={cn(staffInput, "tabular-nums")}
                            defaultValue={item.price}
                            onBlur={(e) => {
                              const v = Number(e.target.value);
                              if (v !== item.price) setPrice(item._id, v);
                            }}
                          />
                        </label>
                        <StaffSwitch
                          label={`${item.name} in stock`}
                          checked={!item.soldOut}
                          busy={saving}
                          onChange={() => toggleSoldOut(item._id)}
                          onText="In stock"
                          offText="Sold out"
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
        </div>
      </div>

      <StaffBottomNav label="Shop sections" items={navItems} active={tab} onChange={(id) => setTab(id as Tab)} />
      {dialog}
    </div>
  );
};

const ShopStat = ({ label, value }: { label: string; value: string }) => (
  <div className="rounded-[20px] bg-ago-sand px-4 py-3">
    <p className="text-xs font-bold uppercase tracking-[0.06em] text-ago-muted">{label}</p>
    <p className="mt-1 font-display text-2xl font-extrabold tabular-nums">{value}</p>
  </div>
);

export default ManageRestaurantPage;
