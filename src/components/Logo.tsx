// src/components/Logo.jsx
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

type Props = {
  /** "light" for white/light backgrounds, "dark" for black or green ones. */
  tone?: "light" | "dark";
  className?: string;
};

const Logo = ({ tone = "light", className }: Props) => {
  return (
    <Link
      to="/"
      className={cn(
        "inline-flex items-baseline font-display text-[28px] font-extrabold leading-none tracking-[-0.03em] no-underline",
        tone === "light" ? "text-ago-ink hover:text-ago-ink" : "text-white hover:text-white",
        className
      )}
      aria-label="AGO Deliver homepage"
    >
      Ago
      {/* On green or black, "Deliver" goes sun yellow; green-on-green disappears. */}
      <span className={tone === "light" ? "text-ago-green" : "text-ago-sun"}>Deliver</span>
    </Link>
  );
};

export default Logo;
