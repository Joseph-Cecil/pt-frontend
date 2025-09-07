import { useState, useEffect, useRef, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import LoadingBar from "@/components/LoadingBar";
import { useGetAreas, useGetShopsByArea } from "@/api/RestaurantApi";
import { 
  MapPin, 
  User, 
  Phone, 
  MessageSquare, 
  ShoppingBag, 
  Store,
  ChevronRight,
  ChevronLeft,
  Check,
  ArrowRight,
  X
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const phoneRegex = /^\+?[0-9]{7,15}$/;

const formSchema = z.object({
  order: z.string().trim().min(1, "Order is required").max(500),
  name: z.string().trim().min(1, "Name is required"),
  phoneNumber: z.string().trim().min(1, "Phone number is required"),
  location: z.string().optional(),
  deliveryLocation: z.string().trim().min(1, "Delivery Location is required"),
  additionalInfo: z.string().optional(),
});

type UserFormData = z.infer<typeof formSchema>;

type Props = {
  onSave: (data: UserFormData) => void;
  initialArea?: string;
  initialShop?: string;
};

const StaticDeliveryForm = ({ onSave, initialArea, initialShop }: Props) => {
  // Form state
  const [loading, setLoading] = useState(false);
  const [complete, setComplete] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);
  
  // Location inputs
  const [areaInput, setAreaInput] = useState(initialArea || "");
  const [shopInput, setShopInput] = useState(initialShop || "");
  const [showAreaDropdown, setShowAreaDropdown] = useState(false);
  const [showShopDropdown, setShowShopDropdown] = useState(false);
  
  // Mobile optimization
  const [isMobileView, setIsMobileView] = useState(false);
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const [mobileSearchType, setMobileSearchType] = useState<'area' | 'shop'>('area');
  
  // Refs for dropdown handling
  const areaRef = useRef<HTMLDivElement>(null);
  const shopRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  
  // API data
  const { areas = [] } = useGetAreas();
  const { shops = [] } = useGetShopsByArea(areaInput);
  
  // Form setup
  const form = useForm<UserFormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      order: "",
      name: "",
      phoneNumber: "",
      location: initialShop || initialArea || "",
      deliveryLocation: "",
      additionalInfo: "",
    },
    mode: "onChange"
  });
  
  // Derived values with memoization
  const filteredAreas = useMemo(() => 
    areaInput.trim() !== "" 
      ? areas.filter(area => area.toLowerCase().includes(areaInput.toLowerCase()))
      : areas,
    [areaInput, areas]
  );
  
  const filteredShops = useMemo(() => 
    shopInput.trim() !== "" 
      ? shops.filter(shop => shop.restaurantName?.toLowerCase().includes(shopInput.toLowerCase()))
      : shops,
    [shopInput, shops]
  );

  // Form steps
  const formSteps = [
    { title: "Order", icon: ShoppingBag },
    { title: "Shop", icon: Store },
    { title: "Delivery", icon: MapPin },
  ];

  // Form validity tracking for each step
  const step1Valid = form.watch("order") && form.getFieldState("order").invalid === false;
  const step2Valid = true; // Optional step
  const step3Valid = form.watch("deliveryLocation") && form.watch("name") && form.watch("phoneNumber") &&
                     !form.getFieldState("deliveryLocation").invalid && 
                     !form.getFieldState("name").invalid && 
                     !form.getFieldState("phoneNumber").invalid;

  const isStepValid = [step1Valid, step2Valid, step3Valid];

  // Check for mobile view
  useEffect(() => {
    const checkIfMobile = () => {
      setIsMobileView(window.innerWidth < 768);
    };
    
    // Initial check
    checkIfMobile();
    
    // Add event listener
    window.addEventListener('resize', checkIfMobile);
    
    // Clean up
    return () => window.removeEventListener('resize', checkIfMobile);
  }, []);
  
  // Update form location value when area/shop changes
  useEffect(() => {
    if (shopInput) {
      form.setValue("location", shopInput);
    } else if (areaInput) {
      form.setValue("location", areaInput);
    }
  }, [areaInput, shopInput, form]);
  
  // Initialize form values from props
  useEffect(() => {
    if (initialArea) setAreaInput(initialArea);
    if (initialShop) setShopInput(initialShop);
  }, [initialArea, initialShop]);
  
  // Handle clicks outside dropdowns
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (areaRef.current && !areaRef.current.contains(event.target as Node)) {
        setShowAreaDropdown(false);
      }
      if (shopRef.current && !shopRef.current.contains(event.target as Node)) {
        setShowShopDropdown(false);
      }
    };
    
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowAreaDropdown(false);
        setShowShopDropdown(false);
        setShowMobileSearch(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);
  
  // Handle swipe gestures (for mobile)
  useEffect(() => {
    let touchStartX = 0;
    let touchEndX = 0;
    
    const handleTouchStart = (e: TouchEvent) => {
      touchStartX = e.changedTouches[0].screenX;
    };
    
    const handleTouchEnd = (e: TouchEvent) => {
      touchEndX = e.changedTouches[0].screenX;
      handleSwipe();
    };
    
    const handleSwipe = () => {
      const swipeThreshold = 50;
      
      if (touchEndX - touchStartX > swipeThreshold) {
        // Swipe right - go to previous step
        if (currentStep > 0) {
          prevStep();
        }
      } else if (touchStartX - touchEndX > swipeThreshold) {
        // Swipe left - go to next step
        if (currentStep < formSteps.length - 1 && isStepValid[currentStep]) {
          nextStep();
        }
      }
    };
    
    const formElement = formRef.current;
    if (formElement && isMobileView) {
      formElement.addEventListener('touchstart', handleTouchStart, { passive: true });
      formElement.addEventListener('touchend', handleTouchEnd, { passive: true });
      
      return () => {
        formElement.removeEventListener('touchstart', handleTouchStart);
        formElement.removeEventListener('touchend', handleTouchEnd);
      };
    }
  }, [currentStep, isMobileView, isStepValid]);
  
  const handleAreaSelect = (area: string) => {
    setAreaInput(area);
    setShowAreaDropdown(false);
    setShowMobileSearch(false);
    setShopInput(""); // Reset shop when area changes
  };

  const handleShopSelect = (shop: string) => {
    setShopInput(shop);
    setShowShopDropdown(false);
    setShowMobileSearch(false);
  };
  
  const openMobileSearch = (type: 'area' | 'shop') => {
    setMobileSearchType(type);
    setShowMobileSearch(true);
  };
  
  const nextStep = () => {
    if (currentStep < formSteps.length - 1) {
      setCurrentStep(prev => prev + 1);
      
      // Scroll to top of form on mobile
      if (isMobileView && formRef.current) {
        formRef.current.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };
  
  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
      
      // Scroll to top of form on mobile
      if (isMobileView && formRef.current) {
        formRef.current.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const handleSubmit = async (data: UserFormData) => {
    setLoading(true);
    setComplete(false);
    try {
      await onSave(data);
      setComplete(true);
      setShowSuccess(true);
      // Let animation show before resetting
      setTimeout(() => {
        form.reset();
        setAreaInput("");
        setShopInput("");
        setCurrentStep(0);
        setShowSuccess(false);
      }, 3000);
    } catch (error) {
      console.error("Error submitting form:", error);
    } finally {
      setLoading(false);
    }
  };

  // Animation variants
  const slideVariants = {
    hidden: (direction: number) => ({
      x: direction > 0 ? 50 : -50,
      opacity: 0
    }),
    visible: {
      x: 0,
      opacity: 1,
      transition: { type: "spring", stiffness: 300, damping: 30 }
    },
    exit: (direction: number) => ({
      x: direction > 0 ? -50 : 50,
      opacity: 0,
      transition: { duration: 0.2 }
    })
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-gradient-to-b from-white to-orange-50 dark:from-gray-900 dark:to-gray-800 rounded-xl shadow-lg p-4 sm:p-6 max-w-full sm:max-w-4xl mx-auto border border-orange-100 dark:border-gray-700"
    >
      <Form {...form}>
        <form 
          ref={formRef}
          onSubmit={form.handleSubmit(handleSubmit)} 
          className="space-y-5"
        >
          {/* Header with Progress Indicator */}
          <div className="relative pb-5 border-b border-orange-100 dark:border-gray-700">
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex justify-between items-center mb-5"
            >
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                <ShoppingBag className="h-5 w-5 sm:h-6 sm:w-6 text-orange-500" />
                <span>Quick Order</span>
              </h2>
              
              <div className="flex items-center gap-1 text-xs sm:text-sm font-medium text-gray-500 dark:text-gray-400">
                <span>{currentStep + 1}/{formSteps.length}</span>
              </div>
            </motion.div>
            
            {/* Progress Steps - Mobile Optimized */}
            <div className="flex justify-between w-full mb-2">
              {formSteps.map((step, idx) => (
                <div 
                  key={idx} 
                  className="flex flex-col items-center"
                  onClick={() => {
                    // Allow jumping to previous steps or current step
                    if (idx <= Math.max(...isStepValid.map((valid, i) => valid ? i : -1)) + 1) {
                      setCurrentStep(idx);
                    }
                  }}
                >
                  <motion.div 
                    initial={{ scale: 0.8 }}
                    animate={{ 
                      scale: 1,
                      backgroundColor: currentStep >= idx 
                        ? isStepValid[idx] 
                          ? 'rgb(249 115 22)' // orange-500
                          : 'rgb(251 146 60)' // orange-400 
                        : 'rgb(229 231 235)' // gray-200
                    }}
                    className={cn(
                      "w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center cursor-pointer mb-1",
                      "text-white shadow-sm transition-all duration-200"
                    )}
                  >
                    {isStepValid[idx] ? (
                      <Check className="h-5 w-5" />
                    ) : (
                      <step.icon className="h-5 w-5" />
                    )}
                  </motion.div>
                  
                  <span className={cn(
                    "text-xs font-medium",
                    currentStep === idx ? "text-orange-600 dark:text-orange-400" : "text-gray-500 dark:text-gray-400"
                  )}>
                    {step.title}
                  </span>
                </div>
              ))}
            </div>
            
            {/* Progress Bar */}
            <div className="h-1.5 w-full bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${((currentStep + (isStepValid[currentStep] ? 1 : 0.5)) / formSteps.length) * 100}%` }}
                className="h-full bg-orange-500 rounded-full"
              />
            </div>
          </div>

          {/* Swipe Hint - Mobile Only */}
          {isMobileView && (
            <div className="text-center text-xs text-gray-500 dark:text-gray-400 flex items-center justify-center">
              <ChevronLeft className="h-3 w-3" />
              <span className="mx-1">Swipe to navigate</span>
              <ChevronRight className="h-3 w-3" />
            </div>
          )}

          {/* Form Steps Content */}
          <div className="relative overflow-hidden min-h-[300px] sm:min-h-[320px]">
            <AnimatePresence initial={false} custom={currentStep}>
              {/* Step 1: Order Details */}
              {currentStep === 0 && (
                <motion.div
                  key="step-1"
                  custom={currentStep}
                  variants={slideVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  className="space-y-5"
                >
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="flex flex-col sm:flex-row sm:items-start sm:gap-4"
                  >
                    <div className="bg-orange-100 dark:bg-orange-900/30 p-3 rounded-full shrink-0 mb-3 sm:mb-0 sm:mt-1 hidden sm:block">
                      <ShoppingBag className="h-6 w-6 text-orange-500" />
                    </div>
                    
                    <div className="space-y-2 flex-1">
                      <h3 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-white">
                        What would you like to order?
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Tell us what you want and we'll deliver it to you.
                      </p>

                      <FormField
                        control={form.control}
                        name="order"
                        render={({ field }) => (
                          <FormItem className="mt-3">
                            <FormControl>
                              <Textarea 
                                {...field} 
                                className="min-h-[120px] sm:min-h-[140px] resize-y bg-white dark:bg-gray-800 border-orange-100 dark:border-gray-700 rounded-xl text-base focus:border-orange-300 focus:ring focus:ring-orange-200 dark:focus:ring-orange-900/30 transition-all"
                                placeholder="e.g., 2 packs of rice, 1 chicken, tomatoes, etc."
                              />
                            </FormControl>
                            <FormDescription className="text-xs text-gray-500 dark:text-gray-500">
                              Be specific about quantities and brands if you have preferences.
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </motion.div>
                </motion.div>
              )}

              {/* Step 2: Location Selection */}
              {currentStep === 1 && (
                <motion.div
                  key="step-2"
                  custom={currentStep}
                  variants={slideVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  className="space-y-5"
                >
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="flex flex-col sm:flex-row sm:items-start sm:gap-4"
                  >
                    <div className="bg-orange-100 dark:bg-orange-900/30 p-3 rounded-full shrink-0 mb-3 sm:mb-0 sm:mt-1 hidden sm:block">
                      <Store className="h-6 w-6 text-orange-500" />
                    </div>
                    
                    <div className="space-y-4 flex-1">
                      <div>
                        <h3 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-white">
                          Where should we buy from? (Optional)
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                          Help us find the best place to purchase your items
                        </p>
                      </div>
                      
                      {/* Mobile Location Selection */}
                      {isMobileView ? (
                        <div className="space-y-4">
                          {/* Area Button */}
                          <div className="space-y-2">
                            <label className="text-sm font-medium flex items-center gap-2 text-gray-700 dark:text-gray-300">
                              <MapPin className="h-4 w-4 text-orange-500" />
                              Area
                            </label>
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => openMobileSearch('area')}
                              className="w-full justify-start border-orange-100 dark:border-gray-700 h-12 rounded-xl text-left"
                            >
                              <MapPin className="h-5 w-5 text-orange-400 mr-2" />
                              {areaInput ? areaInput : "Select an area"}
                            </Button>
                          </div>

                          {/* Shop Button - Only enabled if area is selected */}
                          <div className="space-y-2">
                            <label className="text-sm font-medium flex items-center gap-2 text-gray-700 dark:text-gray-300">
                              <Store className="h-4 w-4 text-orange-500" />
                              Shop
                            </label>
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => openMobileSearch('shop')}
                              disabled={!areaInput}
                              className="w-full justify-start border-orange-100 dark:border-gray-700 h-12 rounded-xl text-left"
                            >
                              <Store className="h-5 w-5 text-orange-400 mr-2" />
                              {shopInput ? shopInput : (areaInput ? "Select a shop" : "Select an area first")}
                            </Button>
                          </div>
                        </div>
                      ) : (
                        /* Desktop Location Selection */
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                          {/* Area Input */}
                          <div ref={areaRef} className="relative space-y-2">
                            <label className="text-sm font-medium flex items-center gap-2 text-gray-700 dark:text-gray-300">
                              <MapPin className="h-4 w-4 text-orange-500" />
                              Select Area
                            </label>
                            <div className="relative">
                              <Input
                                value={areaInput}
                                onChange={(e) => {
                                  setAreaInput(e.target.value);
                                  setShowAreaDropdown(true);
                                }}
                                onFocus={() => setShowAreaDropdown(true)}
                                placeholder="Type or select an area"
                                className="bg-white dark:bg-gray-800 border-orange-100 dark:border-gray-700 rounded-xl focus:border-orange-300 focus:ring focus:ring-orange-200 dark:focus:ring-orange-900/30 pl-10 transition-all"
                              />
                              <MapPin className="h-5 w-5 text-orange-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                            </div>
                            
                            {showAreaDropdown && (
                              <motion.div 
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 border border-orange-100 dark:border-gray-700 rounded-xl shadow-lg max-h-60 overflow-auto"
                              >
                                {filteredAreas.length > 0 ? (
                                  filteredAreas.map((area, idx) => (
                                    <div
                                      key={idx}
                                      className="px-4 py-3 hover:bg-orange-50 dark:hover:bg-gray-700 cursor-pointer text-gray-900 dark:text-gray-100 text-sm flex items-center gap-2 transition-colors"
                                      onClick={() => handleAreaSelect(area)}
                                    >
                                      <MapPin className="h-4 w-4 text-orange-400" />
                                      {area}
                                    </div>
                                  ))
                                ) : (
                                  <div className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">
                                    No areas found. Type to add a custom area.
                                  </div>
                                )}
                              </motion.div>
                            )}
                          </div>

                          {/* Shop Input */}
                          <div ref={shopRef} className="relative space-y-2">
                            <label className="text-sm font-medium flex items-center gap-2 text-gray-700 dark:text-gray-300">
                              <Store className="h-4 w-4 text-orange-500" />
                              Select Shop
                            </label>
                            <div className="relative">
                              <Input
                                value={shopInput}
                                onChange={(e) => {
                                  setShopInput(e.target.value);
                                  setShowShopDropdown(true);
                                }}
                                onFocus={() => setShowShopDropdown(true)}
                                placeholder={areaInput ? "Type or select a shop" : "Select an area first"}
                                className="bg-white dark:bg-gray-800 border-orange-100 dark:border-gray-700 rounded-xl focus:border-orange-300 focus:ring focus:ring-orange-200 dark:focus:ring-orange-900/30 pl-10 transition-all"
                                disabled={!areaInput}
                              />
                              <Store className="h-5 w-5 text-orange-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                            </div>
                            
                            {showShopDropdown && areaInput && (
                              <motion.div 
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 border border-orange-100 dark:border-gray-700 rounded-xl shadow-lg max-h-60 overflow-auto"
                              >
                                {filteredShops.length > 0 ? (
                                  filteredShops.map((shop, idx) => (
                                    <div
                                      key={idx}
                                      className="px-4 py-3 hover:bg-orange-50 dark:hover:bg-gray-700 cursor-pointer text-gray-900 dark:text-gray-100 text-sm flex items-center justify-between transition-colors"
                                      onClick={() => handleShopSelect(shop.restaurantName)}
                                    >
                                      <div className="flex items-center gap-2">
                                        <Store className="h-4 w-4 text-orange-400" />
                                        <span>{shop.restaurantName}</span>
                                      </div>
                                      <Badge variant="outline" className="text-xs bg-orange-50 dark:bg-gray-700 text-orange-600 dark:text-orange-400 border-orange-200 dark:border-orange-800">
                                        {shop.areaName}
                                      </Badge>
                                    </div>
                                  ))
                                ) : (
                                  <div className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">
                                    No shops found. Type to add a custom shop.
                                  </div>
                                )}
                              </motion.div>
                            )}
                          </div>
                        </div>
                      )}
                      
                      {/* Selection confirmation */}
                      {(areaInput || shopInput) && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="mt-3 p-3 bg-orange-50 dark:bg-orange-900/20 rounded-xl border border-orange-100 dark:border-orange-900/30"
                        >
                          <p className="text-sm font-medium text-orange-700 dark:text-orange-300 flex items-center gap-2">
                            <Check className="h-4 w-4 flex-shrink-0" />
                            <span>
                              We'll try to buy from{' '}
                              <span className="font-semibold">
                                {shopInput ? shopInput : areaInput}
                              </span>
                            </span>
                          </p>
                        </motion.div>
                      )}
                    </div>
                  </motion.div>
                </motion.div>
              )}

              {/* Step 3: Delivery & Contact */}
              {currentStep === 2 && (
                <motion.div
                  key="step-3"
                  custom={currentStep}
                  variants={slideVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  className="space-y-5"
                >
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="space-y-5"
                  >
                    {/* Delivery Location */}
                    <div className="flex flex-col sm:flex-row sm:items-start sm:gap-4">
                      <div className="bg-orange-100 dark:bg-orange-900/30 p-3 rounded-full shrink-0 mb-3 sm:mb-0 sm:mt-1 hidden sm:block">
                        <MapPin className="h-6 w-6 text-orange-500" />
                      </div>
                      
                      <div className="space-y-3 flex-1">
                        <div>
                          <h3 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-white">
                            Where should we deliver?
                          </h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                            Tell us where to bring your order
                          </p>
                        </div>
                        
                        <FormField
                          control={form.control}
                          name="deliveryLocation"
                          render={({ field }) => (
                            <FormItem>
                              <FormControl>
                                <div className="relative">
                                  <Textarea 
                                    {...field} 
                                    className="min-h-[80px] resize-y bg-white dark:bg-gray-800 border-orange-100 dark:border-gray-700 rounded-xl pl-10 focus:border-orange-300 focus:ring focus:ring-orange-200 dark:focus:ring-orange-900/30 transition-all"
                                    placeholder="Enter your full delivery address with landmarks"
                                  />
                                  <MapPin className="h-5 w-5 text-orange-400 absolute left-3 top-3" />
                                </div>
                              </FormControl>
                              <FormDescription className="text-xs text-gray-500 dark:text-gray-500">
                                Include any helpful landmarks or delivery instructions
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                    
                    {/* Personal Details */}
                    <div className="flex flex-col sm:flex-row sm:items-start sm:gap-4 pt-3">
                      <div className="bg-orange-100 dark:bg-orange-900/30 p-3 rounded-full shrink-0 mb-3 sm:mb-0 sm:mt-1 hidden sm:block">
                        <User className="h-6 w-6 text-orange-500" />
                      </div>
                      
                      <div className="space-y-3 flex-1">
                        <div>
                          <h3 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-white">
                            Contact Details
                          </h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                            How can we reach you?
                          </p>
                        </div>
                        
                        <div className="space-y-4">
                          {/* Name */}
                          <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                              <FormItem>
                                <FormControl>
                                  <div className="relative">
                                    <Input 
                                      {...field} 
                                      className="h-12 bg-white dark:bg-gray-800 border-orange-100 dark:border-gray-700 rounded-xl pl-10 focus:border-orange-300 focus:ring focus:ring-orange-200 dark:focus:ring-orange-900/30 transition-all"
                                      placeholder="Your full name"
                                      autoComplete="name"
                                    />
                                    <User className="h-5 w-5 text-orange-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                                  </div>
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          {/* Phone */}
                          <FormField
                            control={form.control}
                            name="phoneNumber"
                            render={({ field }) => (
                              <FormItem>
                                <FormControl>
                                  <div className="relative">
                                    <Input 
                                      {...field} 
                                      type="tel" 
                                      inputMode="tel" 
                                      className="h-12 bg-white dark:bg-gray-800 border-orange-100 dark:border-gray-700 rounded-xl pl-10 focus:border-orange-300 focus:ring focus:ring-orange-200 dark:focus:ring-orange-900/30 transition-all"
                                      placeholder="Your phone number"
                                      autoComplete="tel"
                                    />
                                    <Phone className="h-5 w-5 text-orange-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                                  </div>
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        
                        {/* Additional Info - collapsible on mobile */}
                        <div className="pt-2">
                          <details className="group">
                            <summary className="flex items-center gap-2 cursor-pointer text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                              <MessageSquare className="h-4 w-4 text-orange-500" />
                              <span>Additional details (optional)</span>
                              <ChevronRight className="h-4 w-4 ml-auto transition-transform group-open:rotate-90" />
                            </summary>
                            <FormField
                              control={form.control}
                              name="additionalInfo"
                              render={({ field }) => (
                                <FormItem>
                                  <FormControl>
                                    <Textarea 
                                      {...field} 
                                      className="min-h-[60px] resize-y bg-white dark:bg-gray-800 border-orange-100 dark:border-gray-700 rounded-xl focus:border-orange-300 focus:ring focus:ring-orange-200 dark:focus:ring-orange-900/30 transition-all"
                                      placeholder="Special instructions or notes"
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </details>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Navigation Buttons */}
          <div className="flex justify-between pt-4 border-t border-orange-100 dark:border-gray-700">
            {currentStep > 0 ? (
              <Button 
                type="button"
                onClick={prevStep}
                variant="outline"
                className="border-orange-200 dark:border-gray-700 text-orange-600 dark:text-orange-400 hover:bg-orange-50 dark:hover:bg-gray-800 h-12 w-24"
              >
                <ChevronLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            ) : (
              <div></div> // Empty div to maintain spacing
            )}

            {currentStep < formSteps.length - 1 ? (
              <Button 
                type="button"
                onClick={nextStep}
                className="bg-orange-500 hover:bg-orange-600 text-white h-12 px-6"
                disabled={!isStepValid[currentStep]}
              >
                Continue
                <ChevronRight className="h-4 w-4 ml-2" />
              </Button>
            ) : (
              <div>
                {loading ? (
                  <LoadingBar isLoading={loading} isComplete={complete} />
                ) : (
                  <Button 
                    type="submit" 
                    className="bg-orange-500 hover:bg-orange-600 text-white h-12 px-6 flex items-center gap-2"
                    disabled={!isStepValid[currentStep]}
                  >
                    <span>Place Order</span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                )}
              </div>
            )}
          </div>
        </form>
      </Form>

      {/* Mobile Search Modal */}
      <AnimatePresence>
        {showMobileSearch && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex flex-col"
          >
            <motion.div 
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25 }}
              className="mt-auto bg-white dark:bg-gray-900 rounded-t-2xl p-4 pt-6 pb-8 max-h-[85vh] overflow-auto"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">
                  {mobileSearchType === 'area' ? 'Select Area' : 'Select Shop'}
                </h3>
                <Button 
                  type="button" 
                  variant="ghost" 
                  size="icon"
                  onClick={() => setShowMobileSearch(false)}
                  className="h-8 w-8 rounded-full"
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>
              
              {/* Search Input */}
              <div className="relative mb-4">
                <Input
                  value={mobileSearchType === 'area' ? areaInput : shopInput}
                  onChange={(e) => {
                    if (mobileSearchType === 'area') {
                      setAreaInput(e.target.value);
                    } else {
                      setShopInput(e.target.value);
                    }
                  }}
                  placeholder={`Search for a ${mobileSearchType}...`}
                  className="h-12 pl-10 bg-white dark:bg-gray-800 border-orange-100 dark:border-gray-700 rounded-xl"
                  autoFocus
                />
                <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
                  {mobileSearchType === 'area' ? (
                    <MapPin className="h-5 w-5 text-orange-400" />
                  ) : (
                    <Store className="h-5 w-5 text-orange-400" />
                  )}
                </div>
              </div>
              
              {/* Search Results */}
              <div className="space-y-1 max-h-[60vh] overflow-auto rounded-xl border border-orange-100 dark:border-gray-700">
                {mobileSearchType === 'area' ? (
                  filteredAreas.length > 0 ? (
                    filteredAreas.map((area, idx) => (
                      <div
                        key={idx}
                        className="p-4 hover:bg-orange-50 dark:hover:bg-gray-800 cursor-pointer text-gray-900 dark:text-gray-100 flex items-center gap-3 transition-colors"
                        onClick={() => handleAreaSelect(area)}
                      >
                        <MapPin className="h-5 w-5 text-orange-400 flex-shrink-0" />
                        <span className="font-medium">{area}</span>
                      </div>
                    ))
                  ) : (
                    <div className="p-6 text-center text-gray-500 dark:text-gray-400">
                      <p>No areas found. Enter a custom area.</p>
                    </div>
                  )
                ) : (
                  filteredShops.length > 0 ? (
                    filteredShops.map((shop, idx) => (
                      <div
                        key={idx}
                        className="p-4 hover:bg-orange-50 dark:hover:bg-gray-800 cursor-pointer text-gray-900 dark:text-gray-100 flex items-center justify-between transition-colors"
                        onClick={() => handleShopSelect(shop.restaurantName)}
                      >
                        <div className="flex items-center gap-3">
                          <Store className="h-5 w-5 text-orange-400 flex-shrink-0" />
                          <span className="font-medium">{shop.restaurantName}</span>
                        </div>
                        <Badge variant="outline" className="text-xs bg-orange-50 dark:bg-gray-700 text-orange-600 dark:text-orange-400">
                          {shop.areaName}
                        </Badge>
                      </div>
                    ))
                  ) : (
                    <div className="p-6 text-center text-gray-500 dark:text-gray-400">
                      <p>No shops found. Enter a custom shop name.</p>
                    </div>
                  )
                )}
                
                {/* Custom Entry Option */}
                {(mobileSearchType === 'area' ? areaInput : shopInput) && (
                  <div
                    className="p-4 bg-orange-50 dark:bg-orange-900/20 cursor-pointer text-orange-700 dark:text-orange-300 flex items-center gap-3"
                    onClick={() => {
                      if (mobileSearchType === 'area') {
                        handleAreaSelect(areaInput);
                      } else {
                        handleShopSelect(shopInput);
                      }
                    }}
                  >
                    <div className="bg-orange-100 dark:bg-orange-800/30 p-1 rounded-full">
                      <Check className="h-4 w-4" />
                    </div>
                    <span className="font-medium">
                      Use "{mobileSearchType === 'area' ? areaInput : shopInput}"
                    </span>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Success Animation */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 flex items-center justify-center bg-black/60 z-50 p-4"
            onClick={() => setShowSuccess(false)}
          >
            <motion.div 
              className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-xl max-w-xs sm:max-w-md w-full mx-auto text-center"
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              transition={{ type: "spring", damping: 25 }}
              onClick={(e) => e.stopPropagation()}
            >
              <motion.div 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", delay: 0.1, damping: 10 }}
                className="mx-auto bg-green-100 dark:bg-green-900/30 rounded-full p-3 w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center mb-4"
              >
                <Check className="h-8 w-8 sm:h-10 sm:w-10 text-green-600 dark:text-green-400" />
              </motion.div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">Order Placed!</h2>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Your order has been successfully submitted. We'll contact you shortly!
              </p>
              <Button
                onClick={() => setShowSuccess(false)}
                className="bg-orange-500 hover:bg-orange-600 text-white w-full h-12 rounded-xl"
              >
                Done
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default StaticDeliveryForm;