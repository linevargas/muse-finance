import { ChevronLeft, ChevronRight } from "lucide-react";
import { MONTHS } from "@/lib/finance/format";

/** Editorial month/year selector used at the top of data pages. */
export function MonthPicker({
  value,
  onChange,
}: {
  value: { y: number; m: number };
  onChange: (v: { y: number; m: number }) => void;
}) {
  const move = (delta: number) => {
    const d = new Date(value.y, value.m + delta, 1);
    onChange({ y: d.getFullYear(), m: d.getMonth() });
  };

  const select =
    "rounded-[12px_14px_11px_13px] border border-dark-khaki/15 bg-card px-2.5 py-1.5 text-xs font-bold uppercase tracking-[0.08em] text-foreground outline-none focus:ring-2 focus:ring-ring/40";

  return (
    <div className="stitch-border flex flex-wrap items-center gap-1.5 rounded-[22px_25px_20px_24px] border border-dark-khaki/10 bg-secondary px-2 py-2 shadow-[var(--shadow-soft)]">
      <button
        onClick={() => move(-1)}
        aria-label="Mês anterior"
        className="rounded-full p-1.5 text-primary transition-colors hover:bg-lavender-pink"
      >
        <ChevronLeft className="size-4" />
      </button>

      <select
        aria-label="Mês"
        className={select}
        value={value.m}
        onChange={(e) => onChange({ ...value, m: Number(e.target.value) })}
      >
        {MONTHS.map((label, i) => (
          <option key={label} value={i}>
            {label}
          </option>
        ))}
      </select>

      <select
        aria-label="Ano"
        className={select}
        value={value.y}
        onChange={(e) => onChange({ ...value, y: Number(e.target.value) })}
      >
        {Array.from({ length: 11 }, (_, i) => new Date().getFullYear() - 5 + i).map((y) => (
          <option key={y} value={y}>
            {y}
          </option>
        ))}
      </select>

      <button
        onClick={() => move(1)}
        aria-label="Próximo mês"
        className="rounded-full p-1.5 text-primary transition-colors hover:bg-lavender-pink"
      >
        <ChevronRight className="size-4" />
      </button>
    </div>
  );
}

export const keyOf = (v: { y: number; m: number }) =>
  `${v.y}-${String(v.m + 1).padStart(2, "0")}`;
