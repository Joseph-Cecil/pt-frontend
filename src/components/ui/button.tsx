import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const solidGreen =
  "border border-ago-green bg-ago-green text-white hover:bg-ago-green-deep hover:border-ago-green-deep";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-xl font-friendly text-sm font-bold ring-offset-white transition-[color,background-color,border-color,transform] duration-200 ease-classical focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ago-green focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-45 active:scale-[0.96]",
  {
    variants: {
      variant: {
        default: solidGreen,
        destructive:
          "border border-ago-red bg-ago-red text-white hover:bg-ago-red-deep hover:border-ago-red-deep",
        outline:
          "border border-ago-line bg-white text-ago-ink hover:border-ago-ink hover:bg-ago-sand",
        secondary:
          "border border-transparent bg-ago-sand text-ago-ink hover:bg-ago-green-tint",
        ghost:
          "border border-transparent bg-transparent text-ago-green-deep hover:bg-ago-green-tint",
        link: "border-transparent bg-transparent text-ago-green underline-offset-4 hover:underline",
        expandIcon: solidGreen,
        ringHover: solidGreen,
        shine: solidGreen,
        gooeyRight: solidGreen,
        gooeyLeft: solidGreen,
        linkHover1:
          "relative border-transparent bg-transparent text-ago-green after:absolute after:bottom-2 after:h-0.5 after:w-2/3 after:origin-bottom-left after:scale-x-100 after:rounded-full after:bg-ago-green after:transition-transform after:duration-300 after:ease-classical hover:after:origin-bottom-right hover:after:scale-x-0",
        linkHover2:
          "relative border-transparent bg-transparent text-ago-green after:absolute after:bottom-2 after:h-0.5 after:w-2/3 after:origin-bottom-right after:scale-x-0 after:rounded-full after:bg-ago-green after:transition-transform after:duration-300 after:ease-classical hover:after:origin-bottom-left hover:after:scale-x-100",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-xl px-3",
        lg: "h-12 rounded-xl px-8",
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
