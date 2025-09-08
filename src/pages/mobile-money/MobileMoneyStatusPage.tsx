import { useMyMobileMoneyRequests } from "@/api/MyUserApi";
import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { motion, AnimatePresence } from "framer-motion";
import { Search, RefreshCw, CheckCircle, Clock, AlertTriangle, XCircle, Wallet, ChevronRight, Filter, Download } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";

const MobileMoneyStatusPage = () => {
  const { data: listMine = [], isLoading, error, refetch } = useMyMobileMoneyRequests();
  const [phone, setPhone] = useState("");
  const [results, setResults] = useState<any[] | null>(null);
  const [activeTab, setActiveTab] = useState("all");
  const [isSearching, setIsSearching] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    // Auto-refresh data every 30 seconds
    const interval = setInterval(() => {
      refetch();
    }, 30000);
    
    return () => clearInterval(interval);
  }, [refetch]);

  const searchByPhone = async () => {
    if (!phone) return;
    setIsSearching(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/mobile-money/track/${encodeURIComponent(phone)}`);
      if (res.ok) {
        setResults(await res.json());
      }
    } catch (error) {
      console.error("Search error:", error);
    } finally {
      setIsSearching(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setTimeout(() => setRefreshing(false), 800); // Visual feedback
  };

  const clearSearch = () => {
    setPhone("");
    setResults(null);
  };

  const data = results ?? listMine;

  const filteredData = activeTab === "all" 
    ? data 
    : data.filter((r: any) => {
        if (activeTab === "pending") return ["pending", "assigned"].includes(r.status);
        if (activeTab === "completed") return r.status === "completed";
        if (activeTab === "failed") return ["cancelled", "failed", "rejected"].includes(r.status);
        return true;
      });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case "pending":
        return <Clock className="w-5 h-5 text-amber-500" />;
      case "assigned":
        return <Clock className="w-5 h-5 text-blue-500" />;
      case "cancelled":
      case "failed":
      case "rejected":
        return <XCircle className="w-5 h-5 text-red-500" />;
      default:
        return <AlertTriangle className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800 border-green-200";
      case "pending":
        return "bg-amber-100 text-amber-800 border-amber-200";
      case "assigned":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "cancelled":
      case "failed":
      case "rejected":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-GH', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  if (error) {
    return (
      <div className="max-w-3xl mx-auto py-8 px-4">
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-6">
            <div className="flex flex-col items-center justify-center py-8">
              <AlertTriangle className="w-12 h-12 text-red-500 mb-4" />
              <h3 className="text-lg font-medium text-red-800">Failed to load requests</h3>
              <p className="text-red-600 mt-2 mb-4">There was an error loading your mobile money requests.</p>
              <Button onClick={() => refetch()} variant="outline" className="border-red-300">
                Try Again
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-8 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header with logo */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center">
            <Wallet className="w-6 h-6 text-orange-500 mr-2" />
            <h1 className="text-2xl font-bold text-gray-800">Agodeliver MoMo Tracker</h1>
          </div>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={handleRefresh}
            className="flex items-center gap-1"
            disabled={refreshing}
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </Button>
        </div>

        <Card className="border-none shadow-lg overflow-hidden bg-white dark:bg-gray-900">
          <CardHeader className="bg-gradient-to-r from-orange-500 to-orange-600 text-white p-6">
            <div className="flex justify-between items-center">
              <CardTitle>Mobile Money Requests</CardTitle>
              <Badge variant="outline" className="bg-white/20 text-white border-white/30 px-3 py-1">
                {filteredData.length} {filteredData.length === 1 ? 'Request' : 'Requests'}
              </Badge>
            </div>
          </CardHeader>
          
          <CardContent className="p-6">
            <div className="space-y-6">
              {/* Search bar */}
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input 
                    value={phone} 
                    onChange={(e) => setPhone(e.target.value)} 
                    placeholder="Track with phone number (e.g. 024XXXXXXX)" 
                    className="pl-9 border-2 focus:border-orange-300 focus:ring-orange-200"
                    onKeyDown={(e) => e.key === 'Enter' && searchByPhone()}
                  />
                </div>
                <div className="flex gap-2">
                  <Button 
                    onClick={searchByPhone} 
                    className="bg-orange-500 hover:bg-orange-600 text-white"
                    disabled={isSearching || !phone}
                  >
                    {isSearching ? (
                      <>
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                        Searching...
                      </>
                    ) : (
                      <>Track</>
                    )}
                  </Button>
                  {results && (
                    <Button variant="outline" onClick={clearSearch} className="border-orange-200">
                      Clear
                    </Button>
                  )}
                </div>
              </div>

              {/* Filter tabs */}
              <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid grid-cols-4 mb-4">
                  <TabsTrigger value="all" className="data-[state=active]:bg-orange-100 data-[state=active]:text-orange-700">
                    All
                  </TabsTrigger>
                  <TabsTrigger value="pending" className="data-[state=active]:bg-orange-100 data-[state=active]:text-orange-700">
                    Pending
                  </TabsTrigger>
                  <TabsTrigger value="completed" className="data-[state=active]:bg-orange-100 data-[state=active]:text-orange-700">
                    Completed
                  </TabsTrigger>
                  <TabsTrigger value="failed" className="data-[state=active]:bg-orange-100 data-[state=active]:text-orange-700">
                    Failed
                  </TabsTrigger>
                </TabsList>

                <TabsContent value={activeTab} className="mt-0">
                  {isLoading ? (
                    // Skeleton loading state
                    <div className="space-y-3">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="border rounded-lg p-4">
                          <div className="flex justify-between items-center">
                            <Skeleton className="h-6 w-24" />
                            <Skeleton className="h-6 w-20" />
                          </div>
                          <div className="flex justify-between items-center mt-3">
                            <Skeleton className="h-4 w-32" />
                            <Skeleton className="h-4 w-16" />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <AnimatePresence>
                        {filteredData.length === 0 ? (
                          <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="py-12 text-center"
                          >
                            <div className="flex flex-col items-center">
                              <Wallet className="w-12 h-12 text-gray-300 mb-3" />
                              <p className="text-gray-500 mb-2">No mobile money requests found</p>
                              {results && (
                                <Button variant="link" onClick={clearSearch} className="text-orange-500">
                                  Clear search
                                </Button>
                              )}
                            </div>
                          </motion.div>
                        ) : (
                          filteredData.map((request: any) => (
                            <motion.div
                              key={request._id}
                              layout
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              className="border rounded-lg overflow-hidden hover:shadow-md transition-shadow"
                            >
                              <div 
                                className="p-4 cursor-pointer"
                                onClick={() => setExpandedId(expandedId === request._id ? null : request._id)}
                              >
                                <div className="flex justify-between items-center">
                                  <div className="flex items-center">
                                    <span className="font-mono text-sm bg-gray-100 px-2 py-1 rounded mr-3">
                                      #{request._id.slice(-6)}
                                    </span>
                                    <div>
                                      <div className="font-medium">{request.customerName}</div>
                                      <div className="text-sm text-gray-500">{request.phoneNumber}</div>
                                    </div>
                                  </div>
                                  <div className="flex items-center">
                                    <Badge className={`mr-2 ${getStatusColor(request.status)}`}>
                                      <span className="flex items-center">
                                        {getStatusIcon(request.status)}
                                        <span className="ml-1 capitalize">{request.status.replace('_', ' ')}</span>
                                      </span>
                                    </Badge>
                                    <ChevronRight className={`w-5 h-5 text-gray-400 transition-transform ${expandedId === request._id ? 'rotate-90' : ''}`} />
                                  </div>
                                </div>
                                
                                <AnimatePresence>
                                  {expandedId === request._id && (
                                    <motion.div
                                      initial={{ height: 0, opacity: 0 }}
                                      animate={{ height: 'auto', opacity: 1 }}
                                      exit={{ height: 0, opacity: 0 }}
                                      transition={{ duration: 0.2 }}
                                      className="mt-4 pt-4 border-t"
                                    >
                                      <div className="grid grid-cols-2 gap-4">
                                        <div>
                                          <div className="text-sm text-gray-500">Type</div>
                                          <div className="font-medium capitalize">{request.type}</div>
                                        </div>
                                        <div>
                                          <div className="text-sm text-gray-500">Network</div>
                                          <div className="font-medium">{request.network}</div>
                                        </div>
                                        <div>
                                          <div className="text-sm text-gray-500">Amount</div>
                                          <div className="font-bold text-orange-600">₵{request.amount.toFixed(2)}</div>
                                        </div>
                                        <div>
                                          <div className="text-sm text-gray-500">Date</div>
                                          <div className="font-medium">{formatDate(request.createdAt)}</div>
                                        </div>
                                        {request.deliveryPersonnel && (
                                          <div className="col-span-2">
                                            <div className="text-sm text-gray-500">Assigned To</div>
                                            <div className="font-medium">{request.deliveryPersonnel.name}</div>
                                          </div>
                                        )}
                                        {request.notes && (
                                          <div className="col-span-2">
                                            <div className="text-sm text-gray-500">Notes</div>
                                            <div className="italic text-gray-700">{request.notes}</div>
                                          </div>
                                        )}
                                      </div>
                                    </motion.div>
                                  )}
                                </AnimatePresence>
                              </div>
                            </motion.div>
                          ))
                        )}
                      </AnimatePresence>
                    </div>                  )}
                </TabsContent>
              </Tabs>

              {/* Export and filter options */}
              {filteredData.length > 0 && (
                <div className="flex justify-between items-center pt-4 border-t">
                  <div className="text-sm text-gray-500">
                    Showing {filteredData.length} of {data.length} requests
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="text-xs border-gray-200">
                      <Filter className="w-3 h-3 mr-1" />
                      Filter
                    </Button>
                    <Button variant="outline" size="sm" className="text-xs border-gray-200">
                      <Download className="w-3 h-3 mr-1" />
                      Export
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Quick stats cards */}
        {!results && data.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <Card className="bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-amber-800 text-sm font-medium">Pending</p>
                      <h3 className="text-2xl font-bold text-amber-900">
                        {data.filter((r: any) => ["pending", "assigned"].includes(r.status)).length}
                      </h3>
                    </div>
                    <div className="bg-amber-200 p-3 rounded-full">
                      <Clock className="w-5 h-5 text-amber-700" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-green-800 text-sm font-medium">Completed</p>
                      <h3 className="text-2xl font-bold text-green-900">
                        {data.filter((r: any) => r.status === "completed").length}
                      </h3>
                    </div>
                    <div className="bg-green-200 p-3 rounded-full">
                      <CheckCircle className="w-5 h-5 text-green-700" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-orange-800 text-sm font-medium">Total Amount</p>
                      <h3 className="text-2xl font-bold text-orange-900">
                        ₵{data.reduce((sum: number, r: any) => sum + r.amount, 0).toFixed(2)}
                      </h3>
                    </div>
                    <div className="bg-orange-200 p-3 rounded-full">
                      <Wallet className="w-5 h-5 text-orange-700" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        )}

        {/* Recent activity timeline */}
        {!results && data.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="mt-6"
          >
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 relative">
                  <div className="absolute left-2.5 top-0 bottom-0 w-0.5 bg-gray-200"></div>
                  
                  {data.slice(0, 5).map((request: any, index: number) => (
                    <div key={request._id} className="flex items-start ml-2 relative">
                      <div className={`w-5 h-5 rounded-full flex-shrink-0 ${
                        request.status === "completed" ? "bg-green-500" :
                        request.status === "pending" ? "bg-amber-500" :
                        request.status === "assigned" ? "bg-blue-500" :
                        "bg-red-500"
                      } z-10`}></div>
                      <div className="ml-4">
                        <p className="text-sm font-medium">
                          {request.type === "deposit" ? "Deposit" : "Withdrawal"} - {request.network}
                        </p>
                        <p className="text-xs text-gray-500">{formatDate(request.createdAt)}</p>
                        <p className="text-sm mt-1">
                          <span className="font-medium">₵{request.amount.toFixed(2)}</span> 
                          <span className="text-gray-500"> • </span>
                          <span className={`capitalize ${
                            request.status === "completed" ? "text-green-600" :
                            request.status === "pending" ? "text-amber-600" :
                            request.status === "assigned" ? "text-blue-600" :
                            "text-red-600"
                          }`}>
                            {request.status.replace('_', ' ')}
                          </span>
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Agodeliver branding footer */}
        <div className="mt-8 text-center">
          <p className="text-sm text-gray-500">
            Powered by <span className="font-medium text-orange-500">Agodeliver MoMo Agent</span>
          </p>
          <p className="text-xs text-gray-400 mt-1">Fast, secure mobile money transactions</p>
        </div>
      </motion.div>
    </div>
  );
};

export default MobileMoneyStatusPage;