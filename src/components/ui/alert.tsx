import type { HTMLAttributes, ReactNode } from "react";

import { cn } from "@/lib/utils";

type AlertVariant = "info" | "success" | "warning" | "danger";

type AlertProps = HTMLAttributes<HTMLDivElement> & {
  title: string;
  description?: ReactNode;
  variant?: AlertVariant;
};

export function Alert({
  title,
  description,
  variant = "info",
  className,
  ...props
}: AlertProps) {
  const variants: Record<AlertVariant, string> = {
    info: "border-[#BFE3DF] bg-[#EFF8F7] text-[#174F49]",
    success: "border-green-200 bg-green-50 text-green-900",
    warning: "border-orange-200 bg-orange-50 text-orange-900",
    danger: "border-red-200 bg-red-50 text-red-900",
  };

  return (
    <div
      role={variant === "danger" ? "alert" : "status"}
      className={cn("rounded-xl border p-4", variants[variant], className)}
      {...props}
    >
      <p className="text-sm font-semibold">{title}</p>

      {description && (
        <div className="mt-1 text-sm leading-6 opacity-85">{description}</div>
      )}
    </div>
  );
}
