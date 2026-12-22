import { Form } from "@/components/ui/form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import DetailsSection from "./DetailsSection";
import { Separator } from "@/components/ui/separator";
import CuisinesSection from "./CuisinesSection";
import MenuSection from "./MenuSection";
import ImageSection from "./ImageSection";
import LoadingButton from "@/components/LoadingButton";
import { Button } from "@/components/ui/button";
import { Restaurant } from "@/types";
import { useEffect } from "react";
import { m } from "framer-motion";
import { 
  Store, 
  MapPin, 
  Clock, 
  Utensils, 
  Menu, 
  Image,
  Save,
  Loader2
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const dashboardCard =
  "rounded-[20px] border border-ago-line bg-white";

const formSchema = z
  .object({
    restaurantName: z.string({
      required_error: "Restaurant name is required",
    }),
    phoneNumber: z.string({  // Add phone number validation
      required_error: "Phone number is required",
    }).min(10, "Phone number must be at least 10 digits"),
    areaName: z.string({
      required_error: "Area name is required",
    }),
    location: z.string({
      required_error: "Location of your shop is required",
    }),
    estimateDeliveryTime: z.coerce.number({
      required_error: "Delivery time is required",
    }).min(1, "Delivery time must be at least 1 minute"),
    cuisines: z.array(z.string()).nonempty({
      message: "Please select at least one cuisine type",
    }),
    menuItems: z.array(
      z.object({
        name: z.string().min(1, "Item name is required"),
        price: z.coerce.number().min(0.01, "Price must be greater than 0"),
      })
    ).min(1, "At least one menu item is required"),
    imageUrl: z.string().optional(),
    imageFile: z.instanceof(File, { message: "Image is required" }).optional(),
  })
  .refine((data) => data.imageUrl || data.imageFile, {
    message: "Either image URL or image file must be provided",
    path: ["imageFile"],
  });

type RestaurantFormData = z.infer<typeof formSchema>;

type Props = {
  restaurant?: Restaurant;
  onSave: (restaurantFormData: FormData) => void;
  isLoading: boolean;
};

const ManageRestaurantForm = ({ onSave, isLoading, restaurant }: Props) => {
  const form = useForm<RestaurantFormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      cuisines: [],
      menuItems: [{ name: "", price: 0 }],
      estimateDeliveryTime: 30,
    },
  });

  useEffect(() => {
    if (!restaurant) {
      return;
    }

    const menuItemsFormatted = restaurant.menuItems.map((item) => ({
      ...item,
      price: parseFloat(item.price.toFixed(2)),
    }));

    const updatedRestaurant = {
      ...restaurant,
      menuItems: menuItemsFormatted,
    };

    form.reset(updatedRestaurant);
  }, [form, restaurant]);

  const onSubmit = (formDataJson: RestaurantFormData) => {
    const formData = new FormData();
    formData.append("restaurantName", formDataJson.restaurantName);
    formData.append("phoneNumber", formDataJson.phoneNumber); // Add this line
    formData.append("areaName", formDataJson.areaName);
    formData.append("location", formDataJson.location);
    formData.append(
      "estimateDeliveryTime",
      formDataJson.estimateDeliveryTime.toString()
    );
    formDataJson.cuisines.forEach((cuisine, index) => {
      formData.append(`cuisines[${index}]`, cuisine);
    });
    formDataJson.menuItems.forEach((menuItem, index) => {
      formData.append(`menuItems[${index}][name]`, menuItem.name);
      formData.append(`menuItems[${index}][price]`, menuItem.price.toString());
    });
    if (formDataJson.imageFile) {
      formData.append(`imageFile`, formDataJson.imageFile);
    }
    onSave(formData);
  };

  const sections = [
    {
      title: "Restaurant Details",
      description: "Basic information about your restaurant",
      icon: <Store className="w-5 h-5" />,
      component: <DetailsSection />,
    },
    {
      title: "Cuisine Types",
      description: "Select the types of cuisine you offer",
      icon: <Utensils className="w-5 h-5" />,
      component: <CuisinesSection />,
    },
    {
      title: "Menu Items",
      description: "Add and manage your restaurant menu",
      icon: <Menu className="w-5 h-5" />,
      component: <MenuSection />,
    },
    {
      title: "Restaurant Image",
      description: "Upload an image that represents your restaurant",
      icon: <Image className="w-5 h-5" />,
      component: <ImageSection />,
    },
  ];

  return (
    <div className="max-w-4xl mx-auto">
      <m.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {/* Header */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-ago-ink mb-2 text-balance">
            {restaurant ? "Update shop" : "Create shop"}
          </h2>
          <p className="text-ago-muted text-pretty">
            {restaurant
              ? "Update your shop information and menu on AGO Deliver"
              : "Set up your shop to start receiving orders"}
          </p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {sections.map((section, index) => (
              <m.div
                key={section.title}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className={`overflow-hidden ${dashboardCard}`}>
                  <CardHeader className="bg-ago-sand border-b border-ago-line">
                    <CardTitle className="flex items-center gap-3 text-ago-ink">
                      <div className="p-2 bg-ago-sand rounded-[20px]">
                        <div className="text-ago-green-deep">
                          {section.icon}
                        </div>
                      </div>
                      {section.title}
                    </CardTitle>
                    <CardDescription>{section.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="pt-6">
                    {section.component}
                  </CardContent>
                </Card>
              </m.div>
            ))}

            {/* Submit Button */}
            <m.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="flex justify-end gap-4 pt-6"
            >
              <Button
                type="button"
                variant="outline"
                className="border-ago-line text-ago-ink hover:bg-white"
                onClick={() => form.reset()}
                disabled={isLoading}
              >
                Reset Form
              </Button>
              <Button 
                type="submit" 
                disabled={isLoading}
                className="min-w-[120px] inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-ago-green px-4 text-sm font-bold text-white transition-[transform,background-color] hover:bg-ago-green-deep active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    {restaurant ? "Update" : "Create"} Restaurant
                  </>
                )}
              </Button>
            </m.div>
          </form>
        </Form>
      </m.div>
    </div>
  );
};

export default ManageRestaurantForm;