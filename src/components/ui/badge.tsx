import { cn } from "@/lib/utils";
import type { HTMLAttributes, ReactNode } from "react";

type BadgeVariant =
  | "default"
  | "success"
  | "warning"
  | "danger"
  | "info"

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  children: ReactNode,
  variant?: BadgeVariant,
}

export function Badge({
  children, 
  variant = "default",
  className,
  ...props
}: BadgeProps) {
  const variants: Record<BadgeVariant, string> = {
    default: "bg-slate-100 text-slate-700",
    success: "bg-green-50 text-[#15803D] ring-1 ring-green-200",
    warning: "bg-orange-50 text-[#B45309] ring-1 ring-orange-200",
    danger: "bg-red-50 text-[#B91C1C] ring-1 ring-red-200",
    info: "bg-[#EFF8F7] text-[#23736C] ring-1 ring-[#BFE3DF]",
  };

  return (
    <span className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        variants[variant],
        className
      )} 
      {...props}
    >
      {children}
    </span>
  )
}
