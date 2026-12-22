import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BarChart3 } from "lucide-react";
import { useGetHandlerAnalytics } from "@/api/HandlerApi";
import { useState } from "react";
import { DataTableSkeleton } from "@/components/loading";

const dashboardCard =
  "rounded-[4px] border border-ago-line bg-white";

const PerformanceAnalytics = () => {
  const [selectedPeriod, setSelectedPeriod] = useState("week");
  const { data: analytics, isLoading: isLoadingAnalytics } = useGetHandlerAnalytics(selectedPeriod);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-GH', {
      style: 'currency',
      currency: 'GHS'
    }).format(amount);
  };

  if (isLoadingAnalytics) {
    return <DataTableSkeleton columns={4} rows={3} />;
  }

  return (
    <Card className={dashboardCard}>
      <CardHeader>
        <CardTitle className="text-ago-ink">Performance analytics</CardTitle>
        <CardDescription className="text-ago-muted">
          Detailed performance metrics for your delivery personnel
        </CardDescription>
      </CardHeader>
      <CardContent>
        {analytics?.personnelPerformance && analytics.personnelPerformance.length > 0 ? (
          <div className="space-y-4">
            {analytics.personnelPerformance.map((person) => (
              <Card key={person._id} className="p-4 rounded-[4px] border border-ago-line bg-ago-sand">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-semibold text-lg text-ago-ink">{person.name}</h3>
                    <p className="text-sm text-ago-muted">{person.email}</p>
                  </div>
                  <Badge variant="outline" className="border-ago-line">{person.areaName}</Badge>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <div className="text-xs uppercase text-ago-ink/50">Orders</div>
                    <div className="mt-1 font-heading text-2xl font-semibold tabular-nums text-ago-ink">{person.ordersCount}</div>
                  </div>
                  <div>
                    <div className="text-xs uppercase text-ago-ink/50">Static Orders</div>
                    <div className="mt-1 font-heading text-2xl font-semibold tabular-nums text-ago-ink">{person.staticOrdersCount}</div>
                  </div>
                  <div>
                    <div className="text-xs uppercase text-ago-ink/50">Mobile Money</div>
                    <div className="mt-1 font-heading text-2xl font-semibold tabular-nums text-ago-ink">{person.mobileMoneyRequestsCount}</div>
                  </div>
                  <div>
                    <div className="text-xs uppercase text-ago-ink/50">Earnings</div>
                    <div className="mt-1 font-heading text-2xl font-semibold tabular-nums text-ago-ink">{formatCurrency(person.earnings)}</div>
                  </div>
                </div>
                
                <div className="mt-4 pt-4 border-t border-ago-line">
                  <div className="flex justify-between text-sm text-ago-ink">
                    <span>Total Sales:</span>
                    <span className="font-semibold tabular-nums">{formatCurrency(person.totalSales)}</span>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 rounded-[4px] border border-dashed border-ago-line bg-ago-sand">
            <BarChart3 className="w-12 h-12 text-ago-muted mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-ago-ink mb-2">No performance data</h3>
            <p className="text-ago-muted text-pretty max-w-md mx-auto">Analytics will appear once your delivery personnel start completing orders.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PerformanceAnalytics;
