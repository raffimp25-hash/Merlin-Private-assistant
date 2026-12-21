import * as React from "react";
import { cn } from "@/lib/utils";

/** 16px on <1024px (prevents iOS auto-zoom), 14px on desktop. */
export const fieldBase =
  "w-full rounded-xl border-[1.5px] border-border-control bg-inset px-3 text-base text-fg-primary placeholder:text-fg-placeholder outline-none backdrop-blur-sm transition-[border-color,box-shadow] duration-150 ease-out focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-focus-ring/30 disabled:cursor-not-allowed disabled:opacity-60 aria-[invalid=true]:border-danger-fg motion-reduce:transition-none lg:text-sm";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type, ...props }, ref) => (
    <input ref={ref} type={type ?? "text"} className={cn(fieldBase, "h-10", className)} {...props} />
  ),
);
Input.displayName = "Input";

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea ref={ref} className={cn(fieldBase, "min-h-28 py-2.5 leading-relaxed", className)} {...props} />
  ),
);
Textarea.displayName = "Textarea";

export const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  ({ className, children, ...props }, ref) => (
    <select ref={ref} className={cn(fieldBase, "field-select h-10 appearance-none pr-8", className)} {...props}>
      {children}
    </select>
  ),
);
Select.displayName = "Select";

export const Label = React.forwardRef<HTMLLabelElement, React.LabelHTMLAttributes<HTMLLabelElement>>(
  ({ className, ...props }, ref) => (
    <label ref={ref} className={cn("mb-1.5 block text-[12px] font-semibold uppercase tracking-[0.08em] text-fg-secondary", className)} {...props} />
  ),
);
Label.displayName = "Label";
