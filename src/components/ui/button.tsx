import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-transparent font-semibold tracking-[-0.005em] outline-none transition-[background-color,border-color,color,box-shadow,scale] duration-150 ease-out active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring motion-reduce:transition-none disabled:pointer-events-none disabled:opacity-55 disabled:active:scale-100 [&_svg]:size-[18px] [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-brand-btn text-brand-btn-on hover:bg-brand-btn-hover",
        cta: "bg-cta text-cta-on hover:bg-cta-hover",
        secondary: "border-border-control bg-surface text-fg-primary hover:bg-surface-raised",
        outline: "border-border-control bg-transparent text-fg-primary hover:bg-surface-raised",
        ghost: "text-fg-secondary hover:bg-surface-raised hover:text-fg-primary",
        soft: "bg-accent-soft text-accent-link hover:bg-accent-soft/80",
        danger: "bg-danger-solid text-danger-on hover:brightness-110",
        "danger-ghost": "text-danger-fg hover:bg-danger-bg",
        link: "h-auto rounded-none border-0 px-0 text-accent-link underline-offset-4 hover:underline",
      },
      size: {
        sm: "h-11 px-3 text-[13px]",
        default: "h-11 px-4 text-sm",
        lg: "h-12 px-5 text-[15px]",
        icon: "size-11",
        "icon-sm": "size-11",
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
