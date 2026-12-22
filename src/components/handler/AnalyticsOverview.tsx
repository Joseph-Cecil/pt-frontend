import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  DollarSign, 
  TrendingUp, 
  Users, 
  Package,
  BarChart3
} from "lucide-react";
import { useGetHandlerAnalytics, useMyHandlerPay } from "@/api/HandlerApi";
import { useState } from "react";
import { DataTableSkeleton } from "@/components/loading";

const dashboardCard =
  "rounded-[4px] border border-ago-line bg-white";

const AnalyticsOverview = () => {
  const [selectedPeriod, setSelectedPeriod] = useState("week");
  const { data: analytics, isLoading: isLoadingAnalytics } = useGetHandlerAnalytics(selectedPeriod);
  const { data: payData } = useMyHandlerPay();
  const payRows = payData?.payouts || [];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-GH', {
      style: 'currency',
      currency: 'GHS'
    }).format(amount);
  };

  if (isLoadingAnalytics) {
    return <DataTableSkeleton columns={4} rows={1} />;
  }

  return (
    <div className="space-y-6">
      {/* Period Selector */}
      <Card className={dashboardCard}>
        <CardHeader>
          <CardTitle className="flex items-center text-ago-ink">
            <BarChart3 className="w-5 h-5 mr-2 text-ago-green-deep" />
            Analytics
          </CardTitle>
          <p className="text-sm text-ago-muted">
            Select a time period to view detailed analytics
          </p>
        </CardHeader>
        <CardContent>
          <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
            <SelectTrigger className="w-48 border-ago-line">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="week">This Week</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
              <SelectItem value="year">This Year</SelectItem>
              <SelectItem value="all">All Time</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Analytics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className={dashboardCard}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-ago-ink/60">Total Sales</CardTitle>
            <DollarSign className="h-4 w-4 text-ago-ink/50" />
          </CardHeader>
          <CardContent>
            <div className="font-heading text-2xl font-semibold tabular-nums text-ago-ink">
              {formatCurrency(analytics?.totalSales || 0)}
            </div>
            <p className="text-xs text-ago-ink/50">
              {selectedPeriod} period
            </p>
          </CardContent>
        </Card>
        
        <Card className={dashboardCard}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-ago-ink/60">Platform Share</CardTitle>
            <TrendingUp className="h-4 w-4 text-ago-ink/50" />
          </CardHeader>
          <CardContent>
            <div className="font-heading text-2xl font-semibold tabular-nums text-ago-ink">
              {formatCurrency(analytics?.handlerEarnings || 0)}
            </div>
            <p className="text-xs text-ago-ink/50">
              Ago&apos;s residual share — not handler pay
            </p>
          </CardContent>
        </Card>
        
        <Card className={dashboardCard}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-ago-ink/60">Delivery Personnel</CardTitle>
            <Users className="h-4 w-4 text-ago-ink/50" />
          </CardHeader>
          <CardContent>
            <div className="font-heading text-2xl font-semibold tabular-nums text-ago-ink">
              {analytics?.personnelPerformance?.length || 0}
            </div>
            <p className="text-xs text-ago-ink/50">
              Active team members
            </p>
          </CardContent>
        </Card>
        
        <Card className={dashboardCard}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-ago-ink/60">Total Orders</CardTitle>
            <Package className="h-4 w-4 text-ago-ink/50" />
          </CardHeader>
          <CardContent>
            <div className="font-heading text-2xl font-semibold tabular-nums text-ago-ink">
              {analytics?.totalOrders || 0}
            </div>
            <p className="text-xs text-ago-ink/50">
              {analytics?.totalStaticOrders || 0} static orders
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className={dashboardCard}>
        <CardHeader>
          <CardTitle className="text-ago-ink">My weekly pay</CardTitle>
          <p className="text-sm text-ago-muted">
            Your share of Ago&apos;s platform share from your team&apos;s jobs, Mon–Sun.
          </p>
        </CardHeader>
        <CardContent>
          {payRows.length === 0 ? (
            <p className="text-sm text-ago-ink/50">No pay weeks yet.</p>
          ) : (
            <ul className="divide-y divide-ago-line">
              {payRows.map((row) => (
                <li key={row._id} className="flex items-start justify-between gap-3 py-3">
                  <div>
                    <p className="font-heading font-semibold">
                      {new Date(row.weekStart).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                      {" – "}
                      {new Date(row.weekEnd).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                    <p className="mt-0.5 text-xs text-ago-ink/50">
                      {row.jobsCount} jobs · {formatCurrency(row.teamPlatformShareGhs)} team platform share ·{" "}
                      {Math.round(row.sharePct * 100)}%
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-heading text-lg font-semibold tabular-nums text-ago-ink">
                      {formatCurrency(row.amountDue)}
                    </p>
                    <p
                      className={
                        row.isPaid
                          ? "text-xs uppercase tracking-wide text-ago-green-deep"
                          : "text-xs uppercase tracking-wide text-ago-sun-deep"
                      }
                    >
                      {row.isPaid ? "Paid" : "Unpaid"}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AnalyticsOverview;
