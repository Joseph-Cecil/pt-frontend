// components/OrdersTab.tsx
import { useState, useMemo, memo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getOrderGrandTotal } from "@/utils/orderTotals";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Package } from "lucide-react";
import { useGetAllOrders, useAdminUpdateOrderStatus } from "@/api/AdminApi";
import { useDebounce } from "@/hooks/useDebounce";
import { Pagination } from "@/components/ui/pagination";

const ITEMS_PER_PAGE = 20;

const OrdersTab = memo(() => {
  const { orders, isLoading } = useGetAllOrders();
  const { updateOrderStatus } = useAdminUpdateOrderStatus();
  
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  
  // Debounce search to reduce re-renders
  const debouncedSearch = useDebounce(searchTerm, 300);

  // Memoized filtered and paginated orders
  const { filteredOrders, totalPages } = useMemo(() => {
    let filtered = orders || [];

    if (debouncedSearch) {
      const search = debouncedSearch.toLowerCase();
      filtered = filtered.filter((order: any) =>
        order.restaurant?.restaurantName?.toLowerCase().includes(search) ||
        order.user?.name?.toLowerCase().includes(search) ||
        order.user?.email?.toLowerCase().includes(search) ||
        order._id.includes(search)
      );
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((order: any) => order.status === statusFilter);
    }

    const total = Math.ceil(filtered.length / ITEMS_PER_PAGE);
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    const paginated = filtered.slice(start, start + ITEMS_PER_PAGE);

    return { filteredOrders: paginated, totalPages: total };
  }, [orders, debouncedSearch, statusFilter, currentPage]);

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

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-ago-green"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-ago-muted w-4 h-4" />
              <Input
                placeholder="Search orders..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1); // Reset to first page on search
                }}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={(val) => {
              setStatusFilter(val);
              setCurrentPage(1); // Reset to first page on filter
            }}>
              <SelectTrigger className="w-full md:w-[200px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="placed">Placed</SelectItem>
                <SelectItem value="received">Received</SelectItem>
                <SelectItem value="preparing">Preparing</SelectItem>
                <SelectItem value="readyForPickup">Ready</SelectItem>
                <SelectItem value="outForDelivery">Delivering</SelectItem>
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
          <CardTitle>Orders ({orders?.length || 0})</CardTitle>
        </CardHeader>
        <CardContent>
          {/* Mobile Card View */}
          <div className="block md:hidden space-y-3">
            {filteredOrders.map((order: any) => (
              <Card key={order._id} className="p-4">
                <div className="space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-mono text-xs text-ago-muted">#{order._id.slice(-6)}</p>
                      <p className="font-semibold">{order.restaurant?.restaurantName}</p>
                    </div>
                    <Badge variant={getStatusColor(order.status) as any}>
                      {order.status}
                    </Badge>
                  </div>
                  <div className="text-sm">
                    <p className="text-ago-muted">{order.user?.name}</p>
                    <p className="font-bold text-lg tabular-nums">₵{getOrderGrandTotal(order).toFixed(2)}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 font-medium text-ago-ink">ID</th>
                  <th className="text-left py-3 px-4 font-medium text-ago-ink">Restaurant</th>
                  <th className="text-left py-3 px-4 font-medium text-ago-ink">Customer</th>
                  <th className="text-left py-3 px-4 font-medium text-ago-ink">Status</th>
                  <th className="text-left py-3 px-4 font-medium text-ago-ink">Amount</th>
                  <th className="text-left py-3 px-4 font-medium text-ago-ink">Date</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.length > 0 ? (
                  filteredOrders.map((order: any) => (
                    <tr key={order._id} className="border-b hover:bg-ago-sand">
                      <td className="py-3 px-4 font-mono text-sm">#{order._id.slice(-6)}</td>
                      <td className="py-3 px-4">{order.restaurant?.restaurantName}</td>
                      <td className="py-3 px-4">{order.user?.name}</td>
                      <td className="py-3 px-4">
                        <Select
                          value={order.status}
                          onValueChange={(value) => updateOrderStatus({ 
                            orderId: order._id, 
                            status: value 
                          })}
                        >
                          <SelectTrigger className="w-[140px] h-8">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="placed">Placed</SelectItem>
                            <SelectItem value="received">Received</SelectItem>
                            <SelectItem value="preparing">Preparing</SelectItem>
                            <SelectItem value="readyForPickup">Ready</SelectItem>
                            <SelectItem value="outForDelivery">Delivering</SelectItem>
                            <SelectItem value="delivered">Delivered</SelectItem>
                            <SelectItem value="paid">Paid</SelectItem>
                          </SelectContent>
                        </Select>
                      </td>
                      <td className="py-3 px-4 font-semibold tabular-nums">₵{getOrderGrandTotal(order).toFixed(2)}</td>
                      <td className="py-3 px-4 text-sm text-ago-muted">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-ago-muted">
                      <Package className="w-12 h-12 text-ago-muted mx-auto mb-3" />
                      <p>No orders found</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center mt-4 gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
              >
                Previous
              </Button>
              <span className="flex items-center px-4 text-sm">
                Page {currentPage} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
              >
                Next
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
});

OrdersTab.displayName = "OrdersTab";
export default OrdersTab;