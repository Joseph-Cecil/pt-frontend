import { Button } from "@/components/ui/button";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useFormContext } from "react-hook-form";
import { Trash2, Menu, DollarSign } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

type Props = {
  index: number;
  removeMenuItem: () => void;
  isLast: boolean; // Add this to know if it's the last item
}

const MenuItemInput = ({ index, removeMenuItem, isLast }: Props) => {
  const { control, watch } = useFormContext();
  const [isHovered, setIsHovered] = useState(false);
  
  // Get current values to display in confirmation and for validation
  const itemName = watch(`menuItems.${index}.name`);
  const itemPrice = watch(`menuItems.${index}.price`);
  
  const handleRemove = () => {
    if (itemName || itemPrice) {
      // Confirmation for items with data
      const confirmation = window.confirm(`Remove "${itemName || 'this item'}"?`);
      if (confirmation) {
        removeMenuItem();
        toast.success("Menu item removed");
      }
    } else {
      // No confirmation needed for empty items
      removeMenuItem();
    }
  };

  return (
    <div 
      className={`relative rounded-[4px] border p-4 transition-all duration-200
        ${isHovered ? 'bg-ago-sand dark:bg-gray-800/40' : 'bg-white dark:bg-gray-800/20'}
        ${isLast ? 'border-dashed border-ago-line dark:border-gray-700' : 'border-ago-line dark:border-gray-700'}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Drag handle (decorative for now) */}
      <div className="absolute left-3 top-1/2 -translate-y-1/2 cursor-grab text-ago-muted opacity-60 hidden sm:block">
        <Menu className="h-5 w-5" />
      </div>
      
      {/* Remove button - top right on hover */}
      <div className={`absolute -top-3 -right-3 transition-opacity duration-200 ${isHovered ? 'opacity-100' : 'opacity-0'}`}>
        <Button aria-label="Remove menu item"
          type="button"
          onClick={handleRemove}
          size="sm"
          variant="destructive"
          className="h-6 w-6 rounded-full p-0"
          title="Remove item"
        >
          <Trash2 aria-hidden="true" className="h-3 w-3" />
        </Button>
      </div>
      
      {/* Item number badge */}
      <div className="absolute -top-3 left-3 bg-surface dark:bg-gold/20 text-ink dark:text-gold text-xs font-medium px-2 py-0.5 rounded-[4px]">
        Item {index + 1}
      </div>
      
      {/* Menu item form fields */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 pt-2 pl-0 sm:pl-6">
        {/* Name field - takes more space */}
        <div className="sm:col-span-7">
          <FormField
            control={control}
            name={`menuItems.${index}.name`}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-ago-ink dark:text-gray-300">
                  Item Name
                </FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    placeholder="e.g., Jollof Rice, Fried Chicken"
                    className="bg-white dark:bg-gray-800 border-ago-line dark:border-gray-700"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        
        {/* Price field - takes less space */}
        <div className="sm:col-span-5">
          <FormField
            control={control}
            name={`menuItems.${index}.price`}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-ago-ink dark:text-gray-300">
                  Price (₵)
                </FormLabel>
                <FormControl>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                      <DollarSign className="h-4 w-4 text-ago-muted" />
                    </div>
                    <Input
                      {...field}
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="15.00"
                      className="pl-9 bg-white dark:bg-gray-800 border-ago-line dark:border-gray-700"
                    />
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        
        {/* Mobile-only remove button - shown at the bottom */}
        <div className="sm:hidden w-full flex justify-end">
          <Button
            type="button"
            onClick={handleRemove}
            variant="outline"
            size="sm"
            className="text-ago-red border-ago-red-tint hover:bg-ago-red-tint hover:text-ago-red-deep"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Remove Item
          </Button>
        </div>
      </div>
    </div>
  );
};

export default MenuItemInput;