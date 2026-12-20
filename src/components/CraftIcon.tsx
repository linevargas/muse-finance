import type { CSSProperties } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type CraftTone = "pink" | "blue" | "lime" | "blush" | "terracotta";

/** Thin-line icon with an offset, organic pastel sticker behind it. */
export function CraftIcon({
  icon: Icon,
  tone = "pink",
  size = "md",
  swatch,
  className,
  iconClassName,
}: {
  icon: LucideIcon;
  tone?: CraftTone;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  swatch?: string;
  className?: string;
  iconClassName?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn("craft-icon", `craft-icon-${tone}`, `craft-icon-${size}`, className)}
      style={swatch ? ({ "--craft-swatch": `color-mix(in oklab, ${swatch} 42%, var(--card))` } as CSSProperties) : undefined}
    >
      <Icon strokeWidth={1.5} className={cn("relative z-10", iconClassName)} />
    </span>
  );
}
