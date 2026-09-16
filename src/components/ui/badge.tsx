import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center rounded-[3px] border px-2.5 py-0.5 text-[11px] font-medium tracking-wide transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-gold",
  {
    variants: {
      variant: {
        default:
          "border-gold bg-transparent text-gold-deep",
        secondary:
          "border-divider bg-transparent text-ink/70",
        destructive:
          "border-destructive bg-transparent text-destructive",
        outline: "border-gold text-gold-deep",
        success:
          "border-transparent bg-emerald-50 text-emerald-800",
        warning:
          "border-transparent bg-amber-50 text-amber-900",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
