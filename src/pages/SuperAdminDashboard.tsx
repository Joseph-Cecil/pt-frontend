import { useState, useEffect, useMemo } from "react";
import { useAuth } from "@/auth/AuthProvider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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
  ArrowDownRight
} from "lucide-react";
import { useGetAllOrders, useAdminUpdateOrderStatus, useGetAllShops, useVerifyShop, useDisableShop, useGetAllMobileMoneyRequests, useReassignMobileMoney, useUpdateMobileMoneyStatus } from "@/api/AdminApi";
import { useGetAllStaticOrdersAdmin, useReassignStaticOrder } from "@/api/StaticOrderApi";
import { useQuery } from "react-query";
import { motion } from "framer-motion";
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area, AreaChart } from 'recharts';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";

const SuperAdminDashboard = () => {
  const { token } = useAuth();
  const { orders, metrics, isLoading, error } = useGetAllOrders();
  const { updateOrderStatus: adminUpdateStatus } = useAdminUpdateOrderStatus();
  const [filteredOrders, setFilteredOrders] = useState(orders);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Static Orders
  const { staticOrders, isLoading: loadingStaticOrders, error: staticOrdersError } = useGetAllStaticOrdersAdmin();
  const { reassignStaticOrder, isLoading: reassigningStatic } = useReassignStaticOrder();

  // Shops
  const { shops, isLoading: loadingShops, error: shopsError } = useGetAllShops();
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
  const analytics = useMemo(() => {
    if (!orders || orders.length === 0) {
      return {
        totalOrders: 0,
        totalStaticOrders: 0,
        deliveredOrders: 0,
        paidOrders: 0,
        undeliveredOrders: 0,
        deliveryPersonnelCount: 0,
        shopsCount: 0,
        dailyEarnings: 0,
        weeklyEarnings: 0,
        yearlyEarnings: 0,
        averageDailyEarnings: 0,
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
      };
    }

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay());
    const yearStart = new Date(now.getFullYear(), 0, 1);

    // Calculate order counts
    const totalOrders = orders.length + (staticOrders?.length || 0);
    const totalStaticOrders = staticOrders?.length || 0;
    const deliveredOrders = orders.filter((o: any) => o.status === 'delivered').length;
    const paidOrders = orders.filter((o: any) => o.status === 'paid' || o.paidAmount > 0).length;
    const undeliveredOrders = orders.filter((o: any) =>
      o.status !== 'delivered' && o.status !== 'paid'
    ).length;

    // Calculate earnings
    const dailyOrders = orders.filter((o: any) =>
      new Date(o.createdAt) >= today
    );
    const weeklyOrders = orders.filter((o: any) =>
      new Date(o.createdAt) >= weekStart
    );
    const yearlyOrders = orders.filter((o: any) =>
      new Date(o.createdAt) >= yearStart
    );

    const dailyEarnings = dailyOrders.reduce((sum: number, o: any) =>
      sum + (o.paidAmount || 0), 0
    );
    const weeklyEarnings = weeklyOrders.reduce((sum: number, o: any) =>
      sum + (o.paidAmount || 0), 0
    );
    const yearlyEarnings = yearlyOrders.reduce((sum: number, o: any) =>
      sum + (o.paidAmount || 0), 0
    );

    // Calculate averages and projections
    const daysInOperation = Math.max(1, Math.ceil((now.getTime() - new Date(orders[orders.length - 1]?.createdAt || now).getTime()) / (1000 * 60 * 60 * 24)));
    const averageDailyEarnings = yearlyEarnings / Math.min(daysInOperation, 365);
    const projectedMonthlyEarnings = averageDailyEarnings * 30;
    const projectedYearlyEarnings = averageDailyEarnings * 365;

    // Order status distribution
    const statusCounts = orders.reduce((acc: any, order: any) => {
      acc[order.status] = (acc[order.status] || 0) + 1;
      return acc;
    }, {});

    const orderStatusDistribution = Object.entries(statusCounts).map(([status, count]) => ({
      name: status.charAt(0).toUpperCase() + status.slice(1),
      value: count as number,
      percentage: ((count as number) / orders.length * 100).toFixed(1)
    }));

    // Daily order trend (last 7 days)
    const dailyOrderTrend = Array.from({ length: 7 }, (_, i) => {
      const date = new Date(today);
      date.setDate(date.getDate() - (6 - i));
      const dayOrders = orders.filter((o: any) => {
        const orderDate = new Date(o.createdAt);
        return orderDate.toDateString() === date.toDateString();
      });
      return {
        date: date.toLocaleDateString('en-US', { weekday: 'short' }),
        orders: dayOrders.length,
        revenue: dayOrders.reduce((sum: number, o: any) => sum + (o.paidAmount || 0), 0)
      };
    });

    // Weekly revenue trend (last 4 weeks)
    const weeklyRevenueTrend = Array.from({ length: 4 }, (_, i) => {
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() - (i * 7));
      const weekStartDate = new Date(weekEnd);
      weekStartDate.setDate(weekStartDate.getDate() - 7);

      const weekOrders = orders.filter((o: any) => {
        const orderDate = new Date(o.createdAt);
        return orderDate >= weekStartDate && orderDate < weekEnd;
      });

      return {
        week: `Week ${4 - i}`,
        revenue: weekOrders.reduce((sum: number, o: any) => sum + (o.paidAmount || 0), 0),
        orders: weekOrders.length
      };
    }).reverse();

    // Shop performance
    const shopPerformance = shops?.slice(0, 5).map((shop: any) => {
      const shopOrders = orders.filter((o: any) => o.restaurant?._id === shop._id);
      const revenue = shopOrders.reduce((sum: number, o: any) => sum + (o.paidAmount || 0), 0);
      return {
        name: shop.restaurantName,
        orders: shopOrders.length,
        revenue: revenue
      };
    }).sort((a: any, b: any) => b.revenue - a.revenue) || [];

    // Delivery personnel performance
    const deliveryPerformance = deliveryPersonnelList.slice(0, 5).map((person: any) => {
      const personOrders = orders.filter((o: any) => o.deliveryPersonnel?._id === person._id);
      const delivered = personOrders.filter((o: any) => o.status === 'delivered').length;
      return {
        name: person.name,
        total: personOrders.length,
        delivered: delivered,
        efficiency: personOrders.length > 0 ? ((delivered / personOrders.length) * 100).toFixed(1) : '0'
      };
    }).sort((a: any, b: any) => b.delivered - a.delivered);

    // Peak order hours
    const hourCounts = orders.reduce((acc: any, order: any) => {
      const hour = new Date(order.createdAt).getHours();
      acc[hour] = (acc[hour] || 0) + 1;
      return acc;
    }, {});

    const peakOrderHours = Object.entries(hourCounts)
      .map(([hour, count]) => ({
        hour: parseInt(hour),
        count: count as number,
        label: `${hour}:00`
      }))
      .sort((a, b) => a.hour - b.hour);

    // Additional metrics
    const conversionRate = orders.length > 0 ? (paidOrders / orders.length * 100) : 0;
    const averageOrderValue = paidOrders > 0 ? (yearlyEarnings / paidOrders) : 0;

    // Growth rate (compare this week to last week)
    const lastWeekStart = new Date(weekStart);
    lastWeekStart.setDate(lastWeekStart.getDate() - 7);
    const lastWeekOrders = orders.filter((o: any) => {
      const orderDate = new Date(o.createdAt);
      return orderDate >= lastWeekStart && orderDate < weekStart;
    });
    const lastWeekRevenue = lastWeekOrders.reduce((sum: number, o: any) => sum + (o.paidAmount || 0), 0);
    const growthRate = lastWeekRevenue > 0 ? ((weeklyEarnings - lastWeekRevenue) / lastWeekRevenue * 100) : 0;

    return {
      totalOrders,
      totalStaticOrders,
      deliveredOrders,
      paidOrders,
      undeliveredOrders,
      deliveryPersonnelCount: deliveryPersonnelList.length,
      shopsCount: shops?.length || 0,
      dailyEarnings,
      weeklyEarnings,
      yearlyEarnings,
      averageDailyEarnings,
      projectedMonthlyEarnings,
      projectedYearlyEarnings,
      orderStatusDistribution,
      dailyOrderTrend,
      weeklyRevenueTrend,
      shopPerformance,
      deliveryPerformance,
      peakOrderHours,
      conversionRate,
      averageOrderValue,
      growthRate
    };
  }, [orders, staticOrders, shops, deliveryPersonnelList]);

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
      <div className="container mx-auto p-6 max-w-7xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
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
                <div className="text-2xl font-bold">{totalOrders}</div>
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
                <div className="text-2xl font-bold">₵{totalCollected.toFixed(2)}</div>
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
                <div className="text-2xl font-bold">₵{pendingAmount.toFixed(2)}</div>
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
                <div className="text-2xl font-bold">{deliveredOrders}</div>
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
            <TabsList className="grid w-full grid-cols-5 lg:w-auto lg:inline-grid">
              <TabsTrigger value="orders" className="flex items-center gap-2">
                <Package className="w-4 h-4" />
                Orders
              </TabsTrigger>
              <TabsTrigger value="static-orders" className="flex items-center gap-2">
                <Truck className="w-4 h-4" />
                Static Orders
              </TabsTrigger>
              <TabsTrigger value="shops" className="flex items-center gap-2">
                <Store className="w-4 h-4" />
                Shops
              </TabsTrigger>
              <TabsTrigger value="analytics" className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4" />
                Analytics
              </TabsTrigger>
              <TabsTrigger value="mobile-money" className="flex items-center gap-2">
                <DollarSign className="w-4 h-4" />
                Mobile Money
              </TabsTrigger>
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
                      <PieChart className="w-5 h-5" />
                      Order Status Distribution
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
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
                      </PieChart>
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

const MobileMoneyAdminTable = () => {
  const { token } = useAuth();
  const { data: list = [], isLoading, error, refetch } = useGetAllMobileMoneyRequests();
  const { reassign } = useReassignMobileMoney();
  const { updateStatus } = useUpdateMobileMoneyStatus();
  const [deliveryPersonnel, setDeliveryPersonnel] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      const res = await fetch(`${API_BASE_URL}/api/delivery/personnel`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setDeliveryPersonnel(await res.json());
    })();
  }, [token]);

  if (isLoading) return <div className="py-6 text-center">Loading...</div>;
  if (error) return <div className="py-6 text-center text-red-600">Failed to load requests</div>;

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b">
            <th className="text-left py-3 px-4">Ref</th>
            <th className="text-left py-3 px-4">Customer</th>
            <th className="text-left py-3 px-4">Type</th>
            <th className="text-left py-3 px-4">Network</th>
            <th className="text-left py-3 px-4">Amount</th>
            <th className="text-left py-3 px-4">Fee</th>
            <th className="text-left py-3 px-4">Area</th>
            <th className="text-left py-3 px-4">Assigned To</th>
            <th className="text-left py-3 px-4">Status</th>
            <th className="text-left py-3 px-4">Actions</th>
          </tr>
        </thead>
        <tbody>
          {list.map((r: any) => (
            <tr key={r._id} className="border-b">
              <td className="py-3 px-4 font-mono text-sm">#{r._id.slice(-6)}</td>
              <td className="py-3 px-4">
                <div>
                  <p className="font-medium">{r.user?.name}</p>
                  <p className="text-xs text-gray-500">{r.phoneNumber}</p>
                </div>
              </td>
              <td className="py-3 px-4 capitalize">{r.type}</td>
              <td className="py-3 px-4">{r.network}</td>
              <td className="py-3 px-4 font-semibold">₵{r.amount.toFixed(2)}</td>
              <td className="py-3 px-4">₵{r.fee.toFixed(2)}</td>
              <td className="py-3 px-4">{r.areaName || '-'}</td>
              <td className="py-3 px-4">
                {r.deliveryPersonnel ? (
                  <span className="text-sm">{r.deliveryPersonnel.name}</span>
                ) : (
                  <span className="text-gray-400 text-sm">Unassigned</span>
                )}
              </td>
              <td className="py-3 px-4 capitalize">{r.status.replace('_', ' ')}</td>
              <td className="py-3 px-4">
                <div className="flex items-center gap-2">
                  <Select onValueChange={async (val) => {
                    await updateStatus({ requestId: r._id, status: val });
                    await refetch();
                  }}>
                    <SelectTrigger className="w-[140px] h-8">
                      <SelectValue placeholder="Update status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="assigned">Assigned</SelectItem>
                      <SelectItem value="in_progress">In Progress</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select onValueChange={async (val) => {
                    await reassign({ requestId: r._id, deliveryPersonnelId: val });
                    await refetch();
                  }}>
                    <SelectTrigger className="w-[180px] h-8">
                      <SelectValue placeholder="Reassign to" />
                    </SelectTrigger>
                    <SelectContent>
                      {deliveryPersonnel.map((p: any) => (
                        <SelectItem key={p._id} value={p._id}>{p.name} ({p.areaName})</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </td>
            </tr>
          ))}
          {list.length === 0 && (
            <tr>
              <td colSpan={10} className="py-12 text-center text-gray-500">No requests yet</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default SuperAdminDashboard;

const MobileMoneyAnalytics = () => {
  const { data: list = [] } = useGetAllMobileMoneyRequests();
  if (!list || list.length === 0) return null;
  const totalCount = list.length;
  const completed = list.filter((r: any) => r.status === 'completed');
  const cancelled = list.filter((r: any) => r.status === 'cancelled');
  const inProgress = list.filter((r: any) => r.status === 'in_progress');
  const assigned = list.filter((r: any) => r.status === 'assigned');
  const totalFees = list.reduce((s: number, r: any) => s + (r.fee || 0), 0);
  const deliveryShare = totalFees * 0.6;
  const platformShare = totalFees - deliveryShare;
  return (
    <Card>
      <CardHeader>
        <CardTitle>Mobile Money Analytics</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="p-3 rounded bg-gray-50">
            <p className="text-xs text-gray-500">Total Requests</p>
            <p className="text-xl font-bold">{totalCount}</p>
          </div>
          <div className="p-3 rounded bg-green-50">
            <p className="text-xs text-gray-600">Completed</p>
            <p className="text-xl font-bold text-green-700">{completed.length}</p>
          </div>
          <div className="p-3 rounded bg-blue-50">
            <p className="text-xs text-gray-600">In Progress</p>
            <p className="text-xl font-bold text-blue-700">{inProgress.length}</p>
          </div>
          <div className="p-3 rounded bg-amber-50">
            <p className="text-xs text-gray-600">Assigned</p>
            <p className="text-xl font-bold text-amber-700">{assigned.length}</p>
          </div>
          <div className="p-3 rounded bg-red-50">
            <p className="text-xs text-gray-600">Cancelled</p>
            <p className="text-xl font-bold text-red-700">{cancelled.length}</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          <div className="p-3 rounded bg-purple-50">
            <p className="text-xs text-gray-600">Total Fees</p>
            <p className="text-xl font-bold text-purple-700">₵{totalFees.toFixed(2)}</p>
          </div>
          <div className="p-3 rounded bg-emerald-50">
            <p className="text-xs text-gray-600">Delivery Share (60%)</p>
            <p className="text-xl font-bold text-emerald-700">₵{deliveryShare.toFixed(2)}</p>
          </div>
          <div className="p-3 rounded bg-indigo-50">
            <p className="text-xs text-gray-600">Platform Share (40%)</p>
            <p className="text-xl font-bold text-indigo-700">₵{platformShare.toFixed(2)}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};