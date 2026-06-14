import { FormDescription, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { useFormContext } from "react-hook-form";
import { cuisineList } from "@/config/restaurant-options-config";
import CuisineCheckbox from "./CuisineCheckbox";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Utensils, Search } from "lucide-react";

const CuisinesSection = () => {
  const { control } = useFormContext();
  const [searchQuery, setSearchQuery] = useState("");
  
  const filteredCuisines = searchQuery 
    ? cuisineList.filter(cuisine => 
        cuisine.toLowerCase().includes(searchQuery.toLowerCase()))
    : cuisineList;
  
  return (
    <div className="space-y-6">
      <div className="border-b pb-4 mb-2">
        <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200 flex items-center gap-2">
          <Utensils className="h-5 w-5 text-orange-500" />
          Food Categories
        </h2>
        <FormDescription className="text-sm text-gray-500 mt-1">
          Select all food categories that your shop offers to help customers find your items
        </FormDescription>
      </div>
      
      {/* Search filter - only show if there are many cuisines */}
      {cuisineList.length > 10 && (
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Search categories..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
          />
        </div>
      )}
      
      <FormField control={control} name="cuisines" render={({ field }) => (
        <FormItem>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {filteredCuisines.length > 0 ? (
              filteredCuisines.map((cuisineItem, index) => (
                <CuisineCheckbox 
                  key={cuisineItem}
                  cuisine={cuisineItem} 
                  field={field} 
                />
              ))
            ) : (
              <div className="col-span-full text-center py-6 text-gray-500">
                No categories match your search. Try a different term.
              </div>
            )}
          </div>
          
          {field.value.length > 0 && (
            <div className="mt-4 p-3 bg-orange-50 dark:bg-orange-900/20 rounded-md border border-orange-100 dark:border-orange-800/30">
              <p className="text-sm text-orange-800 dark:text-orange-300 font-medium">
                Selected Categories: {field.value.length}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {field.value.map((selected: string) => (
                  <span 
                    key={selected}
                    className="px-2 py-1 bg-orange-100 dark:bg-orange-800/30 text-orange-800 dark:text-orange-300 text-xs rounded-full"
                  >
                    {selected}
                  </span>
                ))}
              </div>
            </div>
          )}
          
          <FormMessage />
        </FormItem>
      )} />
    </div>
  );
};

export default CuisinesSection;