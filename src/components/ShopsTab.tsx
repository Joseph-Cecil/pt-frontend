// components/ShopsTab.tsx
import { useState, useMemo, memo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Store, CheckCircle, XCircle, Loader2, MapPin, Phone, Mail } from "lucide-react";
import { useGetAllShops, useVerifyShop, useDisableShop } from "@/api/AdminApi";
import { useDebounce } from "@/hooks/useDebounce";
import { m, AnimatePresence } from "framer-motion";

const ITEMS_PER_PAGE = 15;

const ShopCard = memo(({ 
  shop, 
  onVerify, 
  onDisable, 
  isVerifying, 
  isDisabling 
}: { 
  shop: any; 
  onVerify: (id: string, verified: boolean) => void;
  onDisable: (id: string, disabled: boolean) => void;
  isVerifying: boolean;
  isDisabling: boolean;
}) => (
  <m.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, x: -100 }}
    layout
  >
    <Card className="p-4 hover:shadow-md transition-shadow">
      <div className="space-y-3">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3 flex-1">
            <div className="w-12 h-12 rounded-[4px] border border-ago-line bg-ago-sand flex items-center justify-center text-ago-ink font-bold text-lg">
              {shop.restaurantName?.charAt(0) || 'S'}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-lg truncate">{shop.restaurantName}</h3>
              <p className="text-sm text-ago-muted font-mono">#{shop._id.slice(-6)}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Badge variant={shop.verified ? "success" : "secondary"}>
              {shop.verified ? (
                <>
                  <CheckCircle className="w-3 h-3 mr-1" />
                  Verified
                </>
              ) : (
                "Unverified"
              )}
            </Badge>
            <Badge variant={shop.disabled ? "destructive" : "success"}>
              {shop.disabled ? "Inactive" : "Active"}
            </Badge>
          </div>
        </div>

        {/* Info */}
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2 text-ago-muted">
            <MapPin className="w-4 h-4" />
            <span>{shop.areaName || 'N/A'}</span>
          </div>
          {shop.phoneNumber && (
            <div className="flex items-center gap-2 text-ago-muted">
              <Phone className="w-4 h-4" />
              <span>{shop.phoneNumber}</span>
            </div>
          )}
          {shop.email && (
            <div className="flex items-center gap-2 text-ago-muted">
              <Mail className="w-4 h-4" />
              <span className="truncate">{shop.email}</span>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-2 border-t">
          <Button
            size="sm"
            variant={shop.verified ? "outline" : "default"}
            disabled={isVerifying}
            onClick={() => onVerify(shop._id, !shop.verified)}
            className="flex-1"
          >
            {isVerifying ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <CheckCircle className="w-4 h-4 mr-2" />
            )}
            {shop.verified ? "Unverify" : "Verify"}
          </Button>
          <Button
            size="sm"
            variant={shop.disabled ? "default" : "destructive"}
            disabled={isDisabling}
            onClick={() => onDisable(shop._id, !shop.disabled)}
            className="flex-1"
          >
            {isDisabling ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <XCircle className="w-4 h-4 mr-2" />
            )}
            {shop.disabled ? "Activate" : "Deactivate"}
          </Button>
        </div>
      </div>
    </Card>
  </m.div>
));
ShopCard.displayName = "ShopCard";

const ShopsTab = memo(() => {
  const { shops, isLoading } = useGetAllShops();
  const { verifyShop, isLoading: verifyingShop } = useVerifyShop();
  const { disableShop, isLoading: disablingShop } = useDisableShop();
  
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [verificationFilter, setVerificationFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  
  const debouncedSearch = useDebounce(searchTerm, 300);

  // Memoized filtered and paginated shops
  const { filteredShops, totalPages, stats } = useMemo(() => {
    let filtered = shops || [];

    if (debouncedSearch) {
      const search = debouncedSearch.toLowerCase();
      filtered = filtered.filter((shop: any) =>
        shop.restaurantName?.toLowerCase().includes(search) ||
        shop.areaName?.toLowerCase().includes(search) ||
        shop._id.includes(search)
      );
    }

    if (statusFilter === "active") {
      filtered = filtered.filter((shop: any) => !shop.disabled);
    } else if (statusFilter === "inactive") {
      filtered = filtered.filter((shop: any) => shop.disabled);
    }

    if (verificationFilter === "verified") {
      filtered = filtered.filter((shop: any) => shop.verified);
    } else if (verificationFilter === "unverified") {
      filtered = filtered.filter((shop: any) => !shop.verified);
    }

    const total = Math.ceil(filtered.length / ITEMS_PER_PAGE);
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    const paginated = filtered.slice(start, start + ITEMS_PER_PAGE);

    // Calculate stats
    const stats = {
      total: shops?.length || 0,
      verified: shops?.filter((s: any) => s.verified).length || 0,
      active: shops?.filter((s: any) => !s.disabled).length || 0,
      inactive: shops?.filter((s: any) => s.disabled).length || 0,
    };

    return { filteredShops: paginated, totalPages: total, stats };
  }, [shops, debouncedSearch, statusFilter, verificationFilter, currentPage]);

  const handleVerify = async (shopId: string, verified: boolean) => {
    await verifyShop({ restaurantId: shopId, verified });
  };

  const handleDisable = async (shopId: string, disabled: boolean) => {
    await disableShop({ restaurantId: shopId, disabled });
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-ago-green-deep mx-auto mb-2" />
          <p className="text-sm text-ago-muted">Loading shops...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="border border-ago-line bg-white p-4">
          <p className="text-xs uppercase text-ago-ink/50">Total Shops</p>
          <p className="mt-1 font-heading text-2xl font-semibold tabular-nums text-ago-ink">{stats.total}</p>
        </div>
        <div className="border border-ago-line bg-white p-4">
          <p className="text-xs uppercase text-ago-ink/50">Verified</p>
          <p className="mt-1 font-heading text-2xl font-semibold tabular-nums text-ago-ink">{stats.verified}</p>
        </div>
        <div className="border border-ago-line bg-white p-4">
          <p className="text-xs uppercase text-ago-ink/50">Active</p>
          <p className="mt-1 font-heading text-2xl font-semibold tabular-nums text-ago-ink">{stats.active}</p>
        </div>
        <div className="border border-ago-line bg-white p-4">
          <p className="text-xs uppercase text-ago-ink/50">Inactive</p>
          <p className="mt-1 font-heading text-2xl font-semibold tabular-nums text-ago-ink">{stats.inactive}</p>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-ago-muted w-4 h-4" />
              <Input
                placeholder="Search shops..."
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
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
            <Select value={verificationFilter} onValueChange={(val) => {
              setVerificationFilter(val);
              setCurrentPage(1);
            }}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="Verification" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="verified">Verified</SelectItem>
                <SelectItem value="unverified">Unverified</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Shops Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <AnimatePresence mode="popLayout">
          {filteredShops.length > 0 ? (
            filteredShops.map((shop: any) => (
              <ShopCard
                key={shop._id}
                shop={shop}
                onVerify={handleVerify}
                onDisable={handleDisable}
                isVerifying={verifyingShop}
                isDisabling={disablingShop}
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
                  <Store className="w-12 h-12 text-ago-muted mx-auto mb-3" />
                  <p className="text-ago-muted">No shops found</p>
                  {(searchTerm || statusFilter !== 'all' || verificationFilter !== 'all') && (
                    <Button
                      variant="outline"
                      className="mt-4"
                      onClick={() => {
                        setSearchTerm('');
                        setStatusFilter('all');
                        setVerificationFilter('all');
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

ShopsTab.displayName = "ShopsTab";
export default ShopsTab;