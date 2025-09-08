import { useMemo, useState } from "react";
import { useAuth } from "@/auth/AuthProvider";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Clock,
  MapPin,
  User,
  Phone,
  Package,
  Loader2,
  Calendar,
  Wallet,
  Truck,
  CheckCircle,
  AlertCircle,
  BarChart4,
  TrendingUp,
  Calendar as CalendarIcon,
  DollarSign,
  Activity
} from "lucide-react";
import { toast } from "sonner";
import {
  useGetDeliveryOrders,
  useUpdateDeliveryOrderStatus,
  useGetAssignedMobileMoney,
  useUpdateAssignedMobileMoneyStatus,
} from "@/api/DeliveryApi";
import { useQuery, useMutation, useQueryClient } from "react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart, LineChart } from "@/components/charts";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";

// Constant delivery fee if not specified in the order
const DEFAULT_DELIVERY_FEE = 5.00;

const DeliveryDashboard = () => {
  const { token, user } = useAuth();
  const queryClient = useQueryClient();
  const { orders = [], isLoading, error } = useGetDeliveryOrders();
  const [currentTab, setCurrentTab] = useState("active");
  const { updateOrderStatus, isLoading: updatingStatus } = useUpdateDeliveryOrderStatus();

  // ================ ANALYTICS CALCULATIONS ================
  // Get only orders that are paid or delivered (completed orders)
  const completedOrders = useMemo(
    () => orders.filter((order) => order.status === "paid" || order.status === "delivered"),
    [orders]
  );

  // Time-based filters for proper period calculations
  const now = new Date();
  
  // TODAY: Orders from today (midnight to now)
  const todayStart = new Date(now);
  todayStart.setHours(0, 0, 0, 0);
  
  const todayOrders = useMemo(() => 
    completedOrders.filter(order => {
      const orderDate = new Date(order.updatedAt || order.createdAt);
      return orderDate >= todayStart;
    }), 
    [completedOrders]
  );

  // THIS WEEK: Orders from this week (Monday to now)
  const getWeekStart = () => {
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay() + (now.getDay() === 0 ? -6 : 1)); // Monday
    weekStart.setHours(0, 0, 0, 0);
    return weekStart;
  };
  
  const weekStart = getWeekStart();
  
  const weekOrders = useMemo(() => 
    completedOrders.filter(order => {
      const orderDate = new Date(order.updatedAt || order.createdAt);
      return orderDate >= weekStart;
    }), 
    [completedOrders]
  );

  // THIS MONTH: Orders from this month (1st to now)
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  
  const monthOrders = useMemo(() => 
    completedOrders.filter(order => {
      const orderDate = new Date(order.updatedAt || order.createdAt);
      return orderDate >= monthStart;
    }), 
    [completedOrders]
  );

  // THIS YEAR: Orders from this year (Jan 1 to now)
  const yearStart = new Date(now.getFullYear(), 0, 1);
  
  const yearOrders = useMemo(() => 
    completedOrders.filter(order => {
      const orderDate = new Date(order.updatedAt || order.createdAt);
      return orderDate >= yearStart;
    }), 
    [completedOrders]
  );

  // ALL TIME: All completed orders (lifetime earnings)
  const allTimeOrders = completedOrders;

  // Get delivery fee from order or use default
  const getDeliveryFee = (order: any) => {
    // Try to get the delivery fee from the order, if not available use the default
    return order.deliveryFee || DEFAULT_DELIVERY_FEE;
  };

  // Format currency with 2 decimal places
  const formatAmount = (amount: number) => amount.toFixed(2);
  
  // Sum function for delivery fees only, not total amount
  const sumDeliveryFees = (ordersList: any[]) => {
    const total = ordersList.reduce((acc, order) => acc + getDeliveryFee(order), 0);
    return formatAmount(total);
  };

  // Calculate 50% of the delivery fee
  const calculateDeliveryEarnings = (totalFees: string) => {
    return formatAmount(parseFloat(totalFees) * 0.6);
  };

  // ================ CHART DATA ================
  // Generate data for bar chart (last 7 days) - using delivery fees only
  const weeklyChartData = useMemo(() => {
    const data = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      
      const nextDay = new Date(date);
      nextDay.setDate(nextDay.getDate() + 1);
      
      const dayOrders = completedOrders.filter(order => {
        const orderDate = new Date(order.updatedAt || order.createdAt);
        return orderDate >= date && orderDate < nextDay;
      });
      
      // Sum delivery fees * 50% for the day
      const dayDeliveryFees = dayOrders.reduce((sum, order) => sum + getDeliveryFee(order), 0);
      
      data.push({
        name: date.toLocaleDateString(undefined, { weekday: 'short' }),
        total: parseFloat(formatAmount(dayDeliveryFees * 0.5))
      });
    }
    return data;
  }, [completedOrders]);

  // Generate data for monthly chart - using delivery fees only
  const monthlyChartData = useMemo(() => {
    const data = [];
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    for (let i = 0; i < 12; i++) {
      const monthIndex = (currentMonth - i + 12) % 12;
      const year = currentYear - (monthIndex > currentMonth ? 1 : 0);
      
      const monthStart = new Date(year, monthIndex, 1);
      const monthEnd = new Date(year, monthIndex + 1, 0);
      
      const monthOrders = completedOrders.filter(order => {
        const orderDate = new Date(order.updatedAt || order.createdAt);
        return orderDate >= monthStart && orderDate <= monthEnd;
      });
      
      // Sum delivery fees * 50% for the month
      const monthDeliveryFees = monthOrders.reduce((sum, order) => 
        sum + getDeliveryFee(order), 0);
      
      data.unshift({
        name: monthStart.toLocaleDateString(undefined, { month: 'short' }),
        total: parseFloat(formatAmount(monthDeliveryFees * 0.5))
      });
    }
    return data;
  }, [completedOrders]);

  // Mobile money analytics for delivery (60% of fees on completed requests assigned to me)
  const { data: assignedMM = [] } = useGetAssignedMobileMoney();
  const mmCompleted = useMemo(() => (assignedMM as any[]).filter(r => r.status === 'completed'), [assignedMM]);
  const mmTotalFees = useMemo(() => mmCompleted.reduce((s, r: any) => s + (r.fee || 0), 0), [mmCompleted]);
  const mmMyEarnings = useMemo(() => (mmTotalFees * 0.6).toFixed(2), [mmTotalFees]);

  // ================ ORDER FILTERING ================
  const deliveredOrders = useMemo(
    () => orders.filter((order) => order.status === "delivered"),
    [orders]
  );

  const activeOrders = useMemo(
    () => orders.filter((order) => order.status !== "delivered"),
    [orders]
  );

  // ================ EVENT HANDLERS ================
  const handleUpdateStatus = async (orderId: string, status: string, paidAmount?: number) => {
    try {
      await updateOrderStatus({ orderId, status, paidAmount });
      toast.success("Order status updated successfully!");
      
      // Force refresh data to update analytics
      queryClient.invalidateQueries(["deliveryOrders"]);
      
      // Switch to delivered tab if needed
      if (status === "delivered") {
        setCurrentTab("delivered");
      }
    } catch (error) {
      toast.error("Failed to update order status");
    }
  };

  // ================ UTILITY FUNCTIONS ================
  const getStatusColor = (status: string) => {
    switch (status) {
      case "seen": return "bg-amber-500";
      case "outForDelivery": return "bg-blue-500";
      case "delivered": return "bg-green-500";
      case "paid": return "bg-purple-500";
      default: return "bg-gray-500";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "seen": return "Seen";
      case "outForDelivery": return "Out for Delivery";
      case "delivered": return "Delivered";
      case "paid": return "Paid";
      default: return status;
    }
  };

  // ================ RENDERING ================
  if (isLoading) {
    return (
      <div className="container mx-auto p-4">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
          <span className="ml-2 text-lg">Loading orders...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto p-4">
        <div className="text-center py-12">
          <Package className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-red-600 mb-2">
            Error loading orders
          </h3>
          <p className="text-gray-500">Please try again later</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4">
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
          🚴 Delivery Dashboard
        </h1>
        <p className="text-gray-600">Track your deliveries, mobile money & earnings</p>
      </div>

      {/* Main Navigation Tabs */}
      <Tabs value={currentTab} onValueChange={setCurrentTab} className="mb-6">
        <TabsList className="w-full grid grid-cols-5">
          <TabsTrigger value="active">Active</TabsTrigger>
          <TabsTrigger value="delivered">Delivered</TabsTrigger>
          <TabsTrigger value="static">Static</TabsTrigger>
          <TabsTrigger value="analytics">
            <BarChart4 className="w-4 h-4 mr-1" />
            <span className="hidden sm:inline">Analytics</span>
          </TabsTrigger>
          <TabsTrigger value="mobile-money">Mobile Money</TabsTrigger>
        </TabsList>

        {/* ANALYTICS TAB */}
        <TabsContent value="analytics">
          <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <StatCard
                title="Today"
                amount={calculateDeliveryEarnings(sumDeliveryFees(todayOrders))}
                icon={<Clock className="w-4 h-4" />}
                resetInfo="Resets at midnight"
              />
              <StatCard
                title="This Week"
                amount={calculateDeliveryEarnings(sumDeliveryFees(weekOrders))}
                icon={<Calendar className="w-4 h-4" />}
                resetInfo="Resets on Monday"
              />
              <StatCard
                title="This Month"
                amount={calculateDeliveryEarnings(sumDeliveryFees(monthOrders))}
                icon={<CalendarIcon className="w-4 h-4" />}
                resetInfo="Resets on 1st"
              />
              <StatCard
                title="This Year"
                amount={calculateDeliveryEarnings(sumDeliveryFees(yearOrders))}
                icon={<TrendingUp className="w-4 h-4" />}
                resetInfo="Resets Jan 1st"
              />
              <StatCard
                title="All Time"
                amount={calculateDeliveryEarnings(sumDeliveryFees(allTimeOrders))}
                icon={<Wallet className="w-4 h-4" />}
                highlight
                className="col-span-2 md:col-span-1"
                resetInfo="Total earnings"
              />
              <StatCard
                title="MM Earnings"
                amount={mmMyEarnings}
                icon={<DollarSign className="w-4 h-4" />}
                className="col-span-2 md:col-span-1"
                resetInfo="Completed mobile money"
              />
            </div>
            
            {/* Charts */}
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Daily Earnings (Last 7 Days)</CardTitle>
                  <CardDescription>Your 50% commission on delivery fees</CardDescription>
                </CardHeader>
                <CardContent>
                  <BarChart data={weeklyChartData} />
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Monthly Earnings</CardTitle>
                  <CardDescription>Your monthly delivery fee earnings</CardDescription>
                </CardHeader>
                <CardContent>
                  <LineChart data={monthlyChartData} />
                </CardContent>
              </Card>
            </div>
            
            {/* Delivery Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Delivery Statistics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <Activity className="h-8 w-8 mx-auto text-blue-500 mb-2" />
                    <div className="text-2xl font-bold">{completedOrders.length}</div>
                    <div className="text-sm text-gray-500">Total Deliveries</div>
                  </div>
                  
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <DollarSign className="h-8 w-8 mx-auto text-green-500 mb-2" />
                    <div className="text-2xl font-bold">
                      GH₵{calculateDeliveryEarnings(sumDeliveryFees(allTimeOrders))}
                    </div>
                    <div className="text-sm text-gray-500">Total Earnings</div>
                  </div>
                  
                  <div className="text-center p-4 bg-amber-50 rounded-lg">
                    <Clock className="h-8 w-8 mx-auto text-amber-500 mb-2" />
                    <div className="text-2xl font-bold">{todayOrders.length}</div>
                    <div className="text-sm text-gray-500">Today's Deliveries</div>
                  </div>
                  
                  <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <Wallet className="h-8 w-8 mx-auto text-purple-500 mb-2" />
                    <div className="text-2xl font-bold">
                      GH₵{calculateDeliveryEarnings(sumDeliveryFees(todayOrders))}
                    </div>
                    <div className="text-sm text-gray-500">Today's Earnings</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* ACTIVE TAB */}
        <TabsContent value="active">
          <OrderList
            orders={activeOrders}
            onStatusUpdate={handleUpdateStatus}
            isUpdating={updatingStatus}
            getStatusColor={getStatusColor}
            getStatusText={getStatusText}
          />
        </TabsContent>

        {/* DELIVERED TAB */}
        <TabsContent value="delivered">
          <OrderList
            orders={deliveredOrders}
            onStatusUpdate={() => {}}
            isUpdating={false}
            getStatusColor={getStatusColor}
            getStatusText={getStatusText}
          />
        </TabsContent>

        {/* STATIC TAB */}
        <TabsContent value="static">
          <StaticOrdersList setCurrentTab={setCurrentTab} />
        </TabsContent>

        {/* MOBILE MONEY TAB */}
        <TabsContent value="mobile-money">
          <MobileMoneyAssignedList />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default DeliveryDashboard;

// ================ REUSABLE COMPONENTS ================
// The rest of your components remain the same...

// ================ REUSABLE COMPONENTS ================

// Stat Card with Reset Information
const StatCard = ({ title, amount, icon, highlight, className = "", resetInfo }: any) => (
  <Card className={`${highlight ? "bg-orange-50 border-orange-300" : ""} ${className}`}>
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-3 pt-3">
      <CardTitle className="text-xs sm:text-sm font-medium text-gray-600 flex items-center gap-1">
        {icon}
        {title}
      </CardTitle>
    </CardHeader>
    <CardContent className="px-3 pb-1 pt-0">
      <div className="text-lg sm:text-xl font-bold text-gray-900">GH₵{amount}</div>
    </CardContent>
    {resetInfo && (
      <CardFooter className="px-3 py-1">
        <p className="text-xs text-gray-500">{resetInfo}</p>
      </CardFooter>
    )}
  </Card>
);

// Order List Component
const OrderList = ({
  orders,
  onStatusUpdate,
  isUpdating,
  getStatusColor,
  getStatusText,
}: any) =>
  orders.length > 0 ? (
    <div className="grid gap-4">
      {orders.map((order: any) => (
        <Card key={order._id} className="shadow-sm border overflow-hidden">
          <CardHeader className="p-4 pb-2">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
              <div>
                <CardTitle className="text-md font-bold line-clamp-1">
                  {order.restaurant?.restaurantName || "Unknown Restaurant"}
                </CardTitle>
                <p className="text-xs text-gray-500 mt-1">
                  #{order._id.slice(-6)} • {new Date(order.createdAt).toLocaleString()}
                </p>
              </div>
              <Badge className={`${getStatusColor(order.status)} self-start sm:self-center`}>
                {getStatusText(order.status)}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-4 pt-2">
            {/* Mobile-friendly grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-gray-700">
              {/* Customer */}
              <div>
                <h4 className="font-semibold mb-2 flex items-center gap-1">
                  <User className="w-3 h-3" /> Customer
                </h4>
                <p>
                  <strong>Name:</strong>{" "}
                  {order.user?.name || order.deliveryDetails?.name || "N/A"}
                </p>
                <p className="flex items-center gap-1 mt-1">
                  <Phone className="w-3 h-3" />{" "}
                  {order.user?.phoneNumber || order.deliveryDetails?.phoneNumber || "N/A"}
                </p>
                <div className="flex gap-2 mt-1 items-start">
                  <MapPin className="w-3 h-3 mt-1" />
                  <span className="flex-1">
                    {order.deliveryDetails?.houseNumber || ""}{" "}
                    {order.deliveryDetails?.streetName || ""}{" "}
                    {order.deliveryDetails?.areaName ? `, ${order.deliveryDetails.areaName}` : ""}
                  </span>
                </div>
              </div>

              {/* Order */}
              <div>
                <h4 className="font-semibold mb-2 flex items-center gap-1">
                  <Package className="w-3 h-3" /> Items
                </h4>
                <div className="space-y-1 max-h-24 overflow-y-auto pr-1">
                  {order.cartItems?.map((item: any, i: number) => (
                    <p key={i} className="flex justify-between">
                      <span>{item.quantity}x {item.name}</span>
                      <span>GH₵{parseFloat(item.price).toFixed(2)}</span>
                    </p>
                  ))}
                </div>
                <hr className="my-2" />
                <p className="flex justify-between">
                  <strong>Total:</strong> 
                  <span>GH₵{parseFloat(order.totalAmount).toFixed(2)}</span>
                </p>
                {order.paidAmount && (
                  <p className="flex justify-between text-green-600">
                    <span>Paid:</span>
                    <span>GH₵{parseFloat(order.paidAmount).toFixed(2)}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Action Buttons */}
{/* Action Buttons - Modified to handle all status types */}
{/* Action Buttons - Properly sequenced regardless of current status */}
{!["delivered"].includes(order.status) && (
  <div className="mt-4 flex flex-wrap gap-2">
    {/* For orders in shop owner states or 'pending', next step is 'seen' */}
    {["pending", "preparing", "readyForPickup"].includes(order.status) && (
      <ActionButton
        label="Mark as Seen"
        color="amber"
        onClick={() => onStatusUpdate(order._id, "seen")}
        loading={isUpdating}
      />
    )}
    
    {/* For orders in 'seen', next step is 'outForDelivery' */}
    {order.status === "seen" && (
      <ActionButton
        label="Out for Delivery"
        color="blue"
        onClick={() => onStatusUpdate(order._id, "outForDelivery")}
        loading={isUpdating}
      />
    )}
    
    {/* For orders in 'outForDelivery', next step is 'paid' or 'delivered' */}
    {order.status === "outForDelivery" && (
      <>
        <ActionButton
          label="Mark as Paid"
          color="green"
          onClick={() => onStatusUpdate(order._id, "paid", order.totalAmount)}
          loading={isUpdating}
        />
        <ActionButton
          label="Mark as Delivered"
          color="blue"
          onClick={() => onStatusUpdate(order._id, "delivered")}
          loading={isUpdating}
        />
      </>
    )}
    
    {/* For orders in 'paid', next step is 'delivered' */}
    {order.status === "paid" && (
      <ActionButton
        label="Mark as Delivered"
        color="blue"
        onClick={() => onStatusUpdate(order._id, "delivered")}
        loading={isUpdating}
      />
    )}
    
    {/* Additionally, if you want to provide emergency skip buttons */}
    {["pending", "preparing", "readyForPickup", "seen"].includes(order.status) && (
      <ActionButton
        label="Skip to Delivery"
        color="purple"
        onClick={() => onStatusUpdate(order._id, "outForDelivery")}
        loading={isUpdating}
      />
    )}
  </div>
)}
          </CardContent>
        </Card>
      ))}
    </div>
  ) : (
    <div className="text-center py-8 text-gray-500">No orders in this section.</div>
  );

// Action Button
const ActionButton = ({ label, color, onClick, loading }: any) => {
  const getColorClasses = () => {
    switch (color) {
      case "amber": return "bg-amber-500 hover:bg-amber-600";
      case "blue": return "bg-blue-500 hover:bg-blue-600";
      case "green": return "bg-green-500 hover:bg-green-600";
      case "purple": return "bg-purple-500 hover:bg-purple-600";
      default: return "bg-gray-500 hover:bg-gray-600";
    }
  };

  return (
    <Button
      onClick={onClick}
      disabled={loading}
      className={`${getColorClasses()} text-white w-full sm:w-auto flex justify-center`}
    >
      {loading ? (
        <>
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          <span>Updating...</span>
        </>
      ) : (
        label
      )}
    </Button>
  );
};

// Static Orders List
function StaticOrdersList({ setCurrentTab }: { setCurrentTab?: (tab: string) => void }) {
  const { token } = useAuth();
  const queryClient = useQueryClient();
  
  const { data, isLoading, error } = useQuery(["myStaticOrders"], async () => {
    const res = await fetch(
      `${API_BASE_URL}/api/make-request/delivery-static-orders`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    if (!res.ok) throw new Error("Failed to fetch static orders");
    return res.json();
  });

  const { mutateAsync: updateStatic, isLoading: updating } = useMutation(
    async ({ orderId, status }: { orderId: string; status: string }) => {
      const res = await fetch(
        `${API_BASE_URL}/api/make-request/delivery-static-orders/${orderId}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        }
      );
      if (!res.ok) throw new Error("Failed to update static order");
      return res.json();
    },
    { 
      onSuccess: () => {
        queryClient.invalidateQueries(["myStaticOrders"]);
        toast.success("Static order updated successfully");
      }
    }
  );

  // Handle status update with tab change
  const handleStatusUpdate = async (orderId: string, status: string) => {
    try {
      await updateStatic({ orderId, status });
      // If delivered, switch to delivered tab
      if (status === "delivered" && setCurrentTab) {
        setCurrentTab("delivered");
      }
    } catch (error) {
      toast.error("Failed to update order");
    }
  };

  // Get status badge color
  const getStatusColor = (status: string) => {
    switch (status) {
      case "seen": return "bg-amber-500";
      case "outForDelivery": return "bg-blue-500";
      case "delivered": return "bg-green-500";
      case "paid": return "bg-purple-500";
      default: return "bg-gray-500";
    }
  };

  // Status icon mapping
  const getStatusIcon = (status: string) => {
    switch (status) {
      case "seen": return <Clock className="w-4 h-4" />;
      case "outForDelivery": return <Truck className="w-4 h-4" />;
      case "delivered": return <CheckCircle className="w-4 h-4" />;
      case "paid": return <Wallet className="w-4 h-4" />;
      default: return <Package className="w-4 h-4" />;
    }
  };
  
  // Loading state with skeletons
  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map(i => (
          <Card key={i} className="border border-gray-200">
            <CardHeader>
              <div className="flex justify-between">
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-6 w-20" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2 flex-wrap">
                {[1, 2, 3, 4].map(j => (
                  <Skeleton key={j} className="h-10 w-20" />
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }
  
  // Error state
  if (error) {
    return (
      <Card className="border-red-200 bg-red-50">
        <CardContent className="pt-6">
          <div className="flex flex-col items-center text-center p-4">
            <AlertCircle className="h-10 w-10 text-red-500 mb-2" />
            <h3 className="text-lg font-semibold text-red-700">Failed to load static orders</h3>
            <p className="text-red-600 mt-1">Please check your connection and try again</p>
            <Button onClick={() => queryClient.invalidateQueries(["myStaticOrders"])} className="mt-4">
              Try Again
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }
  
  // Empty state
  if (!data || data.length === 0) {
    return (
      <Card className="border-gray-200 bg-gray-50">
        <CardContent className="pt-6">
          <div className="flex flex-col items-center text-center p-6">
            <Package className="h-12 w-12 text-gray-400 mb-3" />
            <h3 className="text-lg font-semibold text-gray-700">No static orders</h3>
            <p className="text-gray-500 mt-1">Your static orders will appear here once created</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Filter out delivered orders
  const activeOrders = data.filter((o: any) => o.status !== "delivered");

  // Main content
  return (
    <div className="grid gap-4">
      {activeOrders.map((o: any) => (
        <Card key={o._id} className="overflow-hidden border border-gray-200 hover:shadow-sm transition-all">
          <CardHeader className="bg-gray-50 pb-3 px-4 pt-4">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
              <div>
                <CardTitle className="text-md font-medium">{o.staticOrder}</CardTitle>
                <CardDescription className="text-xs mt-1">
                  {o.createdAt ? new Date(o.createdAt).toLocaleString() : "No date"}
                </CardDescription>
              </div>
              <Badge className={`${getStatusColor(o.status)} flex gap-1 items-center px-2 py-1 self-start sm:self-auto`}>
                {getStatusIcon(o.status)}
                <span className="capitalize">{o.status}</span>
              </Badge>
            </div>
          </CardHeader>
          
          <CardContent className="p-4">
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
              <StatusButton 
                status="seen" 
                currentStatus={o.status} 
                onClick={() => handleStatusUpdate(o._id, "seen")}
                disabled={updating || o.status === "seen"} 
              />
              <StatusButton 
                status="outForDelivery" 
                currentStatus={o.status} 
                onClick={() => handleStatusUpdate(o._id, "outForDelivery")}
                disabled={updating || o.status === "outForDelivery"} 
              />
              <StatusButton 
                status="paid" 
                currentStatus={o.status} 
                onClick={() => handleStatusUpdate(o._id, "paid")}
                disabled={updating || o.status === "paid"} 
              />
              <StatusButton 
                status="delivered" 
                currentStatus={o.status} 
                onClick={() => handleStatusUpdate(o._id, "delivered")}
                disabled={updating || o.status === "delivered"} 
              />
            </div>
            
            {updating && (
              <div className="flex items-center justify-center mt-3 text-sm text-gray-500">
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Updating order status...
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
// Mobile Money Assigned List for Delivery
function MobileMoneyAssignedList() {
  const { data: list = [], isLoading, error } = useGetAssignedMobileMoney();
  const { updateStatus, isLoading: updating } = useUpdateAssignedMobileMoneyStatus();

  if (isLoading) return <div className="py-6 text-center">Loading...</div>;
  if (error) return <div className="py-6 text-center text-red-600">Failed to load</div>;

  const handle = async (id: string, status: string) => {
    await updateStatus({ requestId: id, status });
  };

  return (
    <div className="grid gap-4">
      {list.map((r: any) => (
        <Card key={r._id}>
          <CardHeader className="pb-2">
            <div className="flex justify-between items-center">
              <CardTitle className="text-md">#{r._id.slice(-6)} • {r.type} • {r.network}</CardTitle>
              <Badge className="capitalize">{r.status.replace('_', ' ')}</Badge>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="text-sm text-gray-700 grid grid-cols-1 md:grid-cols-2 gap-2">
              <div>
                <p><strong>Customer:</strong> {r.customerName}</p>
                <p><strong>Phone:</strong> {r.phoneNumber}</p>
                <p><strong>Area:</strong> {r.areaName}</p>
              </div>
              <div>
                <p><strong>Amount:</strong> ₵{r.amount.toFixed(2)}</p>
                <p><strong>Fee:</strong> ₵{r.fee.toFixed(2)}</p>
                <p><strong>Notes:</strong> {r.notes || '-'}</p>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button onClick={() => handle(r._id, 'in_progress')} disabled={updating} className="bg-blue-500 hover:bg-blue-600 text-white">Accept</Button>
              <Button onClick={() => handle(r._id, 'cancelled')} disabled={updating} className="bg-red-500 hover:bg-red-600 text-white">Reject</Button>
              <Button onClick={() => handle(r._id, 'completed')} disabled={updating} className="bg-green-600 hover:bg-green-700 text-white">Mark Completed</Button>
            </div>
          </CardContent>
        </Card>
      ))}
      {list.length === 0 && (
        <div className="text-center py-8 text-gray-500">No assigned mobile money requests.</div>
      )}
    </div>
  );
}

// Status Button
function StatusButton({ status, currentStatus, onClick, disabled }: any) {
  // Determine if this status is active
  const isActive = status === currentStatus;
  
  // Custom styling based on status
  const getButtonStyles = () => {
    if (isActive) {
      switch(status) {
        case "seen": return "bg-amber-500 text-white hover:bg-amber-600";
        case "outForDelivery": return "bg-blue-500 text-white hover:bg-blue-600";
        case "paid": return "bg-purple-500 text-white hover:bg-purple-600";
        case "delivered": return "bg-green-500 text-white hover:bg-green-600";
        default: return "bg-gray-500 text-white hover:bg-gray-600";
      }
    }
    
    // Inactive buttons are more subtle
    return "bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-300";
  };
  
  // Get icon for button
  const getIcon = () => {
    switch(status) {
      case "seen": return <Clock className="w-3 h-3" />;
      case "outForDelivery": return <Truck className="w-3 h-3" />;
      case "paid": return <Wallet className="w-3 h-3" />;
      case "delivered": return <CheckCircle className="w-3 h-3" />;
      default: return null;
    }
  };
  
  // For "outForDelivery", show just "Out" on mobile
  const getLabel = () => {
    if (status === "outForDelivery") {
      return (
        <>
          <span className="block sm:hidden">Out</span>
          <span className="hidden sm:block">Out for Delivery</span>
        </>
      );
    }
    return <span className="capitalize">{status}</span>;
  };
  
  return (
    <Button
      className={`flex items-center justify-center ${getButtonStyles()} text-xs sm:text-sm h-8 sm:h-9 px-2 sm:px-3`}
      onClick={onClick}
      disabled={disabled}
    >
      {getIcon()}
      <span className="ml-1">{getLabel()}</span>
    </Button>
  );
}