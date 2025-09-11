import { useMemo, useState, useEffect } from "react";
import { useAuth } from "@/auth/AuthProvider";
import { Navigate } from "react-router-dom";
import TutorialTrigger from "@/components/TutorialTrigger";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Clock,
  MapPin,
  User,
  Phone,
  Package,
  Loader2,
  Calendar,
  Wallet,
  Truck,
  CheckCircle,
  AlertCircle,
  BarChart4,
  TrendingUp,
  Calendar as CalendarIcon,
  DollarSign,
  Activity,
  Smartphone,
  ArrowUpRight,
  ArrowDownRight,
  CreditCard,
  FileText,
  Info,
  Zap
} from "lucide-react";
import { toast } from "sonner";
import {
  useGetDeliveryOrders,
  useUpdateDeliveryOrderStatus,
  useGetAssignedMobileMoney,
  useUpdateAssignedMobileMoneyStatus,
  useGetMyWeeklyPayout,
} from "@/api/DeliveryApi";
import { useQuery, useMutation, useQueryClient } from "react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart, LineChart } from "@/components/charts";
import { ResponsiveContainer, BarChart as RechartsBarChart, Bar, XAxis, YAxis, Tooltip, Legend, Cell } from 'recharts';
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { Progress } from "@/components/ui/progress";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";

// Constants for earnings calculations
const DELIVERY_FEE = 5.00;
const DELIVERY_SHARE_PERCENTAGE = 0.6; // 60%
const MOBILE_MONEY_SHARE_PERCENTAGE = 0.6; // 60%

// Constant delivery fee if not specified in the order
const DEFAULT_DELIVERY_FEE = 5.00;

const DeliveryDashboard = () => {
  const { token, user } = useAuth();
  
  // Security check: Only delivery personnel can access this page
  if (user?.role !== 'delivery') {
    return <Navigate to="/" replace />;
  }
  const queryClient = useQueryClient();
  const { orders = [], isLoading, error } = useGetDeliveryOrders();
  const [currentTab, setCurrentTab] = useState("active");
  const { updateOrderStatus, isLoading: updatingStatus } = useUpdateDeliveryOrderStatus();

  // Mobile money data
  const { data: assignedMM = [], isLoading: mmLoading } = useGetAssignedMobileMoney();
  const { updateStatus: updateMMStatus, isLoading: updatingMM } = useUpdateAssignedMobileMoneyStatus();
  const { data: myWeekly = null, refetch: refetchMyWeekly } = useGetMyWeeklyPayout();

  // ================ PAYOUT DUE (Weekly) ================
  // token already from useAuth above
  const { data: payoutsData } = useQuery(["myPayout"], async () => {
    const res = await fetch(`${API_BASE_URL}/api/admin-order/payouts`, { headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) throw new Error("Failed to fetch payouts");
    return res.json();
  });
  const myPayout = myWeekly?.payout;
  
  // Poll every 20s for payout changes to reflect superadmin toggles
  // Use refetch to hit the endpoint rather than recycling cached value
  useEffect(() => {
    const id = setInterval(() => { refetchMyWeekly?.(); }, 20000);
    return () => clearInterval(id);
  }, [refetchMyWeekly]);

  // Custom earnings calculation
  const weeklyEarnings = useMemo(() => {
    if (!orders.length && !assignedMM.length) return null;
    
    // Calculate the weekly date range (Monday to Saturday)
    const now = new Date();
    const weekStart = new Date(now);
    const day = weekStart.getDay();
    const diff = day === 0 ? -6 : 1 - day; // If Sunday, go back 6 days, otherwise get the previous Monday
    weekStart.setDate(weekStart.getDate() + diff);
    weekStart.setHours(0, 0, 0, 0);
    
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 5); // 5 days after Monday = Saturday
    weekEnd.setHours(23, 59, 59, 999);
    
    // Filter orders completed this week
    const completedDeliveryOrders = orders.filter(order => {
      const orderDate = new Date(order.updatedAt || order.createdAt);
      return (
        (order.status === "delivered" || order.status === "paid") && 
        orderDate >= weekStart && 
        orderDate <= weekEnd
      );
    });
    
    // Filter mobile money transactions completed this week
    const completedMM = (assignedMM as any[]).filter(mm => {
      const mmDate = new Date(mm.updatedAt || mm.createdAt);
      return mm.status === "completed" && mmDate >= weekStart && mmDate <= weekEnd;
    });
    
    // Calculate earnings
    const orderCount = completedDeliveryOrders.length;
    const deliveryEarnings = orderCount * DELIVERY_FEE * DELIVERY_SHARE_PERCENTAGE;
    
    const mmTotal = completedMM.reduce((sum: number, mm: any) => sum + (mm.fee || 0), 0);
    const mmEarnings = mmTotal * MOBILE_MONEY_SHARE_PERCENTAGE;
    
    const totalEarnings = deliveryEarnings + mmEarnings;
    
    return {
      weekStart,
      weekEnd,
      totalEarnings,
      deliveryOrders: {
        count: orderCount,
        earnings: deliveryEarnings
      },
      mobileMoney: {
        count: completedMM.length,
        earnings: mmEarnings
      }
    };
  }, [orders, assignedMM]);

  // Create earnings breakdown chart data from payout
  const earningsBreakdownData = useMemo(() => {
    if (!myPayout?.breakdown) return [];
    
    return [
      { 
        name: 'Shop Orders', 
        value: myPayout.breakdown.shopOrders?.earnings || 0,
        count: myPayout.breakdown.shopOrders?.count || 0,
        color: '#3b82f6'
      },
      { 
        name: 'Mobile Money', 
        value: myPayout.breakdown.mobileMoneyTransactions?.earnings || 0,
        count: myPayout.breakdown.mobileMoneyTransactions?.count || 0,
        color: '#10b981'
      },
      { 
        name: 'Static Orders', 
        value: myPayout.breakdown.staticOrders?.earnings || 0,
        count: myPayout.breakdown.staticOrders?.count || 0,
        color: '#8b5cf6'
      },
    ];
  }, [myPayout]);

  // ================ ANALYTICS CALCULATIONS ================
  // Get only orders that are paid or delivered (completed orders)
  const completedOrders = useMemo(
    () => orders.filter((order) => order.status === "paid" || order.status === "delivered"),
    [orders]
  );

  // Mobile money completed requests
  const mmCompleted = useMemo(() =>
    (assignedMM as any[]).filter(r => r.status === 'completed'),
    [assignedMM]
  );

  // Time-based filters for proper period calculations
  const now = new Date();

  // TODAY: Orders from today (midnight to now)
  const todayStart = new Date(now);
  todayStart.setHours(0, 0, 0, 0);

  const todayOrders = useMemo(() =>
    completedOrders.filter(order => {
      const orderDate = new Date(order.updatedAt || order.createdAt);
      return orderDate >= todayStart;
    }),
    [completedOrders]
  );

  const todayMM = useMemo(() =>
    mmCompleted.filter(mm => {
      const mmDate = new Date(mm.updatedAt || mm.createdAt);
      return mmDate >= todayStart;
    }),
    [mmCompleted]
  );

  // Calculate daily earnings
  const calculateDailyEarnings = () => {
    // Count today's completed orders
    const todayCompletedOrders = orders.filter(order => {
      const orderDate = new Date(order.updatedAt || order.createdAt);
      return (
        (order.status === "delivered" || order.status === "paid") && 
        orderDate >= todayStart
      );
    });
    
    // Count today's completed mobile money transactions
    const todayCompletedMM = (assignedMM as any[]).filter(mm => {
      const mmDate = new Date(mm.updatedAt || mm.createdAt);
      return mm.status === "completed" && mmDate >= todayStart;
    });
    
    // Calculate earnings
    const orderEarnings = todayCompletedOrders.length * DELIVERY_FEE * DELIVERY_SHARE_PERCENTAGE;
    const mmTotal = todayCompletedMM.reduce((sum: number, mm: any) => sum + (mm.fee || 0), 0);
    const mmEarnings = mmTotal * MOBILE_MONEY_SHARE_PERCENTAGE;
    
    return {
      total: orderEarnings + mmEarnings,
      orders: {
        count: todayCompletedOrders.length,
        earnings: orderEarnings
      },
      mobileMoney: {
        count: todayCompletedMM.length,
        earnings: mmEarnings
      }
    };
  };

  // THIS WEEK: Orders from this week (Monday to now)
  const getWeekStart = () => {
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay() + (now.getDay() === 0 ? -6 : 1)); // Monday
    weekStart.setHours(0, 0, 0, 0);
    return weekStart;
  };

  const weekStart = getWeekStart();

  const weekOrders = useMemo(() =>
    completedOrders.filter(order => {
      const orderDate = new Date(order.updatedAt || order.createdAt);
      return orderDate >= weekStart;
    }),
    [completedOrders]
  );

  const weekMM = useMemo(() =>
    mmCompleted.filter(mm => {
      const mmDate = new Date(mm.updatedAt || mm.createdAt);
      return mmDate >= weekStart;
    }),
    [mmCompleted]
  );

  // THIS MONTH: Orders from this month (1st to now)
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const monthOrders = useMemo(() =>
    completedOrders.filter(order => {
      const orderDate = new Date(order.updatedAt || order.createdAt);
      return orderDate >= monthStart;
    }),
    [completedOrders]
  );

  const monthMM = useMemo(() =>
    mmCompleted.filter(mm => {
      const mmDate = new Date(mm.updatedAt || mm.createdAt);
      return mmDate >= monthStart;
    }),
    [mmCompleted]
  );

  // THIS YEAR: Orders from this year (Jan 1 to now)
  const yearStart = new Date(now.getFullYear(), 0, 1);

  const yearOrders = useMemo(() =>
    completedOrders.filter(order => {
      const orderDate = new Date(order.updatedAt || order.createdAt);
      return orderDate >= yearStart;
    }),
    [completedOrders]
  );

  const yearMM = useMemo(() =>
    mmCompleted.filter(mm => {
      const mmDate = new Date(mm.updatedAt || mm.createdAt);
      return mmDate >= yearStart;
    }),
    [mmCompleted]
  );

  // ALL TIME: All completed orders (lifetime earnings)
  const allTimeOrders = completedOrders;
  const allTimeMM = mmCompleted;

  // Get delivery fee from order or use default
  const getDeliveryFee = (order: any) => {
    return order.deliveryFee || DEFAULT_DELIVERY_FEE;
  };

  // Format currency with 2 decimal places
  const formatAmount = (amount: number) => amount.toFixed(2);

  // Sum function for delivery fees only, not total amount
  const sumDeliveryFees = (ordersList: any[]) => {
    const total = ordersList.reduce((acc, order) => acc + getDeliveryFee(order), 0);
    return formatAmount(total);
  };

  // Calculate delivery fee for regular orders (updated to use 50% as per backend)
  const calculateDeliveryEarnings = (totalFees: string) => {
    return formatAmount(parseFloat(totalFees) * 0.5);
  };

  // Calculate mobile money earnings (60% of fees)
  const calculateMMEarnings = (mmList: any[]) => {
    const totalFees = mmList.reduce((sum, mm) => sum + (mm.fee || 0), 0);
    return formatAmount(totalFees * 0.6);
  };

  // Combined earnings calculation
  const calculateTotalEarnings = (deliveryFees: string, mmList: any[]) => {
    const deliveryEarnings = parseFloat(deliveryFees) * 0.5;
    const mmEarnings = parseFloat(calculateMMEarnings(mmList));
    return formatAmount(deliveryEarnings + mmEarnings);
  };

  // ================ CHART DATA ================
  // Generate data for bar chart (last 7 days) - including both delivery and MM earnings
  const weeklyChartData = useMemo(() => {
    const data = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);

      const nextDay = new Date(date);
      nextDay.setDate(nextDay.getDate() + 1);

      const dayOrders = completedOrders.filter(order => {
        const orderDate = new Date(order.updatedAt || order.createdAt);
        return orderDate >= date && orderDate < nextDay;
      });

      const dayMM = mmCompleted.filter(mm => {
        const mmDate = new Date(mm.updatedAt || mm.createdAt);
        return mmDate >= date && mmDate < nextDay;
      });

      // Sum delivery fees * 50% for the day
      const dayDeliveryFees = dayOrders.reduce((sum, order) => sum + getDeliveryFee(order), 0) * 0.5;
      // Sum MM fees * 60% for the day
      const dayMMFees = dayMM.reduce((sum, mm) => sum + (mm.fee || 0), 0) * 0.6;

      data.push({
        name: date.toLocaleDateString(undefined, { weekday: 'short' }),
        delivery: parseFloat(formatAmount(dayDeliveryFees)),
        mobileMoney: parseFloat(formatAmount(dayMMFees)),
        total: parseFloat(formatAmount(dayDeliveryFees + dayMMFees))
      });
    }
    return data;
  }, [completedOrders, mmCompleted]);

  // ================ ORDER FILTERING ================
  const deliveredOrders = useMemo(
    () => orders.filter((order) => order.status === "delivered"),
    [orders]
  );

  const activeOrders = useMemo(
    () => orders.filter((order) => order.status !== "delivered"),
    [orders]
  );

  // Filter mobile money requests
  const activeMM = useMemo(
    () => (assignedMM as any[]).filter(mm => mm.status !== 'completed'),
    [assignedMM]
  );

  const completedMM = useMemo(
    () => (assignedMM as any[]).filter(mm => mm.status === 'completed'),
    [assignedMM]
  );

  // ================ EVENT HANDLERS ================
  const handleUpdateStatus = async (orderId: string, status: string, paidAmount?: number) => {
    try {
      await updateOrderStatus({ orderId, status, paidAmount });
      toast.success("Order status updated successfully!");

      // Force refresh data to update analytics
      queryClient.invalidateQueries(["deliveryOrders"]);
      
      // Also refresh weekly payout
      refetchMyWeekly();

      // Switch to delivered tab if needed
      if (status === "delivered") {
        setCurrentTab("delivered");
      }
    } catch (error) {
      toast.error("Failed to update order status");
    }
  };

  const handleUpdateMMStatus = async (requestId: string, status: string) => {
    try {
      await updateMMStatus({ requestId, status });
      toast.success("Mobile money request updated!");

      // Refresh data
      queryClient.invalidateQueries(["assignedMobileMoney"]);
      
      // Also refresh weekly payout
      refetchMyWeekly();

      // If completed, switch to delivered tab
      if (status === "completed") {
        setCurrentTab("delivered");
      }
    } catch (error) {
      toast.error("Failed to update mobile money request");
    }
  };

  // ================ UTILITY FUNCTIONS ================
  const getStatusColor = (status: string) => {
    switch (status) {
      case "seen": return "bg-amber-500";
      case "outForDelivery": return "bg-blue-500";
      case "delivered": return "bg-green-500";
      case "paid": return "bg-purple-500";
      case "completed": return "bg-green-500";
      case "in_progress": return "bg-blue-500";
      case "cancelled": return "bg-red-500";
      default: return "bg-gray-500";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "seen": return "Seen";
      case "outForDelivery": return "Out for Delivery";
      case "delivered": return "Delivered";
      case "paid": return "Paid";
      case "in_progress": return "In Progress";
      case "completed": return "Completed";
      case "cancelled": return "Cancelled";
      default: return status;
    }
  };

  // ================ RENDERING ================
  if (isLoading) {
    return (
      <div className="container mx-auto p-4">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-orange-500" />
          <span className="ml-2 text-lg">Loading orders...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto p-4">
        <div className="text-center py-12">
          <Package className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-red-600 mb-2">
            Error loading orders
          </h3>
          <p className="text-gray-500">Please try again later</p>
        </div>
      </div>
    );
  }

  // Today's earnings calculation
  const todayEarnings = calculateDailyEarnings();

  return (
    <div className="container mx-auto p-4">
      <TutorialTrigger page="delivery_dashboard" />
      <div 
        className="mb-6"
        data-tutorial="delivery-welcome"
      >
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
          🚴 Delivery Dashboard
        </h1>
        <p className="text-gray-600">Track your deliveries, mobile money & earnings</p>
      </div>

      {/* Today's Earnings Card */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-orange-500" />
              <h3 className="font-medium">Today's Earnings</h3>
            </div>
            <div className="text-right">
              <p className="text-xl font-bold">₵{todayEarnings.total.toFixed(2)}</p>
              <p className="text-xs text-gray-500">
                {todayEarnings.orders.count} orders • {todayEarnings.mobileMoney.count} mobile money
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Enhanced Weekly Wages Card */}
      <Card className="mb-6 overflow-hidden">
        <CardHeader className="pb-2 bg-gradient-to-r from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20">
          <div className="flex justify-between items-center">
            <CardTitle className="text-lg flex items-center gap-2">
              <Wallet className="w-5 h-5 text-orange-500" /> Weekly Wages
            </CardTitle>
            <Badge className={myPayout?.isPaid ? "bg-green-500" : "bg-amber-500"}>
              {myPayout?.isPaid ? "Paid" : "Unpaid"}
            </Badge>
          </div>
          <CardDescription className="flex items-center gap-1 mt-1">
            <Calendar className="w-3 h-3" />
            <span>
              {myWeekly?.weekStart 
                ? new Date(myWeekly.weekStart).toLocaleDateString() 
                : weeklyEarnings?.weekStart.toLocaleDateString()} to {
                myWeekly?.weekEnd 
                  ? new Date(myWeekly.weekEnd).toLocaleDateString() 
                  : weeklyEarnings?.weekEnd.toLocaleDateString()}
            </span>
          </CardDescription>
        </CardHeader>
        
        <CardContent className="pt-4">
          {/* Total Amount */}
          <div className="flex justify-between items-center mb-4">
            <div>
              <p className="text-sm text-gray-500">Total earnings this week</p>
              <p className="text-2xl font-bold">
                ₵{myPayout?.amountDue 
                    ? (myPayout.amountDue).toFixed(2) 
                    : (weeklyEarnings?.totalEarnings || 0).toFixed(2)}
              </p>
              {!myPayout?.amountDue && weeklyEarnings && (
                <p className="text-xs text-amber-500 mt-1">Estimated (not yet confirmed)</p>
              )}
            </div>
            
            <Popover>
              <PopoverTrigger asChild>
                <Button size="sm" variant="outline" className="h-8 gap-1">
                  <Info className="w-4 h-4" />
                  <span className="hidden sm:inline">Details</span>
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80">
                <div className="space-y-2">
                  <h4 className="font-medium">How Earnings Are Calculated</h4>
                  <p className="text-sm text-gray-600">Your weekly earnings include:</p>
                  <ul className="text-sm text-gray-600 space-y-1 list-disc pl-5">
                    <li>₵{DELIVERY_FEE.toFixed(2)} per delivered order × {DELIVERY_SHARE_PERCENTAGE * 100}% = ₵{(DELIVERY_FEE * DELIVERY_SHARE_PERCENTAGE).toFixed(2)} per order</li>
                    <li>{MOBILE_MONEY_SHARE_PERCENTAGE * 100}% of all mobile money service fees</li>
                  </ul>
                  <p className="text-xs text-gray-500 mt-2">Earnings are calculated from Monday to Saturday each week.</p>
                </div>
              </PopoverContent>
            </Popover>
          </div>
          
          {/* Earnings Breakdown */}
          {myPayout?.breakdown ? (
            <div className="space-y-3">
              {/* Shop Orders (Delivery Fee) */}
              {myPayout.breakdown.deliveryFeeShare > 0 && (
                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <Truck className="w-4 h-4 text-blue-500" />
                      <span className="text-sm font-medium">Shop Orders</span>
                      <Badge variant="outline" className="ml-1 text-xs">
                        {myPayout.breakdown.ordersCount || 0} orders
                      </Badge>
                    </div>
                    <span className="font-semibold">₵{myPayout.breakdown.deliveryFeeShare.toFixed(2)}</span>
                  </div>
                  <Progress 
                    value={(myPayout.breakdown.deliveryFeeShare / (myPayout.amountDue || 1)) * 100} 
                    className="h-1.5"
                    style={{ backgroundColor: '#3b82f620' }}
                    color="#3b82f6"
                  />
                </div>
              )}
              
              {/* Service Fees (if applicable) */}
              {myPayout.breakdown.serviceFeeShare > 0 && (
                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <Package className="w-4 h-4 text-indigo-500" />
                      <span className="text-sm font-medium">Service Fees</span>
                    </div>
                    <span className="font-semibold">₵{myPayout.breakdown.serviceFeeShare.toFixed(2)}</span>
                  </div>
                  <Progress 
                    value={(myPayout.breakdown.serviceFeeShare / (myPayout.amountDue || 1)) * 100} 
                    className="h-1.5"
                    style={{ backgroundColor: '#6366f120' }}
                    color="#6366f1"
                  />
                </div>
              )}
              
              {/* Static Orders */}
              {myPayout.breakdown.staticFeeShare > 0 && (
                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <Package className="w-4 h-4 text-purple-500" />
                      <span className="text-sm font-medium">Static Orders</span>
                    </div>
                    <span className="font-semibold">₵{myPayout.breakdown.staticFeeShare.toFixed(2)}</span>
                  </div>
                  <Progress 
                    value={(myPayout.breakdown.staticFeeShare / (myPayout.amountDue || 1)) * 100} 
                    className="h-1.5"
                    style={{ backgroundColor: '#8b5cf620' }}
                    color="#8b5cf6"
                  />
                </div>
              )}
              
              {/* Mobile Money */}
              {myPayout.breakdown.mmFeeShare > 0 && (
                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <Smartphone className="w-4 h-4 text-green-500" />
                      <span className="text-sm font-medium">Mobile Money</span>
                    </div>
                    <span className="font-semibold">₵{myPayout.breakdown.mmFeeShare.toFixed(2)}</span>
                  </div>
                  <Progress 
                    value={(myPayout.breakdown.mmFeeShare / (myPayout.amountDue || 1)) * 100} 
                    className="h-1.5"
                    style={{ backgroundColor: '#10b98120' }}
                    color="#10b981"
                  />
                </div>
              )}
            </div>
          ) : weeklyEarnings ? (
            <div className="space-y-3">
              {/* Custom Breakdown - when backend data is missing */}
              {/* Delivery Orders */}
              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Truck className="w-4 h-4 text-blue-500" />
                    <span className="text-sm font-medium">Delivery Orders</span>
                    <Badge variant="outline" className="ml-1 text-xs">
                      {weeklyEarnings.deliveryOrders.count} orders
                    </Badge>
                  </div>
                  <span className="font-semibold">₵{weeklyEarnings.deliveryOrders.earnings.toFixed(2)}</span>
                </div>
                <Progress 
                  value={(weeklyEarnings.deliveryOrders.earnings / (weeklyEarnings.totalEarnings || 1)) * 100} 
                  className="h-1.5"
                  style={{ backgroundColor: '#3b82f620' }}
                  color="#3b82f6"
                />
              </div>
              
              {/* Mobile Money */}
              {weeklyEarnings.mobileMoney.earnings > 0 && (
                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <Smartphone className="w-4 h-4 text-green-500" />
                      <span className="text-sm font-medium">Mobile Money</span>
                      <Badge variant="outline" className="ml-1 text-xs">
                        {weeklyEarnings.mobileMoney.count} transactions
                      </Badge>
                    </div>
                    <span className="font-semibold">₵{weeklyEarnings.mobileMoney.earnings.toFixed(2)}</span>
                  </div>
                  <Progress 
                    value={(weeklyEarnings.mobileMoney.earnings / (weeklyEarnings.totalEarnings || 1)) * 100} 
                    className="h-1.5"
                    style={{ backgroundColor: '#10b98120' }}
                    color="#10b981"
                  />
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-2 text-gray-500 text-sm">
              No earnings data available for this week yet.
            </div>
          )}
          
          {/* Visualization */}
          {myPayout?.breakdown ? (
            <div className="mt-4 h-32">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsBarChart 
                  data={[
                    { name: 'Shop Orders', value: myPayout.breakdown.deliveryFeeShare || 0, color: '#3b82f6' },
                    { name: 'Service', value: myPayout.breakdown.serviceFeeShare || 0, color: '#6366f1' },
                    { name: 'Static', value: myPayout.breakdown.staticFeeShare || 0, color: '#8b5cf6' },
                    { name: 'Mobile Money', value: myPayout.breakdown.mmFeeShare || 0, color: '#10b981' },
                  ].filter(item => item.value > 0)} 
                  layout="vertical"
                >
                  <XAxis type="number" hide />
                  <YAxis 
                    dataKey="name" 
                    type="category" 
                    width={100} 
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip 
                    formatter={(value) => [`₵${Number(value).toFixed(2)}`, ``]}
                    cursor={{ fill: 'rgba(0, 0, 0, 0.05)' }}
                  />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                    {[
                      { name: 'Shop Orders', value: myPayout.breakdown.deliveryFeeShare || 0, color: '#3b82f6' },
                      { name: 'Service', value: myPayout.breakdown.serviceFeeShare || 0, color: '#6366f1' },
                      { name: 'Static', value: myPayout.breakdown.staticFeeShare || 0, color: '#8b5cf6' },
                      { name: 'Mobile Money', value: myPayout.breakdown.mmFeeShare || 0, color: '#10b981' },
                    ].filter(item => item.value > 0).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </RechartsBarChart>
              </ResponsiveContainer>
            </div>
          ) : weeklyEarnings ? (
            <div className="mt-4 h-32">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsBarChart 
                  data={[
                    { name: 'Delivery Orders', value: weeklyEarnings.deliveryOrders.earnings, color: '#3b82f6' },
                    { name: 'Mobile Money', value: weeklyEarnings.mobileMoney.earnings, color: '#10b981' },
                  ].filter(item => item.value > 0)} 
                  layout="vertical"
                >
                  <XAxis type="number" hide />
                  <YAxis 
                    dataKey="name" 
                    type="category" 
                    width={130} 
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip 
                    formatter={(value) => [`₵${Number(value).toFixed(2)}`, ``]}
                    cursor={{ fill: 'rgba(0, 0, 0, 0.05)' }}
                  />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                    {[
                      { name: 'Delivery Orders', value: weeklyEarnings.deliveryOrders.earnings, color: '#3b82f6' },
                      { name: 'Mobile Money', value: weeklyEarnings.mobileMoney.earnings, color: '#10b981' },
                    ].filter(item => item.value > 0).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </RechartsBarChart>
              </ResponsiveContainer>
            </div>
          ) : null}
        </CardContent>
      </Card>

      {/* Main Navigation Tabs */}
      <Tabs value={currentTab} onValueChange={setCurrentTab} className="mb-6">
        <TabsList className="w-full grid grid-cols-5">
          <TabsTrigger value="active">Active</TabsTrigger>
          <TabsTrigger value="delivered">Delivered</TabsTrigger>
          <TabsTrigger value="static">Static</TabsTrigger>
          <TabsTrigger value="analytics">
            <BarChart4 className="w-4 h-4 mr-1" />
            <span className="hidden sm:inline">Analytics</span>
          </TabsTrigger>
          <TabsTrigger value="mobile-money">Mobile Money</TabsTrigger>
        </TabsList>

        {/* ANALYTICS TAB */}
        <TabsContent value="analytics">
          <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <StatCard
                title="Today"
                amount={calculateTotalEarnings(sumDeliveryFees(todayOrders), todayMM)}
                icon={<Clock className="w-4 h-4" />}
                resetInfo="Resets at midnight"
                breakdown={{
                  delivery: calculateDeliveryEarnings(sumDeliveryFees(todayOrders)),
                  mm: calculateMMEarnings(todayMM)
                }}
              />
              <StatCard
                title="This Week"
                amount={calculateTotalEarnings(sumDeliveryFees(weekOrders), weekMM)}
                icon={<Calendar className="w-4 h-4" />}
                resetInfo="Resets on Monday"
                breakdown={{
                  delivery: calculateDeliveryEarnings(sumDeliveryFees(weekOrders)),
                  mm: calculateMMEarnings(weekMM)
                }}
              />
              <StatCard
                title="This Month"
                amount={calculateTotalEarnings(sumDeliveryFees(monthOrders), monthMM)}
                icon={<CalendarIcon className="w-4 h-4" />}
                resetInfo="Resets on 1st"
                breakdown={{
                  delivery: calculateDeliveryEarnings(sumDeliveryFees(monthOrders)),
                  mm: calculateMMEarnings(monthMM)
                }}
              />
              <StatCard
                title="This Year"
                amount={calculateTotalEarnings(sumDeliveryFees(yearOrders), yearMM)}
                icon={<TrendingUp className="w-4 h-4" />}
                resetInfo="Resets Jan 1st"
                breakdown={{
                  delivery: calculateDeliveryEarnings(sumDeliveryFees(yearOrders)),
                  mm: calculateMMEarnings(yearMM)
                }}
              />
              <StatCard
                title="All Time"
                amount={calculateTotalEarnings(sumDeliveryFees(allTimeOrders), allTimeMM)}
                icon={<Wallet className="w-4 h-4" />}
                highlight
                className="col-span-2 md:col-span-1"
                resetInfo="Total earnings"
                breakdown={{
                  delivery: calculateDeliveryEarnings(sumDeliveryFees(allTimeOrders)),
                  mm: calculateMMEarnings(allTimeMM)
                }}
              />
            </div>

            {/* Earnings Breakdown Card */}
            <Card className="bg-gradient-to-r from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 border-orange-200">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-orange-500" />
                  Earnings Breakdown
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Truck className="w-4 h-4 text-blue-500" />
                        <span className="text-sm font-medium">Shop Orders (50%)</span>
                      </div>
                      <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                        {completedOrders.length} orders
                      </Badge>
                    </div>
                    <p className="text-2xl font-bold text-blue-600">
                      ₵{calculateDeliveryEarnings(sumDeliveryFees(allTimeOrders))}
                    </p>
                  </div>

                  <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Smartphone className="w-4 h-4 text-green-500" />
                        <span className="text-sm font-medium">Mobile Money (60%)</span>
                      </div>
                      <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                        {mmCompleted.length} transactions
                      </Badge>
                    </div>
                    <p className="text-2xl font-bold text-green-600">
                      ₵{calculateMMEarnings(allTimeMM)}
                    </p>
                  </div>

                  <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Package className="w-4 h-4 text-purple-500" />
                        <span className="text-sm font-medium">Static Orders (50%)</span>
                      </div>
                      <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
                        Coming soon
                      </Badge>
                    </div>
                    <p className="text-2xl font-bold text-purple-600">
                      ₵{myPayout?.breakdown?.staticOrders?.earnings?.toFixed(2) || "0.00"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Charts */}
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Daily Earnings (Last 7 Days)</CardTitle>
                  <CardDescription>Your combined delivery & mobile money earnings</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    {/* Use recharts directly for better control */}
                    <ResponsiveContainer width="100%" height="100%">
                      <RechartsBarChart
                        data={weeklyChartData}
                        margin={{ top: 10, right: 30, left: 0, bottom: 20 }}
                      >
                        <XAxis dataKey="name" />
                        <YAxis tickFormatter={(value) => `₵${value}`} />
                        <Tooltip
                          formatter={(value) => [`₵${value}`, ""]}
                          labelFormatter={(label) => `Day: ${label}`}
                        />
                        <Legend />
                        <Bar 
                          dataKey="delivery" 
                          name="Delivery" 
                          stackId="a" 
                          fill="#3b82f6" 
                          radius={[4, 4, 0, 0]} 
                        />
                        <Bar 
                          dataKey="mobileMoney" 
                          name="Mobile Money" 
                          stackId="a" 
                          fill="#10b981" 
                          radius={[4, 4, 0, 0]} 
                        />
                      </RechartsBarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Transactions Overview</CardTitle>
                  <CardDescription>Completed orders & mobile money requests</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4 h-64">
                    <div className="flex flex-col items-center justify-center bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
                      <Truck className="w-8 h-8 text-blue-500 mb-2" />
                      <p className="text-3xl font-bold text-blue-700">{completedOrders.length}</p>
                      <p className="text-sm text-blue-600">Deliveries</p>
                    </div>

                    <div className="flex flex-col items-center justify-center bg-green-50 dark:bg-green-900/20 rounded-lg p-4">
                      <Smartphone className="w-8 h-8 text-green-500 mb-2" />
                      <p className="text-3xl font-bold text-green-700">{mmCompleted.length}</p>
                      <p className="text-sm text-green-600">Mobile Money</p>
                    </div>

                    <div className="col-span-2 bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4 flex items-center justify-between">
                      <div>
                        <p className="text-sm text-purple-600 mb-1">Total Transactions</p>
                        <p className="text-2xl font-bold text-purple-700">
                          {completedOrders.length + mmCompleted.length}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-purple-600 mb-1">Total Earnings</p>
                        <p className="text-2xl font-bold text-purple-700">
                          ₵{calculateTotalEarnings(sumDeliveryFees(allTimeOrders), allTimeMM)}
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* ACTIVE TAB */}
        <TabsContent value="active">
          <OrderList
            orders={activeOrders}
            onStatusUpdate={handleUpdateStatus}
            isUpdating={updatingStatus}
            getStatusColor={getStatusColor}
            getStatusText={getStatusText}
          />
        </TabsContent>

        {/* DELIVERED TAB */}
        <TabsContent value="delivered">
          <Tabs defaultValue="food-orders">
            <TabsList className="mb-4">
              <TabsTrigger value="food-orders">Food Orders</TabsTrigger>
              <TabsTrigger value="mobile-money">Mobile Money</TabsTrigger>
            </TabsList>

            <TabsContent value="food-orders">
              <OrderList
                orders={deliveredOrders}
                onStatusUpdate={() => {}}
                isUpdating={false}
                getStatusColor={getStatusColor}
                getStatusText={getStatusText}
              />
            </TabsContent>

            <TabsContent value="mobile-money">
              <CompletedMobileMoneyList
                list={completedMM}
                getStatusColor={getStatusColor}
              />
            </TabsContent>
          </Tabs>
        </TabsContent>

        {/* STATIC TAB */}
        <TabsContent value="static">
          <StaticOrdersList setCurrentTab={setCurrentTab} />
        </TabsContent>

        {/* MOBILE MONEY TAB */}
        <TabsContent value="mobile-money">
          <MobileMoneyAssignedList
            list={activeMM}
            updateStatus={handleUpdateMMStatus}
            isUpdating={updatingMM}
            getStatusColor={getStatusColor}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default DeliveryDashboard;

// ================ REUSABLE COMPONENTS ================

// Stat Card with Breakdown for combined earnings
const StatCard = ({ title, amount, icon, highlight, className = "", resetInfo, breakdown }: any) => (
  <Card className={`${highlight ? "bg-orange-50 border-orange-300" : ""} ${className}`}>
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 px-3 pt-3">
      <CardTitle className="text-xs sm:text-sm font-medium text-gray-600 flex items-center gap-1">
        {icon}
        {title}
      </CardTitle>
    </CardHeader>
    <CardContent className="px-3 pb-1 pt-0">
      <div className="text-lg sm:text-xl font-bold text-gray-900">₵{amount}</div>

      {breakdown && (
        <div className="flex gap-2 mt-1 text-xs">
          <div className="flex items-center gap-1 text-blue-600">
            <Truck className="w-3 h-3" />
            <span>₵{breakdown.delivery}</span>
          </div>
          <div className="flex items-center gap-1 text-green-600">
            <Smartphone className="w-3 h-3" />
            <span>₵{breakdown.mm}</span>
          </div>
        </div>
      )}
    </CardContent>
    {resetInfo && (
      <CardFooter className="px-3 py-1">
        <p className="text-xs text-gray-500">{resetInfo}</p>
      </CardFooter>
    )}
  </Card>
);

// Order List Component
const OrderList = ({
  orders,
  onStatusUpdate,
  isUpdating,
  getStatusColor,
  getStatusText,
}: any) =>
  orders.length > 0 ? (
    <div className="grid gap-4">
      {orders.map((order: any) => (
        <Card key={order._id} className="shadow-sm border overflow-hidden">
          <CardHeader className="p-4 pb-2">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
              <div>
                <CardTitle className="text-md font-bold line-clamp-1">
                  {order.restaurant?.restaurantName || "Unknown Restaurant"}
                </CardTitle>
                <p className="text-xs text-gray-500 mt-1">
                  #{order._id.slice(-6)} • {new Date(order.createdAt).toLocaleString()}
                </p>
              </div>
              <Badge className={`${getStatusColor(order.status)} self-start sm:self-center`}>
                {getStatusText(order.status)}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-4 pt-2">
            {/* Mobile-friendly grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-gray-700">
              {/* Customer */}
              <div>
                <h4 className="font-semibold mb-2 flex items-center gap-1">
                  <User className="w-3 h-3" /> Customer
                </h4>
                <p>
                  <strong>Name:</strong>{" "}
                  {order.user?.name || order.deliveryDetails?.name || "N/A"}
                </p>
                <p className="flex items-center gap-1 mt-1">
                  <Phone className="w-3 h-3" />{" "}
                  {order.user?.phoneNumber || order.deliveryDetails?.phoneNumber || "N/A"}
                </p>
                <div className="flex gap-2 mt-1 items-start">
                  <MapPin className="w-3 h-3 mt-1" />
                  <span className="flex-1">
                    {order.deliveryDetails?.houseNumber || ""}{" "}
                    {order.deliveryDetails?.streetName || ""}{" "}
                    {order.deliveryDetails?.areaName ? `, ${order.deliveryDetails.areaName}` : ""}
                  </span>
                </div>
              </div>

              {/* Order */}
              <div>
                <h4 className="font-semibold mb-2 flex items-center gap-1">
                  <Package className="w-3 h-3" /> Items
                </h4>
                <div className="space-y-1 max-h-24 overflow-y-auto pr-1">
                  {order.cartItems?.map((item: any, i: number) => (
                    <p key={i} className="flex justify-between">
                      <span>{item.quantity}x {item.name}</span>
                      <span>₵{parseFloat(item.price).toFixed(2)}</span>
                    </p>
                  ))}
                </div>
                <hr className="my-2" />
                <p className="flex justify-between">
                  <strong>Total:</strong>
                  <span>₵{parseFloat(order.totalAmount).toFixed(2)}</span>
                </p>
                {order.paidAmount && (
                  <p className="flex justify-between text-green-600">
                    <span>Paid:</span>
                    <span>₵{parseFloat(order.paidAmount).toFixed(2)}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            {!["delivered"].includes(order.status) && (
              <div className="mt-4 flex flex-wrap gap-2">
                {/* For orders in shop owner states or 'pending', next step is 'seen' */}
                {["pending", "preparing", "readyForPickup"].includes(order.status) && (
                  <ActionButton
                    label="Mark as Seen"
                    color="amber"
                    onClick={() => onStatusUpdate(order._id, "seen")}
                    loading={isUpdating}
                  />
                )}

                {/* For orders in 'seen', next step is 'outForDelivery' */}
                {order.status === "seen" && (
                  <ActionButton
                    label="Out for Delivery"
                    color="blue"
                    onClick={() => onStatusUpdate(order._id, "outForDelivery")}
                    loading={isUpdating}
                  />
                )}

                {/* For orders in 'outForDelivery', next step is 'paid' or 'delivered' */}
                {order.status === "outForDelivery" && (
                  <>
                    <ActionButton
                      label="Mark as Paid"
                      color="green"
                      onClick={() => onStatusUpdate(order._id, "paid", order.totalAmount)}
                      loading={isUpdating}
                    />
                    <ActionButton
                      label="Mark as Delivered"
                      color="blue"
                      onClick={() => onStatusUpdate(order._id, "delivered")}
                      loading={isUpdating}
                    />
                  </>
                )}

                {/* For orders in 'paid', next step is 'delivered' */}
                {order.status === "paid" && (
                  <ActionButton
                    label="Mark as Delivered"
                    color="blue"
                    onClick={() => onStatusUpdate(order._id, "delivered")}
                    loading={isUpdating}
                  />
                )}

                {/* Additionally, if you want to provide emergency skip buttons */}
                {["pending", "preparing", "readyForPickup", "seen"].includes(order.status) && (
                  <ActionButton
                    label="Skip to Delivery"
                    color="purple"
                    onClick={() => onStatusUpdate(order._id, "outForDelivery")}
                    loading={isUpdating}
                  />
                )}
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  ) : (
    <div className="text-center py-8 text-gray-500">No orders in this section.</div>
  );

// Mobile Money Assigned List for Delivery
function MobileMoneyAssignedList({ list, updateStatus, isUpdating, getStatusColor }: any) {
  if (!list || list.length === 0) {
    return (
      <div className="text-center py-12 bg-gray-50 rounded-lg">
        <Smartphone className="h-12 w-12 text-gray-400 mx-auto mb-3" />
        <p className="text-lg font-medium text-gray-700">No Mobile Money Requests</p>
        <p className="text-gray-500 mt-1">Active requests will appear here</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      {list.map((r: any) => (
        <Card key={r._id} className="overflow-hidden">
          <CardHeader className="pb-2 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                {r.type === 'deposit' ? (
                  <ArrowDownRight className="w-5 h-5 text-green-500" />
                ) : (
                  <ArrowUpRight className="w-5 h-5 text-red-500" />
                )}
                <CardTitle className="text-md flex items-center gap-1">
                  <span className="capitalize">{r.type}</span> • {r.network}
                </CardTitle>
              </div>
              <Badge className={`${getStatusColor(r.status)} capitalize`}>
                {r.status.replace('_', ' ')}
              </Badge>
            </div>
            <CardDescription className="flex items-center gap-2 mt-1">
              <span>#{r._id.slice(-6)}</span> •
              <span className="font-semibold text-orange-600">₵{r.amount.toFixed(2)}</span>
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-3">
            <div className="text-sm text-gray-700 grid grid-cols-1 md:grid-cols-2 gap-2">
              <div className="space-y-2">
                <div className="flex items-start gap-2">
                  <User className="w-4 h-4 text-gray-500 mt-0.5" />
                  <div>
                    <p className="font-medium">{r.customerName}</p>
                    <p className="text-xs text-gray-500 flex items-center gap-1">
                      <Phone className="w-3 h-3" />
                      {r.phoneNumber}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-gray-500 mt-0.5" />
                  <p>{r.areaName || 'No area specified'}</p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-start gap-2">
                  <DollarSign className="w-4 h-4 text-gray-500 mt-0.5" />
                  <div>
                    <div className="flex items-center gap-4">
                      <p><span className="text-gray-500">Amount:</span> <span className="font-semibold">₵{r.amount.toFixed(2)}</span></p>
                      <p><span className="text-gray-500">Fee:</span> <span className="font-semibold text-green-600">₵{r.fee.toFixed(2)}</span></p>
                    </div>
                    <p className="text-xs text-green-600 mt-1">Your earnings: ₵{(r.fee * 0.6).toFixed(2)} (60%)</p>
                  </div>
                </div>

                {r.notes && (
                  <div className="flex items-start gap-2">
                    <FileText className="w-4 h-4 text-gray-500 mt-0.5" />
                    <p className="text-sm italic">{r.notes}</p>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {r.status === 'pending' && (
                <>
                  <Button
                    onClick={() => updateStatus(r._id, 'in_progress')}
                    disabled={isUpdating}
                    className="bg-blue-500 hover:bg-blue-600 text-white flex-1 sm:flex-none"
                  >
                    Accept Request
                  </Button>
                  <Button
                    onClick={() => updateStatus(r._id, 'cancelled')}
                    disabled={isUpdating}
                    className="bg-red-500 hover:bg-red-600 text-white flex-1 sm:flex-none"
                  >
                    Reject
                  </Button>
                </>
              )}

              {r.status === 'in_progress' && (
                <Button
                  onClick={() => updateStatus(r._id, 'completed')}
                  disabled={isUpdating}
                  className="bg-green-600 hover:bg-green-700 text-white flex-1"
                >
                  {isUpdating ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <CheckCircle className="w-4 h-4 mr-2" />
                  )}
                  Mark as Completed
                </Button>
              )}

              {r.status === 'assigned' && (
                <>
                  <Button
                    onClick={() => updateStatus(r._id, 'in_progress')}
                    disabled={isUpdating}
                    className="bg-blue-500 hover:bg-blue-600 text-white flex-1 sm:flex-none"
                  >
                    Start Processing
                  </Button>
                  <Button
                    onClick={() => updateStatus(r._id, 'cancelled')}
                    disabled={isUpdating}
                    className="bg-red-500 hover:bg-red-600 text-white flex-1 sm:flex-none"
                  >
                    Unable to Process
                  </Button>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

// Completed Mobile Money List
function CompletedMobileMoneyList({ list, getStatusColor }: any) {
  if (!list || list.length === 0) {
    return (
      <div className="text-center py-12 bg-gray-50 rounded-lg">
        <CheckCircle className="h-12 w-12 text-gray-400 mx-auto mb-3" />
        <p className="text-lg font-medium text-gray-700">No Completed Transactions</p>
        <p className="text-gray-500 mt-1">Completed mobile money transactions will appear here</p>
      </div>
    );
  }

  // Calculate total earnings
  const totalFees = list.reduce((sum: number, r: any) => sum + (r.fee || 0), 0);
  const myEarnings = totalFees * 0.6;

  return (
    <div className="space-y-4">
      <Card className="bg-green-50 border-green-200">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="text-sm text-green-600 mb-1">Total Mobile Money Earnings</p>
              <p className="text-2xl font-bold text-green-700">₵{myEarnings.toFixed(2)}</p>
              <p className="text-xs text-green-600 mt-1">
                From {list.length} completed transaction{list.length !== 1 ? 's' : ''}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white rounded-lg p-3 shadow-sm">
                <p className="text-xs text-gray-500">Transactions</p>
                <p className="text-lg font-bold text-gray-800">{list.length}</p>
              </div>
              <div className="bg-white rounded-lg p-3 shadow-sm">
                <p className="text-xs text-gray-500">Commission</p>
                <p className="text-lg font-bold text-green-600">60%</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4">
        {list.map((r: any) => (
          <Card key={r._id} className="overflow-hidden">
            <CardHeader className="pb-2 bg-gradient-to-r from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  {r.type === 'deposit' ? (
                    <ArrowDownRight className="w-5 h-5 text-green-500" />
                  ) : (
                    <ArrowUpRight className="w-5 h-5 text-red-500" />
                  )}
                  <CardTitle className="text-md flex items-center gap-1">
                    <span className="capitalize">{r.type}</span> • {r.network}
                  </CardTitle>
                </div>
                <Badge className={`${getStatusColor(r.status)} capitalize`}>
                  {r.status.replace('_', ' ')}
                </Badge>
              </div>
              <CardDescription className="flex items-center gap-2 mt-1">
                <span>#{r._id.slice(-6)}</span> •
                <span className="font-semibold text-orange-600">₵{r.amount.toFixed(2)}</span> •
                <span className="text-green-600">Earned: ₵{(r.fee * 0.6).toFixed(2)}</span>
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-3">
              <div className="text-sm text-gray-700 grid grid-cols-1 md:grid-cols-2 gap-2">
                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <User className="w-4 h-4 text-gray-500 mt-0.5" />
                    <div>
                      <p className="font-medium">{r.customerName}</p>
                      <p className="text-xs text-gray-500 flex items-center gap-1">
                        <Phone className="w-3 h-3" />
                        {r.phoneNumber}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-gray-500 mt-0.5" />
                    <p>{r.areaName || 'No area specified'}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <DollarSign className="w-4 h-4 text-gray-500 mt-0.5" />
                    <div>
                      <div className="flex items-center gap-4">
                        <p><span className="text-gray-500">Amount:</span> <span className="font-semibold">₵{r.amount.toFixed(2)}</span></p>
                        <p><span className="text-gray-500">Fee:</span> <span className="font-semibold text-green-600">₵{r.fee.toFixed(2)}</span></p>
                      </div>
                      <p className="text-xs text-green-600 mt-1">Your earnings: ₵{(r.fee * 0.6).toFixed(2)} (60%)</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <Clock className="w-4 h-4 text-gray-500 mt-0.5" />
                    <p>Completed on {new Date(r.updatedAt || r.createdAt).toLocaleString()}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

// Action Button
const ActionButton = ({ label, color, onClick, loading }: any) => {
  const getColorClasses = () => {
    switch (color) {
      case "amber": return "bg-amber-500 hover:bg-amber-600";
      case "blue": return "bg-blue-500 hover:bg-blue-600";
      case "green": return "bg-green-500 hover:bg-green-600";
      case "purple": return "bg-purple-500 hover:bg-purple-600";
      default: return "bg-gray-500 hover:bg-gray-600";
    }
  };

  return (
    <Button
      onClick={onClick}
      disabled={loading}
      className={`${getColorClasses()} text-white w-full sm:w-auto flex justify-center`}
    >
      {loading ? (
        <>
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          <span>Updating...</span>
        </>
      ) : (
        label
      )}
    </Button>
  );
};

// Static Orders List component - keep the same implementation
function StaticOrdersList({ setCurrentTab }: { setCurrentTab?: (tab: string) => void }) {
  // Unchanged implementation...
  const { token } = useAuth();
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery(["myStaticOrders"], async () => {
    const res = await fetch(
      `${API_BASE_URL}/api/make-request/delivery-static-orders`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    if (!res.ok) throw new Error("Failed to fetch static orders");
    return res.json();
  });

  const { mutateAsync: updateStatic, isLoading: updating } = useMutation(
    async ({ orderId, status }: { orderId: string; status: string }) => {
      const res = await fetch(
        `${API_BASE_URL}/api/make-request/delivery-static-orders/${orderId}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        }
      );
      if (!res.ok) throw new Error("Failed to update static order");
      return res.json();
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries(["myStaticOrders"]);
        toast.success("Static order updated successfully");
      }
    }
  );

  // Handle status update with tab change
  const handleStatusUpdate = async (orderId: string, status: string) => {
    try {
      await updateStatic({ orderId, status });
      // If delivered, switch to delivered tab
      if (status === "delivered" && setCurrentTab) {
        setCurrentTab("delivered");
      }
    } catch (error) {
      toast.error("Failed to update order");
    }
  };

  // Get status badge color
  const getStatusColor = (status: string) => {
    switch (status) {
      case "seen": return "bg-amber-500";
      case "outForDelivery": return "bg-blue-500";
      case "delivered": return "bg-green-500";
      case "paid": return "bg-purple-500";
      default: return "bg-gray-500";
    }
  };

  // Status icon mapping
  const getStatusIcon = (status: string) => {
    switch (status) {
      case "seen": return <Clock className="w-4 h-4" />;
      case "outForDelivery": return <Truck className="w-4 h-4" />;
      case "delivered": return <CheckCircle className="w-4 h-4" />;
      case "paid": return <Wallet className="w-4 h-4" />;
      default: return <Package className="w-4 h-4" />;
    }
  };

  // Loading state with skeletons
  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map(i => (
          <Card key={i} className="border border-gray-200">
            <CardHeader>
              <div className="flex justify-between">
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-6 w-20" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2 flex-wrap">
                {[1, 2, 3, 4].map(j => (
                  <Skeleton key={j} className="h-10 w-20" />
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <Card className="border-red-200 bg-red-50">
        <CardContent className="pt-6">
          <div className="flex flex-col items-center text-center p-4">
            <AlertCircle className="h-10 w-10 text-red-500 mb-2" />
            <h3 className="text-lg font-semibold text-red-700">Failed to load static orders</h3>
            <p className="text-red-600 mt-1">Please check your connection and try again</p>
            <Button onClick={() => queryClient.invalidateQueries(["myStaticOrders"])} className="mt-4">
              Try Again
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Empty state
  if (!data || data.length === 0) {
    return (
      <Card className="border-gray-200 bg-gray-50">
        <CardContent className="pt-6">
          <div className="flex flex-col items-center text-center p-6">
            <Package className="h-12 w-12 text-gray-400 mb-3" />
            <h3 className="text-lg font-semibold text-gray-700">No static orders</h3>
            <p className="text-gray-500 mt-1">Your static orders will appear here once created</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Filter out delivered orders
  const activeOrders = data.filter((o: any) => o.status !== "delivered");

  // Main content
  return (
    <div className="grid gap-4">
      {activeOrders.map((o: any) => (
        <Card key={o._id} className="overflow-hidden border border-gray-200 hover:shadow-sm transition-all">
          <CardHeader className="bg-gray-50 pb-3 px-4 pt-4">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
              <div>
                <CardTitle className="text-md font-medium">Order: {o.staticOrder}</CardTitle>
                <CardDescription className="text-xs mt-1">
                  Created: {o.createdAt ? new Date(o.createdAt).toLocaleString() : "No date"}
                </CardDescription>
              </div>
              <Badge className={`${getStatusColor(o.status)} flex gap-1 items-center px-2 py-1 self-start sm:self-auto`}>
                {getStatusIcon(o.status)}
                <span className="capitalize">{o.status}</span>
              </Badge>
            </div>
          </CardHeader>
  
          <CardContent className="p-4">
            {/* Order Details */}
            <div className="mb-4 grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-gray-700">Customer Information</h3>
                <div className="flex items-center gap-2 text-sm">
                  <span className="font-medium text-gray-600 min-w-[80px]">Name:</span>
                  <span>{o.name}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="font-medium text-gray-600 min-w-[80px]">Phone:</span>
                  <span>{o.phoneNumber}</span>
                </div>
              </div>
  
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-gray-700">Delivery Information</h3>
                {o.location && (
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-medium text-gray-600 min-w-[80px]">Pickup:</span>
                    <span>{o.location}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-sm">
                  <span className="font-medium text-gray-600 min-w-[80px]">Delivery:</span>
                  <span>{o.deliveryLocation}</span>
                </div>
              </div>
  
  
              <div className="space-y-2 md:col-span-2">
                <h3 className="text-sm font-semibold text-gray-700">Payment Information</h3>
                <div className="flex items-center gap-2 text-sm">
                  <span className="font-medium text-gray-600 min-w-[80px]">Fee:</span>
                  <span>5.00 GHS (Delivery Fee)</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="font-medium text-gray-600 min-w-[80px]">Status:</span>
                  <Badge variant={o.status === "paid" ? "success" : "outline"}>
                    {o.status === "paid" ? "Paid" : "Pending"}
                  </Badge>
                </div>
              </div>
  
              {o.additionalInfo && (
                <div className="space-y-2 md:col-span-2">
                  <h3 className="text-sm font-semibold text-gray-700">Additional Information</h3>
                  <div className="flex items-start gap-2 text-sm">
                    <span className="font-medium text-gray-600 min-w-[80px]">Notes:</span>
                    <span className="text-gray-700">{o.additionalInfo}</span>
                  </div>
                </div>
              )}
            </div>
  
            <div className="mt-4 pt-4 border-t border-gray-100">
              <h3 className="text-sm font-semibold text-gray-700 mb-2">Update Order Status</h3>
              <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
                <StatusButton
                  status="seen"
                  currentStatus={o.status}
                  onClick={() => handleStatusUpdate(o._id, "seen")}
                  disabled={updating || o.status === "seen"}
                />
                <StatusButton
                  status="outForDelivery"
                  currentStatus={o.status}
                  onClick={() => handleStatusUpdate(o._id, "outForDelivery")}
                  disabled={updating || o.status === "outForDelivery"}
                />
                <StatusButton
                  status="paid"
                  currentStatus={o.status}
                  onClick={() => handleStatusUpdate(o._id, "paid")}
                  disabled={updating || o.status === "paid"}
                />
                <StatusButton
                  status="delivered"
                  currentStatus={o.status}
                  onClick={() => handleStatusUpdate(o._id, "delivered")}
                  disabled={updating || o.status === "delivered"}
                />
              </div>
  
              {updating && (
                <div className="flex items-center justify-center mt-3 text-sm text-gray-500">
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Updating order status...
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

// Status Button component - keep the same implementation
function StatusButton({ status, currentStatus, onClick, disabled }: any) {
  // Determine if this status is active
  const isActive = status === currentStatus;

  // Custom styling based on status
  const getButtonStyles = () => {
    if (isActive) {
      switch (status) {
        case "seen": return "bg-amber-500 text-white hover:bg-amber-600";
        case "outForDelivery": return "bg-blue-500 text-white hover:bg-blue-600";
        case "paid": return "bg-purple-500 text-white hover:bg-purple-600";
        case "delivered": return "bg-green-500 text-white hover:bg-green-600";
        default: return "bg-gray-500 text-white hover:bg-gray-600";
      }
    }

    // Inactive buttons are more subtle
    return "bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-300";
  };

  // Get icon for button
  const getIcon = () => {
    switch (status) {
      case "seen": return <Clock className="w-3 h-3" />;
      case "outForDelivery": return <Truck className="w-3 h-3" />;
      case "paid": return <Wallet className="w-3 h-3" />;
      case "delivered": return <CheckCircle className="w-3 h-3" />;
      default: return null;
    }
  };

  // For "outForDelivery", show just "Out" on mobile
  const getLabel = () => {
    if (status === "outForDelivery") {
      return (
        <>
          <span className="block sm:hidden">Out</span>
          <span className="hidden sm:block">Out for Delivery</span>
        </>
      );
    }
    return <span className="capitalize">{status}</span>;
  };

  return (
    <Button
      className={`flex items-center justify-center ${getButtonStyles()} text-xs sm:text-sm h-8 sm:h-9 px-2 sm:px-3`}
      onClick={onClick}
      disabled={disabled}
    >
      {getIcon()}
      <span className="ml-1">{getLabel()}</span>
    </Button>
  );
}