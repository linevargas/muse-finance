import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { ArrowDownRight, ArrowUpRight, PiggyBank, Sparkles, TrendingDown, TrendingUp, Wallet } from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { AppShell } from "@/components/AppShell";
import { CountUp, ProgressLine } from "@/components/Motion";
import { useFinance, useMonthSummary } from "@/lib/finance/store";
import { formatCurrency, MONTHS, monthKey, pct } from "@/lib/finance/format";
import { getIcon } from "@/lib/finance/icons";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Nectar Finance — Planejamento financeiro com alma editorial" },
      {
        name: "description",
        content:
          "Organize receitas, despesas, metas e cartões em uma plataforma financeira criativa, leve e feita para você gostar de abrir todo dia.",
      },
      { property: "og:title", content: "Nectar Finance — Planejamento financeiro pessoal" },
      {
        property: "og:description",
        content: "Dashboard, metas, calendário e relatórios com identidade visual única.",
      },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { categories, cards, goals, transactions, settings } = useFinance();
  const now = new Date();
  const current = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const prevDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const previous = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, "0")}`;

  const cur = useMonthSummary(current);
  const prev = useMonthSummary(previous);
  const fmt = (n: number) => formatCurrency(n, settings.currency);

  const byCategory = useMemo(() => {
    const map = new Map<string, number>();
    cur.inMonth
      .filter((t) => t.type === "expense")
      .forEach((t) => map.set(t.categoryId, (map.get(t.categoryId) ?? 0) + t.amount));
    return [...map.entries()]
      .map(([id, value]) => {
        const cat = categories.find((c) => c.id === id);
        return { name: cat?.name ?? "Outros", value, color: cat?.color ?? "#B4472F", icon: cat?.icon };
      })
      .sort((a, b) => b.value - a.value);
  }, [cur.inMonth, categories]);

  const delta = (a: number, b: number) => (b ? Math.round(((a - b) / b) * 100) : 0);

  const stats = [
    {
      label: "Receitas",
      value: cur.income,
      icon: ArrowUpRight,
      color: "var(--income)",
      change: delta(cur.income, prev.income),
    },
    {
      label: "Despesas",
      value: cur.expense,
      icon: ArrowDownRight,
      color: "var(--expense)",
      change: delta(cur.expense, prev.expense),
    },
    {
      label: "Saldo atual",
      value: cur.balance,
      icon: Wallet,
      color: "var(--primary)",
      change: delta(cur.balance, prev.balance),
    },
  ];

  const topCard = cards[0];
  const cardUsed = transactions
    .filter((t) => t.cardId === topCard?.id && monthKey(t.date) === current)
    .reduce((s, t) => s + t.amount, 0);
  const topGoal = goals[0];

  const tips = [
    byCategory[0]
      ? `Seu maior gasto este mês foi ${byCategory[0].name.toLowerCase()} — ${fmt(byCategory[0].value)}.`
      : "Ainda não há despesas neste mês. Que começo bonito!",
    topCard
      ? `Você já usou ${pct(cardUsed, topCard.limit)}% do limite do ${topCard.bank}.`
      : "Cadastre um cartão para acompanhar a fatura.",
    topGoal
      ? `Faltam ${fmt(topGoal.target - topGoal.saved)} para "${topGoal.name}".`
      : "Crie sua primeira meta e veja o progresso crescer.",
    cur.expense <= prev.expense
      ? `As despesas diminuíram ${Math.abs(delta(cur.expense, prev.expense))}% em relação ao mês passado.`
      : `As despesas subiram ${delta(cur.expense, prev.expense)}% em relação ao mês passado.`,
  ];

  const total = cur.income + cur.expense || 1;

  return (
    <AppShell
      eyebrow={`${MONTHS[now.getMonth()]} de ${now.getFullYear()}`}
      title={`Olá, ${settings.name.split(" ")[0]}. Seu dinheiro está bem cuidado.`}
      subtitle="Um panorama editorial das suas finanças: o que entrou, o que saiu e o que ainda dá para sonhar."
    >
      <div className="grid gap-5 md:grid-cols-3">
        {stats.map((s, i) => (
          <article
            key={s.label}
            className="card-soft card-hover relative overflow-hidden p-6"
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <div className="flex items-start justify-between">
              <p className="eyebrow">{s.label}</p>
              <span
                className="flex size-10 items-center justify-center rounded-full"
                style={{ backgroundColor: `color-mix(in oklab, ${s.color} 18%, transparent)` }}
              >
                <s.icon className="size-5" style={{ color: s.color }} />
              </span>
            </div>
            <p className="mt-4 font-display text-4xl" style={{ color: s.color }}>
              <CountUp value={s.value} format={fmt} />
            </p>
            <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
              {s.change >= 0 ? (
                <TrendingUp className="size-3.5" />
              ) : (
                <TrendingDown className="size-3.5" />
              )}
              {s.change >= 0 ? "+" : ""}
              {s.change}% vs. mês anterior
            </p>
          </article>
        ))}
      </div>

      {/* Progresso financeiro */}
      <section className="card-soft mt-6 p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow">Progresso financeiro</p>
            <h2 className="text-2xl text-primary">Como o mês está se desenhando</h2>
          </div>
          <p className="font-hand text-xl text-terracotta">seguindo o plano ✦</p>
        </div>
        <div className="mt-5 flex h-4 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full transition-all duration-700"
            style={{ width: `${(cur.income / total) * 100}%`, backgroundColor: "var(--income)" }}
          />
          <div
            className="h-full transition-all duration-700"
            style={{ width: `${(cur.expense / total) * 100}%`, backgroundColor: "var(--expense)" }}
          />
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {[
            ["Receitas", cur.income, "var(--income)"],
            ["Despesas", cur.expense, "var(--expense)"],
            ["Saldo", cur.balance, "var(--primary)"],
          ].map(([label, value, color]) => (
            <div key={label as string} className="rounded-2xl bg-muted/60 px-4 py-3">
              <p className="eyebrow">{label as string}</p>
              <p className="font-display text-xl" style={{ color: color as string }}>
                {fmt(value as number)}
              </p>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        {/* Gastos por categoria */}
        <section className="card-soft p-6">
          <p className="eyebrow">Gastos por categoria</p>
          <h2 className="text-2xl text-primary">Onde o dinheiro passeou</h2>
          <div className="mt-4 grid gap-6 sm:grid-cols-[200px_1fr] sm:items-center">
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={byCategory}
                    dataKey="value"
                    innerRadius={52}
                    outerRadius={88}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {byCategory.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(v: number) => fmt(v)}
                    contentStyle={{
                      borderRadius: 14,
                      border: "1px solid var(--border)",
                      background: "var(--card)",
                      fontSize: 12,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="space-y-2.5">
              {byCategory.slice(0, 6).map((c) => {
                const Icon = getIcon(c.icon);
                return (
                  <li key={c.name} className="flex items-center gap-3">
                    <span
                      className="flex size-8 shrink-0 items-center justify-center rounded-full"
                      style={{ backgroundColor: `${c.color}22`, color: c.color }}
                    >
                      <Icon className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex justify-between text-sm font-semibold">
                        <span className="truncate">{c.name}</span>
                        <span>{fmt(c.value)}</span>
                      </div>
                      <div className="mt-1">
                        <ProgressLine value={pct(c.value, cur.expense)} color={c.color} />
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* Assistente */}
        <section className="card-soft relative overflow-hidden bg-accent/50 p-6">
          <div className="flex items-center gap-3">
            <span className="flex size-14 items-center justify-center rounded-full border border-primary/20 bg-card shadow-[var(--shadow-soft)]">
              <PiggyBank className="size-7 text-primary" />
            </span>
            <div>
              <p className="eyebrow">Seu assistente</p>
              <h2 className="text-2xl leading-none text-primary">Cofrinho</h2>
            </div>
          </div>
          <p className="mt-3 font-hand text-xl text-terracotta">psiu, reparei em algumas coisas…</p>
          <ul className="mt-4 space-y-3">
            {tips.map((tip) => (
              <li
                key={tip}
                className="card-hover flex items-start gap-2.5 rounded-2xl border border-border bg-card p-3.5 text-sm leading-relaxed"
              >
                <Sparkles className="mt-0.5 size-4 shrink-0 text-gold" />
                {tip}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </AppShell>
  );
}
