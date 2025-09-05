import { useState, useEffect, useRef } from "react";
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

const formSchema = z.object({
  order: z.string().min(1, "Order is required"),
  name: z.string().min(1, "Name is required"),
  phoneNumber: z.string().min(1, "Phone number is required"),
  location: z.string().optional(),
  deliveryLocation: z.string().min(1, "Delivery Location is required"),
  additionalInfo: z.string().optional(),
});

type UserFormData = z.infer<typeof formSchema>;

type Props = {
  onSave: (data: UserFormData) => void;
  initialArea?: string;
  initialShop?: string;
};

const StaticDeliveryForm = ({ onSave, initialArea, initialShop }: Props) => {
  const [loading, setLoading] = useState(false);
  const [complete, setComplete] = useState(false);
  const { areas } = useGetAreas();
  
  // Input states
  const [areaInput, setAreaInput] = useState(initialArea || "");
  const [shopInput, setShopInput] = useState(initialShop || "");
  
  // Dropdown states
  const [showAreaDropdown, setShowAreaDropdown] = useState(false);
  const [showShopDropdown, setShowShopDropdown] = useState(false);
  
  // Filtered results
  const [filteredAreas, setFilteredAreas] = useState<string[]>([]);
  
  // Refs for dropdown handling
  const areaRef = useRef<HTMLDivElement>(null);
  const shopRef = useRef<HTMLDivElement>(null);
  
  // Get shops based on selected area
  const { shops } = useGetShopsByArea(areaInput);
  const [filteredShops, setFilteredShops] = useState<any[]>([]);

  const form = useForm<UserFormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      location: initialShop || initialArea || "",
    }
  });

  // Update location when area or shop changes
  useEffect(() => {
    if (shopInput) {
      form.setValue("location", shopInput);
    } else if (areaInput) {
      form.setValue("location", areaInput);
    }
  }, [areaInput, shopInput, form]);

  // Filter areas based on input
  useEffect(() => {
    if (areaInput.trim() !== "") {
      const filtered = areas.filter(area => 
        area.toLowerCase().includes(areaInput.toLowerCase())
      );
      setFilteredAreas(filtered);
    } else {
      setFilteredAreas(areas);
    }
  }, [areaInput, areas]);

  // Filter shops based on input
  useEffect(() => {
    if (shopInput.trim() !== "") {
      const filtered = shops.filter(shop => 
        shop.restaurantName.toLowerCase().includes(shopInput.toLowerCase())
      );
      setFilteredShops(filtered);
    } else {
      setFilteredShops(shops);
    }
  }, [shopInput, shops]);

  // Initialize form values when initial props are provided
  useEffect(() => {
    if (initialArea) {
      setAreaInput(initialArea);
    }
    if (initialShop) {
      setShopInput(initialShop);
    }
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

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleAreaSelect = (area: string) => {
    setAreaInput(area);
    setShowAreaDropdown(false);
    setShopInput(""); // Reset shop when area changes
  };

  const handleShopSelect = (shop: string) => {
    setShopInput(shop);
    setShowShopDropdown(false);
  };

  const handleSubmit = async (data: UserFormData) => {
    setLoading(true);
    setComplete(false);
    await onSave(data);
    setComplete(true);
    setLoading(false);
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(handleSubmit)}
        className="space-y-4 bg-black-50 rounded-lg md:p-10 color lg:-mt-10 max-h-[75vh] overflow-y-auto pb-24"
      >
        <FormField
          control={form.control}
          name="order"
          render={({ field }) => (
            <FormItem>
              <FormLabel>What would you like to order?</FormLabel>
              <FormControl>
                <Textarea {...field} className="bg-white" style={{ color: "black" }} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Area Autocomplete - Optional */}
          <div ref={areaRef} className="relative">
            <FormLabel>
              Which area should we buy from? <span className="text-gray-500 text-sm">(optional)</span>
            </FormLabel>
            <Input
              value={areaInput}
              onChange={(e) => {
                setAreaInput(e.target.value);
                setShowAreaDropdown(true);
              }}
              onFocus={() => setShowAreaDropdown(true)}
              placeholder="Type or select an area (optional)"
              className="bg-white text-black"
            />
            {showAreaDropdown && filteredAreas.length > 0 && (
              <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto">
                {filteredAreas.map((area) => (
                  <div
                    key={area}
                    className="px-4 py-2 hover:bg-gray-100 cursor-pointer text-black"
                    onClick={() => handleAreaSelect(area)}
                  >
                    {area}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Shop Autocomplete - Optional */}
          <div ref={shopRef} className="relative">
            <FormLabel>
              Which shop should we buy from? <span className="text-gray-500 text-sm">(optional)</span>
            </FormLabel>
            <Input
              value={shopInput}
              onChange={(e) => {
                setShopInput(e.target.value);
                setShowShopDropdown(true);
              }}
              onFocus={() => setShowShopDropdown(true)}
              placeholder={areaInput ? "Type or select a shop (optional)" : "Select an area first"}
              className="bg-white text-black"
              disabled={!areaInput}
            />
            {showShopDropdown && areaInput && filteredShops.length > 0 && (
              <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto">
                {filteredShops.map((shop) => (
                  <div
                    key={shop._id}
                    className="px-4 py-2 hover:bg-gray-100 cursor-pointer text-black"
                    onClick={() => handleShopSelect(shop.restaurantName)}
                  >
                    {shop.restaurantName}
                  </div>
                ))}
              </div>
            )}
            {areaInput && (
              <FormDescription className="text-xs text-gray-500 mt-1">
                You can also type your own shop name if it's not listed
              </FormDescription>
            )}
          </div>
        </div>

        <FormField
          control={form.control}
          name="deliveryLocation"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Where would you like to receive your order?</FormLabel>
              <FormControl>
                <Input {...field} className="bg-white" style={{ color: "black" }} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex flex-col md:flex-row gap-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>What is your name?</FormLabel>
                <FormControl>
                  <Input {...field} className="bg-white" style={{ color: "black" }} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="phoneNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Phone number</FormLabel>
                <FormControl>
                  <Input {...field} type="tel" inputMode="numeric" pattern="[0-9]*" className="bg-white" style={{ color: "black" }} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="additionalInfo"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Additional information <span className="text-gray-500 text-sm">(optional)</span></FormLabel>
                <FormControl>
                  <Input {...field} className="bg-white" style={{ color: "black" }} placeholder="Any special instructions" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <br/>
        {loading ? <LoadingBar isLoading={loading} isComplete={complete} />: 
        <Button type="submit" className="bg-orange-500" disabled={loading}>
           Submit
        </Button>}
      </form>
    </Form>
  );
};

export default StaticDeliveryForm;