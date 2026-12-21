import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[12px] font-semibold leading-5 whitespace-nowrap tabular-nums ring-1 ring-inset ring-black/15 dark:ring-white/15",
  {
    variants: {
      variant: {
        neutral: "bg-surface-raised text-fg-muted",
        outline: "border border-hairline-strong text-fg-muted",
        accent: "bg-accent-soft text-accent-link",
        ok: "bg-ok-bg text-ok-fg",
        success: "bg-ok-bg text-ok-fg",
        mid: "bg-mid-bg text-mid-fg",
        warn: "bg-warn-bg text-warn-fg",
        warning: "bg-warn-bg text-warn-fg",
        notice: "bg-notice-bg text-notice-fg",
        danger: "bg-danger-bg text-danger-fg",
        info: "bg-info-bg text-info-fg",
      },
    },
    defaultVariants: { variant: "neutral" },
  },
);

export type BadgeVariant = NonNullable<VariantProps<typeof badgeVariants>["variant"]>;

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {
  /** Decorative leading icon rendered at 12px. */
  icon?: React.ComponentType<{ className?: string }>;
}

export function Badge({ className, variant, icon: Icon, children, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props}>
      {Icon ? <Icon className="size-3 shrink-0" aria-hidden /> : null}
      {children}
    </span>
  );
}

export { badgeVariants };
