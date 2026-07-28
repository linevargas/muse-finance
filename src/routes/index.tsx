import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  PiggyBank,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { CofriChat } from "@/components/CofriChat";
import { AppShell } from "@/components/AppShell";
import { CountUp, ProgressLine } from "@/components/Motion";
import { MonthPicker, keyOf } from "@/components/MonthPicker";
import { useFinance, useMonthSummary } from "@/lib/finance/store";
import { formatCurrency, MONTHS, monthKey, pct } from "@/lib/finance/format";
import { getIcon } from "@/lib/finance/icons";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Cofri — Planejamento financeiro com alma editorial" },
      {
        name: "description",
        content:
          "Organize receitas, despesas, metas e cartões em uma plataforma financeira criativa, leve e feita para você gostar de abrir todo dia.",
      },
      { property: "og:title", content: "Cofri — Planejamento financeiro pessoal" },
      {
        property: "og:description",
        content: "Dashboard, metas, calendário e relatórios com identidade visual única.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { categories, cards, goals, transactions, settings } = useFinance();
  const now = new Date();
  const [period, setPeriod] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const [tipIndex, setTipIndex] = useState(0);

  const current = keyOf(period);
  const prevDate = new Date(period.y, period.m - 1, 1);
  const previous = keyOf({ y: prevDate.getFullYear(), m: prevDate.getMonth() });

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
      label: "Saldo do período",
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
  const savedTotal = goals.reduce((s, g) => s + g.saved, 0);
  const goalPct = topGoal ? pct(topGoal.saved, topGoal.target) : 0;

  const tips = [
    byCategory[0]
      ? `Seu maior gasto no período foi ${byCategory[0].name.toLowerCase()} — ${fmt(byCategory[0].value)}.`
      : "Ainda não há despesas neste período. Que começo bonito!",
    topCard
      ? `Você já usou ${pct(cardUsed, topCard.limit)}% do limite do ${topCard.bank}.`
      : "Cadastre um cartão para acompanhar a fatura.",
    topGoal
      ? `Faltam ${fmt(topGoal.target - topGoal.saved)} para sua meta "${topGoal.name}".`
      : "Crie sua primeira meta e veja o progresso crescer.",
    cur.expense <= prev.expense
      ? `As despesas diminuíram ${Math.abs(delta(cur.expense, prev.expense))}% em relação ao mês anterior.`
      : `As despesas subiram ${delta(cur.expense, prev.expense)}% em relação ao mês anterior.`,
    `Você guardou ${fmt(savedTotal)} no total entre todas as metas.`,
  ];
  const tip = tips[tipIndex % tips.length];

  const total = cur.income + cur.expense || 1;

  return (
    <AppShell
      eyebrow={`${MONTHS[period.m]} de ${period.y}`}
      title={`Olá, ${settings.name.split(" ")[0]}. Seu dinheiro está bem cuidado.`}
      subtitle="Um panorama editorial das suas finanças: escolha o período e veja tudo se reorganizar."
      action={<MonthPicker value={period} onChange={setPeriod} />}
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
            <h2 className="text-2xl text-primary">
              Como {MONTHS[period.m].toLowerCase()} está se desenhando
            </h2>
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

      {/* Gastos por categoria */}
      <section className="card-soft mt-6 p-6">
        <p className="eyebrow">Gastos por categoria</p>
        <h2 className="text-2xl text-primary">Onde o dinheiro passeou</h2>
        <div className="mt-4 grid gap-6 sm:grid-cols-[220px_1fr] sm:items-center">
          <div className="mx-auto h-[210px] w-[210px]">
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
          <ul className="grid gap-2.5 sm:grid-cols-2">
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
            {byCategory.length === 0 && (
              <li className="text-sm text-muted-foreground">
                Nenhuma despesa registrada neste período.
              </li>
            )}
          </ul>
        </div>
      </section>

      {/* Faixa listrada — assistente Cofri + metas */}
      <section className="stripes-blush relative mt-8 overflow-hidden rounded-[2rem] border border-primary/20 px-5 py-10 sm:px-10 sm:py-14">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          {/* Cartão do assistente */}
          <div className="relative mx-auto w-full max-w-[430px]">
            <span
              aria-hidden
              className="absolute -top-4 left-6 h-10 w-28 rotate-[-6deg] rounded-[3px] opacity-80"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(45deg, var(--blush) 0 6px, var(--paper) 6px 12px)",
              }}
            />
            <span className="absolute -top-6 right-0 z-10 flex size-[74px] rotate-[8deg] flex-col items-center justify-center rounded-full border-2 border-dashed border-gold bg-primary text-center font-display text-sm leading-tight text-primary-foreground">
              cofri
              <br />
              fin.
            </span>
            <div className="relative rounded-[1.75rem] border border-primary/15 bg-card p-7 shadow-[var(--shadow-lift)]">
              <span className="flex size-14 items-center justify-center rounded-full bg-accent/70">
                <PiggyBank className="size-7 text-primary" />
              </span>
              <h2 className="mt-5 font-display text-3xl leading-none text-primary">Cofri</h2>
              <p className="eyebrow mt-2">Seu assistente financeiro</p>

              <div className="mt-5 min-h-[86px] rounded-2xl border border-border bg-background px-5 py-4 text-sm leading-relaxed">
                {tip}
              </div>

              <div className="mt-4 flex gap-1.5">
                {tips.map((t, i) => (
                  <button
                    key={t}
                    aria-label={`Dica ${i + 1}`}
                    onClick={() => setTipIndex(i)}
                    className={`h-1.5 rounded-full transition-all ${
                      i === tipIndex % tips.length
                        ? "w-6 bg-primary"
                        : "w-1.5 bg-primary/25 hover:bg-primary/50"
                    }`}
                  />
                ))}
              </div>

              <CofriChat />

              <div className="mt-6 flex items-end justify-between border-t border-border pt-4">
                <div>
                  <p className="eyebrow">Meta {topGoal?.name ?? "—"}</p>
                  <p className="font-display text-xl text-primary">{goalPct}% completo</p>
                </div>
                <div className="text-right">
                  <p className="eyebrow">Faltam</p>
                  <p className="font-display text-xl text-primary">
                    {topGoal ? fmt(topGoal.target - topGoal.saved) : "—"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Bloco editorial */}
          <div>
            <span className="inline-block rounded-full bg-card px-5 py-2 text-[0.7rem] font-bold tracking-[0.18em] text-terracotta uppercase">
              Metas · Objetivos · Sonhos
            </span>
            <h2 className="mt-5 font-display text-4xl leading-[1.1] text-primary sm:text-5xl">
              Seu dinheiro tem
              <br />
              destino certo
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
              Cada meta é acompanhada de perto — do primeiro real guardado até a viagem, o carro ou
              a reserva de emergência.
            </p>
            <div className="mt-7 flex flex-wrap gap-4">
              {[
                { value: fmt(savedTotal), label: "Guardado", bg: "bg-card", fg: "text-primary" },
                {
                  value: String(goals.length),
                  label: "Metas ativas",
                  bg: "bg-primary",
                  fg: "text-primary-foreground",
                },
                {
                  value: `${goalPct}%`,
                  label: topGoal?.name ?? "Meta",
                  bg: "bg-gold",
                  fg: "text-primary",
                },
              ].map((pill) => (
                <div
                  key={pill.label}
                  className={`card-hover flex min-w-[150px] flex-col items-center justify-center rounded-[999px] px-7 py-5 shadow-[var(--shadow-soft)] ${pill.bg} ${pill.fg}`}
                >
                  <span className="font-display text-2xl leading-none">{pill.value}</span>
                  <span className="mt-1.5 text-[0.65rem] font-bold tracking-[0.16em] uppercase opacity-80">
                    {pill.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </AppShell>
  );
}
