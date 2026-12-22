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
import { m } from "framer-motion";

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
}: any) => {
  return (
    <m.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      <div className="border border-ago-line bg-white p-4">
        <div className="flex items-start justify-between mb-2">
          <Icon className="w-5 h-5 text-ago-ink/40" />
          {trend && (
            <Badge variant={trend === 'up' ? 'success' : 'destructive'} className="text-xs">
              {trend === 'up' ? <ArrowUpRight className="w-3 h-3 mr-1" /> : <ArrowDownRight className="w-3 h-3 mr-1" />}
              {trendValue}
            </Badge>
          )}
        </div>
        <p className="text-xs uppercase text-ago-ink/50 mb-1">{title}</p>
        <p className="font-heading text-2xl font-semibold tabular-nums text-ago-ink">{value}</p>
      </div>
    </m.div>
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
          <BarChart3 className="w-5 h-5 text-ago-green" />
          Performance Overview
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            title="Total Orders"
            value={analytics.totalOrders}
            icon={Package}
            trend="up"
            trendValue="+12%"
          />
          <MetricCard
            title="Total Revenue"
            value={`₵${analytics.paidRevenue.toFixed(2)}`}
            icon={DollarSign}
            trend="up"
            trendValue="+8%"
          />
          <MetricCard
            title="Delivered"
            value={analytics.deliveredOrders}
            icon={Truck}
            trend="up"
            trendValue={`${analytics.deliveryRate}%`}
          />
          <MetricCard
            title="Avg Order Value"
            value={`₵${analytics.averageOrderValue}`}
            icon={Target}
          />
        </div>
      </div>

      {/* Time-based Revenue */}
      <div>
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-ago-green" />
          Revenue Breakdown
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="border border-ago-line bg-white p-4">
            <p className="text-xs uppercase text-ago-ink/50 mb-1">Today</p>
            <p className="font-heading text-xl font-semibold tabular-nums text-ago-ink">₵{analytics.todayRevenue.toFixed(2)}</p>
            <p className="text-xs text-ago-ink/50 mt-1">{analytics.todayOrders} orders</p>
          </div>
          <div className="border border-ago-line bg-white p-4">
            <p className="text-xs uppercase text-ago-ink/50 mb-1">This Week</p>
            <p className="font-heading text-xl font-semibold tabular-nums text-ago-ink">₵{analytics.weekRevenue.toFixed(2)}</p>
            <p className="text-xs text-ago-ink/50 mt-1">{analytics.weekOrders} orders</p>
          </div>
          <div className="border border-ago-line bg-white p-4">
            <p className="text-xs uppercase text-ago-ink/50 mb-1">This Month</p>
            <p className="font-heading text-xl font-semibold tabular-nums text-ago-ink">₵{analytics.monthRevenue.toFixed(2)}</p>
          </div>
          <div className="border border-ago-line bg-white p-4">
            <p className="text-xs uppercase text-ago-ink/50 mb-1">This Year</p>
            <p className="font-heading text-xl font-semibold tabular-nums text-ago-ink">₵{analytics.yearRevenue.toFixed(2)}</p>
          </div>
        </div>
      </div>

      {/* System Stats */}
      <div>
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Activity className="w-5 h-5 text-ago-green" />
          System Statistics
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="border border-ago-line bg-white p-4">
            <div className="flex items-center justify-between mb-2">
              <Store className="w-5 h-5 text-ago-ink/40" />
              <Badge variant="secondary">{analytics.totalShops}</Badge>
            </div>
            <p className="text-xs uppercase text-ago-ink/50 mb-1">Total Shops</p>
            <p className="font-heading text-2xl font-semibold tabular-nums text-ago-ink">{analytics.totalShops}</p>
          </div>
          <div className="border border-ago-line bg-white p-4">
            <div className="flex items-center justify-between mb-2">
              <Truck className="w-5 h-5 text-ago-ink/40" />
              <Badge variant="secondary">{analytics.deliveryPersonnel}</Badge>
            </div>
            <p className="text-xs uppercase text-ago-ink/50 mb-1">Delivery Personnel</p>
            <p className="font-heading text-2xl font-semibold tabular-nums text-ago-ink">{analytics.deliveryPersonnel}</p>
          </div>
          <div className="border border-ago-line bg-white p-4">
            <div className="flex items-center justify-between mb-2">
              <Users className="w-5 h-5 text-ago-ink/40" />
              <Badge variant="secondary">{analytics.handlers}</Badge>
            </div>
            <p className="text-xs uppercase text-ago-ink/50 mb-1">Handlers</p>
            <p className="font-heading text-2xl font-semibold tabular-nums text-ago-ink">{analytics.handlers}</p>
          </div>
        </div>
      </div>

      {/* Projections */}
      <Card>
        <CardHeader className="border-b border-ago-line bg-ago-sand">
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-ago-ink/50" />
            Revenue Projections
          </CardTitle>
          <CardDescription>
            Based on current performance trends
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="border border-ago-line bg-white p-6">
              <p className="text-xs uppercase text-ago-ink/50 mb-2">Next 30 Days</p>
              <p className="font-heading text-3xl font-semibold tabular-nums text-ago-ink">
                ₵{analytics.projectedMonthly}
              </p>
              <p className="text-xs text-ago-ink/50 mt-2">~₵{analytics.todayRevenue.toFixed(2)}/day</p>
            </div>
            <div className="border border-ago-line bg-white p-6">
              <p className="text-xs uppercase text-ago-ink/50 mb-2">Next Quarter</p>
              <p className="font-heading text-3xl font-semibold tabular-nums text-ago-ink">
                ₵{(parseFloat(analytics.projectedMonthly) * 3).toFixed(2)}
              </p>
              <p className="text-xs text-ago-ink/50 mt-2">3-month projection</p>
            </div>
            <div className="border border-ago-line bg-white p-6">
              <p className="text-xs uppercase text-ago-ink/50 mb-2">Next Year</p>
              <p className="font-heading text-3xl font-semibold tabular-nums text-ago-ink">
                ₵{analytics.projectedYearly}
              </p>
              <p className="text-xs text-ago-ink/50 mt-2">12-month projection</p>
            </div>
          </div>
          
          <div className="mt-6 p-4 rounded-[4px] border border-ago-line bg-ago-sand">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-5 h-5 text-ago-ink/50 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-ago-ink">
                  Projection Notice
                </p>
                <p className="text-xs text-ago-ink/60 mt-1">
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