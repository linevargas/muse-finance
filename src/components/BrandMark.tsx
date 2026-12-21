import { cn } from "@/lib/utils";

export function BrandFlower({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn("size-11", className)} aria-hidden="true">
      <circle cx="32" cy="32" r="29" fill="currentColor" />
      <text
        x="32"
        y="43"
        textAnchor="middle"
        fill="var(--warm-linen)"
        fontFamily="Georgia, serif"
        fontSize="38"
        fontStyle="italic"
        fontWeight="700"
      >
        c
      </text>
    </svg>
  );
}

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="relative inline-flex rotate-[-7deg] text-action">
        <BrandFlower className={compact ? "size-9" : "size-11"} />
        <span className="absolute -right-1 -top-1 size-3 rounded-full bg-lavender-pink" />
      </span>
      <span className="flex flex-col">
        <span className="font-display text-[1.8rem] font-medium leading-[0.85] tracking-[-0.055em] text-foreground">
          cofri
        </span>
        {!compact && (
          <span className="mt-1.5 text-[0.52rem] font-normal uppercase tracking-[0.24em] text-muted-foreground">
            finanças com alma
          </span>
        )}
      </span>
    </span>
  );
}
