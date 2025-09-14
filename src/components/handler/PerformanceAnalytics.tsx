import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BarChart3 } from "lucide-react";
import { useGetHandlerAnalytics } from "@/api/HandlerApi";
import { useState } from "react";
import { DataTableSkeleton } from "@/components/loading";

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
    <Card>
      <CardHeader>
        <CardTitle>Performance Analytics</CardTitle>
        <CardDescription>
          Detailed performance metrics for your delivery personnel
        </CardDescription>
      </CardHeader>
      <CardContent>
        {analytics?.personnelPerformance && analytics.personnelPerformance.length > 0 ? (
          <div className="space-y-4">
            {analytics.personnelPerformance.map((person) => (
              <Card key={person._id} className="p-4">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-semibold text-lg">{person.name}</h3>
                    <p className="text-sm text-gray-600">{person.email}</p>
                  </div>
                  <Badge variant="outline">{person.areaName}</Badge>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">{person.ordersCount}</div>
                    <div className="text-sm text-gray-600">Orders</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">{person.staticOrdersCount}</div>
                    <div className="text-sm text-gray-600">Static Orders</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600">{person.mobileMoneyRequestsCount}</div>
                    <div className="text-sm text-gray-600">Mobile Money</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-orange-600">{formatCurrency(person.earnings)}</div>
                    <div className="text-sm text-gray-600">Earnings</div>
                  </div>
                </div>
                
                <div className="mt-4 pt-4 border-t">
                  <div className="flex justify-between text-sm">
                    <span>Total Sales:</span>
                    <span className="font-semibold">{formatCurrency(person.totalSales)}</span>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No performance data</h3>
            <p className="text-gray-600">Analytics will appear once your delivery personnel start completing orders.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PerformanceAnalytics;
