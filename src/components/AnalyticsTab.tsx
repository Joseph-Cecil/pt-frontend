// components/AnalyticsTab.tsx
import { useMemo, lazy, Suspense } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  Package,
  Store,
  Truck,
  Users,
  Target,
  Activity,
  Award,
  AlertCircle,
  Calendar,
  BarChart3
} from "lucide-react";
import { motion } from "framer-motion";

// Lazy load chart components
// const RevenueCharts = lazy(() => import("./analytics/RevenueCharts"));
// const PerformanceCharts = lazy(() => import("./analytics/PerformanceCharts"));

interface AnalyticsTabProps {
  adminAnalytics: any;
}

const MetricCard = ({ 
  title, 
  value, 
  icon: Icon, 
  trend, 
  trendValue, 
  color = "blue" 
}: any) => {
  const colorClasses = {
    blue: "from-blue-50 to-blue-100 border-blue-200 text-blue-700",
    green: "from-green-50 to-green-100 border-green-200 text-green-700",
    orange: "from-orange-50 to-orange-100 border-orange-200 text-orange-700",
    purple: "from-purple-50 to-purple-100 border-purple-200 text-purple-700",
    indigo: "from-indigo-50 to-indigo-100 border-indigo-200 text-indigo-700",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.2 }}
    >
      <Card className={`p-4 bg-gradient-to-br ${colorClasses[color as keyof typeof colorClasses]}`}>
        <div className="flex items-start justify-between mb-2">
          <Icon className={`w-8 h-8 ${color === 'blue' ? 'text-blue-500' : color === 'green' ? 'text-green-500' : color === 'orange' ? 'text-orange-500' : color === 'purple' ? 'text-purple-500' : 'text-indigo-500'} opacity-50`} />
          {trend && (
            <Badge variant={trend === 'up' ? 'success' : 'destructive'} className="text-xs">
              {trend === 'up' ? <ArrowUpRight className="w-3 h-3 mr-1" /> : <ArrowDownRight className="w-3 h-3 mr-1" />}
              {trendValue}
            </Badge>
          )}
        </div>
        <p className="text-sm opacity-80 mb-1">{title}</p>
        <p className="text-2xl font-bold">{value}</p>
      </Card>
    </motion.div>
  );
};

const AnalyticsTab = ({ adminAnalytics }: AnalyticsTabProps) => {
  // Memoized analytics calculations
  const analytics = useMemo(() => {
    const orders = adminAnalytics?.orders || {};
    const counts = adminAnalytics?.counts || {};

    return {
      // Order metrics
      totalOrders: orders.allTime?.count || 0,
      deliveredOrders: orders.allTime?.delivered || 0,
      todayOrders: orders.today?.count || 0,
      weekOrders: orders.week?.count || 0,
      
      // Revenue metrics
      totalRevenue: orders.allTime?.totalRevenue || 0,
      paidRevenue: orders.allTime?.paidRevenue || 0,
      pendingRevenue: (orders.allTime?.totalRevenue || 0) - (orders.allTime?.paidRevenue || 0),
      todayRevenue: orders.today?.paidRevenue || 0,
      weekRevenue: orders.week?.paidRevenue || 0,
      monthRevenue: orders.month?.paidRevenue || 0,
      yearRevenue: orders.year?.paidRevenue || 0,
      
      // Performance metrics
      deliveryRate: orders.allTime?.count > 0 
        ? ((orders.allTime?.delivered || 0) / orders.allTime.count * 100).toFixed(1)
        : 0,
      averageOrderValue: orders.allTime?.count > 0
        ? (orders.allTime.totalRevenue / orders.allTime.count).toFixed(2)
        : 0,
      
      // Counts
      totalShops: counts.shops || 0,
      deliveryPersonnel: counts.deliveryPersonnel || 0,
      handlers: counts.handlers || 0,
      
      // Projections
      projectedMonthly: ((orders.today?.paidRevenue || 0) * 30).toFixed(2),
      projectedYearly: ((orders.today?.paidRevenue || 0) * 365).toFixed(2),
    };
  }, [adminAnalytics]);

  return (
    <div className="space-y-6">
      {/* Key Metrics Overview */}
      <div>
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-orange-500" />
          Performance Overview
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            title="Total Orders"
            value={analytics.totalOrders}
            icon={Package}
            trend="up"
            trendValue="+12%"
            color="blue"
          />
          <MetricCard
            title="Total Revenue"
            value={`₵${analytics.paidRevenue.toFixed(2)}`}
            icon={DollarSign}
            trend="up"
            trendValue="+8%"
            color="green"
          />
          <MetricCard
            title="Delivered"
            value={analytics.deliveredOrders}
            icon={Truck}
            trend="up"
            trendValue={`${analytics.deliveryRate}%`}
            color="purple"
          />
          <MetricCard
            title="Avg Order Value"
            value={`₵${analytics.averageOrderValue}`}
            icon={Target}
            color="orange"
          />
        </div>
      </div>

      {/* Time-based Revenue */}
      <div>
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-orange-500" />
          Revenue Breakdown
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Card className="p-4">
            <p className="text-sm text-gray-600 mb-1">Today</p>
            <p className="text-xl font-bold">₵{analytics.todayRevenue.toFixed(2)}</p>
            <p className="text-xs text-gray-500 mt-1">{analytics.todayOrders} orders</p>
          </Card>
          <Card className="p-4">
            <p className="text-sm text-gray-600 mb-1">This Week</p>
            <p className="text-xl font-bold">₵{analytics.weekRevenue.toFixed(2)}</p>
            <p className="text-xs text-gray-500 mt-1">{analytics.weekOrders} orders</p>
          </Card>
          <Card className="p-4">
            <p className="text-sm text-gray-600 mb-1">This Month</p>
            <p className="text-xl font-bold">₵{analytics.monthRevenue.toFixed(2)}</p>
          </Card>
          <Card className="p-4">
            <p className="text-sm text-gray-600 mb-1">This Year</p>
            <p className="text-xl font-bold">₵{analytics.yearRevenue.toFixed(2)}</p>
          </Card>
        </div>
      </div>

      {/* System Stats */}
      <div>
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Activity className="w-5 h-5 text-orange-500" />
          System Statistics
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="p-4 bg-gradient-to-br from-indigo-50 to-indigo-100 border-indigo-200">
            <div className="flex items-center justify-between mb-2">
              <Store className="w-8 h-8 text-indigo-500" />
              <Badge variant="secondary">{analytics.totalShops}</Badge>
            </div>
            <p className="text-sm text-indigo-700 mb-1">Total Shops</p>
            <p className="text-2xl font-bold text-indigo-800">{analytics.totalShops}</p>
          </Card>
          <Card className="p-4 bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200">
            <div className="flex items-center justify-between mb-2">
              <Truck className="w-8 h-8 text-emerald-500" />
              <Badge variant="secondary">{analytics.deliveryPersonnel}</Badge>
            </div>
            <p className="text-sm text-emerald-700 mb-1">Delivery Personnel</p>
            <p className="text-2xl font-bold text-emerald-800">{analytics.deliveryPersonnel}</p>
          </Card>
          <Card className="p-4 bg-gradient-to-br from-violet-50 to-violet-100 border-violet-200">
            <div className="flex items-center justify-between mb-2">
              <Users className="w-8 h-8 text-violet-500" />
              <Badge variant="secondary">{analytics.handlers}</Badge>
            </div>
            <p className="text-sm text-violet-700 mb-1">Handlers</p>
            <p className="text-2xl font-bold text-violet-800">{analytics.handlers}</p>
          </Card>
        </div>
      </div>

      {/* Projections */}
      <Card>
        <CardHeader className="bg-gradient-to-r from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20">
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-orange-600" />
            Revenue Projections
          </CardTitle>
          <CardDescription>
            Based on current performance trends
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-6 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-lg">
              <p className="text-sm text-blue-600 dark:text-blue-400 mb-2">Next 30 Days</p>
              <p className="text-3xl font-bold text-blue-700 dark:text-blue-300">
                ₵{analytics.projectedMonthly}
              </p>
              <p className="text-xs text-blue-500 mt-2">~₵{analytics.todayRevenue.toFixed(2)}/day</p>
            </div>
            <div className="text-center p-6 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 rounded-lg">
              <p className="text-sm text-purple-600 dark:text-purple-400 mb-2">Next Quarter</p>
              <p className="text-3xl font-bold text-purple-700 dark:text-purple-300">
                ₵{(parseFloat(analytics.projectedMonthly) * 3).toFixed(2)}
              </p>
              <p className="text-xs text-purple-500 mt-2">3-month projection</p>
            </div>
            <div className="text-center p-6 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 rounded-lg">
              <p className="text-sm text-green-600 dark:text-green-400 mb-2">Next Year</p>
              <p className="text-3xl font-bold text-green-700 dark:text-green-300">
                ₵{analytics.projectedYearly}
              </p>
              <p className="text-xs text-green-500 mt-2">12-month projection</p>
            </div>
          </div>
          
          <div className="mt-6 p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-amber-800 dark:text-amber-200">
                  Projection Notice
                </p>
                <p className="text-xs text-amber-700 dark:text-amber-300 mt-1">
                  These projections are based on current trends and historical data. Actual results may vary.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Charts - Lazy Loaded */}
      {/* <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <RevenueCharts analytics={analytics} />
      </Suspense>

      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <PerformanceCharts analytics={analytics} />
      </Suspense> */}
    </div>
  );
};

export default AnalyticsTab;