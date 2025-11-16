import {
  useCreateMyRestaurant,
  useGetMyRestaurant,
  useGetMyRestaurantOrders,
  useUpdateMyRestaurant,
} from "@/api/MyRestuarantApi";
import { useAuth } from "@/auth/AuthProvider";
import { Navigate } from "react-router-dom";
import TutorialTrigger from "@/components/TutorialTrigger";
import OrderItemCard from "@/components/OrderItemCard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import ManageRestaurantForm from "@/forms/manage-restaurant-form/ManageRestaurantForm";
import { 
  AlertTriangle, 
  Package, 
  Store, 
  Clock, 
  CheckCircle,
  TrendingUp,
  DollarSign,
  Users,
  ShoppingCart,
  BarChart3,
  Calendar,
  ArrowUp,
  ArrowDown,
  Minus,
  Activity,
  PieChart,
  TrendingDown
} from "lucide-react";
import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import { 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  PieChart as RechartPieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer, 
  AreaChart,
  Area
} from 'recharts';

const ManageRestaurantPage = () => {
  const { user } = useAuth();
  
  // Security check: Only shop_owner can access this page
  // if (user?.role !== 'shop_owner') {
  //   return <Navigate to="/" replace />;
  // }
  
  const { createRestaurant, isLoading: isCreateLoading } = useCreateMyRestaurant();
  const { restaurant } = useGetMyRestaurant();
  const { updateRestaurant, isLoading: isUpdateLoading } = useUpdateMyRestaurant();
  const { orders } = useGetMyRestaurantOrders();
  const [timeFrame, setTimeFrame] = useState<'week' | 'month' | 'year'>('week');

  const isEditing = !!restaurant;
  const COLORS = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F', '#BB8FCE'];

  // Calculate comprehensive analytics
// Calculate comprehensive analytics
const analytics = useMemo(() => {
  if (!orders || orders.length === 0) {
    return {
      totalRevenue: 0,
      paidRevenue: 0,
      pendingRevenue: 0,
      totalOrders: 0,
      averageOrderValue: 0,
      completedOrders: 0,
      deliveredOrders: 0,
      pendingOrders: 0,
      preparingOrders: 0,
      activeOrders: 0,
      todayRevenue: 0,
      todayOrders: 0,
      weekRevenue: 0,
      weekOrders: 0,
      monthRevenue: 0,
      monthOrders: 0,
      popularItems: [],
      ordersByStatus: {},
      revenueGrowth: 0,
      orderGrowth: 0,
      customerCount: 0,
      repeatCustomers: 0,
      dailyOrderTrend: [],
      dailyRevenueTrend: [],
      orderStatusPieData: [],
      orderHourDistribution: [],
      weeklyRevenueTrend: [],
      projectedMonthlyRevenue: 0,
      averageDailyRevenue: 0,
      completionRate: 0,
      averageDeliveryTime: 0,
    };
  }

  const now = new Date();
  
  // ✅ FIXED: More accurate date boundaries
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
  const weekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const monthStart = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const lastWeekStart = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

  // ✅ FIXED: Basic metrics - separate total and paid revenue
  const totalRevenue = orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);
  
  // Only count revenue from delivered/paid orders
  const paidOrders = orders.filter(order => 
    ["delivered", "paid"].includes(order.status)
  );
  const paidRevenue = paidOrders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);
  const pendingRevenue = totalRevenue - paidRevenue;
  
  const totalOrders = orders.length;
  const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  // ✅ FIXED: More accurate status-based metrics
  const deliveredOrders = orders.filter(order => 
    ["delivered", "paid"].includes(order.status)
  ).length;
  
  const completedOrders = deliveredOrders; // Only truly delivered orders
  
  const pendingOrders = orders.filter(order => 
    ["pending", "placed", "received"].includes(order.status)
  ).length;
  
  const preparingOrders = orders.filter(order => 
    ["preparing", "readyForPickup"].includes(order.status)
  ).length;

  const activeOrders = orders.filter(order =>
    ["outForDelivery", "inProgress", "seen"].includes(order.status)
  ).length;

  // ✅ FIXED: Time-based metrics - only count paid revenue for accuracy
  const todayOrders = orders.filter(order => 
    new Date(order.createdAt) >= todayStart
  );
  const todayPaidOrders = todayOrders.filter(order => 
    ["delivered", "paid"].includes(order.status)
  );
  const todayRevenue = todayPaidOrders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);

  const weekOrders = orders.filter(order => 
    new Date(order.createdAt) >= weekStart
  );
  const weekPaidOrders = weekOrders.filter(order =>
    ["delivered", "paid"].includes(order.status)
  );
  const weekRevenue = weekPaidOrders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);

  const monthOrders = orders.filter(order => 
    new Date(order.createdAt) >= monthStart
  );
  const monthPaidOrders = monthOrders.filter(order =>
    ["delivered", "paid"].includes(order.status)
  );
  const monthRevenue = monthPaidOrders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);

  // ✅ FIXED: Daily order trends for the last 7 days
  const dailyOrderTrend = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(todayStart);
    date.setDate(date.getDate() - (6 - i));
    
    const dateStr = date.toDateString();
    const dayOrders = orders.filter(order => {
      const orderDate = new Date(order.createdAt);
      return orderDate.toDateString() === dateStr;
    });
    
    const dayPaidOrders = dayOrders.filter(order =>
      ["delivered", "paid"].includes(order.status)
    );
    
    return {
      date: date.toLocaleDateString('en-US', { weekday: 'short' }),
      fullDate: dateStr,
      orders: dayOrders.length,
      revenue: dayPaidOrders.reduce((sum, order) => sum + (order.totalAmount || 0), 0),
      paidOrders: dayPaidOrders.length,
    };
  });

  // ✅ FIXED: Weekly revenue trend for the last 4 weeks (corrected logic)
  const weeklyRevenueTrend = Array.from({ length: 4 }, (_, i) => {
    // Start from 4 weeks ago and move forward
    const weekEndDate = new Date(now.getTime() - (3 - i) * 7 * 24 * 60 * 60 * 1000);
    const weekStartDate = new Date(weekEndDate.getTime() - 7 * 24 * 60 * 60 * 1000);
    
    const weekOrders = orders.filter(order => {
      const orderDate = new Date(order.createdAt);
      return orderDate >= weekStartDate && orderDate < weekEndDate;
    });
    
    const weekPaidOrders = weekOrders.filter(order =>
      ["delivered", "paid"].includes(order.status)
    );
    
    return {
      week: `Week ${i + 1}`,
      weekStart: weekStartDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      revenue: weekPaidOrders.reduce((sum, order) => sum + (order.totalAmount || 0), 0),
      orders: weekOrders.length,
      paidOrders: weekPaidOrders.length,
    };
  });

  // ✅ FIXED: Popular items analysis - only from delivered orders
  const itemFrequency: Record<string, { name: string; count: number; revenue: number; orderCount: number }> = {};
  
  paidOrders.forEach(order => {
    order.cartItems?.forEach(item => {
      if (!itemFrequency[item.name]) {
        itemFrequency[item.name] = { name: item.name, count: 0, revenue: 0, orderCount: 0 };
      }
      
      const quantity = Number(item.quantity) || 0;
      const price = item.price !== undefined 
        ? Number(item.price) 
        : (item as any).unitPrice !== undefined 
          ? Number((item as any).unitPrice) 
          : 0;
      
      itemFrequency[item.name].count += quantity;
      itemFrequency[item.name].revenue += price * quantity;
      itemFrequency[item.name].orderCount += 1;
    });
  });
  
  const popularItems = Object.values(itemFrequency)
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // ✅ Orders by status
  const ordersByStatus = orders.reduce((acc, order) => {
    const status = order.status || 'unknown';
    acc[status] = (acc[status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // ✅ Create pie chart data for order status
  const orderStatusPieData = Object.entries(ordersByStatus).map(([status, count]) => ({
    name: status.charAt(0).toUpperCase() + status.slice(1).replace(/([A-Z])/g, ' $1').trim(),
    value: count,
    percentage: ((count / totalOrders) * 100).toFixed(1),
  }));

  // ✅ Hour distribution
  const orderHourDistribution = Array.from({ length: 24 }, (_, hour) => {
    const hourOrders = orders.filter(order => 
      new Date(order.createdAt).getHours() === hour
    );
    return { 
      hour, 
      count: hourOrders.length, 
      label: `${hour.toString().padStart(2, '0')}:00`,
      revenue: hourOrders
        .filter(o => ["delivered", "paid"].includes(o.status))
        .reduce((sum, order) => sum + (order.totalAmount || 0), 0),
    };
  }).filter(item => item.count > 0);

  // ✅ FIXED: Growth calculations (comparing this week to last week)
  const lastWeekOrders = orders.filter(order => {
    const orderDate = new Date(order.createdAt);
    return orderDate >= lastWeekStart && orderDate < weekStart;
  });
  
  const lastWeekPaidOrders = lastWeekOrders.filter(order =>
    ["delivered", "paid"].includes(order.status)
  );
  const lastWeekRevenue = lastWeekPaidOrders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);
  
  const revenueGrowth = lastWeekRevenue > 0 
    ? ((weekRevenue - lastWeekRevenue) / lastWeekRevenue) * 100 
    : weekRevenue > 0 ? 100 : 0;
    
  const orderGrowth = lastWeekOrders.length > 0 
    ? ((weekOrders.length - lastWeekOrders.length) / lastWeekOrders.length) * 100 
    : weekOrders.length > 0 ? 100 : 0;

  // ✅ FIXED: Customer metrics - use email as unique identifier
  const uniqueCustomerEmails = new Set(
    orders
      .map(order => order.user?.email || order.deliveryDetails?.email || order.user?.name)
      .filter(Boolean)
  );
  const customerCount = uniqueCustomerEmails.size;
  
  // Count orders per customer
  const customerOrderCount: Record<string, number> = {};
  orders.forEach(order => {
    const customerEmail = order.user?.email || order.deliveryDetails?.email || order.user?.name;
    if (customerEmail) {
      customerOrderCount[customerEmail] = (customerOrderCount[customerEmail] || 0) + 1;
    }
  });
  
  const repeatCustomers = Object.values(customerOrderCount).filter(count => count > 1).length;

  // ✅ FIXED: Calculate daily average and projections - based on paid orders only
  const daysWithPaidOrders = new Set(
    paidOrders.map(order => new Date(order.createdAt).toDateString())
  ).size;
  
  const averageDailyRevenue = daysWithPaidOrders > 0 
    ? paidRevenue / daysWithPaidOrders 
    : 0;
  const projectedMonthlyRevenue = averageDailyRevenue * 30;

  // ✅ NEW: Completion rate
  const completionRate = totalOrders > 0 
    ? (deliveredOrders / totalOrders) * 100 
    : 0;

  // ✅ NEW: Average delivery time (if timestamps available)
  const deliveredOrdersWithTime = paidOrders.filter(order => 
    order.createdAt && order.updatedAt
  );
  
  const avgDeliveryTimeMs = deliveredOrdersWithTime.length > 0
    ? deliveredOrdersWithTime.reduce((sum, order) => {
        const created = new Date(order.createdAt).getTime();
        const delivered = new Date(order.updatedAt).getTime();
        return sum + (delivered - created);
      }, 0) / deliveredOrdersWithTime.length
    : 0;
  
  const averageDeliveryTime = avgDeliveryTimeMs / (1000 * 60); // Convert to minutes

  return {
    totalRevenue,
    paidRevenue,
    pendingRevenue,
    totalOrders,
    averageOrderValue,
    completedOrders,
    deliveredOrders,
    pendingOrders,
    preparingOrders,
    activeOrders,
    todayRevenue,
    todayOrders: todayOrders.length,
    weekRevenue,
    weekOrders: weekOrders.length,
    monthRevenue,
    monthOrders: monthOrders.length,
    popularItems,
    ordersByStatus,
    revenueGrowth,
    orderGrowth,
    customerCount,
    repeatCustomers,
    dailyOrderTrend,
    dailyRevenueTrend: dailyOrderTrend, // Same data, different perspective
    orderStatusPieData,
    orderHourDistribution,
    weeklyRevenueTrend,
    projectedMonthlyRevenue,
    averageDailyRevenue,
    completionRate,
    averageDeliveryTime,
  };
}, [orders]);

  const getGrowthIcon = (growth: number) => {
    if (growth > 0) return <ArrowUp className="w-4 h-4 text-green-600" />;
    if (growth < 0) return <ArrowDown className="w-4 h-4 text-red-600" />;
    return <Minus className="w-4 h-4 text-gray-400" />;
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: "bg-gray-500",
      placed: "bg-yellow-500",
      preparing: "bg-orange-500",
      readyForPickup: "bg-purple-500",
      seen: "bg-blue-500",
      inProgress: "bg-indigo-500",
      outForDelivery: "bg-cyan-500",
      paid: "bg-green-500",
    };
    return colors[status] || "bg-gray-500";
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <TutorialTrigger page="manage_restaurant" />
      <div className="container mx-auto p-6 max-w-7xl">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
          data-tutorial="restaurant-dashboard"
        >
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            Restaurant Dashboard
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage your restaurant, track orders, and view analytics
          </p>
        </motion.div>

        {/* Verification Alert */}
        {restaurant && (restaurant as any).verified === false && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <Alert className="border-yellow-200 bg-yellow-50 dark:bg-yellow-900/20">
              <AlertTriangle className="h-4 w-4 text-yellow-600" />
              <AlertDescription className="text-yellow-800 dark:text-yellow-200">
                Your shop is awaiting verification. It won't appear in public search until approved by an administrator.
              </AlertDescription>
            </Alert>
          </motion.div>
        )}

        {/* Main Content Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Tabs defaultValue="dashboard" className="space-y-4">
            <TabsList className="grid w-full grid-cols-3 lg:w-auto lg:inline-grid">
              <TabsTrigger value="dashboard" className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4" />
                Dashboard
              </TabsTrigger>
              <TabsTrigger value="orders" className="flex items-center gap-2">
                <Package className="w-4 h-4" />
                Orders
                {analytics.pendingOrders > 0 && (
                  <Badge variant="destructive" className="ml-1">
                    {analytics.pendingOrders}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="manage-restaurant" className="flex items-center gap-2">
                <Store className="w-4 h-4" />
                Manage Shop
              </TabsTrigger>
            </TabsList>

            {/* Dashboard Tab */}
            <TabsContent value="dashboard" className="space-y-6">
              {/* Key Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600">Total Revenue</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">₵{analytics.totalRevenue.toFixed(2)}</div>
                    <div className="flex items-center gap-1 text-sm text-gray-500 mt-1">
                      {getGrowthIcon(analytics.revenueGrowth)}
                      <span className={analytics.revenueGrowth > 0 ? "text-green-600" : analytics.revenueGrowth < 0 ? "text-red-600" : "text-gray-500"}>
                        {Math.abs(analytics.revenueGrowth).toFixed(1)}% vs last week
                      </span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600">Total Orders</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{analytics.totalOrders}</div>
                    <div className="flex items-center gap-1 text-sm text-gray-500 mt-1">
                      {getGrowthIcon(analytics.orderGrowth)}
                      <span className={analytics.orderGrowth > 0 ? "text-green-600" : analytics.orderGrowth < 0 ? "text-red-600" : "text-gray-500"}>
                        {Math.abs(analytics.orderGrowth).toFixed(1)}% vs last week
                      </span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600">Average Order Value</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">₵{analytics.averageOrderValue.toFixed(2)}</div>
                    <p className="text-sm text-gray-500 mt-1">Per order</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600">Total Customers</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{analytics.customerCount}</div>
                    <p className="text-sm text-gray-500 mt-1">{analytics.repeatCustomers} repeat</p>
                  </CardContent>
                </Card>
              </div>

              {/* Time-based Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-orange-600" />
                      Today
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Revenue</span>
                        <span className="font-semibold">₵{analytics.todayRevenue.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Orders</span>
                        <span className="font-semibold">{analytics.todayOrders}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <TrendingUp className="w-5 h-5 text-blue-600" />
                      This Week
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Revenue</span>
                        <span className="font-semibold">₵{analytics.weekRevenue.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Orders</span>
                        <span className="font-semibold">{analytics.weekOrders}</span>
                      </div>
                      </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BarChart3 className="w-5 h-5 text-purple-600" />
                      This Month
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Revenue</span>
                        <span className="font-semibold">₵{analytics.monthRevenue.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Orders</span>
                        <span className="font-semibold">{analytics.monthOrders}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Revenue Trend Chart */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" />
                    Revenue & Order Trend
                  </CardTitle>
                  <CardDescription>Last 7 days performance</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={analytics.dailyOrderTrend}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.4} />
                        <XAxis dataKey="date" />
                        <YAxis yAxisId="left" />
                        <YAxis yAxisId="right" orientation="right" />
                        <Tooltip formatter={(value) => 
                          typeof value === 'number' && value % 1 !== 0 ? `₵${value.toFixed(2)}` : value
                        } />
                        <Legend />
                        <Area 
                          yAxisId="right" 
                          type="monotone" 
                          dataKey="orders" 
                          name="Orders" 
                          stroke="#FF6B6B" 
                          fill="#FF6B6B" 
                          fillOpacity={0.2} 
                        />
                        <Area 
                          yAxisId="left" 
                          type="monotone" 
                          dataKey="revenue" 
                          name="Revenue (₵)" 
                          stroke="#4ECDC4" 
                          fill="#4ECDC4" 
                          fillOpacity={0.2}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Order Status Distribution & Popular Items */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Order Status Distribution */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <PieChart className="w-5 h-5" />
                      Order Status Distribution
                    </CardTitle>
                    <CardDescription>Current status of all orders</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[250px] mb-4">
                      {analytics.orderStatusPieData.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                          <RechartPieChart>
                            <Pie
                              data={analytics.orderStatusPieData}
                              cx="50%"
                              cy="50%"
                              labelLine={false}
                              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                              outerRadius={80}
                              fill="#8884d8"
                              dataKey="value"
                            >
                              {analytics.orderStatusPieData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip formatter={(value) => [value, 'Orders']} />
                          </RechartPieChart>
                        </ResponsiveContainer>
                      ) : (
                        <div className="flex items-center justify-center h-full text-gray-500">
                          No order data available
                        </div>
                      )}
                    </div>

                    <div className="space-y-3">
                      {Object.entries(analytics.ordersByStatus).map(([status, count]) => {
                        const percentage = (count / analytics.totalOrders) * 100;
                        return (
                          <div key={status} className="space-y-1">
                            <div className="flex justify-between text-sm">
                              <span className="capitalize">{status.replace(/([A-Z])/g, ' $1').trim()}</span>
                              <span className="font-medium">{count} orders</span>
                            </div>
                            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                              <div 
                                className={`${getStatusColor(status)} h-2 rounded-full transition-all duration-500`}
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>

                {/* Popular Items */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <ShoppingCart className="w-5 h-5" />
                      Top Selling Items
                    </CardTitle>
                    <CardDescription>Your most popular menu items</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {analytics.popularItems.length > 0 ? (
                      <>
                        <div className="h-[250px] mb-4">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={analytics.popularItems}>
                              <CartesianGrid strokeDasharray="3 3" opacity={0.4} />
                              <XAxis dataKey="name" />
                              <YAxis />
                              <Tooltip 
                                formatter={(value) => 
                                  typeof value === 'number' && value % 1 !== 0 ? `₵${value.toFixed(2)}` : value
                                } 
                              />
                              <Bar dataKey="count" name="Quantity Sold" fill="#FF6B6B" />
                              <Bar dataKey="revenue" name="Revenue (₵)" fill="#4ECDC4" />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>

                        <div className="space-y-3">
                          {analytics.popularItems.map((item, index) => (
                            <div key={item.name} className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-orange-100 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 font-semibold text-sm">
                                  {index + 1}
                                </div>
                                <div>
                                  <p className="font-medium">{item.name}</p>
                                  <p className="text-sm text-gray-500">{item.count} sold</p>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="font-semibold">₵{item.revenue.toFixed(2)}</p>
                                <p className="text-xs text-gray-500">revenue</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </>
                    ) : (
                      <div className="text-center py-8 text-gray-500">
                        <ShoppingCart className="w-12 h-12 mx-auto mb-2 opacity-30" />
                        <p>No sales data yet</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Peak Hours & Weekly Revenue */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Peak Hours Chart */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Clock className="w-5 h-5" />
                      Peak Order Hours
                    </CardTitle>
                    <CardDescription>When your customers order the most</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {analytics.orderHourDistribution.length > 0 ? (
                      <div className="h-[250px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={analytics.orderHourDistribution}>
                            <CartesianGrid strokeDasharray="3 3" opacity={0.4} />
                            <XAxis dataKey="label" />
                            <YAxis />
                            <Tooltip />
                            <Line 
                              type="monotone" 
                              dataKey="count" 
                              name="Orders" 
                              stroke="#98D8C8" 
                              strokeWidth={2} 
                              dot={{ r: 4 }}
                              activeDot={{ r: 6 }}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center h-[250px] text-gray-500">
                        Not enough order data
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Weekly Revenue Trend */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Activity className="w-5 h-5" />
                      Weekly Performance
                    </CardTitle>
                    <CardDescription>Revenue and orders for last 4 weeks</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {analytics.weeklyRevenueTrend.length > 0 ? (
                      <div className="h-[250px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={analytics.weeklyRevenueTrend}>
                            <CartesianGrid strokeDasharray="3 3" opacity={0.4} />
                            <XAxis dataKey="week" />
                            <YAxis />
                            <Tooltip 
                              formatter={(value) => 
                                typeof value === 'number' && value % 1 !== 0 ? `₵${value.toFixed(2)}` : value
                              } 
                            />
                            <Bar dataKey="revenue" name="Revenue (₵)" fill="#45B7D1" />
                            <Bar dataKey="orders" name="Orders" fill="#FFA07A" />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center h-[250px] text-gray-500">
                        Not enough weekly data
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Projections Card */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" />
                    Revenue Projections
                  </CardTitle>
                  <CardDescription>Based on your current performance</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="text-center p-6 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-lg">
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Daily Average</p>
                      <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                        ₵{analytics.averageDailyRevenue.toFixed(2)}
                      </p>
                      <p className="text-xs text-gray-500 mt-2">Based on historical data</p>
                    </div>
                    
                    <div className="text-center p-6 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 rounded-lg">
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Monthly Projection</p>
                      <p className="text-3xl font-bold text-green-600 dark:text-green-400">
                        ₵{analytics.projectedMonthlyRevenue.toFixed(2)}
                      </p>
                      <p className="text-xs text-gray-500 mt-2">30-day projection</p>
                    </div>
                    
                    <div className="text-center p-6 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 rounded-lg">
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Yearly Projection</p>
                      <p className="text-3xl font-bold text-purple-600 dark:text-purple-400">
                        ₵{(analytics.projectedMonthlyRevenue * 12).toFixed(2)}
                      </p>
                      <p className="text-xs text-gray-500 mt-2">Annual projection</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Quick Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-yellow-800 dark:text-yellow-200 text-sm font-medium">Pending</p>
                        <p className="text-2xl font-bold text-yellow-900 dark:text-yellow-100">{analytics.pendingOrders}</p>
                      </div>
                      <Clock className="w-8 h-8 text-yellow-600 opacity-50" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-orange-800 dark:text-orange-200 text-sm font-medium">Preparing</p>
                        <p className="text-2xl font-bold text-orange-900 dark:text-orange-100">{analytics.preparingOrders}</p>
                      </div>
                      <Package className="w-8 h-8 text-orange-600 opacity-50" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-green-800 dark:text-green-200 text-sm font-medium">Completed</p>
                        <p className="text-2xl font-bold text-green-900 dark:text-green-100">{analytics.completedOrders}</p>
                      </div>
                      <CheckCircle className="w-8 h-8 text-green-600 opacity-50" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-purple-800 dark:text-purple-200 text-sm font-medium">Repeat Rate</p>
                        <p className="text-2xl font-bold text-purple-900 dark:text-purple-100">
                          {analytics.customerCount > 0 
                            ? `${((analytics.repeatCustomers / analytics.customerCount) * 100).toFixed(0)}%`
                            : '0%'
                          }
                        </p>
                      </div>
                      <Users className="w-8 h-8 text-purple-600 opacity-50" />
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Orders Tab */}
            <TabsContent value="orders">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Orders</CardTitle>
                  <CardDescription>
                    View and manage your restaurant orders
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {!orders || orders.length === 0 ? (
                    <div className="text-center py-12">
                      <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-gray-600 mb-2">No orders yet</h3>
                      <p className="text-gray-500">
                        Orders will appear here once customers start ordering from your restaurant
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {orders.map((order, index) => (
                        <motion.div
                          key={order._id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.05 }}
                        >
                          <OrderItemCard order={order} />
                        </motion.div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Manage Restaurant Tab */}
            <TabsContent value="manage-restaurant">
              {!restaurant ? (
                <Card>
                  <CardHeader>
                    <CardTitle>Create Your Restaurant</CardTitle>
                    <CardDescription>
                      Set up your restaurant profile to start receiving orders
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ManageRestaurantForm
                      restaurant={restaurant}
                      onSave={createRestaurant}
                      isLoading={isCreateLoading}
                    />
                  </CardContent>
                </Card>
              ) : (
                <ManageRestaurantForm
                  restaurant={restaurant}
                  onSave={updateRestaurant}
                  isLoading={isUpdateLoading}
                />
              )}
            </TabsContent>
          </Tabs>
        </motion.div>
      </div>
    </div>
  );
};

export default ManageRestaurantPage;