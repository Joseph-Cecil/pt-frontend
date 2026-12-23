const time = (d: Date) =>
  d.toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit", hour12: true }).replace(" ", "");

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

/**
 * Human dates for lists: "Just now", "12 min ago", "Today, 3:40pm",
 * "Yesterday, 9:10am", "Mon, 3:40pm" (this week), then "21 Dec" / "21 Dec 2025".
 * `withTime: false` drops the clock for tight rows ("Yesterday", "Mon").
 */
export function friendlyWhen(
  input?: string | number | Date | null,
  { withTime = true }: { withTime?: boolean } = {}
): string {
  if (!input) return "";
  const d = new Date(input);
  if (Number.isNaN(d.getTime())) return "";

  const now = new Date();
  const mins = Math.round((now.getTime() - d.getTime()) / 60000);
  if (mins >= 0 && mins < 1) return "Just now";
  if (mins >= 1 && mins < 60) return `${mins} min ago`;

  const at = (day: string) => (withTime ? `${day}, ${time(d)}` : day);
  const days = Math.round((startOfDay(now) - startOfDay(d)) / 86400000);
  if (days === 0) return at("Today");
  if (days === 1) return at("Yesterday");
  if (days > 1 && days < 7) return at(d.toLocaleDateString("en-GB", { weekday: "short" }));
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    ...(d.getFullYear() !== now.getFullYear() ? { year: "numeric" } : {}),
  });
}
