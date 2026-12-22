// components/MobileMoneyAdminTable.tsx
import { useState, useMemo, memo } from "react";
import { useAuth } from "@/auth/AuthProvider";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Filter, RefreshCw, Loader2 } from "lucide-react";
import { useGetAllMobileMoneyRequests } from "@/api/AdminApi";
import { useDebounce } from "@/hooks/useDebounce";
import { useRef } from 'react';

const ITEMS_PER_PAGE = 25;

const MobileMoneyAdminTable = memo(() => {
  const { data: list = [], isLoading, refetch } = useGetAllMobileMoneyRequests();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  
  const debouncedSearch = useDebounce(searchTerm, 300);

  // Filtered and paginated data
  const { filteredList, totalPages, stats } = useMemo(() => {
    let filtered = list.filter((request: any) => {
      const matchesSearch = 
        request.user?.name?.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        request.phoneNumber?.includes(debouncedSearch) ||
        request._id.includes(debouncedSearch);
      
      const matchesFilter = filterStatus === "all" || request.status === filterStatus;
      
      return matchesSearch && matchesFilter;
    });

    const total = Math.ceil(filtered.length / ITEMS_PER_PAGE);
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    const paginated = filtered.slice(start, start + ITEMS_PER_PAGE);

    // Calculate stats
    const stats = {
      total: list.length,
      pending: list.filter((r: any) => r.status === 'pending').length,
      completed: list.filter((r: any) => r.status === 'completed').length,
      totalAmount: list.reduce((sum: number, r: any) => sum + r.amount, 0),
    };

    return { filteredList: paginated, totalPages: total, stats };
  }, [list, debouncedSearch, filterStatus, currentPage]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-ago-green" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Stats Cards - Horizontal Scroll */}
      <div className="overflow-x-auto -mx-4 px-4 pb-2">
        <div className="flex gap-3 min-w-max">
          <div className="border border-ago-line bg-white p-4 min-w-[140px]">
            <p className="text-xs uppercase text-ago-ink/50">Total</p>
            <p className="mt-1 font-heading text-2xl font-semibold tabular-nums text-ago-ink">{stats.total}</p>
          </div>
          <div className="border border-ago-line bg-white p-4 min-w-[140px]">
            <p className="text-xs uppercase text-ago-ink/50">Pending</p>
            <p className="mt-1 font-heading text-2xl font-semibold tabular-nums text-ago-ink">{stats.pending}</p>
          </div>
          <div className="border border-ago-line bg-white p-4 min-w-[140px]">
            <p className="text-xs uppercase text-ago-ink/50">Completed</p>
            <p className="mt-1 font-heading text-2xl font-semibold tabular-nums text-ago-ink">{stats.completed}</p>
          </div>
          <div className="border border-ago-line bg-white p-4 min-w-[160px]">
            <p className="text-xs uppercase text-ago-ink/50">Amount</p>
            <p className="mt-1 font-heading text-xl font-semibold tabular-nums text-ago-ink">₵{stats.totalAmount.toFixed(2)}</p>
          </div>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-ago-muted w-5 h-5" />
          <Input
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="pl-10"
          />
        </div>
        
        <Select value={filterStatus} onValueChange={(val) => {
          setFilterStatus(val);
          setCurrentPage(1);
        }}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue placeholder="Filter" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="in_progress">In Progress</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>

        <Button aria-label="Refresh requests" variant="outline" size="icon" onClick={() => refetch()}>
          <RefreshCw aria-hidden="true" className="w-4 h-4" />
        </Button>
      </div>

      {/* Mobile Cards */}
      <div className="space-y-3">
        {filteredList.map((request: any) => (
          <Card key={request._id} className="p-4">
            <div className="space-y-2">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-mono text-xs text-ago-muted">#{request._id.slice(-6)}</p>
                  <p className="font-semibold">{request.user?.name}</p>
                  <p className="text-sm text-ago-muted">{request.phoneNumber}</p>
                </div>
                <Badge className="capitalize">{request.status.replace('_', ' ')}</Badge>
              </div>
              <div className="flex justify-between items-center pt-2 border-t">
                <span className="text-sm capitalize">{request.type}</span>
                <span className="font-bold">₵{request.amount.toFixed(2)}</span>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-4">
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

MobileMoneyAdminTable.displayName = "MobileMoneyAdminTable";
export default MobileMoneyAdminTable;