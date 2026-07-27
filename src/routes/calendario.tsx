import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { MonthPicker } from "@/components/MonthPicker";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { useFinance } from "@/lib/finance/store";
import { formatCurrency, MONTHS } from "@/lib/finance/format";
import { getIcon } from "@/lib/finance/icons";

export const Route = createFileRoute("/calendario")({
  head: () => ({
    meta: [
      { title: "Calendário financeiro — Cofri" },
      {
        name: "description",
        content: "Veja receitas e despesas dia a dia e marque o que já foi pago ou recebido.",
      },
      { property: "og:title", content: "Calendário financeiro — Cofri" },
      { property: "og:description", content: "Adesivos diários mostram o movimento do seu mês." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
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

  const monthTx = [...byDay.values()].flat();
  const monthIncome = monthTx.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const monthExpense = monthTx.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);

  const dayTx = selected ? (byDay.get(selected) ?? []) : [];

  return (
    <AppShell
      eyebrow="Ritmo do mês"
      title="Um calendário que conta o seu dinheiro"
      subtitle="Cada dia recebe pequenos adesivos: receitas, despesas e o que já foi quitado."
      action={<MonthPicker value={cursor} onChange={setCursor} />}
    >
      {/* Bloco editorial no template da referência: faixa vinho + folha creme */}
      <section className="overflow-hidden rounded-[2rem] bg-primary p-4 sm:p-7">
        <div className="scallop-dots mx-auto mb-[-1px] h-6 w-full max-w-[1100px]" />
        <div className="mx-auto max-w-[1100px] bg-card px-4 py-7 sm:px-8">
          <p className="text-center text-[0.7rem] font-bold tracking-[0.2em] text-terracotta uppercase">
            Onde seu dinheiro passa
          </p>
          <h2 className="mt-1 text-center font-display text-3xl text-primary">
            {MONTHS[cursor.m]} {cursor.y}
          </h2>

          <div className="mt-6 grid-frame overflow-hidden">
            <div className="grid grid-cols-7">
              {WEEK.map((w) => (
                <div
                  key={w}
                  className="grid-frame border-t-0 border-l-0 bg-primary px-2 py-2 text-center text-[0.65rem] font-bold tracking-[0.14em] text-primary-foreground uppercase"
                >
                  {w}
                </div>
              ))}

              {Array.from({ length: firstWeekday }).map((_, i) => (
                <div key={`e${i}`} className="grid-frame border-t-0 border-l-0 min-h-[104px]" />
              ))}

              {Array.from({ length: daysInMonth }, (_, i) => {
                const dayNum = i + 1;
                const iso = `${monthPrefix}-${String(dayNum).padStart(2, "0")}`;
                const items = byDay.get(iso) ?? [];
                const income = items.filter((t) => t.type === "income");
                const expense = items.filter((t) => t.type === "expense");
                const isToday = iso === today.toISOString().slice(0, 10);
                const allPaid = items.length > 0 && items.every((t) => t.paid);
                return (
                  <button
                    key={iso}
                    onClick={() => setSelected(iso)}
                    className={`grid-frame relative min-h-[104px] border-t-0 border-l-0 p-2 text-left transition-colors hover:bg-accent/40 ${
                      isToday ? "bg-accent/60" : "bg-card"
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <span className="font-display text-sm text-primary">
                        {String(dayNum).padStart(2, "0")}
                      </span>
                      {items.length > 0 && (
                        <span className="flex -space-x-1.5">
                          {items.slice(0, 3).map((t) => {
                            const cat = categories.find((c) => c.id === t.categoryId);
                            const Icon = getIcon(t.icon ?? cat?.icon);
                            return (
                              <span
                                key={t.id}
                                className="flex size-5 items-center justify-center rounded-full border border-card"
                                style={{
                                  backgroundColor: `${cat?.color ?? "#B4472F"}30`,
                                  color: cat?.color,
                                }}
                              >
                                <Icon className="size-3" />
                              </span>
                            );
                          })}
                        </span>
                      )}
                    </div>

                    <div className="mt-2 space-y-1">
                      {income.length > 0 && (
                        <span className="block truncate text-[10px] font-bold text-income underline decoration-dotted">
                          + {fmt(income.reduce((s, t) => s + t.amount, 0))}
                        </span>
                      )}
                      {expense.length > 0 && (
                        <span className="block truncate text-[10px] font-bold text-expense underline decoration-dotted">
                          − {fmt(expense.reduce((s, t) => s + t.amount, 0))}
                        </span>
                      )}
                      {items.length === 0 && (
                        <span className="text-[10px] text-muted-foreground">None</span>
                      )}
                    </div>

                    {allPaid && (
                      <span className="absolute right-2 bottom-2 text-[10px] font-bold text-income">
                        ✔
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {[
              ["Entradas", fmt(monthIncome), "var(--income)"],
              ["Saídas", fmt(monthExpense), "var(--expense)"],
              ["Saldo", fmt(monthIncome - monthExpense), "var(--primary)"],
            ].map(([label, value, color]) => (
              <div
                key={label}
                className="grid-frame flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold"
              >
                <span className="tracking-[0.12em] text-muted-foreground uppercase">{label}</span>
                <span className="font-display text-base" style={{ color }}>
                  {value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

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
              const Icon = getIcon(t.icon ?? cat?.icon);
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
