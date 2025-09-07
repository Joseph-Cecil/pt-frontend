import { Restaurant } from "@/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Dot } from "lucide-react";

type Props = {
  restaurant: Restaurant;
};

const RestaurantInfo = ({ restaurant }: Props) => {
  return (
    <Card className="border-none bg-white dark:bg-gray-800 shadow-sm hover:shadow-md transition-all duration-300 border border-gray-100 dark:border-gray-700 rounded-xl overflow-hidden">
      <CardHeader className="pb-4 space-y-2">
        <CardTitle className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white tracking-tight leading-tight">
          {restaurant.restaurantName}
        </CardTitle>
        <CardDescription className="text-sm md:text-base text-gray-600 dark:text-gray-300 flex items-center gap-1">
          <span>{restaurant.location}</span>
          <span className="text-gray-400">•</span>
          <span>{restaurant.areaName}</span>
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-0 px-0 pb-4">
        <div className="flex flex-wrap items-center gap-2">
          {restaurant.cuisines.map((cuisine, index) => (
            <span
              key={index}
              className="px-3 py-1.5 text-xs md:text-sm font-medium bg-orange-50 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 rounded-full border border-orange-100 dark:border-orange-800"
            >
              {cuisine}
            </span>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default RestaurantInfo;