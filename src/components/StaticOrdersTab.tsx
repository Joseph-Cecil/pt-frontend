// components/StaticOrdersTab.tsx
import { useState, useMemo, memo } from "react";
import { apiFetch } from "@/api/apiFetch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Truck, Loader2, MapPin, Calendar, User } from "lucide-react";
import { useGetAllStaticOrdersAdmin, useReassignStaticOrder } from "@/api/StaticOrderApi";
import { useGetAllHandlers } from "@/api/HandlerApi";
import { useQuery } from "react-query";
import { useAuth } from "@/auth/AuthProvider";
import { useDebounce } from "@/hooks/useDebounce";
import { m, AnimatePresence } from "framer-motion";
import StaticOrderPhotos from "@/components/StaticOrderPhotos";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";

const ITEMS_PER_PAGE = 20;

const StaticOrderCard = memo(({ 
  order, 
  deliveryPersonnel, 
  onReassign, 
  isReassigning 
}: any) => (
  <m.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, x: -100 }}
    layout
  >
    <Card className="p-4">
      <div className="space-y-3">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <p className="font-mono text-xs text-ago-muted">#{order._id.slice(-6)}</p>
            <h3 className="font-semibold text-lg">{order.staticOrder}</h3>
          </div>
          <Badge variant={order.status === 'delivered' ? 'success' : 'default'}>
            {order.status}
          </Badge>
        </div>

        {/* Info */}
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2 text-ago-muted">
            <User className="w-4 h-4" />
            <span>{order.name}</span>
          </div>
          <div className="flex items-center gap-2 text-ago-muted">
            <MapPin className="w-4 h-4" />
            <span>{order.deliveryLocation || order.location}</span>
          </div>
          <div className="flex items-center gap-2 text-ago-muted">
            <Calendar className="w-4 h-4" />
            <span className="text-xs">{new Date(order.createdAt).toLocaleDateString()}</span>
          </div>
          {order.deliveryPersonnel && (
            <div className="flex items-center gap-2 text-ago-muted">
              <Truck className="w-4 h-4" />
              <span>{order.deliveryPersonnel.name}</span>
            </div>
          )}
          {order.voiceNoteUrl && (
            <div className="pt-1">
              <p className="mb-1 text-[10px] uppercase tracking-[0.14em] text-ago-green-deep">
                Voice note
              </p>
              <audio src={order.voiceNoteUrl} controls preload="metadata" className="w-full" />
            </div>
          )}
          <StaticOrderPhotos photoUrls={order.photoUrls} className="pt-1" />
        </div>

        {/* Assignment */}
        <Select
          value={order.deliveryPersonnel?._id || ""}
          onValueChange={(value) => onReassign(order._id, value)}
          disabled={isReassigning}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Assign Personnel" />
          </SelectTrigger>
          <SelectContent>
            {deliveryPersonnel.map((person: any) => (
              <SelectItem key={person._id} value={person._id}>
                {person.name} ({person.areaName})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </Card>
  </m.div>
));
StaticOrderCard.displayName = "StaticOrderCard";

const StaticOrdersTab = memo(() => {
  const { token } = useAuth();
  const { staticOrders, isLoading: loadingStaticOrders } = useGetAllStaticOrdersAdmin();
  const { reassignStaticOrder, isLoading: reassigningStatic } = useReassignStaticOrder();
  
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  
  const debouncedSearch = useDebounce(searchTerm, 300);

  // Fetch delivery personnel
  const { data: deliveryPersonnelList = [] } = useQuery(["deliveryPersonnelList"], async () => {
    const res = await apiFetch("/api/delivery/personnel");
    if (!res.ok) throw new Error("Failed to fetch delivery personnel");
    return res.json();
  });

  // Filtered and paginated orders
  const { filteredOrders, totalPages, stats } = useMemo(() => {
    let filtered = staticOrders || [];

    if (debouncedSearch) {
      const search = debouncedSearch.toLowerCase();
      filtered = filtered.filter((order: any) =>
        order.staticOrder?.toLowerCase().includes(search) ||
        order.name?.toLowerCase().includes(search) ||
        order.location?.toLowerCase().includes(search) ||
        order._id.includes(search)
      );
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((order: any) => order.status === statusFilter);
    }

    const total = Math.ceil(filtered.length / ITEMS_PER_PAGE);
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    const paginated = filtered.slice(start, start + ITEMS_PER_PAGE);

    // Calculate stats
    const stats = {
      total: staticOrders?.length || 0,
      delivered: staticOrders?.filter((o: any) => o.status === 'delivered').length || 0,
      pending: staticOrders?.filter((o: any) => o.status === 'pending').length || 0,
      assigned: staticOrders?.filter((o: any) => o.deliveryPersonnel).length || 0,
    };

    return { filteredOrders: paginated, totalPages: total, stats };
  }, [staticOrders, debouncedSearch, statusFilter, currentPage]);

  const handleReassign = async (orderId: string, personnelId: string) => {
    if (!personnelId) return;
    await reassignStaticOrder({
      orderId,
      deliveryPersonnelId: personnelId
    });
  };

  if (loadingStaticOrders) {
    return (
      <div className="flex justify-center py-12">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-ago-green-deep mx-auto mb-2" />
          <p className="text-sm text-ago-muted">Loading static orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="border border-ago-line bg-white p-4">
          <p className="text-xs uppercase text-ago-ink/50 mb-1">Total Orders</p>
          <p className="font-heading text-2xl font-semibold tabular-nums text-ago-ink">{stats.total}</p>
        </div>
        <div className="border border-ago-line bg-white p-4">
          <p className="text-xs uppercase text-ago-ink/50 mb-1">Delivered</p>
          <p className="font-heading text-2xl font-semibold tabular-nums text-ago-ink">{stats.delivered}</p>
        </div>
        <div className="border border-ago-line bg-white p-4">
          <p className="text-xs uppercase text-ago-ink/50 mb-1">Pending</p>
          <p className="font-heading text-2xl font-semibold tabular-nums text-ago-ink">{stats.pending}</p>
        </div>
        <div className="border border-ago-line bg-white p-4">
          <p className="text-xs uppercase text-ago-ink/50 mb-1">Assigned</p>
          <p className="font-heading text-2xl font-semibold tabular-nums text-ago-ink">{stats.assigned}</p>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-ago-muted w-4 h-4" />
              <Input
                placeholder="Search static orders..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={(val) => {
              setStatusFilter(val);
              setCurrentPage(1);
            }}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="assigned">Assigned</SelectItem>
                <SelectItem value="delivered">Delivered</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Orders Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <AnimatePresence mode="popLayout">
          {filteredOrders.length > 0 ? (
            filteredOrders.map((order: any) => (
              <StaticOrderCard
                key={order._id}
                order={order}
                deliveryPersonnel={deliveryPersonnelList}
                onReassign={handleReassign}
                isReassigning={reassigningStatic}
              />
            ))
          ) : (
            <m.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="col-span-full"
            >
              <Card className="p-12">
                <div className="text-center">
                  <Truck className="w-12 h-12 text-ago-muted mx-auto mb-3" />
                  <p className="text-ago-muted">No static orders found</p>
                  {(searchTerm || statusFilter !== 'all') && (
                    <Button
                      variant="outline"
                      className="mt-4"
                      onClick={() => {
                        setSearchTerm('');
                        setStatusFilter('all');
                        setCurrentPage(1);
                      }}
                    >
                      Clear Filters
                    </Button>
                  )}
                </div>
              </Card>
            </m.div>
          )}
        </AnimatePresence>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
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
    </div>
  );
});

StaticOrdersTab.displayName = "StaticOrdersTab";
export default StaticOrdersTab;