import { useState, useEffect, useMemo } from "react";
import { useAuth } from "@/auth/AuthProvider";
import { Navigate } from "react-router-dom";
import TutorialTrigger from "@/components/TutorialTrigger";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import ProductManager from "@/components/admin/ProductManager";
import BannerManager from "@/components/admin/BannerManager";
import {
  DollarSign,
  Package,
  TrendingUp,
  Users,
  Search,
  Filter,
  Calendar,
  Loader2,
  Store,
  Truck,
  CheckCircle,
  XCircle,
  RefreshCw,
  BarChart3,
  TrendingDown,
  Clock,
  AlertCircle,
  Activity,
  Target,
  ArrowUpRight,
  ArrowDownRight,
  Wallet,
  Phone,
  MoreVertical,
  MapPin,
  User,
  ChevronRight,
  Award,
  Banknote,
  Building2,
  Zap,
  Info,
  Save,
  Smartphone,
  UserPlus,
  Eye,
  Megaphone
} from "lucide-react";
import { useGetAllOrders, useAdminUpdateOrderStatus, useGetAllShops, useVerifyShop, useDisableShop, useGetAllMobileMoneyRequests, useReassignMobileMoney, useUpdateMobileMoneyStatus, useGetSettings, useUpdateSettings, useGetPayouts, useTogglePayoutPaid, useGetAdminAnalytics } from "@/api/AdminApi";
import { useGetAllStaticOrdersAdmin, useReassignStaticOrder } from "@/api/StaticOrderApi";
import { useGetAllHandlers, useCreateHandler, useGetHandlerDeliveryPersonnel } from "@/api/HandlerApi";
import { useQuery } from "react-query";
import { AnimatePresence, motion } from "framer-motion";
import { LineChart, Line, BarChart, Bar, PieChart as RePieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { Progress } from "@radix-ui/react-progress";
import { Popover, PopoverTrigger, PopoverContent } from "@radix-ui/react-popover";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";

interface MobileMoneyRequest {
  _id: string;
  user: { name: string; email: string };
  phoneNumber: string;
  type: 'deposit' | 'withdraw';
  network: string;
  amount: number;
  fee: number;
  areaName?: string;
  deliveryPersonnel?: { _id: string; name: string };
  status: string;
  createdAt: string;
  notes?: string;
}

// Handlers Management Component
const HandlersManagement = () => {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedHandler, setSelectedHandler] = useState<string | null>(null);
  const [newHandler, setNewHandler] = useState({
    name: "",
    email: "",
    phoneNumber: "",
    areaName: "",
    streetName: "",
    houseNumber: "",
    password: ""
  });

  const { data: handlers, isLoading: isLoadingHandlers } = useGetAllHandlers();
  const { data: handlerPersonnel, isLoading: isLoadingPersonnel } = useGetHandlerDeliveryPersonnel(selectedHandler || "");
  const createHandlerMutation = useCreateHandler();

  const handleCreateHandler = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createHandlerMutation.mutateAsync(newHandler);
      setNewHandler({
        name: "",
        email: "",
        phoneNumber: "",
        areaName: "",
        streetName: "",
        houseNumber: "",
        password: ""
      });
      setIsCreateDialogOpen(false);
    } catch (error) {
      // Error is handled by the mutation
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Handler Management</h2>
          <p className="text-gray-600">Manage handlers and their delivery personnel</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-orange-500 hover:bg-orange-600">
              <UserPlus className="w-4 h-4 mr-2" />
              Create Handler
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Create Handler</DialogTitle>
              <DialogDescription>
                Add a new handler to manage delivery personnel.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreateHandler} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="handler-name">Name</Label>
                  <Input
                    id="handler-name"
                    value={newHandler.name}
                    onChange={(e) => setNewHandler(prev => ({ ...prev, name: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="handler-email">Email</Label>
                  <Input
                    id="handler-email"
                    type="email"
                    value={newHandler.email}
                    onChange={(e) => setNewHandler(prev => ({ ...prev, email: e.target.value }))}
                    required
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="handler-phone">Phone Number</Label>
                <Input
                  id="handler-phone"
                  value={newHandler.phoneNumber}
                  onChange={(e) => setNewHandler(prev => ({ ...prev, phoneNumber: e.target.value }))}
                  required
                />
              </div>
              <div>
                <Label htmlFor="handler-area">Area Name</Label>
                <Input
                  id="handler-area"
                  value={newHandler.areaName}
                  onChange={(e) => setNewHandler(prev => ({ ...prev, areaName: e.target.value }))}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="handler-street">Street Name</Label>
                  <Input
                    id="handler-street"
                    value={newHandler.streetName}
                    onChange={(e) => setNewHandler(prev => ({ ...prev, streetName: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="handler-house">House Number</Label>
                  <Input
                    id="handler-house"
                    value={newHandler.houseNumber}
                    onChange={(e) => setNewHandler(prev => ({ ...prev, houseNumber: e.target.value }))}
                    required
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="handler-password">Password</Label>
                <Input
                  id="handler-password"
                  type="password"
                  value={newHandler.password}
                  onChange={(e) => setNewHandler(prev => ({ ...prev, password: e.target.value }))}
                  required
                />
              </div>
              <div className="flex justify-end space-x-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsCreateDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createHandlerMutation.isLoading}
                  className="bg-orange-500 hover:bg-orange-600"
                >
                  {createHandlerMutation.isLoading ? "Creating..." : "Create"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Handlers List */}
      <Card>
        <CardHeader>
          <CardTitle>All Handlers</CardTitle>
          <CardDescription>
            View and manage all handlers in the system
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoadingHandlers ? (
            <div className="text-center py-8">Loading handlers...</div>
          ) : handlers && handlers.length > 0 ? (
            <div className="space-y-4">
              {handlers.map((handler) => (
                <Card key={handler._id} className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center space-x-4">
                        <h3 className="font-semibold text-lg">{handler.name}</h3>
                        <Badge variant="secondary">{handler.areaName}</Badge>
                      </div>
                      <div className="space-y-1 text-sm text-gray-600">
                        <div className="flex items-center">
                          <Phone className="w-4 h-4 mr-2" />
                          {handler.phoneNumber}
                        </div>
                        <div className="flex items-center">
                          <MapPin className="w-4 h-4 mr-2" />
                          {handler.areaName}
                        </div>
                        <div className="flex items-center">
                          <Calendar className="w-4 h-4 mr-2" />
                          Joined {formatDate(handler.createdAt)}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-orange-600">{handler.deliveryPersonnelCount}</div>
                        <div className="text-sm text-gray-600">Delivery Personnel</div>
                      </div>
                      <Button
                        variant="outline"
                        onClick={() => setSelectedHandler(handler._id)}
                        className="flex items-center"
                      >
                        <Eye className="w-4 h-4 mr-2" />
                        View Personnel
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No handlers yet</h3>
              <p className="text-gray-600 mb-4">Create your first handler to start managing delivery personnel.</p>
              <Button 
                onClick={() => setIsCreateDialogOpen(true)}
                className="bg-orange-500 hover:bg-orange-600"
              >
                <UserPlus className="w-4 h-4 mr-2" />
                Create First Handler
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Handler Personnel Details */}
      {selectedHandler && (
        <Card>
          <CardHeader>
            <CardTitle>Delivery Personnel Details</CardTitle>
            <CardDescription>
              View delivery personnel for the selected handler
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoadingPersonnel ? (
              <div className="text-center py-8">Loading personnel...</div>
            ) : handlerPersonnel?.deliveryPersonnel && handlerPersonnel.deliveryPersonnel.length > 0 ? (
              <div className="space-y-4">
                <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-semibold">Handler: {handlerPersonnel.handler.name}</h4>
                  <p className="text-sm text-gray-600">{handlerPersonnel.handler.email}</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {handlerPersonnel.deliveryPersonnel.map((person) => (
                    <Card key={person._id} className="p-4">
                      <div className="space-y-2">
                        <h5 className="font-semibold">{person.name}</h5>
                        <div className="space-y-1 text-sm text-gray-600">
                          <div className="flex items-center">
                            <Phone className="w-4 h-4 mr-2" />
                            {person.phoneNumber}
                          </div>
                          <div className="flex items-center">
                            <MapPin className="w-4 h-4 mr-2" />
                            {person.areaName}
                          </div>
                          <div className="flex items-center">
                            <Calendar className="w-4 h-4 mr-2" />
                            Joined {formatDate(person.createdAt)}
                          </div>
                        </div>
                        <Badge variant="secondary" className="mt-2">Active</Badge>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <Truck className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No delivery personnel</h3>
                <p className="text-gray-600">This handler doesn't have any delivery personnel yet.</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

const SuperAdminDashboard = () => {
  const { token, user } = useAuth();
  
  // Security check: Only superadmin can access this page
  if (user?.role !== 'superadmin') {
    return <Navigate to="/" replace />;
  }
  const { orders, metrics, isLoading, error } = useGetAllOrders();
  const { updateOrderStatus: adminUpdateStatus } = useAdminUpdateOrderStatus();
  const [filteredOrders, setFilteredOrders] = useState(orders);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [timeRange, setTimeRange] = useState<"today" | "week" | "month">("week");

  // Static Orders
  const { staticOrders, isLoading: loadingStaticOrders, error: staticOrdersError } = useGetAllStaticOrdersAdmin();
  const { reassignStaticOrder, isLoading: reassigningStatic } = useReassignStaticOrder();

  // Shops
  const { shops, isLoading: loadingShops, error: shopsError } = useGetAllShops();
  // Settings section
  const { data: settings } = useGetSettings();
  const { update: updateSettings } = useUpdateSettings();
  const [deliveryPct, setDeliveryPct] = useState<number>(settings?.deliveryFeePercentage || 50);
  const [defaultDeliveryFee, setDefaultDeliveryFee] = useState<number>(settings?.defaultDeliveryFee || 5);
  const [mmSharePct, setMmSharePct] = useState<number>(settings?.mobileMoneyFeeSharePercentage || 60);
  
  useEffect(() => {
    if (settings) {
      setDeliveryPct(settings.deliveryFeePercentage ?? 50);
      setDefaultDeliveryFee(settings.defaultDeliveryFee ?? 5);
      setMmSharePct(settings.mobileMoneyFeeSharePercentage ?? 60);
    }
  }, [settings]);
  
  // Payouts (weekly)
  const { data: payoutsData, refetch: refetchPayouts, isLoading: loadingPayouts } = useGetPayouts();
  const { toggle: togglePayoutPaid } = useTogglePayoutPaid();

  // Live analytics
  const { data: adminAnalytics, refetch: refetchAnalytics } = useGetAdminAnalytics();
  const analytics = useMemo(() => ({
    totalOrders: adminAnalytics?.orders?.allTime?.count || 0,
    totalStaticOrders: 0,
    deliveredOrders: adminAnalytics?.orders?.allTime?.delivered || 0,
    paidOrders: 0,
    undeliveredOrders: (adminAnalytics?.orders?.allTime?.count || 0) - (adminAnalytics?.orders?.allTime?.delivered || 0),
    deliveryPersonnelCount: adminAnalytics?.counts?.deliveryPersonnel || 0,
    shopsCount: adminAnalytics?.counts?.shops || 0,
    dailyEarnings: adminAnalytics?.orders?.today?.paidRevenue || 0,
    weeklyEarnings: adminAnalytics?.orders?.week?.paidRevenue || 0,
    yearlyEarnings: adminAnalytics?.orders?.year?.paidRevenue || 0,
    averageDailyEarnings: adminAnalytics?.orders?.today?.paidRevenue || 0,
    projectedMonthlyEarnings: 0,
    projectedYearlyEarnings: 0,
    orderStatusDistribution: [],
    dailyOrderTrend: [],
    weeklyRevenueTrend: [],
    shopPerformance: [],
    deliveryPerformance: [],
    peakOrderHours: [],
    conversionRate: 0,
    averageOrderValue: 0,
    growthRate: 0
  }), [adminAnalytics]);

  const { verifyShop, isLoading: verifyingShop } = useVerifyShop();
  const { disableShop, isLoading: disablingShop } = useDisableShop();

  // Fetch delivery personnel
  const { data: deliveryPersonnelList = [] } = useQuery(["deliveryPersonnelList"], async () => {
    const res = await fetch(`${API_BASE_URL}/api/delivery/personnel`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error("Failed to fetch delivery personnel");
    return res.json();
  });

  // Update filtered orders
  useEffect(() => {
    let filtered = orders;

    if (searchTerm) {
      filtered = filtered.filter((order: any) =>
        order.restaurant?.restaurantName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.user?.email?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((order: any) => order.status === statusFilter);
    }

    setFilteredOrders(filtered);
  }, [orders, searchTerm, statusFilter]);

  // Analytics calculations
  // removed duplicate adminAnalytics hook

  // Add to your analytics useMemo
  const deliveryAnalytics = useMemo(() => {
    if (!orders || orders.length === 0) return null;

    // Assuming delivery fee is a fixed amount or percentage
    const DELIVERY_FEE_PER_ORDER = 5; // 5 cedis per delivery

    // Calculate daily averages
    const last30Days = orders.filter(o =>
      new Date(o.createdAt) >= new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    );

    const dailyDeliveries = last30Days.length / 30;
    const completedDeliveries = last30Days.filter(o => o.status === 'delivered').length;
    const deliveryCompletionRate = (completedDeliveries / last30Days.length) * 100;

    // Current earnings
    const dailyDeliveryFees = dailyDeliveries * DELIVERY_FEE_PER_ORDER;
    const monthlyDeliveryFees = dailyDeliveryFees * 30;
    const yearlyDeliveryFees = dailyDeliveryFees * 365;

    // Growth projections (assuming 10% monthly growth)
    const MONTHLY_GROWTH_RATE = 0.10;
    const projectedDeliveries = {
      month1: dailyDeliveries * 30,
      month3: dailyDeliveries * 30 * Math.pow(1 + MONTHLY_GROWTH_RATE, 3),
      month6: dailyDeliveries * 30 * Math.pow(1 + MONTHLY_GROWTH_RATE, 6),
      year1: dailyDeliveries * 365 * Math.pow(1 + MONTHLY_GROWTH_RATE, 12)
    };

    const projectedRevenue = {
      month1: projectedDeliveries.month1 * DELIVERY_FEE_PER_ORDER,
      month3: projectedDeliveries.month3 * DELIVERY_FEE_PER_ORDER * 3,
      month6: projectedDeliveries.month6 * DELIVERY_FEE_PER_ORDER * 6,
      year1: projectedDeliveries.year1 * DELIVERY_FEE_PER_ORDER
    };

    return {
      averageDailyDeliveries: dailyDeliveries,
      deliveryCompletionRate,
      currentRevenue: {
        daily: dailyDeliveryFees,
        monthly: monthlyDeliveryFees,
        yearly: yearlyDeliveryFees
      },
      projectedDeliveries,
      projectedRevenue
    };
  }, [orders]);

  // Add to your analytics
  const shopFeeAnalytics = useMemo(() => {
    if (!shops || shops.length === 0) return null;

    const SHOP_FEE_BIWEEKLY = 5; // 5 cedis every 2 weeks
    const SHOP_FEE_MONTHLY = SHOP_FEE_BIWEEKLY * 2.17; // ~2.17 biweekly periods per month
    const SHOP_FEE_YEARLY = SHOP_FEE_BIWEEKLY * 26; // 26 biweekly periods per year

    // Current active shops (verified and not disabled)
    const activeShops = shops.filter(shop => shop.verified && !shop.disabled);
    const activationRate = (activeShops.length / shops.length) * 100;

    // Current revenue
    const currentRevenue = {
      biweekly: activeShops.length * SHOP_FEE_BIWEEKLY,
      monthly: activeShops.length * SHOP_FEE_MONTHLY,
      yearly: activeShops.length * SHOP_FEE_YEARLY
    };

    // Shop growth projections
    const MONTHLY_SHOP_GROWTH = 0.15; // 15% monthly growth in new shops
    const projectedShops = {
      month1: activeShops.length * (1 + MONTHLY_SHOP_GROWTH),
      month3: activeShops.length * Math.pow(1 + MONTHLY_SHOP_GROWTH, 3),
      month6: activeShops.length * Math.pow(1 + MONTHLY_SHOP_GROWTH, 6),
      year1: activeShops.length * Math.pow(1 + MONTHLY_SHOP_GROWTH, 12)
    };

    const projectedRevenue = {
      month1: projectedShops.month1 * SHOP_FEE_MONTHLY,
      month3: projectedShops.month3 * SHOP_FEE_MONTHLY * 3,
      month6: projectedShops.month6 * SHOP_FEE_MONTHLY * 6,
      year1: projectedShops.year1 * SHOP_FEE_YEARLY
    };

    // Retention analysis
    const shopRetentionRate = 0.85; // Assume 85% retention rate
    const churnRate = 1 - shopRetentionRate;
    const monthlyChurn = activeShops.length * churnRate;

    return {
      totalShops: shops.length,
      activeShops: activeShops.length,
      activationRate,
      currentRevenue,
      projectedShops,
      projectedRevenue,
      monthlyChurn,
      netGrowth: (activeShops.length * MONTHLY_SHOP_GROWTH) - monthlyChurn
    };
  }, [shops]);

  // Calculate metrics
  const totalOrders = orders.length;
  const totalCollected = metrics.totalCollected;
  const myDeliveryEarnings = metrics?.deliveryEarnings?.[(token as any) || ""] || 0;
  const myShopEarnings = metrics?.shopOwnerEarnings?.[(token as any) || ""] || 0;
  const pendingAmount = orders.reduce((sum: number, order: any) => sum + (order.totalAmount - (order.paidAmount || 0)), 0);
  const deliveredOrders = orders.filter((order: any) => order.status === "delivered").length;

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      placed: "default",
      received: "secondary",
      preparing: "warning",
      readyForPickup: "purple",
      outForDelivery: "blue",
      delivered: "success",
      paid: "success"
    };
    return colors[status] || "default";
  };

  const getStatusText = (status: string) => {
    const statusMap: Record<string, string> = {
      placed: "Placed",
      received: "Received",
      preparing: "Preparing",
      readyForPickup: "Ready",
      outForDelivery: "Delivering",
      delivered: "Delivered",
      paid: "Paid"
    };
    return statusMap[status] || status;
  };

  const COLORS = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F', '#BB8FCE'];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-orange-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Package className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-red-600 mb-2">Error loading dashboard</h3>
          <p className="text-gray-500">Please try again later</p>
          <Button
            onClick={() => window.location.reload()}
            className="mt-4"
            variant="outline"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <TutorialTrigger page="super_admin" />
      <div className="container mx-auto p-6 max-w-7xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
          data-tutorial="admin-welcome"
        >
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            Admin Dashboard
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Monitor orders, manage shops, and track system performance
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={async () => {
                try {
                  // Ensure permission and subscription exist
                  if (Notification.permission !== 'granted') {
                    await Notification.requestPermission();
                  }
                  if ('serviceWorker' in navigator && 'PushManager' in window) {
                    const registration = await navigator.serviceWorker.ready;
                    const existing = await registration.pushManager.getSubscription();
                    if (!existing) {
                      // lazy import to access context method
                      const { useAuth } = await import('@/auth/AuthProvider');
                      // no-op: in this local scope we can't call hook, so just proceed; backend will error if not subscribed
                    }
                  }

                  const res = await fetch(`${API_BASE_URL}/api/push/test`, {
                    method: 'POST',
                    headers: { Authorization: `Bearer ${token}` },
                  });
                  if (!res.ok) throw new Error('Failed to send test push');
                  alert('Test push sent. Check your device notification center.');
                } catch (e) {
                  console.error(e);
                  alert('Could not send test push. Ensure notifications are allowed and you are subscribed.');
                }
              }}
            >
              Send Test Push
            </Button>
          </div>
        </motion.div>

        {/* Metrics Grid */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8"
        >
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total Orders</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="text-2xl font-bold">{adminAnalytics?.orders?.allTime?.count || 0}</div>
                <Package className="h-8 w-8 text-orange-500 opacity-20" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total Collected</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="text-2xl font-bold">₵{(adminAnalytics?.orders?.allTime?.paidRevenue || 0).toFixed(2)}</div>
                <DollarSign className="h-8 w-8 text-green-500 opacity-20" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Pending Amount</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="text-2xl font-bold">₵{Math.max(0, (adminAnalytics?.orders?.allTime?.totalRevenue || 0) - (adminAnalytics?.orders?.allTime?.paidRevenue || 0)).toFixed(2)}</div>
                <TrendingUp className="h-8 w-8 text-yellow-500 opacity-20" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Delivered</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="text-2xl font-bold">{adminAnalytics?.orders?.allTime?.delivered || 0}</div>
                <CheckCircle className="h-8 w-8 text-blue-500 opacity-20" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Delivery Earnings</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="text-2xl font-bold">₵{myDeliveryEarnings.toFixed(2)}</div>
                <Truck className="h-8 w-8 text-purple-500 opacity-20" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Shop Earnings</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="text-2xl font-bold">₵{myShopEarnings.toFixed(2)}</div>
                <Store className="h-8 w-8 text-indigo-500 opacity-20" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Main Content Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Tabs defaultValue="orders" className="space-y-4">
          <TabsList className="w-full overflow-x-auto flex h-auto p-1 bg-gray-100 rounded-lg">
  <div className="flex space-x-1 min-w-max">
    <TabsTrigger value="orders" className="flex items-center gap-2 whitespace-nowrap px-3 py-2">
      <Package className="w-4 h-4" />
      <span className="hidden sm:inline">Orders</span>
    </TabsTrigger>
    <TabsTrigger value="static-orders" className="flex items-center gap-2 whitespace-nowrap px-3 py-2">
      <Truck className="w-4 h-4" />
      <span className="hidden sm:inline">Static Orders</span>
    </TabsTrigger>
    <TabsTrigger value="shops" className="flex items-center gap-2 whitespace-nowrap px-3 py-2">
      <Store className="w-4 h-4" />
      <span className="hidden sm:inline">Shops</span>
    </TabsTrigger>
    <TabsTrigger value="handlers" className="flex items-center gap-2 whitespace-nowrap px-3 py-2">
      <Users className="w-4 h-4" />
      <span className="hidden sm:inline">Handlers</span>
    </TabsTrigger>
    <TabsTrigger value="products" className="flex items-center gap-2 whitespace-nowrap px-3 py-2">
      <Package className="w-4 h-4" />
      <span className="hidden sm:inline">Products</span>
    </TabsTrigger>
    <TabsTrigger value="marketing" className="flex items-center gap-2 whitespace-nowrap px-3 py-2">
      <Megaphone className="w-4 h-4" />
      <span className="hidden sm:inline">Marketing & Banners</span>
    </TabsTrigger>
    <TabsTrigger value="analytics" className="flex items-center gap-2 whitespace-nowrap px-3 py-2">
      <BarChart3 className="w-4 h-4" />
      <span className="hidden sm:inline">Analytics</span>
    </TabsTrigger>
    <TabsTrigger value="mobile-money" className="flex items-center gap-2 whitespace-nowrap px-3 py-2">
      <DollarSign className="w-4 h-4" />
      <span className="hidden sm:inline">Mobile Money</span>
    </TabsTrigger>
    <TabsTrigger value="payouts" className="flex items-center gap-2 whitespace-nowrap px-3 py-2">
      <Wallet className="w-4 h-4" />
      <span className="hidden sm:inline">Payouts</span>
    </TabsTrigger>
  </div>
</TabsList>

            {/* Orders Tab */}
            <TabsContent value="orders" className="space-y-4">
              {/* Filters */}
              <Card>
                <CardContent className="p-4">
                  <div className="flex flex-col md:flex-row gap-4">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <Input
                        placeholder="Search by restaurant, customer name or email..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger className="w-full md:w-[200px]">
                        <SelectValue placeholder="Filter by status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Status</SelectItem>
                        <SelectItem value="placed">Placed</SelectItem>
                        <SelectItem value="received">Received</SelectItem>
                        <SelectItem value="preparing">Preparing</SelectItem>
                        <SelectItem value="readyForPickup">Ready for Pickup</SelectItem>
                        <SelectItem value="outForDelivery">Out for Delivery</SelectItem>
                        <SelectItem value="delivered">Delivered</SelectItem>
                        <SelectItem value="paid">Paid</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>

              {/* Orders Table */}
              <Card>
                <CardHeader>
                  <CardTitle>All Orders</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Order ID</th>
                          <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Restaurant</th>
                          <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Customer</th>
                          <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Status</th>
                          <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Amount</th>
                          <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Payment</th>
                          <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Delivery</th>
                          <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredOrders && filteredOrders.length > 0 ? (
                          filteredOrders.map((order: any) => (
                            <tr key={order._id} className="border-b hover:bg-gray-50 dark:hover:bg-gray-800">
                              <td className="py-3 px-4 font-mono text-sm">
                                #{order._id.slice(-6)}
                              </td>
                              <td className="py-3 px-4">{order.restaurant?.restaurantName || "Unknown"}</td>
                              <td className="py-3 px-4">
                                <div>
                                  <p className="font-medium">{order.user?.name || order.deliveryDetails?.name}</p>
                                  <p className="text-sm text-gray-500">{order.user?.email || order.deliveryDetails?.email}</p>
                                </div>
                              </td>
                              <td className="py-3 px-4">
                                <div className="flex items-center gap-2">
                                  <Badge variant={getStatusColor(order.status) as any}>
                                    {getStatusText(order.status)}
                                  </Badge>
                                  <Select
                                    value={order.status}
                                    onValueChange={async (value) => {
                                      try {
                                        await adminUpdateStatus({ orderId: order._id, status: value });
                                      } catch (error) {
                                        console.error("Failed to update status:", error);
                                      }
                                    }}
                                  >
                                    <SelectTrigger className="w-[140px] h-8">
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="pending">Pending</SelectItem>
                                      <SelectItem value="placed">Placed</SelectItem>
                                      <SelectItem value="received">Received</SelectItem>
                                      <SelectItem value="preparing">Preparing</SelectItem>
                                      <SelectItem value="readyForPickup">Ready for Pickup</SelectItem>
                                      <SelectItem value="seen">Seen</SelectItem>
                                      <SelectItem value="outForDelivery">Out for Delivery</SelectItem>
                                      <SelectItem value="delivered">Delivered</SelectItem>
                                      <SelectItem value="paid">Paid</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                              </td>
                              <td className="py-3 px-4 font-semibold">₵{order.totalAmount.toFixed(2)}</td>
                              <td className="py-3 px-4">
                                {order.paidAmount ? (
                                  <Badge variant="success">₵{order.paidAmount.toFixed(2)}</Badge>
                                ) : (
                                  <Badge variant="destructive">Pending</Badge>
                                )}
                              </td>
                              <td className="py-3 px-4">
                                {order.deliveryPersonnel ? (
                                  <span className="text-sm">{order.deliveryPersonnel.name}</span>
                                ) : (
                                  <span className="text-gray-400 text-sm">Unassigned</span>
                                )}
                              </td>
                              <td className="py-3 px-4 text-sm text-gray-500">
                                {new Date(order.createdAt).toLocaleDateString()}
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={8} className="py-12 text-center text-gray-500">
                              <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                              <p>No orders found</p>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Payouts & Settings Tab */}
            <TabsContent value="payouts" className="space-y-4">
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Delivery Wages Settings</CardTitle>
          <CardDescription>Configure how earnings are calculated for delivery personnel</CardDescription>
        </div>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm">
              <Info className="w-4 h-4 mr-2" />
              How It Works
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80">
            <div className="space-y-2">
              <h4 className="font-medium">Delivery Personnel Earnings</h4>
              <p className="text-sm text-gray-600">Earnings are calculated from three sources:</p>
              <ul className="text-sm text-gray-600 space-y-1 list-disc pl-5">
                <li>Share of delivery fees from shop orders</li>
                <li>Share of delivery fees from static orders</li>
                <li>Share of service fees from mobile money transactions</li>
              </ul>
              <p className="text-xs text-gray-500 mt-2">These percentages determine how much of each fee goes to the delivery personnel.</p>
            </div>
          </PopoverContent>
        </Popover>
      </CardHeader>
      <CardContent>
        <div className="grid md:grid-cols-2 gap-6">
          {/* Shop & Static Orders */}
          <div className="space-y-4">
            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200">
              <h3 className="font-medium flex items-center gap-2 mb-3">
                <Truck className="w-5 h-5 text-blue-500" />
                Delivery Fees (Shop & Static Orders)
              </h3>
              
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between">
                    <label className="text-sm text-gray-700">Personnel Share (%)</label>
                    <span className="text-xs text-blue-600 font-medium">{deliveryPct}% goes to delivery personnel</span>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <Input 
                      type="number" 
                      value={deliveryPct} 
                      onChange={(e) => setDeliveryPct(Number(e.target.value))} 
                      min="0"
                      max="100"
                    />
                    <span className="text-gray-500">%</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Applies to both shop and static orders</p>
                </div>
                
                <div>
                  <label className="text-sm text-gray-700">Default Delivery Fee</label>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-gray-500">₵</span>
                    <Input 
                      type="number" 
                      value={defaultDeliveryFee} 
                      onChange={(e) => setDefaultDeliveryFee(Number(e.target.value))} 
                      min="0"
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Used when no delivery fee is specified</p>
                </div>
              </div>
            </div>
          </div>
          
          {/* Mobile Money */}
          <div className="space-y-4">
            <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg border border-green-200">
              <h3 className="font-medium flex items-center gap-2 mb-3">
                <Smartphone className="w-5 h-5 text-green-500" />
                Mobile Money Service Fees
              </h3>
              
              <div>
                <div className="flex justify-between">
                  <label className="text-sm text-gray-700">Personnel Share (%)</label>
                  <span className="text-xs text-green-600 font-medium">{mmSharePct}% goes to delivery personnel</span>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <Input 
                    type="number" 
                    value={mmSharePct} 
                    onChange={(e) => setMmSharePct(Number(e.target.value))} 
                    min="0"
                    max="100"
                  />
                  <span className="text-gray-500">%</span>
                </div>
                <p className="text-xs text-gray-500 mt-1">Percentage of mobile money service fees</p>
              </div>
            </div>
          </div>
          
          <div className="md:col-span-2 flex gap-3 mt-4">
            <Button 
              onClick={async() => { 
                await updateSettings({ 
                  deliveryFeePercentage: deliveryPct,
                  defaultDeliveryFee,
                  mobileMoneyFeeSharePercentage: mmSharePct,
                  // Keep these for backward compatibility
                  serviceFeePercentage: settings?.serviceFeePercentage ?? 50,
                  defaultServiceFeePercent: settings?.defaultServiceFeePercent ?? 0
                });
                try { (await import("sonner")).toast.success("Settings updated"); } catch {}
              }}
              className="bg-orange-500 hover:bg-orange-600"
            >
              <Save className="w-4 h-4 mr-2" />
              Save Settings
            </Button>
            
            <Button 
              variant="outline" 
              onClick={async() => { 
                await refetchPayouts(); 
                await refetchAnalytics(); 
                try { (await import("sonner")).toast.success("Refreshed payouts and analytics"); } catch {}
              }}
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh Payouts
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Wallet className="w-5 h-5 text-orange-500" />
          Weekly Payouts
        </CardTitle>
        <CardDescription>Manage weekly payments to delivery personnel</CardDescription>
      </CardHeader>
      <CardContent>
        {loadingPayouts ? (
          <div className="flex items-center justify-center gap-2 text-gray-500 py-8">
            <Loader2 className="w-5 h-5 animate-spin"/> 
            <span>Loading payouts...</span>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {(payoutsData?.payouts || []).length > 0 ? (
              (payoutsData?.payouts || []).map((p: any) => (
                <Card key={p._id} className={`border ${p.isPaid ? 'bg-green-50 border-green-200' : 'bg-amber-50 border-amber-200'}`}>
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base flex items-center gap-2">
                        <User className="w-4 h-4" />
                        {p.deliveryPersonnel?.name || 'Unknown'}
                      </CardTitle>
                      <Badge variant={p.isPaid ? "success" : "secondary"} className={p.isPaid ? "bg-green-500" : "bg-amber-500"}>
                        {p.isPaid ? "Paid" : "Unpaid"}
                      </Badge>
                    </div>
                    <CardDescription className="text-xs">
                      Week: {new Date(p.weekStart).toLocaleDateString()} - {new Date(p.weekEnd).toLocaleDateString()}
                    </CardDescription>
                  </CardHeader>
                  
                  <CardContent className="pt-3">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm text-gray-600">Total Due</span>
                      <span className="text-xl font-bold">₵{(p.amountDue || 0).toFixed(2)}</span>
                    </div>
                    
                    {/* Earnings Breakdown - matching the backend structure */}
                    <div className="space-y-2 mb-4">
                      {/* Shop Orders (Delivery Fee Share) */}
                      {p.breakdown?.deliveryFeeShare > 0 && (
                        <div className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                            <span>Shop Orders ({p.breakdown.ordersCount || 0})</span>
                          </div>
                          <span className="font-medium">₵{(p.breakdown.deliveryFeeShare || 0).toFixed(2)}</span>
                        </div>
                      )}
                      
                      {/* Shop Orders (Service Fee Share) */}
                      {p.breakdown?.serviceFeeShare > 0 && (
                        <div className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                            <span>Service Fees</span>
                          </div>
                          <span className="font-medium">₵{(p.breakdown.serviceFeeShare || 0).toFixed(2)}</span>
                        </div>
                      )}
                      
                      {/* Static Orders */}
                      {p.breakdown?.staticFeeShare > 0 && (
                        <div className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                            <span>Static Orders</span>
                          </div>
                          <span className="font-medium">₵{(p.breakdown.staticFeeShare || 0).toFixed(2)}</span>
                        </div>
                      )}
                      
                      {/* Mobile Money */}
                      {p.breakdown?.mmFeeShare > 0 && (
                        <div className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                            <span>Mobile Money</span>
                          </div>
                          <span className="font-medium">₵{(p.breakdown.mmFeeShare || 0).toFixed(2)}</span>
                        </div>
                      )}
                    </div>
                    
                    <Button 
                      size="sm" 
                      className={p.isPaid ? "bg-amber-500 hover:bg-amber-600" : "bg-green-600 hover:bg-green-700"}
                      onClick={async() => { 
                        await togglePayoutPaid(p._id); 
                        refetchPayouts(); 
                      }}
                    >
                      {p.isPaid ? (
                        <>
                          <XCircle className="w-4 h-4 mr-2" />
                          Mark as Unpaid
                        </>
                      ) : (
                        <>
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Mark as Paid
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="md:col-span-2 flex flex-col items-center justify-center py-8 text-gray-500">
                <Wallet className="w-12 h-12 text-gray-300 mb-2" />
                <p>No payouts available for this period</p>
                <p className="text-sm mt-1">Payouts are generated weekly for active delivery personnel</p>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  </TabsContent>

            {/* Static Orders Tab */}
            <TabsContent value="static-orders" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Static Orders Management</CardTitle>
                </CardHeader>
                <CardContent>
                  {loadingStaticOrders ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="w-6 h-6 animate-spin text-orange-600" />
                      <span className="ml-2">Loading static orders...</span>
                    </div>
                  ) : staticOrdersError ? (
                    <div className="text-center py-8 text-red-600">
                      <XCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p>Failed to load static orders</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b">
                            <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Order ID</th>
                            <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Order Details</th>
                            <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Customer</th>
                            <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Location</th>
                            <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Status</th>
                            <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Assigned To</th>
                            <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Actions</th>
                            <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Date</th>
                          </tr>
                        </thead>
                        <tbody>
                          {staticOrders.length > 0 ? staticOrders.map((order: any) => (
                            <tr key={order._id} className="border-b hover:bg-gray-50 dark:hover:bg-gray-800">
                              <td className="py-3 px-4 font-mono text-sm">#{order._id.slice(-6)}</td>
                              <td className="py-3 px-4">{order.staticOrder}</td>
                              <td className="py-3 px-4">{order.name}</td>
                              <td className="py-3 px-4">{order.deliveryLocation || order.location}</td>
                              <td className="py-3 px-4">
                                <Badge variant={order.status === 'delivered' ? 'success' : 'default'}>
                                  {order.status}
                                </Badge>
                              </td>
                              <td className="py-3 px-4">
                                {order.deliveryPersonnel ? (
                                  <div className="flex items-center gap-2">
                                    <Truck className="w-4 h-4 text-gray-500" />
                                    <span>{order.deliveryPersonnel.name}</span>
                                  </div>
                                ) : (
                                  <span className="text-gray-400">Unassigned</span>
                                )}
                              </td>
                              <td className="py-3 px-4">
                                <Select
                                  value={order.deliveryPersonnel?._id || ""}
                                  onValueChange={async (value) => {
                                    if (!value) return;
                                    await reassignStaticOrder({
                                      orderId: order._id,
                                      deliveryPersonnelId: value
                                    });
                                  }}
                                  disabled={reassigningStatic}
                                >
                                  <SelectTrigger className="w-[180px]">
                                    <SelectValue placeholder="Assign Personnel" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {deliveryPersonnelList.map((person: any) => (
                                      <SelectItem key={person._id} value={person._id}>
                                        {person.name} ({person.areaName})
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </td>
                              <td className="py-3 px-4 text-sm text-gray-500">
                                {new Date(order.createdAt).toLocaleDateString()}
                              </td>
                            </tr>
                          )) : (
                            <tr>
                              <td colSpan={8} className="py-12 text-center text-gray-500">
                                <Truck className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                                <p>No static orders found</p>
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Shops Tab */}
            <TabsContent value="shops" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Shop Management</CardTitle>
                </CardHeader>
                <CardContent>
                  {loadingShops ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="w-6 h-6 animate-spin text-orange-600" />
                      <span className="ml-2">Loading shops...</span>
                    </div>
                  ) : shopsError ? (
                    <div className="text-center py-8 text-red-600">
                      <XCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p>Failed to load shops</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b">
                            <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Shop ID</th>
                            <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Name</th>
                            <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Area</th>
                            <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Verification</th>
                            <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Status</th>
                            <th className="text-left py-3 px-4 font-medium text-gray-700 dark:text-gray-300">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {shops.length > 0 ? shops.map((shop: any) => (
                            <tr key={shop._id} className="border-b hover:bg-gray-50 dark:hover:bg-gray-800">
                              <td className="py-3 px-4 font-mono text-sm">#{shop._id.slice(-6)}</td>
                              <td className="py-3 px-4">
                                <div className="flex items-center gap-2">
                                  <Store className="w-4 h-4 text-gray-500" />
                                  <span className="font-medium">{shop.restaurantName}</span>
                                </div>
                              </td>
                              <td className="py-3 px-4">{shop.areaName}</td>
                              <td className="py-3 px-4">
                                <Badge variant={shop.verified ? "success" : "secondary"}>
                                  {shop.verified ? (
                                    <>
                                      <CheckCircle className="w-3 h-3 mr-1" />
                                      Verified
                                    </>
                                  ) : (
                                    "Unverified"
                                  )}
                                </Badge>
                              </td>
                              <td className="py-3 px-4">
                                <Badge variant={shop.disabled ? "destructive" : "success"}>
                                  {shop.disabled ? "Inactive" : "Active"}
                                </Badge>
                              </td>
                              <td className="py-3 px-4">
                                <div className="flex gap-2">
                                  <Button
                                    size="sm"
                                    variant={shop.verified ? "outline" : "default"}
                                    disabled={verifyingShop}
                                    onClick={() => verifyShop({
                                      restaurantId: shop._id,
                                      verified: !shop.verified
                                    })}
                                  >
                                    {shop.verified ? "Unverify" : "Verify"}
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant={shop.disabled ? "default" : "destructive"}
                                    disabled={disablingShop}
                                    onClick={() => disableShop({
                                      restaurantId: shop._id,
                                      disabled: !shop.disabled
                                    })}
                                  >
                                    {shop.disabled ? "Activate" : "Deactivate"}
                                  </Button>
                                </div>
                              </td>
                            </tr>
                          )) : (
                            <tr>
                              <td colSpan={6} className="py-12 text-center text-gray-500">
                                <Store className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                                <p>No shops found</p>
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Handlers Tab */}
            <TabsContent value="handlers" className="space-y-4">
              <HandlersManagement />
            </TabsContent>

            {/* Products Tab */}
            <TabsContent value="products" className="space-y-4">
              <ProductManager />
            </TabsContent>

            {/* Marketing & Banners */}
            <TabsContent value="marketing" className="space-y-4">
              <BannerManager />
            </TabsContent>

            {/* Analytics Tab */}
            <TabsContent value="analytics" className="space-y-6">
              {/* Key Metrics Overview */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600">Average Daily Earnings</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">₵{analytics.averageDailyEarnings.toFixed(2)}</div>
                    <p className="text-xs text-gray-500 mt-1">Based on historical data</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600">Weekly Earnings</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">₵{analytics.weeklyEarnings.toFixed(2)}</div>
                    <div className="flex items-center mt-1">
                      {analytics.growthRate > 0 ? (
                        <ArrowUpRight className="w-4 h-4 text-green-500 mr-1" />
                      ) : (
                        <ArrowDownRight className="w-4 h-4 text-red-500 mr-1" />
                      )}
                      <span className={`text-xs ${analytics.growthRate > 0 ? 'text-green-500' : 'text-red-500'}`}>
                        {Math.abs(analytics.growthRate).toFixed(1)}% vs last week
                      </span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600">Yearly Earnings</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">₵{analytics.yearlyEarnings.toFixed(2)}</div>
                    <p className="text-xs text-gray-500 mt-1">Year to date</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600">Projected Monthly</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">₵{analytics.projectedMonthlyEarnings.toFixed(2)}</div>
                    <p className="text-xs text-gray-500 mt-1">Based on avg daily earnings</p>
                  </CardContent>
                </Card>
              </div>

              {/* Revenue Analysis Section */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mt-6">
                {/* Delivery Fee Analysis Card */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <Card className="h-full overflow-hidden">
                    <CardHeader className="bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-950/50 dark:to-cyan-950/50">
                      <CardTitle className="flex items-center gap-2 text-lg">
                        <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                          <Truck className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        </div>
                        Delivery Fee Analysis
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-6">
                      <div className="space-y-6">
                        {/* Key Metrics */}
                        <div className="grid grid-cols-2 gap-4">
                          <motion.div
                            whileHover={{ scale: 1.02 }}
                            className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950/30 dark:to-blue-900/30 p-4 rounded-xl"
                          >
                            <div className="flex items-center justify-between mb-2">
                              <Package className="w-8 h-8 text-blue-500 opacity-20" />
                              <Badge variant="secondary" className="text-xs">Daily Avg</Badge>
                            </div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Deliveries</p>
                            <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                              {deliveryAnalytics?.averageDailyDeliveries.toFixed(0) || '0'}
                            </p>
                          </motion.div>

                          <motion.div
                            whileHover={{ scale: 1.02 }}
                            className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950/30 dark:to-green-900/30 p-4 rounded-xl"
                          >
                            <div className="flex items-center justify-between mb-2">
                              <CheckCircle className="w-8 h-8 text-green-500 opacity-20" />
                              <Badge variant="success" className="text-xs">Success</Badge>
                            </div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Completion</p>
                            <p className="text-3xl font-bold text-green-600 dark:text-green-400">
                              {deliveryAnalytics?.deliveryCompletionRate.toFixed(1) || '0'}%
                            </p>
                          </motion.div>
                        </div>

                        {/* Current Revenue */}
                        <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4">
                          <div className="flex items-center justify-between mb-4">
                            <h4 className="font-semibold text-gray-700 dark:text-gray-300">
                              Current Revenue
                            </h4>
                            <Badge variant="outline" className="text-xs">
                              ₵5 per delivery
                            </Badge>
                          </div>
                          <div className="grid grid-cols-3 gap-3">
                            <div className="text-center p-3 bg-white dark:bg-gray-900 rounded-lg shadow-sm">
                              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Daily</p>
                              <p className="text-lg font-bold text-gray-900 dark:text-gray-100">
                                ₵{deliveryAnalytics?.currentRevenue.daily.toFixed(2) || '0.00'}
                              </p>
                            </div>
                            <div className="text-center p-3 bg-white dark:bg-gray-900 rounded-lg shadow-sm">
                              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Monthly</p>
                              <p className="text-lg font-bold text-gray-900 dark:text-gray-100">
                                ₵{deliveryAnalytics?.currentRevenue.monthly.toFixed(2) || '0.00'}
                              </p>
                            </div>
                            <div className="text-center p-3 bg-white dark:bg-gray-900 rounded-lg shadow-sm">
                              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Yearly</p>
                              <p className="text-lg font-bold text-gray-900 dark:text-gray-100">
                                ₵{deliveryAnalytics?.currentRevenue.yearly.toFixed(2) || '0.00'}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Projections */}
                        <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950/30 dark:to-pink-950/30 rounded-xl p-4">
                          <div className="flex items-center justify-between mb-4">
                            <h4 className="font-semibold text-gray-700 dark:text-gray-300">
                              Revenue Projections
                            </h4>
                            <div className="flex items-center gap-1">
                              <TrendingUp className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                              <span className="text-xs text-purple-600 dark:text-purple-400 font-medium">
                                10% monthly growth
                              </span>
                            </div>
                          </div>
                          <div className="space-y-3">
                            {[
                              { period: '1 Month', value: deliveryAnalytics?.projectedRevenue.month1 },
                              { period: '3 Months', value: deliveryAnalytics?.projectedRevenue.month3 },
                              { period: '1 Year', value: deliveryAnalytics?.projectedRevenue.year1 }
                            ].map((item, index) => (
                              <motion.div
                                key={item.period}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.1 * index }}
                                className="flex items-center justify-between p-3 bg-white/50 dark:bg-gray-900/50 rounded-lg"
                              >
                                <div className="flex items-center gap-3">
                                  <div className="w-2 h-2 bg-purple-500 rounded-full" />
                                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                    {item.period}
                                  </span>
                                </div>
                                <span className="text-lg font-bold text-purple-600 dark:text-purple-400">
                                  ₵{item.value?.toFixed(2) || '0.00'}
                                </span>
                              </motion.div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>

                {/* Shop Fee Analysis Card */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  <Card className="h-full overflow-hidden">
                    <CardHeader className="bg-gradient-to-r from-orange-50 to-amber-50 dark:from-orange-950/50 dark:to-amber-950/50">
                      <CardTitle className="flex items-center gap-2 text-lg">
                        <div className="p-2 bg-orange-100 dark:bg-orange-900 rounded-lg">
                          <Store className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                        </div>
                        Shop Activation Fee Analysis
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-6">
                      <div className="space-y-6">
                        {/* Key Metrics */}
                        <div className="grid grid-cols-2 gap-4">
                          <motion.div
                            whileHover={{ scale: 1.02 }}
                            className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950/30 dark:to-orange-900/30 p-4 rounded-xl"
                          >
                            <div className="flex items-center justify-between mb-2">
                              <Store className="w-8 h-8 text-orange-500 opacity-20" />
                              <Badge variant="secondary" className="text-xs">Active</Badge>
                            </div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Shops</p>
                            <p className="text-3xl font-bold text-orange-600 dark:text-orange-400">
                              {shopFeeAnalytics?.activeShops || '0'}
                            </p>
                          </motion.div>

                          <motion.div
                            whileHover={{ scale: 1.02 }}
                            className="bg-gradient-to-br from-amber-50 to-amber-100 dark:from-amber-950/30 dark:to-amber-900/30 p-4 rounded-xl"
                          >
                            <div className="flex items-center justify-between mb-2">
                              <Activity className="w-8 h-8 text-amber-500 opacity-20" />
                              <Badge variant="warning" className="text-xs">Rate</Badge>
                            </div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Activation</p>
                            <p className="text-3xl font-bold text-amber-600 dark:text-amber-400">
                              {shopFeeAnalytics?.activationRate.toFixed(1) || '0'}%
                            </p>
                          </motion.div>
                        </div>

                        {/* Current Revenue */}
                        <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4">
                          <div className="flex items-center justify-between mb-4">
                            <h4 className="font-semibold text-gray-700 dark:text-gray-300">
                              Current Revenue
                            </h4>
                            <Badge variant="outline" className="text-xs">
                              ₵5 biweekly
                            </Badge>
                          </div>
                          <div className="grid grid-cols-3 gap-3">
                            <div className="text-center p-3 bg-white dark:bg-gray-900 rounded-lg shadow-sm">
                              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Biweekly</p>
                              <p className="text-lg font-bold text-gray-900 dark:text-gray-100">
                                ₵{shopFeeAnalytics?.currentRevenue.biweekly.toFixed(2) || '0.00'}
                              </p>
                            </div>
                            <div className="text-center p-3 bg-white dark:bg-gray-900 rounded-lg shadow-sm">
                              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Monthly</p>
                              <p className="text-lg font-bold text-gray-900 dark:text-gray-100">
                                ₵{shopFeeAnalytics?.currentRevenue.monthly.toFixed(2) || '0.00'}
                              </p>
                            </div>
                            <div className="text-center p-3 bg-white dark:bg-gray-900 rounded-lg shadow-sm">
                              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Yearly</p>
                              <p className="text-lg font-bold text-gray-900 dark:text-gray-100">
                                ₵{shopFeeAnalytics?.currentRevenue.yearly.toFixed(2) || '0.00'}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Growth Projections */}
                        <div className="bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/30 dark:to-teal-950/30 rounded-xl p-4">
                          <div className="flex items-center justify-between mb-4">
                            <h4 className="font-semibold text-gray-700 dark:text-gray-300">
                              Growth Projections
                            </h4>
                            <div className="flex items-center gap-1">
                              <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                              <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                                15% monthly growth
                              </span>
                            </div>
                          </div>
                          <div className="space-y-3">
                            {[
                              { period: '1 Month', value: shopFeeAnalytics?.projectedRevenue.month1 },
                              { period: '3 Months', value: shopFeeAnalytics?.projectedRevenue.month3 },
                              { period: '1 Year', value: shopFeeAnalytics?.projectedRevenue.year1 }
                            ].map((item, index) => (
                              <motion.div
                                key={item.period}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.1 * index }}
                                className="flex items-center justify-between p-3 bg-white/50 dark:bg-gray-900/50 rounded-lg"
                              >
                                <div className="flex items-center gap-3">
                                  <div className="w-2 h-2 bg-emerald-500 rounded-full" />
                                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                    {item.period}
                                  </span>
                                </div>
                                <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                                  ₵{item.value?.toFixed(2) || '0.00'}
                                </span>
                              </motion.div>
                            ))}
                          </div>
                        </div>

                        {/* Retention Metrics */}
                        <div className="grid grid-cols-2 gap-3">
                          <div className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-950/30 rounded-lg">
                            <div className="flex items-center gap-2">
                              <TrendingDown className="w-4 h-4 text-red-500" />
                              <span className="text-sm text-gray-600 dark:text-gray-400">Monthly Churn</span>
                            </div>
                            <span className="text-sm font-bold text-red-600 dark:text-red-400">
                              -{shopFeeAnalytics?.monthlyChurn.toFixed(0) || '0'}
                            </span>
                          </div>
                          <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-950/30 rounded-lg">
                            <div className="flex items-center gap-2">
                              <TrendingUp className="w-4 h-4 text-green-500" />
                              <span className="text-sm text-gray-600 dark:text-gray-400">Net Growth</span>
                            </div>
                            <span className="text-sm font-bold text-green-600 dark:text-green-400">
                              +{shopFeeAnalytics?.netGrowth.toFixed(0) || '0'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              </div>

              {/* Combined Revenue Summary - Mobile Optimized */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="mt-6"
              >
                <Card className="overflow-hidden">
                  <CardHeader className="bg-gradient-to-r from-indigo-50 via-purple-50 to-pink-50 dark:from-indigo-950/50 dark:via-purple-950/50 dark:to-pink-950/50">
                    <CardTitle className="flex items-center justify-between flex-wrap gap-4">
                      <div className="flex items-center gap-2">
                        <div className="p-2 bg-indigo-100 dark:bg-indigo-900 rounded-lg">
                          <DollarSign className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                        </div>
                        Combined Revenue Analysis
                      </div>
                      <Badge variant="secondary" className="text-sm">
                        Delivery + Shop Fees
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      {/* Total Daily Revenue */}
                      <motion.div
                        whileHover={{ scale: 1.02 }}
                        className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 p-4 rounded-xl text-center"
                      >
                        <Calendar className="w-8 h-8 text-blue-500 mx-auto mb-2 opacity-50" />
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Daily</p>
                        <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                          ₵{((deliveryAnalytics?.currentRevenue.daily || 0) + ((shopFeeAnalytics?.currentRevenue.biweekly || 0) / 14)).toFixed(2)}
                        </p>
                      </motion.div>

                      {/* Total Monthly Revenue */}
                      <motion.div
                        whileHover={{ scale: 1.02 }}
                        className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/30 dark:to-pink-950/30 p-4 rounded-xl text-center"
                      >
                        <Target className="w-8 h-8 text-purple-500 mx-auto mb-2 opacity-50" />
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Monthly</p>
                        <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                          ₵{((deliveryAnalytics?.currentRevenue.monthly || 0) + (shopFeeAnalytics?.currentRevenue.monthly || 0)).toFixed(2)}
                        </p>
                      </motion.div>

                      {/* Total Yearly Revenue */}
                      <motion.div
                        whileHover={{ scale: 1.02 }}
                        className="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/30 dark:to-teal-950/30 p-4 rounded-xl text-center"
                      >
                        <BarChart3 className="w-8 h-8 text-emerald-500 mx-auto mb-2 opacity-50" />
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Yearly</p>
                        <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                          ₵{((deliveryAnalytics?.currentRevenue.yearly || 0) + (shopFeeAnalytics?.currentRevenue.yearly || 0)).toFixed(2)}
                        </p>
                      </motion.div>

                      {/* Projected Annual */}
                      <motion.div
                        whileHover={{ scale: 1.02 }}
                        className="bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-950/30 dark:to-amber-950/30 p-4 rounded-xl text-center"
                      >
                        <TrendingUp className="w-8 h-8 text-orange-500 mx-auto mb-2 opacity-50" />
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Projected Annual</p>
                        <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                          ₵{((deliveryAnalytics?.projectedRevenue.year1 || 0) + (shopFeeAnalytics?.projectedRevenue.year1 || 0)).toFixed(2)}
                        </p>
                      </motion.div>
                    </div>

                    {/* Visual Revenue Breakdown */}
                    <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
                      <h4 className="font-semibold text-gray-700 dark:text-gray-300 mb-4">Revenue Breakdown</h4>
                      <div className="space-y-3">
                        {/* Delivery Revenue Bar */}
                        <div>
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-sm text-gray-600 dark:text-gray-400">Delivery Fees</span>
                            <span className="text-sm font-medium">
                              {((deliveryAnalytics?.currentRevenue.monthly || 0) / ((deliveryAnalytics?.currentRevenue.monthly || 0) + (shopFeeAnalytics?.currentRevenue.monthly || 0)) * 100).toFixed(1)}%
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{
                                width: `${((deliveryAnalytics?.currentRevenue.monthly || 0) / ((deliveryAnalytics?.currentRevenue.monthly || 0) + (shopFeeAnalytics?.currentRevenue.monthly || 0)) * 100)}%`
                              }}
                              transition={{ duration: 1, ease: "easeOut" }}
                              className="bg-gradient-to-r from-blue-500 to-cyan-500 h-2 rounded-full"
                            />
                          </div>
                        </div>

                        {/* Shop Revenue Bar */}
                        <div>
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-sm text-gray-600 dark:text-gray-400">Shop Fees</span>
                            <span className="text-sm font-medium">
                              {((shopFeeAnalytics?.currentRevenue.monthly || 0) / ((deliveryAnalytics?.currentRevenue.monthly || 0) + (shopFeeAnalytics?.currentRevenue.monthly || 0)) * 100).toFixed(1)}%
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{
                                width: `${((shopFeeAnalytics?.currentRevenue.monthly || 0) / ((deliveryAnalytics?.currentRevenue.monthly || 0) + (shopFeeAnalytics?.currentRevenue.monthly || 0)) * 100)}%`
                              }}
                              transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
                              className="bg-gradient-to-r from-orange-500 to-amber-500 h-2 rounded-full"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Growth Indicators */}
                    <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      <div className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-950/30 rounded-lg">
                        <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded">
                          <ArrowUpRight className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-600 dark:text-gray-400">Delivery Growth</p>
                          <p className="text-sm font-bold text-blue-600 dark:text-blue-400">10% monthly</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 p-3 bg-orange-50 dark:bg-orange-950/30 rounded-lg">
                        <div className="p-2 bg-orange-100 dark:bg-orange-900 rounded">
                          <ArrowUpRight className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-600 dark:text-gray-400">Shop Growth</p>
                          <p className="text-sm font-bold text-orange-600 dark:text-orange-400">15% monthly</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 p-3 bg-purple-50 dark:bg-purple-950/30 rounded-lg sm:col-span-2 lg:col-span-1">
                        <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded">
                          <Activity className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-600 dark:text-gray-400">Combined Growth</p>
                          <p className="text-sm font-bold text-purple-600 dark:text-purple-400">12.5% avg</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Order Statistics */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600">Total Orders</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{analytics.totalOrders}</div>
                    <p className="text-xs text-gray-500 mt-1">All orders + static</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600">Delivered Orders</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{analytics.deliveredOrders}</div>
                    <Badge variant="success" className="mt-1">
                      {((analytics.deliveredOrders / analytics.totalOrders) * 100).toFixed(1)}%
                    </Badge>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600">Paid Orders</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{analytics.paidOrders}</div>
                    <Badge variant="success" className="mt-1">
                      {analytics.conversionRate.toFixed(1)}% conversion
                    </Badge>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600">Undelivered</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{analytics.undeliveredOrders}</div>
                    <Badge variant="warning" className="mt-1">In progress</Badge>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600">Delivery Personnel</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{analytics.deliveryPersonnelCount}</div>
                    <p className="text-xs text-gray-500 mt-1">Active riders</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600">Total Shops</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{analytics.shopsCount}</div>
                    <p className="text-xs text-gray-500 mt-1">Registered shops</p>
                  </CardContent>
                </Card>
              </div>

              {/* Charts Row 1 */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Daily Order Trend */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Activity className="w-5 h-5" />
                      Daily Order Trend
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <AreaChart data={analytics.dailyOrderTrend}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip />
                        <Area
                          type="monotone"
                          dataKey="orders"
                          stroke="#FF6B6B"
                          fill="#FF6B6B"
                          fillOpacity={0.3}
                          name="Orders"
                        />
                        <Area
                          type="monotone"
                          dataKey="revenue"
                          stroke="#4ECDC4"
                          fill="#4ECDC4"
                          fillOpacity={0.3}
                          name="Revenue (₵)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                {/* Order Status Distribution */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <RePieChart className="w-5 h-5" />
                      Order Status Distribution
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <RePieChart>
                        <Pie
                          data={analytics.orderStatusDistribution}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percentage }) => `${name}: ${percentage}%`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {analytics.orderStatusDistribution.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </RePieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>

              {/* Charts Row 2 */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Weekly Revenue Trend */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <TrendingUp className="w-5 h-5" />
                      Weekly Revenue Trend
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={analytics.weeklyRevenueTrend}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="week" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="revenue" fill="#45B7D1" name="Revenue (₵)" />
                        <Bar dataKey="orders" fill="#FFA07A" name="Orders" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                {/* Peak Order Hours */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Clock className="w-5 h-5" />
                      Peak Order Hours
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={analytics.peakOrderHours}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="label" />
                        <YAxis />
                        <Tooltip />
                        <Line
                          type="monotone"
                          dataKey="count"
                          stroke="#98D8C8"
                          strokeWidth={2}
                          name="Orders"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>

              {/* Performance Tables */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Top Performing Shops */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Store className="w-5 h-5" />
                      Top Performing Shops
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {analytics.shopPerformance.map((shop, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-orange-100 dark:bg-orange-900 rounded-full flex items-center justify-center">
                              <span className="text-sm font-bold text-orange-600 dark:text-orange-300">
                                {index + 1}
                              </span>
                            </div>
                            <div>
                              <p className="font-medium">{shop.name}</p>
                              <p className="text-sm text-gray-500">{shop.orders} orders</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-lg">₵{shop.revenue.toFixed(2)}</p>
                            <p className="text-xs text-gray-500">Revenue</p>
                          </div>
                        </div>
                      ))}
                      {analytics.shopPerformance.length === 0 && (
                        <div className="text-center py-8 text-gray-500">
                          <Store className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                          <p>No shop data available</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Delivery Personnel Performance */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Truck className="w-5 h-5" />
                      Top Delivery Personnel
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {analytics.deliveryPerformance.map((person, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                              <span className="text-sm font-bold text-blue-600 dark:text-blue-300">
                                {index + 1}
                              </span>
                            </div>
                            <div>
                              <p className="font-medium">{person.name}</p>
                              <p className="text-sm text-gray-500">{person.total} total orders</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-lg">{person.delivered}</p>
                            <Badge variant="success" className="text-xs">
                              {person.efficiency}% efficiency
                            </Badge>
                          </div>
                        </div>
                      ))}
                      {analytics.deliveryPerformance.length === 0 && (
                        <div className="text-center py-8 text-gray-500">
                          <Truck className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                          <p>No delivery data available</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Additional Insights */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                      <Target className="w-4 h-4" />
                      Average Order Value
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">₵{analytics.averageOrderValue.toFixed(2)}</div>
                    <p className="text-xs text-gray-500 mt-1">Per paid order</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                      <Activity className="w-4 h-4" />
                      Conversion Rate
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{analytics.conversionRate.toFixed(1)}%</div>
                    <p className="text-xs text-gray-500 mt-1">Orders to payment</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                      <TrendingUp className="w-4 h-4" />
                      Projected Yearly
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">₵{analytics.projectedYearlyEarnings.toFixed(2)}</div>
                    <p className="text-xs text-gray-500 mt-1">Based on current trend</p>
                  </CardContent>
                </Card>
              </div>

              {/* Projections Card */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5" />
                    Revenue Projections
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="text-center p-6 bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 rounded-lg">
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Next 30 Days</p>
                      <p className="text-3xl font-bold text-orange-600 dark:text-orange-400">
                        ₵{analytics.projectedMonthlyEarnings.toFixed(2)}
                      </p>
                      <p className="text-xs text-gray-500 mt-2">Based on ₵{analytics.averageDailyEarnings.toFixed(2)}/day</p>
                    </div>
                    <div className="text-center p-6 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-lg">
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Next Quarter</p>
                      <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                        ₵{(analytics.projectedMonthlyEarnings * 3).toFixed(2)}
                      </p>
                      <p className="text-xs text-gray-500 mt-2">3-month projection</p>
                    </div>
                    <div className="text-center p-6 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 rounded-lg">
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Next Year</p>
                      <p className="text-3xl font-bold text-green-600 dark:text-green-400">
                        ₵{analytics.projectedYearlyEarnings.toFixed(2)}
                      </p>
                      <p className="text-xs text-gray-500 mt-2">12-month projection</p>
                    </div>
                  </div>
                  <div className="mt-6 p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-amber-800 dark:text-amber-200">
                          Projection Notice
                        </p>
                        <p className="text-xs text-amber-700 dark:text-amber-300 mt-1">
                          These projections are based on historical data and current trends. Actual results may vary due to seasonality, market conditions, and other factors.
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Mobile Money Tab */}
            <TabsContent value="mobile-money" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Mobile Money Requests</CardTitle>
                </CardHeader>
                <CardContent>
                  <MobileMoneyAdminTable />
                </CardContent>
              </Card>
              <MobileMoneyAnalytics />
            </TabsContent>
          </Tabs>
        </motion.div>
      </div>
    </div>
  );
};

const MobileMoneyAnalytics = () => {
  const { data: list = [] } = useGetAllMobileMoneyRequests();

  const metrics = useMemo(() => {
    if (!list || list.length === 0) return null;

    const totalCount = list.length;
    const completed = list.filter((r: any) => r.status === 'completed');
    const cancelled = list.filter((r: any) => r.status === 'cancelled');
    const inProgress = list.filter((r: any) => r.status === 'in_progress');
    const assigned = list.filter((r: any) => r.status === 'assigned');
    const pending = list.filter((r: any) => r.status === 'pending');

    const totalAmount = list.reduce((sum: number, r: any) => sum + r.amount, 0);
    const totalFees = list.reduce((sum: number, r: any) => sum + r.fee, 0);
    const completedAmount = completed.reduce((sum: number, r: any) => sum + r.amount, 0);
    const completedFees = completed.reduce((sum: number, r: any) => sum + r.fee, 0);

    const completionRate = totalCount > 0 ? (completed.length / totalCount) * 100 : 0;
    const cancellationRate = totalCount > 0 ? (cancelled.length / totalCount) * 100 : 0;

    // Network breakdown
    const networkBreakdown = list.reduce((acc: any, r: any) => {
      const network = r.network || 'Unknown';
      acc[network] = (acc[network] || 0) + 1;
      return acc;
    }, {});

    return {
      totalCount,
      completed: completed.length,
      cancelled: cancelled.length,
      inProgress: inProgress.length,
      assigned: assigned.length,
      pending: pending.length,
      totalAmount,
      totalFees,
      completedAmount,
      completedFees,
      completionRate,
      cancellationRate,
      networkBreakdown
    };
  }, [list]);

  if (!metrics) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Mobile Money Analytics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No mobile money data available</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5" />
          Mobile Money Analytics
        </CardTitle>
        <CardDescription>
          Performance metrics and insights for mobile money requests
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Key Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <p className="text-sm text-gray-600 mb-1">Total Requests</p>
            <p className="text-2xl font-bold text-blue-600">{metrics.totalCount}</p>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <p className="text-sm text-gray-600 mb-1">Completed</p>
            <p className="text-2xl font-bold text-green-600">{metrics.completed}</p>
          </div>
          <div className="text-center p-4 bg-yellow-50 rounded-lg">
            <p className="text-sm text-gray-600 mb-1">In Progress</p>
            <p className="text-2xl font-bold text-yellow-600">{metrics.inProgress}</p>
          </div>
          <div className="text-center p-4 bg-red-50 rounded-lg">
            <p className="text-sm text-gray-600 mb-1">Cancelled</p>
            <p className="text-2xl font-bold text-red-600">{metrics.cancelled}</p>
          </div>
        </div>

        {/* Financial Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-gray-50 rounded-lg">
            <h4 className="font-semibold mb-2">Total Volume</h4>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Total Amount:</span>
                <span className="font-semibold">₵{metrics.totalAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Total Fees:</span>
                <span className="font-semibold">₵{metrics.totalFees.toFixed(2)}</span>
              </div>
            </div>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg">
            <h4 className="font-semibold mb-2">Completed Volume</h4>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Completed Amount:</span>
                <span className="font-semibold">₵{metrics.completedAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Completed Fees:</span>
                <span className="font-semibold">₵{metrics.completedFees.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Performance Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-green-50 rounded-lg">
            <h4 className="font-semibold mb-2">Completion Rate</h4>
            <div className="flex items-center gap-2">
              <div className="flex-1 bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-green-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${metrics.completionRate}%` }}
                ></div>
              </div>
              <span className="text-sm font-semibold text-green-600">
                {metrics.completionRate.toFixed(1)}%
              </span>
            </div>
          </div>
          <div className="p-4 bg-red-50 rounded-lg">
            <h4 className="font-semibold mb-2">Cancellation Rate</h4>
            <div className="flex items-center gap-2">
              <div className="flex-1 bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-red-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${metrics.cancellationRate}%` }}
                ></div>
              </div>
              <span className="text-sm font-semibold text-red-600">
                {metrics.cancellationRate.toFixed(1)}%
              </span>
            </div>
          </div>
        </div>

        {/* Network Breakdown */}
        <div className="p-4 bg-gray-50 rounded-lg">
          <h4 className="font-semibold mb-3">Network Distribution</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {Object.entries(metrics.networkBreakdown).map(([network, count]) => {
              const countNum = count as number;
              const percentage = (countNum / metrics.totalCount) * 100;
              const getNetworkColor = () => {
                switch (network) {
                  case 'MTN': return 'bg-yellow-500';
                  case 'Vodafone': return 'bg-red-500';
                  case 'AirtelTigo': return 'bg-blue-500';
                  default: return 'bg-gray-500';
                }
              };
              return (
                <div key={network} className="text-center">
                  <div className={`w-3 h-3 rounded-full mx-auto mb-1 ${getNetworkColor()}`}></div>
                  <p className="text-xs text-gray-600">{network}</p>
                  <p className="text-sm font-semibold">{countNum}</p>
                  <p className="text-xs text-gray-500">{percentage.toFixed(1)}%</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick Stats Footer */}
        <Card className="bg-gradient-to-r from-orange-500 to-orange-600 text-white">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">Performance Score</p>
                <div className="flex items-center gap-2 mt-1">
                  <p className="text-2xl font-bold">{(metrics.completionRate * 0.8 + (100 - metrics.cancellationRate) * 0.2).toFixed(0)}</p>
                  <Badge className="bg-white/20 text-white border-0">
                    Excellent
                  </Badge>
                </div>
              </div>
              <div className="text-right">
                <Button variant="secondary" size="sm" className="bg-white/20 hover:bg-white/30 text-white border-0">
                  View Details
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </CardContent>
    </Card>
  );
};

const MobileMoneyAdminTable = () => {
  const { token } = useAuth();
  const { data: list = [], isLoading, error, refetch } = useGetAllMobileMoneyRequests();
  const { reassign } = useReassignMobileMoney();
  const { updateStatus } = useUpdateMobileMoneyStatus();
  const [deliveryPersonnel, setDeliveryPersonnel] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [selectedRequest, setSelectedRequest] = useState<MobileMoneyRequest | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    (async () => {
      const res = await fetch(`${API_BASE_URL}/api/delivery/personnel`, { 
        headers: { Authorization: `Bearer ${token}` } 
      });
      if (res.ok) setDeliveryPersonnel(await res.json());
    })();
  }, [token]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refetch();
    setTimeout(() => setIsRefreshing(false), 500);
  };

  const filteredList = useMemo(() => {
    return list.filter((request: MobileMoneyRequest) => {
      const matchesSearch = 
        request.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        request.phoneNumber?.includes(searchTerm) ||
        request._id.includes(searchTerm);
      
      const matchesFilter = filterStatus === "all" || request.status === filterStatus;
      
      return matchesSearch && matchesFilter;
    });
  }, [list, searchTerm, filterStatus]);

  const stats = useMemo(() => {
    const total = list.length;
    const pending = list.filter((r: any) => r.status === 'pending').length;
    const inProgress = list.filter((r: any) => r.status === 'in_progress').length;
    const completed = list.filter((r: any) => r.status === 'completed').length;
    const totalAmount = list.reduce((sum: number, r: any) => sum + r.amount, 0);
    const totalFees = list.reduce((sum: number, r: any) => sum + r.fee, 0);

    return { total, pending, inProgress, completed, totalAmount, totalFees };
  }, [list]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4" />;
      case 'assigned':
      case 'in_progress':
        return <AlertCircle className="w-4 h-4" />;
      case 'completed':
        return <CheckCircle className="w-4 h-4" />;
      case 'cancelled':
        return <XCircle className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'assigned':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      case 'in_progress':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400';
      case 'completed':
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'cancelled':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
    }
  };

  const getNetworkColor = (network: string) => {
    switch (network) {
      case 'MTN':
        return 'bg-yellow-500';
      case 'Vodafone':
        return 'bg-red-500';
      case 'AirtelTigo':
        return 'bg-orange-500';
      default:
        return 'bg-gray-500';
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <XCircle className="w-12 h-12 text-red-500" />
        <p className="text-red-600">Failed to load requests</p>
        <Button onClick={() => refetch()} variant="outline">
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4 p-4 max-w-7xl mx-auto">
      {/* Header with Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="p-4 bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 border-orange-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-orange-600 dark:text-orange-400">Total Requests</p>
              <p className="text-2xl font-bold text-orange-700 dark:text-orange-300">{stats.total}</p>
            </div>
            <Wallet className="w-8 h-8 text-orange-500 opacity-50" />
          </div>
        </Card>

        <Card className="p-4 bg-gradient-to-br from-yellow-50 to-yellow-100 dark:from-yellow-900/20 dark:to-yellow-800/20 border-yellow-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-yellow-600 dark:text-yellow-400">Pending</p>
              <p className="text-2xl font-bold text-yellow-700 dark:text-yellow-300">{stats.pending}</p>
            </div>
            <Clock className="w-8 h-8 text-yellow-500 opacity-50" />
          </div>
        </Card>

        <Card className="p-4 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-green-600 dark:text-green-400">Completed</p>
              <p className="text-2xl font-bold text-green-700 dark:text-green-300">{stats.completed}</p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-500 opacity-50" />
          </div>
        </Card>

        <Card className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border-blue-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-blue-600 dark:text-blue-400">Total Amount</p>
              <p className="text-xl font-bold text-blue-700 dark:text-blue-300">₵{stats.totalAmount.toFixed(2)}</p>
            </div>
            <TrendingUp className="w-8 h-8 text-blue-500 opacity-50" />
          </div>
        </Card>
      </div>

      {/* Search and Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            placeholder="Search by name, phone, or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="assigned">Assigned</SelectItem>
            <SelectItem value="in_progress">In Progress</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>

        <Button
          variant="outline"
          size="icon"
          onClick={handleRefresh}
          disabled={isRefreshing}
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
        </Button>
      </div>

      {/* Mobile-First Card Layout */}
      <div className="space-y-3">
        <AnimatePresence>
          {filteredList.map((request: MobileMoneyRequest, index) => (
            <motion.div
              key={request._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -100 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="p-4 hover:shadow-lg transition-shadow cursor-pointer">
                <div className="space-y-3">
                  {/* Header Row */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-1 h-12 rounded-full ${getNetworkColor(request.network)}`} />
                      <div>
                        <p className="font-mono text-xs text-gray-500">#{request._id.slice(-6)}</p>
                        <p className="font-semibold">{request.user?.name}</p>
                        <p className="text-sm text-gray-500 flex items-center gap-1">
                          <Phone className="w-3 h-3" />
                          {request.phoneNumber}
                        </p>
                      </div>
                    </div>
                    
                    <Sheet>
                      <SheetTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setSelectedRequest(request)}
                        >
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </SheetTrigger>
                      <SheetContent side="bottom" className="h-[90vh] overflow-y-auto">
                        <SheetHeader>
                          <SheetTitle>Request Details</SheetTitle>
                        </SheetHeader>
                        
                        {selectedRequest && (
                          <div className="mt-6 space-y-6">
                            {/* Request Info */}
                            <div className="space-y-4">
                              <h3 className="font-semibold text-lg">Transaction Information</h3>
                              
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <p className="text-sm text-gray-500">Type</p>
                                  <div className="flex items-center gap-2 mt-1">
                                    {selectedRequest.type === 'deposit' ? (
                                      <ArrowDownRight className="w-4 h-4 text-green-500" />
                                    ) : (
                                      <ArrowUpRight className="w-4 h-4 text-red-500" />
                                    )}
                                    <p className="font-medium capitalize">{selectedRequest.type}</p>
                                  </div>
                                </div>
                                
                                <div>
                                  <p className="text-sm text-gray-500">Network</p>
                                  <p className="font-medium mt-1">{selectedRequest.network}</p>
                                </div>
                                
                                <div>
                                  <p className="text-sm text-gray-500">Amount</p>
                                  <p className="font-bold text-lg mt-1">₵{selectedRequest.amount.toFixed(2)}</p>
                                </div>
                                
                                <div>
                                  <p className="text-sm text-gray-500">Service Fee</p>
                                  <p className="font-medium mt-1">₵{selectedRequest.fee.toFixed(2)}</p>
                                </div>
                              </div>

                              {selectedRequest.notes && (
                                <div>
                                  <p className="text-sm text-gray-500">Notes</p>
                                  <p className="mt-1 text-sm">{selectedRequest.notes}</p>
                                </div>
                              )}
                            </div>

                            {/* Customer Info */}
                            <div className="space-y-4">
                              <h3 className="font-semibold text-lg">Customer Information</h3>
                              
                              <div className="space-y-3">
                                <div className="flex items-center gap-3">
                                  <User className="w-5 h-5 text-gray-400" />
                                  <div>
                                    <p className="text-sm text-gray-500">Name</p>
                                    <p className="font-medium">{selectedRequest.user?.name}</p>
                                  </div>
                                </div>
                                
                                <div className="flex items-center gap-3">
                                  <Phone className="w-5 h-5 text-gray-400" />
                                  <div>
                                    <p className="text-sm text-gray-500">Phone</p>
                                    <p className="font-medium">{selectedRequest.phoneNumber}</p>
                                  </div>
                                </div>
                                
                                {selectedRequest.areaName && (
                                  <div className="flex items-center gap-3">
                                    <MapPin className="w-5 h-5 text-gray-400" />
                                    <div>
                                      <p className="text-sm text-gray-500">Area</p>
                                      <p className="font-medium">{selectedRequest.areaName}</p>
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Actions */}
                            <div className="space-y-4">
                              <h3 className="font-semibold text-lg">Actions</h3>
                              
                              <div className="space-y-3">
                                <div>
                                  <label className="text-sm font-medium mb-2 block">Update Status</label>
                                  <Select 
                                    defaultValue={selectedRequest.status}
                                    onValueChange={async (val) => {
                                      await updateStatus({ requestId: selectedRequest._id, status: val });
                                      await refetch();
                                    }}
                                  >
                                    <SelectTrigger className="w-full">
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="pending">Pending</SelectItem>
                                      <SelectItem value="assigned">Assigned</SelectItem>
                                      <SelectItem value="in_progress">In Progress</SelectItem>
                                      <SelectItem value="completed">Completed</SelectItem>
                                      <SelectItem value="cancelled">Cancelled</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>

                                <div>
                                  <label className="text-sm font-medium mb-2 block">Assign/Reassign Personnel</label>
                                  <Select 
                                    defaultValue={selectedRequest.deliveryPersonnel?._id}
                                    onValueChange={async (val) => {
                                      await reassign({ requestId: selectedRequest._id, deliveryPersonnelId: val });
                                      await refetch();
                                    }}
                                  >
                                    <SelectTrigger className="w-full">
                                      <SelectValue placeholder="Select personnel" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {deliveryPersonnel.map((p: any) => (
                                        <SelectItem key={p._id} value={p._id}>
                                          {p.name} ({p.areaName})
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                </div>
                              </div>
                            </div>

                            {/* Timeline */}
                            <div className="space-y-4">
                              <h3 className="font-semibold text-lg">Timeline</h3>
                              <div className="space-y-3">
                                <div className="flex items-start gap-3">
                                  <div className="w-2 h-2 rounded-full bg-gray-400 mt-1.5" />
                                  <div>
                                    <p className="text-sm font-medium">Request Created</p>
                                    <p className="text-xs text-gray-500">
                                      {new Date(selectedRequest.createdAt).toLocaleString()}
                                    </p>
                                  </div>
                                </div>
                                {/* Add more timeline items based on status history if available */}
                              </div>
                            </div>
                          </div>
                        )}
                      </SheetContent>
                    </Sheet>
                  </div>

                  {/* Info Row */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        {request.type === 'deposit' ? (
                          <ArrowDownRight className="w-4 h-4 text-green-500" />
                        ) : (
                          <ArrowUpRight className="w-4 h-4 text-red-500" />
                        )}
                        <span className="text-sm font-medium capitalize">{request.type}</span>
                      </div>
                      
                      <Badge variant="secondary" className="text-xs">
                        {request.network}
                      </Badge>
                    </div>

                    <div className="text-right">
                      <p className="font-bold text-lg">₵{request.amount.toFixed(2)}</p>
                      <p className="text-xs text-gray-500">Fee: ₵{request.fee.toFixed(2)}</p>
                    </div>
                  </div>

                  {/* Status and Assignment Row */}
                  <div className="flex items-center justify-between pt-2 border-t">
                    <Badge className={`${getStatusColor(request.status)} flex items-center gap-1`}>
                      {getStatusIcon(request.status)}
                      <span className="capitalize">{request.status.replace('_', ' ')}</span>
                    </Badge>

                    <div className="flex items-center gap-2 text-sm">
                      {request.deliveryPersonnel ? (
                        <div className="flex items-center gap-1">
                          <Users className="w-4 h-4 text-gray-400" />
                          <span className="text-gray-600">{request.deliveryPersonnel.name}</span>
                        </div>
                      ) : (
                        <span className="text-gray-400 italic">Unassigned</span>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>

        {filteredList.length === 0 && (
          <Card className="p-12">
            <div className="text-center space-y-3">
              <Wallet className="w-12 h-12 mx-auto text-gray-300" />
              <p className="text-gray-500">No requests found</p>
              {searchTerm || filterStatus !== 'all' ? (
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearchTerm('');
                    setFilterStatus('all');
                  }}
                >
                  Clear Filters
                </Button>
              ) : null}
            </div>
          </Card>
        )}
      </div>

      {/* Desktop Table View - Hidden on Mobile */}
      <div className="hidden lg:block mt-8">
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-gray-50 dark:bg-gray-800/50">
                  <th className="text-left py-3 px-4 font-medium text-sm">Ref</th>
                  <th className="text-left py-3 px-4 font-medium text-sm">Customer</th>
                  <th className="text-left py-3 px-4 font-medium text-sm">Type</th>
                  <th className="text-left py-3 px-4 font-medium text-sm">Network</th>
                  <th className="text-left py-3 px-4 font-medium text-sm">Amount</th>
                  <th className="text-left py-3 px-4 font-medium text-sm">Fee</th>
                  <th className="text-left py-3 px-4 font-medium text-sm">Area</th>
                  <th className="text-left py-3 px-4 font-medium text-sm">Assigned To</th>
                  <th className="text-left py-3 px-4 font-medium text-sm">Status</th>
                  <th className="text-left py-3 px-4 font-medium text-sm">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredList.map((r: MobileMoneyRequest) => (
                  <tr key={r._id} className="border-b hover:bg-gray-50 dark:hover:bg-gray-800/30">
                    <td className="py-3 px-4 font-mono text-sm">#{r._id.slice(-6)}</td>
                    <td className="py-3 px-4">
                      <div>
                        <p className="font-medium">{r.user?.name}</p>
                        <p className="text-xs text-gray-500">{r.phoneNumber}</p>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        {r.type === 'deposit' ? (
                          <ArrowDownRight className="w-4 h-4 text-green-500" />
                        ) : (
                          <ArrowUpRight className="w-4 h-4 text-red-500" />
                        )}
                        <span className="capitalize">{r.type}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <Badge variant="secondary">{r.network}</Badge>
                    </td>
                    <td className="py-3 px-4 font-semibold">₵{r.amount.toFixed(2)}</td>
                    <td className="py-3 px-4">₵{r.fee.toFixed(2)}</td>
                    <td className="py-3 px-4">{r.areaName || '-'}</td>
                    <td className="py-3 px-4">
                      {r.deliveryPersonnel ? (
                        <span className="text-sm">{r.deliveryPersonnel.name}</span>
                      ) : (
                        <span className="text-gray-400 text-sm italic">Unassigned</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <Badge className={`${getStatusColor(r.status)} flex items-center gap-1 w-fit`}>
                        {getStatusIcon(r.status)}
                        <span className="capitalize">{r.status.replace('_', ' ')}</span>
                      </Badge>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <Select 
                          defaultValue={r.status}
                          onValueChange={async (val) => {
                            await updateStatus({ requestId: r._id, status: val });
                            await refetch();
                          }}
                        >
                          <SelectTrigger className="w-[140px] h-8">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="assigned">Assigned</SelectItem>
                            <SelectItem value="in_progress">In Progress</SelectItem>
                            <SelectItem value="completed">Completed</SelectItem>
                            <SelectItem value="cancelled">Cancelled</SelectItem>
                          </SelectContent>
                        </Select>
                        
                        <Select 
                          defaultValue={r.deliveryPersonnel?._id}
                          onValueChange={async (val) => {
                            await reassign({ requestId: r._id, deliveryPersonnelId: val });
                            await refetch();
                          }}
                        >
                          <SelectTrigger className="w-[180px] h-8">
                            <SelectValue placeholder="Assign to..." />
                          </SelectTrigger>
                          <SelectContent>
                            {deliveryPersonnel.map((p: any) => (
                              <SelectItem key={p._id} value={p._id}>
                                {p.name} ({p.areaName})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );






  // Calculate all metrics
  const metrics = useMemo(() => {
    if (!list || list.length === 0) return null;

    const totalCount = list.length;
    const completed = list.filter((r: any) => r.status === 'completed');
    const cancelled = list.filter((r: any) => r.status === 'cancelled');
    const inProgress = list.filter((r: any) => r.status === 'in_progress');
    const assigned = list.filter((r: any) => r.status === 'assigned');
    const pending = list.filter((r: any) => r.status === 'pending');
    
    const totalAmount = list.reduce((s: number, r: any) => s + (r.amount || 0), 0);
    const totalFees = list.reduce((s: number, r: any) => s + (r.fee || 0), 0);
    const deliveryShare = totalFees * 0.6;
    const platformShare = totalFees * 0.4;
    
    const completionRate = totalCount > 0 ? (completed.length / totalCount) * 100 : 0;
    const cancellationRate = totalCount > 0 ? (cancelled.length / totalCount) * 100 : 0;
    
    // Network breakdown
    const networkBreakdown = list.reduce((acc: any, r: any) => {
      acc[r.network] = (acc[r.network] || 0) + 1;
      return acc;
    }, {});
    
    // Type breakdown
    const deposits = list.filter((r: any) => r.type === 'deposit');
    const withdrawals = list.filter((r: any) => r.type === 'withdraw');

    return {
      totalCount,
      completed: completed.length,
      cancelled: cancelled.length,
      inProgress: inProgress.length,
      assigned: assigned.length,
      pending: pending.length,
      totalAmount,
      totalFees,
      deliveryShare,
      platformShare,
      completionRate,
      cancellationRate,
      networkBreakdown,
      deposits: deposits.length,
      withdrawals: withdrawals.length,
      avgTransactionAmount: totalCount > 0 ? totalAmount / totalCount : 0,
      avgFee: totalCount > 0 ? totalFees / totalCount : 0
    };
  }, [list]);

  if (!metrics) {
    return (
      <Card className="p-8">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto">
            <BarChart3 className="w-8 h-8 text-gray-400" />
          </div>
          <p className="text-gray-500">No data available yet</p>
          <p className="text-sm text-gray-400">Analytics will appear once you have mobile money requests</p>
        </div>
      </Card>
    );
  }

  const statusData = [
    { name: 'Completed', value: metrics.completed, color: '#10b981' },
    { name: 'In Progress', value: metrics.inProgress, color: '#3b82f6' },
    { name: 'Assigned', value: metrics.assigned, color: '#f59e0b' },
    { name: 'Pending', value: metrics.pending, color: '#6b7280' },
    { name: 'Cancelled', value: metrics.cancelled, color: '#ef4444' }
  ];

  const revenueData = [
    { name: 'Delivery Personnel', value: metrics.deliveryShare, color: '#10b981', icon: Users },
    { name: 'Platform', value: metrics.platformShare, color: '#6366f1', icon: Building2 }
  ];

  return (
    <div className="space-y-4">
      {/* Header with Time Range Selector */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Activity className="w-5 h-5 text-orange-500" />
          Analytics Dashboard
        </h2>
        
        <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
          {(['today', 'week', 'month'] as const).map((range) => (
            <button
              key={range}
              onClick={() => {/* setTimeRange(range) */}}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                "week" === range
                  ? 'bg-white dark:bg-gray-700 text-orange-600 shadow-sm'
                  : 'text-gray-600 dark:text-gray-400'
              }`}
            >
              {range.charAt(0).toUpperCase() + range.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Key Metrics Cards - Horizontal Scroll on Mobile */}
      <div className="overflow-x-auto pb-2 -mx-4 px-4">
        <div className="flex gap-3 min-w-max">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="p-4 bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 border-orange-200 min-w-[140px]">
              <div className="flex items-center justify-between mb-2">
                <Wallet className="w-8 h-8 text-orange-500" />
                <span className="text-xs text-orange-600 font-medium">+12%</span>
              </div>
              <p className="text-2xl font-bold text-orange-700 dark:text-orange-300">{metrics.totalCount}</p>
              <p className="text-xs text-orange-600 dark:text-orange-400 mt-1">Total Requests</p>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="p-4 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 border-green-200 min-w-[140px]">
              <div className="flex items-center justify-between mb-2">
                <CheckCircle className="w-8 h-8 text-green-500" />
                <span className="text-xs text-green-600 font-medium">{metrics.completionRate.toFixed(0)}%</span>
              </div>
              <p className="text-2xl font-bold text-green-700 dark:text-green-300">{metrics.completed}</p>
              <p className="text-xs text-green-600 dark:text-green-400 mt-1">Completed</p>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="p-4 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 border-purple-200 min-w-[140px]">
              <div className="flex items-center justify-between mb-2">
                <Banknote className="w-8 h-8 text-purple-500" />
                <TrendingUp className="w-4 h-4 text-purple-600" />
              </div>
              <p className="text-xl font-bold text-purple-700 dark:text-purple-300">₵{metrics.totalAmount.toFixed(0)}</p>
              <p className="text-xs text-purple-600 dark:text-purple-400 mt-1">Total Volume</p>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border-blue-200 min-w-[140px]">
              <div className="flex items-center justify-between mb-2">
                <DollarSign className="w-8 h-8 text-blue-500" />
                <span className="text-xs text-blue-600 font-medium">Revenue</span>
              </div>
              <p className="text-xl font-bold text-blue-700 dark:text-blue-300">₵{metrics.totalFees.toFixed(2)}</p>
              <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">Total Fees</p>
            </Card>
          </motion.div>
        </div>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3 h-auto p-1">
          <TabsTrigger value="overview" className="data-[state=active]:bg-orange-500 data-[state=active]:text-white">
            <RePieChart className="w-4 h-4 mr-2" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="performance" className="data-[state=active]:bg-orange-500 data-[state=active]:text-white">
            <BarChart3 className="w-4 h-4 mr-2" />
            Performance
          </TabsTrigger>
          <TabsTrigger value="revenue" className="data-[state=active]:bg-orange-500 data-[state=active]:text-white">
            <TrendingUp className="w-4 h-4 mr-2" />
            Revenue
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          {/* Status Distribution */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center justify-between">
                <span>Status Distribution</span>
                <Target className="w-4 h-4 text-gray-400" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <RePieChart>
                    <Pie
                      data={statusData.filter(d => d.value > 0)}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      content={({ active, payload }) => {
                        if (active && payload && payload[0]) {
                          return (
                            <div className="bg-white dark:bg-gray-800 p-2 rounded shadow-lg border">
                              <p className="text-sm font-medium">{payload[0].name}</p>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                {payload[0].value} requests
                              </p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                  </RePieChart>
                </ResponsiveContainer>
              </div>
              
              {/* Legend */}
              <div className="grid grid-cols-2 gap-2 mt-4">
                {statusData.map((item) => (
                  <div key={item.name} className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full`} style={{ backgroundColor: item.color }} />
                    <span className="text-xs text-gray-600 dark:text-gray-400">{item.name}</span>
                    <span className="text-xs font-medium ml-auto">{item.value}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Transaction Types */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center justify-between">
                <span>Transaction Types</span>
                <Activity className="w-4 h-4 text-gray-400" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <ArrowDownRight className="w-4 h-4 text-green-500" />
                      <span className="text-sm font-medium">Deposits</span>
                    </div>
                    <span className="text-sm font-bold">{metrics.deposits}</span>
                  </div>
                  <Progress 
                    value={(metrics.deposits / metrics.totalCount) * 100} 
                    className="h-2"
                  />
                </div>
                
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <ArrowUpRight className="w-4 h-4 text-red-500" />
                      <span className="text-sm font-medium">Withdrawals</span>
                    </div>
                    <span className="text-sm font-bold">{metrics.withdrawals}</span>
                  </div>
                  <Progress 
                    value={(metrics.withdrawals / metrics.totalCount) * 100} 
                    className="h-2"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Network Distribution */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center justify-between">
                <span>Network Distribution</span>
                <Zap className="w-4 h-4 text-gray-400" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {Object.entries(metrics.networkBreakdown).map(([network, count]) => {
                  const percentage = ((count as number) / metrics.totalCount) * 100;
                  const getNetworkColor = () => {
                    switch (network) {
                      case 'MTN': return 'bg-yellow-500';
                      case 'Vodafone': return 'bg-red-500';
                      case 'AirtelTigo': return 'bg-orange-500';
                      default: return 'bg-gray-500';
                    }
                  };
                  
                  return (
                    <div key={network}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium">{network}</span>
                        <span className="text-sm text-gray-600">{count as number} ({percentage.toFixed(1)}%)</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${getNetworkColor()} transition-all duration-500`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance" className="space-y-4">
          {/* Performance Metrics */}
          <div className="grid grid-cols-2 gap-3">
            <Card className="p-4">
              <div className="flex items-center justify-between mb-2">
                <Award className="w-5 h-5 text-green-500" />
                <span className="text-xs text-green-600 bg-green-100 dark:bg-green-900/30 px-2 py-1 rounded">
                  Success Rate
                </span>
              </div>
              <p className="text-2xl font-bold">{metrics.completionRate.toFixed(1)}%</p>
              <Progress value={metrics.completionRate} className="h-1 mt-2" />
            </Card>

            <Card className="p-4">
              <div className="flex items-center justify-between mb-2">
                <XCircle className="w-5 h-5 text-red-500" />
                <span className="text-xs text-red-600 bg-red-100 dark:bg-red-900/30 px-2 py-1 rounded">
                  Cancel Rate
                </span>
              </div>
              <p className="text-2xl font-bold">{metrics.cancellationRate.toFixed(1)}%</p>
              <Progress value={metrics.cancellationRate} className="h-1 mt-2" />
            </Card>
          </div>

          {/* Status Breakdown Chart */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Request Status Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={statusData}>
                    <XAxis 
                      dataKey="name" 
                      tick={{ fontSize: 12 }}
                      angle={-45}
                      textAnchor="end"
                      height={60}
                    />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip 
                      content={({ active, payload }) => {
                        if (active && payload && payload[0]) {
                          return (
                            <div className="bg-white dark:bg-gray-800 p-2 rounded shadow-lg border">
                              <p className="text-sm font-medium">{payload[0].payload.name}</p>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                {payload[0].value} requests
                              </p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                      {statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Average Metrics */}
          <div className="grid grid-cols-2 gap-3">
            <Card className="p-4">
              <p className="text-xs text-gray-500 mb-1">Avg Transaction</p>
              <p className="text-xl font-bold">₵{metrics.avgTransactionAmount.toFixed(2)}</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-gray-500 mb-1">Avg Fee</p>
              <p className="text-xl font-bold">₵{metrics.avgFee.toFixed(2)}</p>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="revenue" className="space-y-4">
          {/* Revenue Split Visual */}
          <Card className="overflow-hidden">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center justify-between">
                <span>Revenue Distribution</span>
                <DollarSign className="w-4 h-4 text-gray-400" />
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="relative h-32">
                <div className="absolute inset-0 flex">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: '60%' }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="bg-gradient-to-r from-green-500 to-green-600 flex items-center justify-center"
                  >
                    <div className="text-white text-center px-4">
                      <Users className="w-6 h-6 mx-auto mb-1" />
                      <p className="text-xs font-medium">Delivery (60%)</p>
                      <p className="text-lg font-bold">₵{metrics.deliveryShare.toFixed(2)}</p>
                    </div>
                  </motion.div>
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: '40%' }}
                    transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
                    className="bg-gradient-to-r from-indigo-500 to-indigo-600 flex items-center justify-center"
                  >
                    <div className="text-white text-center px-4">
                      <Building2 className="w-6 h-6 mx-auto mb-1" />
                      <p className="text-xs font-medium">Platform (40%)</p>
                      <p className="text-lg font-bold">₵{metrics.platformShare.toFixed(2)}</p>
                    </div>
                  </motion.div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Revenue Breakdown Cards */}
          <div className="space-y-3">
            {revenueData.map((item, index) => (
              <motion.div
                key={item.name}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center`} 
                           style={{ backgroundColor: `${item.color}20` }}>
                        <item.icon className="w-5 h-5" style={{ color: item.color }} />
                      </div>
                      <div>
                        <p className="font-medium">{item.name}</p>
                        <p className="text-xs text-gray-500">
                          {item.name === 'Delivery Personnel' ? '60% of fees' : '40% of fees'}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-bold">₵{item.value.toFixed(2)}</p>
                      <p className="text-xs text-gray-500">
                        {((item.value / metrics.totalFees) * 100).toFixed(0)}% share
                      </p>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Fee Summary */}
          <Card className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 border-purple-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-medium text-purple-900 dark:text-purple-100">Total Revenue Generated</h3>
                <TrendingUp className="w-5 h-5 text-purple-600" />
              </div>
              <p className="text-3xl font-bold text-purple-700 dark:text-purple-300">
                ₵{metrics.totalFees.toFixed(2)}
              </p>
              <p className="text-sm text-purple-600 dark:text-purple-400 mt-2">
                From {metrics.totalCount} transactions
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Quick Stats Footer */}
      <Card className="bg-gradient-to-r from-orange-500 to-orange-600 text-white">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Performance Score</p>
              <div className="flex items-center gap-2 mt-1">
                <p className="text-2xl font-bold">{(metrics.completionRate * 0.8 + (100 - metrics.cancellationRate) * 0.2).toFixed(0)}</p>
                <Badge className="bg-white/20 text-white border-0">
                  Excellent
                </Badge>
              </div>
            </div>
            <div className="text-right">
              <Button variant="secondary" size="sm" className="bg-white/20 hover:bg-white/30 text-white border-0">
                View Details
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SuperAdminDashboard;