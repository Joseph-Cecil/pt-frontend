import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCreateMobileMoneyRequest } from "@/api/MyUserApi";
import { useNavigate, useLocation } from "react-router-dom";
import { CheckCircle, AlertCircle, ArrowRight, Smartphone, Coins, FileText, User, Phone, Wallet } from "lucide-react";
import confetti from "canvas-confetti";
import { useAuth } from "@/auth/AuthProvider";// Assuming you have an auth context

const STORAGE_KEY = "mobileMoneyRequestProgress";

interface FormData {
  type: string;
  network: string;
  amount: string;
  notes: string;
  phoneNumber: string;
  customerName: string;
  currentStep: number;
}

const MobileMoneyRequestPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated } = useAuth(); // Get auth state
  const { createRequest } = useCreateMobileMoneyRequest();
  
  // Initialize state from localStorage if available
  const getSavedProgress = (): Partial<FormData> => {
    if (typeof window === 'undefined') return {};
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return {};
      }
    }
    return {};
  };

  const savedProgress = getSavedProgress();
  
  const [type, setType] = useState(savedProgress.type || "deposit");
  const [network, setNetwork] = useState(savedProgress.network || "MTN");
  const [amount, setAmount] = useState<string>(savedProgress.amount || "");
  const [notes, setNotes] = useState(savedProgress.notes || "");
  const [phoneNumber, setPhoneNumber] = useState(savedProgress.phoneNumber || "");
  const [customerName, setCustomerName] = useState(savedProgress.customerName || "");
  const [currentStep, setCurrentStep] = useState(savedProgress.currentStep || 1);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [networkColor, setNetworkColor] = useState("#FFBE00");

  // Check authentication on mount
  useEffect(() => {
    if (!isAuthenticated) {
      // Save current path to redirect back after login
      const returnUrl = location.pathname + location.search;
      navigate(`/login?returnUrl=${encodeURIComponent(returnUrl)}`);
    }
  }, [isAuthenticated, navigate, location]);

  // Save progress to localStorage whenever form data changes
  useEffect(() => {
    if (isAuthenticated) {
      const formData: FormData = {
        type,
        network,
        amount,
        notes,
        phoneNumber,
        customerName,
        currentStep
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(formData));
    }
  }, [type, network, amount, notes, phoneNumber, customerName, currentStep, isAuthenticated]);

  useEffect(() => {
    // Set network brand colors
    switch (network) {
      case "MTN":
        setNetworkColor("#FFBE00");
        break;
      case "Vodafone":
        setNetworkColor("#E60000");
        break;
      case "AirtelTigo":
        setNetworkColor("#FF7F00");
        break;
      default:
        setNetworkColor("#FF7F00");
    }
  }, [network]);

  const validateStep = (step: number) => {
    const newErrors: Record<string, string> = {};

    if (step === 1) {
      if (!customerName.trim()) newErrors.customerName = "Name is required";
      if (!phoneNumber.trim()) {
        newErrors.phoneNumber = "Phone number is required";
      } else if (!/^0\d{9}$/.test(phoneNumber)) {
        newErrors.phoneNumber = "Enter a valid 10-digit number starting with 0";
      }
    } else if (step === 2) {
      if (!amount || Number(amount) <= 0) {
        newErrors.amount = "Please enter a valid amount";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const prevStep = () => {
    setCurrentStep(prev => prev - 1);
  };

  const clearProgress = () => {
    localStorage.removeItem(STORAGE_KEY);
  };

  const submit = async () => {
    if (!validateStep(currentStep)) return;

    setLoading(true);
    try {
      await createRequest({ 
        type, 
        network, 
        amount: Number(amount), 
        notes, 
        phoneNumber, 
        customerName 
      } as any);
      
      // Clear saved progress on successful submission
      clearProgress();
      
      // Trigger confetti effect on successful submission
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#FF7F00', '#FFFFFF', '#000000']
      });
      
      setTimeout(() => navigate("/mobile-money/status"), 1500);
    } catch (e) {
      console.error(e);
      setErrors({ submit: "Failed to submit request. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value: string) => {
    if (!value) return "";
    return new Intl.NumberFormat('en-GH', {
      style: 'currency',
      currency: 'GHS',
      minimumFractionDigits: 2
    }).format(Number(value)).replace("GHS", "");
  };

  const getNetworkIcon = () => {
    switch (network) {
      case "MTN":
        return "🟡";
      case "Vodafone":
        return "🔴";
      case "AirtelTigo":
        return "🟠";
      default:
        return "📱";
    }
  };

  // Don't render the form if not authenticated
  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="max-w-xl mx-auto py-8 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Agodeliver Logo */}
        <div className="flex justify-center mb-4">
          <div className="flex items-center">
            <Wallet className="w-6 h-6 text-orange-500 mr-2" />
            <span className="text-xl font-bold text-orange-500">AgoDeliver MoMo Agent</span>
          </div>
        </div>

        {/* Show saved progress notification if returning user */}
        {savedProgress.currentStep && savedProgress.currentStep > 1 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-700"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <CheckCircle className="w-5 h-5 text-green-600 mr-2" />
                <span className="text-sm text-green-700 dark:text-green-300">
                  Welcome back! We've saved your progress.
                </span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  clearProgress();
                  window.location.reload();
                }}
                className="text-green-600 hover:text-green-700"
              >
                Start Over
              </Button>
            </div>
          </motion.div>
        )}

        <Card className="border-none shadow-lg overflow-hidden bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-800">
          <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-6 text-white">
            <h1 className="text-2xl font-bold">Mobile Money Request</h1>
            <div className="flex mt-4 space-x-2">
              {[1, 2, 3].map(step => (
                <div 
                  key={step}
                  className={`flex items-center ${currentStep === step ? 'text-white' : 'text-white/60'}`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep === step ? 'bg-white text-orange-600' : 'bg-white/30'} mr-2`}>
                    {step}
                  </div>
                  <span className="text-sm hidden sm:inline">
                    {step === 1 ? "Details" : step === 2 ? "Amount" : "Confirm"}
                  </span>
                  {step < 3 && <ArrowRight className="ml-2 w-4 h-4 hidden sm:inline" />}
                </div>
              ))}
            </div>
          </div>

          <CardContent className="p-6">
            <AnimatePresence mode="wait">
              {currentStep === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-5"
                >
                  <div className="space-y-2">
                    <div className="flex items-center">
                      <User className="w-5 h-5 text-orange-500 mr-2" />
                      <label className="text-sm font-medium">Customer Name</label>
                    </div>
                    <Input 
                      value={customerName} 
                      onChange={(e) => setCustomerName(e.target.value)} 
                      placeholder="e.g. Ama Mensah"
                      className={`rounded-lg border-2 focus:ring-2 focus:ring-orange-200 ${errors.customerName ? 'border-red-300' : 'border-gray-200'}`}
                    />
                    {errors.customerName && (
                      <p className="text-red-500 text-xs flex items-center mt-1">
                        <AlertCircle className="w-3 h-3 mr-1" /> {errors.customerName}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center">
                      <Phone className="w-5 h-5 text-orange-500 mr-2" />
                      <label className="text-sm font-medium">Phone Number</label>
                    </div>
                    <Input 
                      value={phoneNumber} 
                      onChange={(e) => setPhoneNumber(e.target.value.replace(/[^\d]/g, ''))} 
                      placeholder="e.g. 0241234567"
                      className={`rounded-lg border-2 focus:ring-2 focus:ring-orange-200 ${errors.phoneNumber ? 'border-red-300' : 'border-gray-200'}`}
                      maxLength={10}
                    />
                    {errors.phoneNumber && (
                      <p className="text-red-500 text-xs flex items-center mt-1">
                        <AlertCircle className="w-3 h-3 mr-1" /> {errors.phoneNumber}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center">
                      <Smartphone className="w-5 h-5 text-orange-500 mr-2" />
                      <label className="text-sm font-medium">Network Provider</label>
                    </div>
                    <Select value={network} onValueChange={setNetwork}>
                      <SelectTrigger className="rounded-lg border-2 border-gray-200 focus:ring-2 focus:ring-orange-200">
                        <div className="flex items-center">
                          <span className="mr-2">{getNetworkIcon()}</span>
                          <SelectValue />
                        </div>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="MTN">
                          <div className="flex items-center">
                            <span className="mr-2">🟡</span> MTN
                          </div>
                        </SelectItem>
                        <SelectItem value="Vodafone">
                          <div className="flex items-center">
                            <span className="mr-2">🔴</span> Vodafone
                          </div>
                        </SelectItem>
                        <SelectItem value="AirtelTigo">
                          <div className="flex items-center">
                            <span className="mr-2">🟠</span> AirtelTigo
                          </div>
                        </SelectItem>
                        <SelectItem value="Other">
                          <div className="flex items-center">
                            <span className="mr-2">📱</span> Other
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="pt-4">
                    <Button 
                      className="w-full bg-orange-500 hover:bg-orange-600 text-white rounded-lg py-2.5"
                      onClick={nextStep}
                    >
                      Continue <ArrowRight className="ml-2 w-4 h-4" />
                    </Button>
                  </div>
                </motion.div>
              )}

              {currentStep === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-5"
                >
                  <div className="space-y-2">
                    <div className="flex items-center">
                      <Coins className="w-5 h-5 text-orange-500 mr-2" />
                      <label className="text-sm font-medium">Transaction Type</label>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setType("deposit")}
                        className={`p-3 rounded-lg flex items-center justify-center ${
                          type === "deposit" 
                            ? "bg-orange-100 border-2 border-orange-500 text-orange-700" 
                            : "bg-gray-100 border-2 border-gray-200"
                        }`}
                      >
                        <motion.div
                                                    animate={{ scale: type === "deposit" ? 1.05 : 1 }}
                                                    transition={{ type: "spring", stiffness: 400, damping: 10 }}
                                                  >
                                                    Deposit
                                                  </motion.div>
                                                </button>
                                                <button
                                                  type="button"
                                                  onClick={() => setType("withdraw")}
                                                  className={`p-3 rounded-lg flex items-center justify-center ${
                                                    type === "withdraw" 
                                                      ? "bg-orange-100 border-2 border-orange-500 text-orange-700" 
                                                      : "bg-gray-100 border-2 border-gray-200"
                                                  }`}
                                                >
                                                  <motion.div
                                                    animate={{ scale: type === "withdraw" ? 1.05 : 1 }}
                                                    transition={{ type: "spring", stiffness: 400, damping: 10 }}
                                                  >
                                                    Withdraw
                                                  </motion.div>
                                                </button>
                                              </div>
                                            </div>
                          
                                            <div className="space-y-2">
                                              <div className="flex items-center">
                                                <Coins className="w-5 h-5 text-orange-500 mr-2" />
                                                <label className="text-sm font-medium">Amount (GHS)</label>
                                              </div>
                                              <div className="relative">
                                                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                                                  <span className="text-gray-500">₵</span>
                                                </div>
                                                <Input 
                                                  value={amount} 
                                                  onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ''))} 
                                                  type="text" 
                                                  inputMode="decimal"
                                                  placeholder="0.00"
                                                  className={`pl-8 text-lg font-medium rounded-lg border-2 focus:ring-2 focus:ring-orange-200 ${errors.amount ? 'border-red-300' : 'border-gray-200'}`}
                                                />
                                              </div>
                                              {errors.amount && (
                                                <p className="text-red-500 text-xs flex items-center mt-1">
                                                  <AlertCircle className="w-3 h-3 mr-1" /> {errors.amount}
                                                </p>
                                              )}
                                              
                                              {/* Quick amount buttons */}
                                              <div className="grid grid-cols-3 gap-2 mt-2">
                                                {[50, 100, 200].map(quickAmount => (
                                                  <button
                                                    key={quickAmount}
                                                    type="button"
                                                    onClick={() => setAmount(quickAmount.toString())}
                                                    className="bg-orange-50 hover:bg-orange-100 text-orange-700 rounded-md py-1 text-sm border border-orange-200"
                                                  >
                                                    ₵{quickAmount}
                                                  </button>
                                                ))}
                                              </div>
                                            </div>
                          
                                            <div className="space-y-2">
                                              <div className="flex items-center">
                                                <FileText className="w-5 h-5 text-orange-500 mr-2" />
                                                <label className="text-sm font-medium">Notes (optional)</label>
                                              </div>
                                              <Input 
                                                value={notes} 
                                                onChange={(e) => setNotes(e.target.value)} 
                                                placeholder="Any helpful information"
                                                className="rounded-lg border-2 border-gray-200 focus:ring-2 focus:ring-orange-200"
                                              />
                                            </div>
                          
                                            <div className="flex space-x-3 pt-4">
                                              <Button 
                                                variant="outline"
                                                className="flex-1 border-2 border-gray-300 hover:bg-gray-100"
                                                onClick={prevStep}
                                              >
                                                Back
                                              </Button>
                                              <Button 
                                                className="flex-1 bg-orange-500 hover:bg-orange-600 text-white"
                                                onClick={nextStep}
                                                disabled={!amount}
                                              >
                                                Review
                                              </Button>
                                            </div>
                                          </motion.div>
                                        )}
                          
                                        {currentStep === 3 && (
                                          <motion.div
                                            key="step3"
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: 20 }}
                                            transition={{ duration: 0.3 }}
                                            className="space-y-5"
                                          >
                                            <div className="text-center mb-4">
                                              <h3 className="text-lg font-medium">Review Your Request</h3>
                                              <p className="text-sm text-gray-500">Please confirm your mobile money transaction details</p>
                                            </div>
                          
                                            <div className="bg-orange-50 dark:bg-orange-900/20 rounded-xl p-4 space-y-3 border border-orange-100">
                                              <div className="flex justify-between items-center">
                                                <span className="text-gray-600">Transaction Type</span>
                                                <span className="font-medium capitalize text-orange-700">{type}</span>
                                              </div>
                                              
                                              <div className="flex justify-between items-center">
                                                <span className="text-gray-600">Customer</span>
                                                <span className="font-medium text-gray-800">{customerName}</span>
                                              </div>
                                              
                                              <div className="flex justify-between items-center">
                                                <span className="text-gray-600">Phone Number</span>
                                                <span className="font-medium text-gray-800">{phoneNumber}</span>
                                              </div>
                                              
                                              <div className="flex justify-between items-center">
                                                <span className="text-gray-600">Network</span>
                                                <div className="flex items-center">
                                                  <span className="mr-2">{getNetworkIcon()}</span>
                                                  <span className="font-medium text-gray-800">{network}</span>
                                                </div>
                                              </div>
                                              
                                              <div className="border-t border-orange-200 dark:border-orange-700/30 my-2 pt-2">
                                                <div className="flex justify-between items-center">
                                                  <span className="text-gray-600">Amount</span>
                                                  <span className="text-xl font-bold text-orange-600">{formatCurrency(amount)}</span>
                                                </div>
                                                
                                                {notes && (
                                                  <div className="flex justify-between items-center mt-2">
                                                    <span className="text-gray-600">Notes</span>
                                                    <span className="text-sm italic text-gray-700">{notes}</span>
                                                  </div>
                                                )}
                                              </div>
                                            </div>
                          
                                            <div className="bg-orange-100 dark:bg-orange-900/30 rounded-lg p-3 text-sm text-orange-800 dark:text-orange-200 flex items-start border border-orange-200">
                                              <CheckCircle className="w-5 h-5 mr-2 flex-shrink-0 mt-0.5 text-orange-500" />
                                              <p>A small service fee applies and will be shown to your delivery personnel.</p>
                                            </div>
                          
                                            {errors.submit && (
                                              <div className="bg-red-50 dark:bg-red-900/30 rounded-lg p-3 text-sm text-red-800 dark:text-red-200 flex items-start border border-red-200">
                                                <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0 mt-0.5" />
                                                <p>{errors.submit}</p>
                                              </div>
                                            )}
                          
                                            <div className="flex space-x-3 pt-4">
                                              <Button 
                                                variant="outline"
                                                className="flex-1 border-2 border-gray-300 hover:bg-gray-100"
                                                onClick={prevStep}
                                                disabled={loading}
                                              >
                                                Back
                                              </Button>
                                              <Button 
                                                className="flex-1 bg-orange-500 hover:bg-orange-600 text-white"
                                                onClick={submit}
                                                disabled={loading}
                                              >
                                                {loading ? (
                                                  <div className="flex items-center">
                                                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                    </svg>
                                                    Processing...
                                                  </div>
                                                ) : (
                                                  "Confirm Request"
                                                )}
                                              </Button>
                                            </div>
                                          </motion.div>
                                        )}
                                      </AnimatePresence>
                                    </CardContent>
                                  </Card>
                          
                                  {/* Agodeliver branding footer */}
                                  <div className="mt-6 text-center">
                                    <p className="text-sm text-gray-500">
                                      Powered by <span className="font-medium text-orange-500">Agodeliver MoMo Agent</span>
                                    </p>
                                    <p className="text-xs text-gray-400 mt-1">Fast, secure mobile money transactions</p>
                                  </div>
                                </motion.div>
                              </div>
                            );
                          };
                          
                          export default MobileMoneyRequestPage;