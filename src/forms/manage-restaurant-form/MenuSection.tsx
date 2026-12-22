import { Button } from "@/components/ui/button";
import { FormDescription, FormField, FormItem } from "@/components/ui/form";
import { useFieldArray, useFormContext } from "react-hook-form";
import MenuItemInput from "./MenuItemInput";
import { Menu as MenuIcon, Plus, SortDesc, SortAsc } from "lucide-react";
import { useState } from "react";
import { m, AnimatePresence } from "framer-motion";

const MenuSection = () => {
  const { control, watch } = useFormContext();
  const [sortAscending, setSortAscending] = useState(true);

  const { fields, append, remove, move } = useFieldArray({
    control,
    name: "menuItems"
  });

  const menuItems = watch("menuItems");
  const hasItems = fields.length > 0;

  // Sort menu items if needed (currently just UI indication)
  const toggleSort = () => {
    setSortAscending(!sortAscending);
    
    // This would actually sort the items if implemented
    // Currently just for UI demonstration
    
    const sorted = [...fields].sort((a, b) => {
      const priceA = parseFloat(watch(`menuItems.${fields.indexOf(a)}.price`) || "0");
      const priceB = parseFloat(watch(`menuItems.${fields.indexOf(b)}.price`) || "0");
      return sortAscending ? priceA - priceB : priceB - priceA;
    });
    
    // Re-order fields
    sorted.forEach((item, newIndex) => {
      const oldIndex = fields.indexOf(item);
      if (oldIndex !== newIndex) {
        move(oldIndex, newIndex);
      }
    });
    
  };

  return (
    <div className="space-y-6">
      <div className="border-b pb-4 mb-2">
        <h2 className="text-xl font-semibold text-ago-ink flex items-center gap-2">
          <MenuIcon className="h-5 w-5 text-ago-green" />
          Menu Items
        </h2>
        <FormDescription className="text-sm text-ago-muted mt-1">
          Create your menu by adding items with clear names and accurate prices
        </FormDescription>
      </div>

      {hasItems && (
        <div className="flex justify-between items-center">
          <p className="text-sm text-ago-muted">
            {fields.length} item{fields.length !== 1 ? 's' : ''} in your menu
          </p>
          
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={toggleSort}
            className="text-xs"
          >
            {sortAscending ? (
              <>
                <SortAsc className="h-3.5 w-3.5 mr-1.5" />
                Price: Low to High
              </>
            ) : (
              <>
                <SortDesc className="h-3.5 w-3.5 mr-1.5" />
                Price: High to Low
              </>
            )}
          </Button>
        </div>
      )}

      <FormField 
        control={control} 
        name="menuItems" 
        render={() => (
          <FormItem className="space-y-4">
            <AnimatePresence initial={false}>
              {fields.length === 0 ? (
                <m.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-ago-sand border border-dashed border-ago-line rounded-[20px] p-8 text-center"
                >
                  <MenuIcon className="h-12 w-12 mx-auto text-ago-muted mb-3" />
                  <h3 className="text-lg font-medium text-ago-ink mb-1">No menu items yet</h3>
                  <p className="text-sm text-ago-muted mb-4 max-w-md mx-auto">
                    Start building your menu by adding your first item below. Each item should have a clear name and price.
                  </p>
                  <Button
                    type="button"
                    onClick={() => append({ name: "", price: "" })}
                    className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-ago-green px-4 text-sm font-bold text-white transition-[transform,background-color] hover:bg-ago-green-deep active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Your First Item
                  </Button>
                </m.div>
              ) : (
                <div className="space-y-4">
                  {fields.map((field, index) => (
                    <m.div
                      key={field.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <MenuItemInput 
                        index={index} 
                        removeMenuItem={() => remove(index)}
                        isLast={index === fields.length - 1}
                      />
                    </m.div>
                  ))}
                </div>
              )}
            </AnimatePresence>
          </FormItem>
        )}
      />

      {hasItems && (
        <div className="flex flex-col sm:flex-row justify-between pt-4 border-t border-ago-line">
          <div className="flex items-center gap-2 mb-4 sm:mb-0">
            <Button
              type="button"
              onClick={() => append({ name: "", price: "" })}
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-ago-green px-4 text-sm font-bold text-white transition-[transform,background-color] hover:bg-ago-green-deep active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Menu Item
            </Button>
            
            <p className="text-xs text-ago-muted">
              Add more items to your menu
            </p>
          </div>
          
          {fields.length >= 3 && (
            <div className="bg-ago-green-tint border border-ago-green-tint rounded-md p-3 text-xs text-ago-green-deep flex items-start gap-2 max-w-xs">
              <div className="min-w-4 pt-0.5">💡</div>
              <p>Tip: Keep your menu organized with clear descriptions and accurate pricing for the best customer experience.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default MenuSection;