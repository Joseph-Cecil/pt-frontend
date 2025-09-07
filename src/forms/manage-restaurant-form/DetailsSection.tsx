import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Phone, Store, MapPin, Clock, Navigation } from "lucide-react";
import { useFormContext } from "react-hook-form";

const DetailsSection = () => {
  const { control } = useFormContext();
  
  return (
    <div className="space-y-6">
      <div className="border-b pb-4 mb-2">
        <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200">Shop Details</h2>
        <FormDescription className="text-sm text-gray-500 mt-1">
          Enter accurate information to help customers find and contact your shop
        </FormDescription>
      </div>
      
      {/* Basic Information Group */}
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField 
          control={control} 
          name="restaurantName" 
          render={({field}) => (
            <FormItem>
              <FormLabel className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                <Store className="h-4 w-4 text-orange-500" />
                Shop Name
              </FormLabel>
              <FormControl>
                <Input 
                  {...field} 
                  className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                  placeholder="Enter your shop's name"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={control}
          name="phoneNumber"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                <Phone className="h-4 w-4 text-orange-500" />
                Phone Number
              </FormLabel>
              <FormControl>
                <Input 
                  {...field} 
                  placeholder="e.g., +233 XX XXX XXXX" 
                  type="tel"
                  inputMode="tel"
                  className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
      
      {/* Location Group */}
      <div className="pt-2 border-t border-gray-100 dark:border-gray-800">
        <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-4">Location Information</h3>
        
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField 
            control={control} 
            name="areaName" 
            render={({field}) => (
              <FormItem>
                <FormLabel className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                  <MapPin className="h-4 w-4 text-orange-500" />
                  Area Name
                </FormLabel>
                <FormControl>
                  <Input 
                    {...field} 
                    className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700" 
                    placeholder="e.g., Accra Central, Tema"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField 
            control={control} 
            name="location" 
            render={({field}) => (
              <FormItem>
                <FormLabel className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                  <Navigation className="h-4 w-4 text-orange-500" />
                  Shop Address
                </FormLabel>
                <FormControl>
                  <Input 
                    {...field} 
                    className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700" 
                    placeholder="Detailed address for deliveries"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
      </div>
      
      {/* Delivery Settings */}
      <div className="pt-2 border-t border-gray-100 dark:border-gray-800">
        <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-4">Delivery Settings</h3>
        
        <FormField 
          control={control} 
          name="estimateDeliveryTime" 
          render={({field}) => (
            <FormItem className="max-w-xs">
              <FormLabel className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                <Clock className="h-4 w-4 text-orange-500" />
                Estimated Pickup Time
              </FormLabel>
              <FormControl>
                <div className="relative">
                  <Input 
                    {...field} 
                    className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 pr-12" 
                    placeholder="30"
                    type="number"
                    min="1"
                    step="1"
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-500">
                    minutes
                  </div>
                </div>
              </FormControl>
              <FormDescription>
                How long it typically takes to prepare orders for pickup
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
    </div>
  );
};

export default DetailsSection;