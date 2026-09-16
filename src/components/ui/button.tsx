import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const outlinedGold =
  "border border-gold bg-transparent text-gold-deep hover:bg-gold/10 active:bg-gold/20";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-[4px] font-heading text-sm font-semibold ring-offset-paper transition-[color,background-color,border-color,transform] duration-200 ease-classical focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-45 active:scale-[0.96]",
  {
    variants: {
      variant: {
        default: outlinedGold,
        destructive:
          "border border-destructive bg-transparent text-destructive hover:bg-destructive/10",
        outline:
          "border border-divider bg-transparent text-ink hover:bg-ink/[0.07]",
        secondary:
          "border border-divider bg-transparent text-ink hover:bg-ink/[0.07]",
        ghost:
          "border border-transparent bg-transparent text-gold-deep hover:bg-gold/10",
        link: "border-transparent bg-transparent text-gold-deep underline-offset-4 hover:underline",
        expandIcon: outlinedGold,
        ringHover: outlinedGold,
        shine: outlinedGold,
        gooeyRight: outlinedGold,
        gooeyLeft: outlinedGold,
        linkHover1:
          "relative border-transparent bg-transparent text-gold-deep after:absolute after:bottom-2 after:h-px after:w-2/3 after:origin-bottom-left after:scale-x-100 after:bg-gold after:transition-transform after:duration-300 after:ease-classical hover:after:origin-bottom-right hover:after:scale-x-0",
        linkHover2:
          "relative border-transparent bg-transparent text-gold-deep after:absolute after:bottom-2 after:h-px after:w-2/3 after:origin-bottom-right after:scale-x-0 after:bg-gold after:transition-transform after:duration-300 after:ease-classical hover:after:origin-bottom-left hover:after:scale-x-100",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-[4px] px-3",
        lg: "h-11 rounded-[4px] px-8",
        icon: "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

interface IconProps {
  Icon: React.ElementType;
  iconPlacement: "left" | "right";
}

interface IconRefProps {
  Icon?: never;
  iconPlacement?: undefined;
}

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export type ButtonIconProps = IconProps | IconRefProps;

const Button = React.forwardRef<
  HTMLButtonElement,
  ButtonProps & ButtonIconProps
>(
  (
    {
      className,
      variant,
      size,
      asChild = false,
      Icon,
      iconPlacement,
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      >
        {Icon && iconPlacement === "left" && (
          <div className="w-0 translate-x-[0%] pr-0 opacity-0 transition-all duration-200 group-hover:w-5 group-hover:translate-x-100 group-hover:pr-2 group-hover:opacity-100">
            <Icon />
          </div>
        )}
        {props.children}
        {Icon && iconPlacement === "right" && (
          <div className="w-0 translate-x-[100%] pl-0 opacity-0 transition-all duration-200 group-hover:w-5 group-hover:translate-x-0 group-hover:pl-2 group-hover:opacity-100">
            <Icon />
          </div>
        )}
      </Comp>
    );
  }
);
Button.displayName = "Button";

// eslint-disable-next-line react-refresh/only-export-components
export { Button, buttonVariants };
