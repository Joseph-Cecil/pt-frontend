// components/PayoutsTab.tsx
import { useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Wallet,
  User,
  CheckCircle,
  XCircle,
  RefreshCw,
  Loader2,
  Info,
  Save,
  Smartphone,
  Truck,
  TrendingUp
} from "lucide-react";
import { useGetSettings, useUpdateSettings, useGetPayouts, useTogglePayoutPaid } from "@/api/AdminApi";
import { m, AnimatePresence } from "framer-motion";

const PayoutsTab = () => {
  const { data: settings } = useGetSettings();
  const { update: updateSettings } = useUpdateSettings();
  const { data: payoutsData, refetch: refetchPayouts, isLoading: loadingPayouts } = useGetPayouts();
  const { toggle: togglePayoutPaid } = useTogglePayoutPaid();

  const [deliveryPct, setDeliveryPct] = useState<number>(settings?.deliveryFeePercentage || 50);
  const [defaultDeliveryFee, setDefaultDeliveryFee] = useState<number>(settings?.defaultDeliveryFee || 5);
  const [mmSharePct, setMmSharePct] = useState<number>(settings?.mobileMoneyFeeSharePercentage || 60);
  const [handlerSharePct, setHandlerSharePct] = useState<number>(settings?.handlerSharePercentage ?? 10);
  const [binFeePct, setBinFeePct] = useState<number>(settings?.binPlatformFeePercentage ?? 70);

  // Update local state when settings load
  useMemo(() => {
    if (settings) {
      setDeliveryPct(settings.deliveryFeePercentage ?? 50);
      setDefaultDeliveryFee(settings.defaultDeliveryFee ?? 5);
      setMmSharePct(settings.mobileMoneyFeeSharePercentage ?? 60);
      setHandlerSharePct(settings.handlerSharePercentage ?? 10);
      setBinFeePct(settings.binPlatformFeePercentage ?? 70);
    }
  }, [settings]);

  const handleSaveSettings = async () => {
    await updateSettings({
      deliveryFeePercentage: deliveryPct,
      defaultDeliveryFee,
      mobileMoneyFeeSharePercentage: mmSharePct,
      handlerSharePercentage: handlerSharePct,
      binPlatformFeePercentage: binFeePct,
      serviceFeePercentage: settings?.serviceFeePercentage ?? 50,
      defaultServiceFeePercent: settings?.defaultServiceFeePercent ?? 0
    });
  };

  const payoutsSummary = useMemo(() => {
    const payouts = payoutsData?.payouts || [];
    return {
      total: payouts.length,
      paid: payouts.filter((p: any) => p.isPaid).length,
      unpaid: payouts.filter((p: any) => !p.isPaid).length,
      totalAmount: payouts.reduce((sum: number, p: any) => sum + (p.amountDue || 0), 0),
      paidAmount: payouts.filter((p: any) => p.isPaid).reduce((sum: number, p: any) => sum + (p.amountDue || 0), 0),
      unpaidAmount: payouts.filter((p: any) => !p.isPaid).reduce((sum: number, p: any) => sum + (p.amountDue || 0), 0),
    };
  }, [payoutsData]);

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="border border-ago-line bg-white p-4">
          <p className="text-xs uppercase text-ago-ink/50">Total Payouts</p>
          <p className="mt-1 font-heading text-2xl font-semibold tabular-nums text-ago-ink">{payoutsSummary.total}</p>
        </div>
        <div className="border border-ago-line bg-white p-4">
          <p className="text-xs uppercase text-ago-ink/50">Paid</p>
          <p className="mt-1 font-heading text-2xl font-semibold tabular-nums text-ago-ink">{payoutsSummary.paid}</p>
        </div>
        <div className="border border-ago-line bg-white p-4">
          <p className="text-xs uppercase text-ago-ink/50">Unpaid</p>
          <p className="mt-1 font-heading text-2xl font-semibold tabular-nums text-ago-ink">{payoutsSummary.unpaid}</p>
        </div>
        <div className="border border-ago-line bg-white p-4">
          <p className="text-xs uppercase text-ago-ink/50">Total Amount</p>
          <p className="mt-1 font-heading text-xl font-semibold tabular-nums text-ago-ink">₵{payoutsSummary.totalAmount.toFixed(2)}</p>
        </div>
      </div>

      {/* Settings Card */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Delivery Wages Settings</CardTitle>
            <CardDescription>Configure earnings calculation for delivery personnel</CardDescription>
          </div>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm">
                <Info className="w-4 h-4 mr-2" />
                How It Works
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80">
              <div className="space-y-2">
                <h4 className="font-medium">Delivery Personnel Earnings</h4>
                <p className="text-sm text-ago-muted">Earnings calculated from:</p>
                <ul className="text-sm text-ago-muted space-y-1 list-disc pl-5">
                  <li>Share of delivery fees from shop orders</li>
                  <li>Share of delivery fees from static orders</li>
                  <li>Share of service fees from mobile money</li>
                </ul>
              </div>
            </PopoverContent>
          </Popover>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6">
            {/* Shop & Static Orders */}
            <div className="space-y-4">
              <div className="bg-ago-green-tint p-4 rounded-lg border border-ago-green-tint">
                <h3 className="font-medium flex items-center gap-2 mb-3">
                  <Truck className="w-5 h-5 text-ago-green" />
                  Delivery Fees (Shop & Static)
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between mb-1">
                      <Label className="text-sm">Personnel Share (%)</Label>
                      <span className="text-xs text-ago-green font-medium">{deliveryPct}%</span>
                    </div>
                    <Input 
                      type="number" 
                      value={deliveryPct} 
                      onChange={(e) => setDeliveryPct(Number(e.target.value))} 
                      min="0"
                      max="100"
                    />
                  </div>
                  
                  <div>
                    <Label className="text-sm">Default Delivery Fee (₵)</Label>
                    <Input 
                      type="number" 
                      value={defaultDeliveryFee} 
                      onChange={(e) => setDefaultDeliveryFee(Number(e.target.value))} 
                      min="0"
                      className="mt-1"
                    />
                  </div>
                </div>
              </div>
            </div>
            
            {/* Mobile Money */}
            <div className="space-y-4">
              <div className="bg-ago-green-tint p-4 rounded-lg border border-ago-green-tint">
                <h3 className="font-medium flex items-center gap-2 mb-3">
                  <Smartphone className="w-5 h-5 text-ago-green" />
                  Mobile Money Service Fees
                </h3>
                
                <div>
                  <div className="flex justify-between mb-1">
                    <Label className="text-sm">Personnel Share (%)</Label>
                    <span className="text-xs text-ago-green font-medium">{mmSharePct}%</span>
                  </div>
                  <Input 
                    type="number" 
                    value={mmSharePct} 
                    onChange={(e) => setMmSharePct(Number(e.target.value))} 
                    min="0"
                    max="100"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4 md:col-span-2">
              <div className="grid gap-4 rounded-lg border border-ago-line p-4 sm:grid-cols-2">
                <div>
                  <div className="flex justify-between mb-1">
                    <Label className="text-sm">Handler share of team platform share (%)</Label>
                    <span className="text-xs font-medium text-ago-green-deep">{handlerSharePct}%</span>
                  </div>
                  <Input
                    type="number"
                    value={handlerSharePct}
                    onChange={(e) => setHandlerSharePct(Number(e.target.value))}
                    min="0"
                    max="100"
                  />
                  <p className="mt-1 text-xs text-ago-ink/50">Paid weekly from Ago’s share of the team’s jobs.</p>
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <Label className="text-sm">Ago share of bin booking fee (%)</Label>
                    <span className="text-xs font-medium text-ago-green-deep">{binFeePct}%</span>
                  </div>
                  <Input
                    type="number"
                    value={binFeePct}
                    onChange={(e) => setBinFeePct(Number(e.target.value))}
                    min="0"
                    max="100"
                  />
                  <p className="mt-1 text-xs text-ago-ink/50">
                    Collectors owe Ago this share of booking fees each week. Their gate price on arrival is theirs.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <Button 
              onClick={handleSaveSettings}
              className="border border-ago-green text-ago-green-deep bg-transparent hover:bg-transparent"
            >
              <Save className="w-4 h-4 mr-2" />
              Save Settings
            </Button>
            
            <Button 
              variant="outline" 
              onClick={() => refetchPayouts()}
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh Payouts
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Payouts List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wallet className="w-5 h-5 text-ago-green" />
            Weekly Payouts
          </CardTitle>
          <CardDescription>Manage weekly payments to delivery personnel</CardDescription>
        </CardHeader>
        <CardContent>
          {loadingPayouts ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-ago-green-deep" />
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              <AnimatePresence mode="popLayout">
                {(payoutsData?.payouts || []).length > 0 ? (
                  (payoutsData?.payouts || []).map((payout: any, index: number) => (
                    <m.div
                      key={payout._id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -100 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Card className={`border ${payout.isPaid ? 'bg-ago-green-tint border-ago-green-tint' : 'bg-ago-sun-tint border-ago-sun-tint'}`}>
                        <CardHeader className="pb-2">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-base flex items-center gap-2">
                              <User className="w-4 h-4" />
                              {payout.deliveryPersonnel?.name || 'Unknown'}
                            </CardTitle>
                            <Badge variant={payout.isPaid ? "success" : "secondary"} className={payout.isPaid ? "bg-ago-green" : "bg-ago-sun"}>
                              {payout.isPaid ? "Paid" : "Unpaid"}
                            </Badge>
                          </div>
                          <CardDescription className="text-xs">
                            {new Date(payout.weekStart).toLocaleDateString()} - {new Date(payout.weekEnd).toLocaleDateString()}
                          </CardDescription>
                        </CardHeader>
                        
                        <CardContent className="pt-3">
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-sm text-ago-muted">Total Due</span>
                            <span className="text-xl font-bold tabular-nums">₵{(payout.amountDue || 0).toFixed(2)}</span>
                          </div>
                          
                          {/* Earnings Breakdown */}
                          <div className="space-y-2 mb-4">
                            {payout.breakdown?.deliveryFeeShare > 0 && (
                              <div className="flex items-center justify-between text-sm">
                                <div className="flex items-center gap-2">
                                  <div className="w-2 h-2 bg-ago-green rounded-full"></div>
                                  <span>Shop Orders ({payout.breakdown.ordersCount || 0})</span>
                                </div>
                                <span className="font-medium">₵{(payout.breakdown.deliveryFeeShare || 0).toFixed(2)}</span>
                              </div>
                            )}
                            
                            {payout.breakdown?.serviceFeeShare > 0 && (
                              <div className="flex items-center justify-between text-sm">
                                <div className="flex items-center gap-2">
                                  <div className="w-2 h-2 bg-ago-green rounded-full"></div>
                                  <span>Service Fees</span>
                                </div>
                                <span className="font-medium">₵{(payout.breakdown.serviceFeeShare || 0).toFixed(2)}</span>
                              </div>
                            )}
                            
                            {payout.breakdown?.staticFeeShare > 0 && (
                              <div className="flex items-center justify-between text-sm">
                                <div className="flex items-center gap-2">
                                  <div className="w-2 h-2 bg-ago-green rounded-full"></div>
                                  <span>Static Orders</span>
                                </div>
                                <span className="font-medium">₵{(payout.breakdown.staticFeeShare || 0).toFixed(2)}</span>
                              </div>
                            )}
                            
                            {payout.breakdown?.mmFeeShare > 0 && (
                              <div className="flex items-center justify-between text-sm">
                                <div className="flex items-center gap-2">
                                  <div className="w-2 h-2 bg-ago-green rounded-full"></div>
                                  <span>Mobile Money</span>
                                </div>
                                <span className="font-medium">₵{(payout.breakdown.mmFeeShare || 0).toFixed(2)}</span>
                              </div>
                            )}
                          </div>
                          
                          <Button 
                            size="sm" 
                            className={payout.isPaid ? "bg-ago-sun hover:bg-ago-sun-deep w-full" : "bg-ago-green hover:bg-ago-green-deep w-full"}
                            onClick={async() => { 
                              await togglePayoutPaid(payout._id); 
                              refetchPayouts(); 
                            }}
                          >
                            {payout.isPaid ? (
                              <>
                                <XCircle className="w-4 h-4 mr-2" />
                                Mark as Unpaid
                              </>
                            ) : (
                              <>
                                <CheckCircle className="w-4 h-4 mr-2" />
                                Mark as Paid
                              </>
                            )}
                          </Button>
                        </CardContent>
                      </Card>
                    </m.div>
                  ))
                ) : (
                  <div className="md:col-span-2 flex flex-col items-center justify-center py-12 text-ago-muted">
                    <Wallet className="w-12 h-12 text-ago-muted mb-2" />
                    <p>No payouts available</p>
                    <p className="text-sm mt-1">Payouts are generated weekly</p>
                  </div>
                )}
              </AnimatePresence>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default PayoutsTab;