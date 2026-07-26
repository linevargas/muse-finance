import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { useFinance } from "@/lib/finance/store";
import { formatCurrency, MONTHS } from "@/lib/finance/format";
import { getIcon } from "@/lib/finance/icons";

export const Route = createFileRoute("/calendario")({
  head: () => ({
    meta: [
      { title: "Calendário financeiro — Nectar Finance" },
      {
        name: "description",
        content: "Veja receitas e despesas dia a dia e marque o que já foi pago ou recebido.",
      },
      { property: "og:title", content: "Calendário financeiro — Nectar Finance" },
      { property: "og:description", content: "Adesivos diários mostram o movimento do seu mês." },
    ],
  }),
  component: CalendarPage,
});

const WEEK = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

function CalendarPage() {
  const { transactions, categories, settings, togglePaid } = useFinance();
  const today = new Date();
  const [cursor, setCursor] = useState({ y: today.getFullYear(), m: today.getMonth() });
  const [selected, setSelected] = useState<string | null>(null);
  const fmt = (n: number) => formatCurrency(n, settings.currency);

  const monthPrefix = `${cursor.y}-${String(cursor.m + 1).padStart(2, "0")}`;
  const firstWeekday = new Date(cursor.y, cursor.m, 1).getDay();
  const daysInMonth = new Date(cursor.y, cursor.m + 1, 0).getDate();

  const byDay = useMemo(() => {
    const map = new Map<string, typeof transactions>();
    transactions
      .filter((t) => t.date.startsWith(monthPrefix))
      .forEach((t) => map.set(t.date, [...(map.get(t.date) ?? []), t]));
    return map;
  }, [transactions, monthPrefix]);

  const move = (delta: number) => {
    const d = new Date(cursor.y, cursor.m + delta, 1);
    setCursor({ y: d.getFullYear(), m: d.getMonth() });
  };

  const dayTx = selected ? (byDay.get(selected) ?? []) : [];

  return (
    <AppShell
      eyebrow="Ritmo do mês"
      title="Um calendário que conta o seu dinheiro"
      subtitle="Cada dia recebe pequenos adesivos: receitas, despesas e o que já foi quitado."
      action={
        <div className="flex items-center gap-3 rounded-full border border-border bg-card px-3 py-2">
          <button onClick={() => move(-1)} className="rounded-full p-1.5 hover:bg-accent">
            <ChevronLeft className="size-4" />
          </button>
          <span className="min-w-[150px] text-center font-display text-lg text-primary">
            {MONTHS[cursor.m]} {cursor.y}
          </span>
          <button onClick={() => move(1)} className="rounded-full p-1.5 hover:bg-accent">
            <ChevronRight className="size-4" />
          </button>
        </div>
      }
    >
      <div className="card-soft p-4 sm:p-6">
        <div className="grid grid-cols-7 gap-2">
          {WEEK.map((w) => (
            <div key={w} className="eyebrow py-2 text-center">
              {w}
            </div>
          ))}
          {Array.from({ length: firstWeekday }).map((_, i) => (
            <div key={`e${i}`} />
          ))}
          {Array.from({ length: daysInMonth }, (_, i) => {
            const dayNum = i + 1;
            const iso = `${monthPrefix}-${String(dayNum).padStart(2, "0")}`;
            const items = byDay.get(iso) ?? [];
            const income = items.filter((t) => t.type === "income");
            const expense = items.filter((t) => t.type === "expense");
            const isToday = iso === today.toISOString().slice(0, 10);
            return (
              <button
                key={iso}
                onClick={() => setSelected(iso)}
                className={`card-hover min-h-[92px] rounded-2xl border p-2 text-left transition-all ${
                  isToday ? "border-primary bg-accent/50" : "border-border bg-card"
                }`}
              >
                <span className="text-xs font-bold text-muted-foreground">{dayNum}</span>
                <div className="mt-1.5 space-y-1">
                  {income.length > 0 && (
                    <span className="flex items-center gap-1 rounded-full bg-sage/25 px-2 py-0.5 text-[10px] font-bold text-income">
                      💰 {fmt(income.reduce((s, t) => s + t.amount, 0))}
                    </span>
                  )}
                  {expense.length > 0 && (
                    <span className="flex items-center gap-1 rounded-full bg-expense/15 px-2 py-0.5 text-[10px] font-bold text-expense">
                      💸 {fmt(expense.reduce((s, t) => s + t.amount, 0))}
                    </span>
                  )}
                  {items.length > 0 && items.every((t) => t.paid) && (
                    <span className="text-[10px] font-bold text-income">✔ tudo quitado</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <Dialog open={!!selected} onOpenChange={(v) => !v && setSelected(null)}>
        <DialogContent className="rounded-3xl bg-card sm:max-w-[520px]">
          <DialogHeader className="text-left">
            <p className="eyebrow">Lançamentos do dia</p>
            <DialogTitle className="font-display text-3xl font-normal text-primary">
              {selected && `${Number(selected.slice(8))} de ${MONTHS[cursor.m]}`}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            {dayTx.map((t) => {
              const cat = categories.find((c) => c.id === t.categoryId);
              const Icon = getIcon(cat?.icon);
              return (
                <div
                  key={t.id}
                  className="flex items-center gap-3 rounded-2xl border border-border bg-background p-3"
                >
                  <span
                    className="flex size-9 items-center justify-center rounded-full"
                    style={{ backgroundColor: `${cat?.color}22`, color: cat?.color }}
                  >
                    <Icon className="size-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{t.description}</p>
                    <p className="text-xs text-muted-foreground">
                      {cat?.name}
                      {t.installment && ` · ${t.installment.current}/${t.installment.total}`}
                    </p>
                  </div>
                  <span
                    className="font-display text-lg"
                    style={{ color: t.type === "income" ? "var(--income)" : "var(--expense)" }}
                  >
                    {fmt(t.amount)}
                  </span>
                  <label className="flex cursor-pointer items-center gap-1.5 text-[11px] font-bold uppercase">
                    <Checkbox checked={t.paid} onCheckedChange={() => togglePaid(t.id)} />
                    {t.type === "income" ? "Recebido" : "Pago"}
                  </label>
                </div>
              );
            })}
            {dayTx.length === 0 && (
              <p className="py-6 text-center text-sm text-muted-foreground">
                Nenhum lançamento neste dia. Respiro no orçamento ✦
              </p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
