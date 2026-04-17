"use client";

import type { ReactNode } from "react";

type BadgeVariant =
  | "default"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "neutral"
  | "purple";

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  default: "bg-blue-500/20 text-blue-300 border-blue-500/30",
  success: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
  warning: "bg-amber-500/20 text-amber-300 border-amber-500/30",
  danger: "bg-red-500/20 text-red-300 border-red-500/30",
  info: "bg-cyan-500/20 text-cyan-300 border-cyan-500/30",
  neutral: "bg-neutral-500/20 text-neutral-300 border-neutral-500/30",
  purple: "bg-purple-500/20 text-purple-300 border-purple-500/30",
};

export function Badge({
  children,
  variant = "default",
  className = "",
}: {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
