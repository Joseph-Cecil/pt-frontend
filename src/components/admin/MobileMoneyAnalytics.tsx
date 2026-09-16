import { useMemo } from "react";
import { useGetAllMobileMoneyRequests } from "@/api/AdminApi";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BarChart3, ChevronRight } from "lucide-react";
import { ChartSkeleton } from "@/components/loading";

const MobileMoneyAnalytics = () => {
  const { data: list = [], isLoading } = useGetAllMobileMoneyRequests();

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

  if (isLoading) {
    return <ChartSkeleton type="bar" height={400} />;
  }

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
                  case 'Telecel':
                  case 'Vodafone': return 'bg-red-500';
                  case 'AT':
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
        <Card className="border border-divider bg-ink text-paper">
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

export default MobileMoneyAnalytics;
