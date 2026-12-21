import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap rounded-full border-[1.5px] border-transparent font-semibold tracking-[-0.005em] outline-none transition-[background-color,border-color,color,transform,box-shadow] duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100 disabled:pointer-events-none disabled:opacity-55 [&_svg]:size-[18px] [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "border-bold bg-accent text-accent-on shadow-pop-sm hover:bg-accent-hover",
        secondary: "border-bold bg-surface-raised text-fg-primary hover:bg-surface-overlay",
        outline: "border-bold bg-transparent text-fg-primary hover:bg-surface-raised",
        ghost: "text-fg-primary hover:bg-surface-raised",
        soft: "bg-accent-soft text-accent-link hover:bg-accent-soft/70",
        danger: "border-bold bg-danger-solid text-danger-on shadow-pop-sm hover:brightness-105",
        "danger-ghost": "text-danger-fg hover:bg-danger-bg",
        link: "h-auto rounded-none border-0 px-0 text-accent-link underline-offset-4 hover:underline",
      },
      size: {
        sm: "h-8 px-3 text-[13px]",
        default: "h-10 px-4 text-sm",
        lg: "h-11 px-5 text-[15px]",
        icon: "size-10",
        "icon-sm": "size-9",
      },
    },
    defaultVariants: { variant: "primary", size: "default" },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp ref={ref} className={cn(buttonVariants({ variant, size, className }))} {...props} />;
  },
);
Button.displayName = "Button";

export { buttonVariants };
