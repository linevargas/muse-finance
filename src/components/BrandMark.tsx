import { cn } from "@/lib/utils";

export function BrandFlower({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn("size-11", className)} aria-hidden="true">
      <path
        fill="currentColor"
        d="M32 3c6-4 13 2 13 8 7-3 14 4 11 11 8 1 10 11 4 16 5 6 0 15-8 15-1 8-11 10-16 4-6 5-15 0-15-8-8-1-14-8-11-15-8-2-9-12-3-16-4-7 3-14 11-11C20 1 28-2 32 3Z"
      />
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
        <span className="absolute -right-1 -top-1 size-3 rounded-full bg-lime-cream" />
      </span>
      <span className="flex flex-col">
        <span className="font-display text-[2rem] font-black leading-[0.85] tracking-[-0.055em] text-primary">
          cofri
        </span>
        {!compact && (
          <span className="mt-1.5 text-[0.52rem] font-bold uppercase tracking-[0.24em] text-foreground">
            clube financeiro
          </span>
        )}
      </span>
    </span>
  );
}
