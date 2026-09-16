export const STAFF_DASHBOARD_PREFIXES = [
  "/super-admin",
  "/delivery-dashboard",
  "/handler-dashboard",
  "/manage-shop",
  "/vendor",
  "/rider-onboarding",
] as const;

export function isStaffDashboardPath(pathname: string) {
  return STAFF_DASHBOARD_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}
