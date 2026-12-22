import * as React from "react"
import { cn } from "@/lib/utils"

type ChipProps = React.HTMLAttributes<HTMLSpanElement> & {
  active?: boolean;
};

function Chip({ className, active = false, ...props }: ChipProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-[3px] px-2.5 py-0.5 text-[11px] tracking-wide",
        active
          ? "border border-ago-green text-ago-green-deep"
          : "chip-muted border border-ago-line",
        className
      )}
      {...props}
    />
  );
}

export { Chip }
