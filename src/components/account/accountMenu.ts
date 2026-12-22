import { Bell, Bike, CalendarClock, LifeBuoy, MapPin, Settings, type LucideIcon } from "lucide-react";

/** The You tab's sections: listed on the hub, and beside every sub-page on lg+. */
export const ACCOUNT_MENU: { to: string; label: string; hint: string; icon: LucideIcon }[] = [
  { to: "/places", label: "Places", hint: "Where we find you", icon: MapPin },
  { to: "/settings", label: "Settings", hint: "Name, phone, how we reach you", icon: Settings },
  { to: "/notifications", label: "Notifications", hint: "Order updates and news", icon: Bell },
  { to: "/scheduled", label: "Standing orders", hint: "Orders that repeat", icon: CalendarClock },
  { to: "/help", label: "Help", hint: "Talk to us", icon: LifeBuoy },
  { to: "/ride-with-us", label: "Ride with us", hint: "Earn as an Ago rider", icon: Bike },
];
