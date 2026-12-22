import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center rounded-[3px] border px-2.5 py-0.5 text-[11px] font-medium tracking-wide transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ago-green",
  {
    variants: {
      variant: {
        default:
          "border-ago-green bg-transparent text-ago-green-deep",
        secondary:
          "border-ago-line bg-transparent text-ago-ink/70",
        destructive:
          "border-destructive bg-transparent text-destructive",
        outline: "border-ago-green text-ago-green-deep",
        success:
          "border-transparent bg-ago-green-tint text-ago-green-deep",
        warning:
          "border-transparent bg-ago-sun-tint text-ago-sun-deep",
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
