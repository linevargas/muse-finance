import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AppShell } from "@/components/AppShell";
import { craftColor } from "@/lib/finance/colors";
import { MonthPicker, keyOf } from "@/components/MonthPicker";
import { useFinance } from "@/lib/finance/store";
import { formatCurrency, MONTHS, monthKey } from "@/lib/finance/format";

export const Route = createFileRoute("/relatorios")({
  head: () => ({
    meta: [
      { title: "Relatórios — Cofri" },
      {
        name: "description",
        content:
          "Receitas x despesas, categorias, evolução do patrimônio e resumo do período em gráficos.",
      },
      { property: "og:title", content: "Relatórios — Cofri" },
      { property: "og:description", content: "Entenda seus padrões financeiros de forma visual." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ReportsPage,
});

function ReportsPage() {
  const { transactions, categories, settings } = useFinance();
  const now = new Date();
  const [period, setPeriod] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const fmt = (n: number) => formatCurrency(n, settings.currency);
  const currentKey = keyOf(period);

  const monthly = useMemo(
    () =>
      Array.from({ length: 6 }, (_, i) => {
        const d = new Date(period.y, period.m - (5 - i), 1);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
        const list = transactions.filter((t) => monthKey(t.date) === key);
        const income = list.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
        const expense = list.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
        return { month: MONTHS[d.getMonth()].slice(0, 3), income, expense, balance: income - expense };
      }),
    [transactions, period],
  );

  const patrimony = useMemo(() => {
    let acc = 0;
    return monthly.map((m) => {
      acc += m.balance;
      return { month: m.month, value: acc };
    });
  }, [monthly]);

  const inPeriod = transactions.filter((t) => monthKey(t.date) === currentKey);

  const byCategory = useMemo(() => {
    const map = new Map<string, number>();
    inPeriod
      .filter((t) => t.type === "expense")
      .forEach((t) => map.set(t.categoryId, (map.get(t.categoryId) ?? 0) + t.amount));
    return [...map.entries()]
      .map(([id, value]) => {
        const c = categories.find((x) => x.id === id);
        return { name: c?.name ?? "Outros", value, color: craftColor(c?.color) };
      })
      .sort((a, b) => b.value - a.value)
      .slice(0, 8);
  }, [inPeriod, categories]);

  const expenses = inPeriod.filter((t) => t.type === "expense");
  const incomes = inPeriod.filter((t) => t.type === "income");
  const biggestExpense = expenses.reduce((a, b) => (b.amount > (a?.amount ?? 0) ? b : a), expenses[0]);
  const biggestIncome = incomes.reduce((a, b) => (b.amount > (a?.amount ?? 0) ? b : a), incomes[0]);
  const totalIncome = incomes.reduce((s, t) => s + t.amount, 0);
  const totalExpense = expenses.reduce((s, t) => s + t.amount, 0);
  const avgExpense = monthly.reduce((s, m) => s + m.expense, 0) / 6;

  const tooltipStyle = {
    borderRadius: 14,
    border: "1px solid var(--border)",
    background: "var(--card)",
    fontSize: 12,
  };

  const highlights = [
    ["Maior gasto", biggestExpense ? biggestExpense.description : "—", biggestExpense ? fmt(biggestExpense.amount) : "—"],
    ["Maior receita", biggestIncome ? biggestIncome.description : "—", biggestIncome ? fmt(biggestIncome.amount) : "—"],
    ["Entradas do período", `${incomes.length} lançamentos`, fmt(totalIncome)],
    ["Saídas do período", `${expenses.length} lançamentos`, fmt(totalExpense)],
  ];

  return (
    <AppShell
      eyebrow="Panorama"
      title="Relatórios para enxergar padrões"
      subtitle="Escolha o período e acompanhe seis meses de história financeira em gráficos suaves."
      action={<MonthPicker value={period} onChange={setPeriod} />}
    >
      {/* Cabeçalho em folha vinho, no template da referência */}
      <section className="relative overflow-hidden rounded-[2rem] border border-dark-khaki/15 bg-soft-blush p-4 pt-9 sm:p-7 sm:pt-11">
        <div aria-hidden className="pattern-checker absolute inset-x-0 top-0 h-5" />
        
        <div className="stitch-border rounded-[25px_29px_24px_28px] bg-card px-5 py-7 sm:px-8">
          <p className="text-center text-[0.7rem] font-bold tracking-[0.2em] text-terracotta uppercase">
            Resumo de {MONTHS[period.m]} {period.y}
          </p>
          <h2 className="mt-1 text-center font-display text-3xl text-primary">
            O período em quatro números
          </h2>
          <div className="mt-6 grid-frame grid grid-cols-2 overflow-hidden lg:grid-cols-4">
            {highlights.map(([label, detail, value]) => (
              <article key={label} className="grid-frame border-t-0 border-l-0 p-5">
                <p className="eyebrow">{label}</p>
                <p className="mt-2 truncate text-xs text-muted-foreground">{detail}</p>
                <p className="mt-1 font-display text-2xl leading-snug text-primary">{value}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <div className="mt-6 grid items-stretch gap-6 lg:grid-cols-2">
        <section className="card-soft p-6">
          <p className="eyebrow">Receitas x Despesas</p>
          <h2 className="mb-4 text-2xl text-primary">Comparação dos 6 meses</h2>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthly} margin={{ top: 8, right: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis tickLine={false} axisLine={false} fontSize={11} width={64} />
                <Tooltip formatter={(v: number) => fmt(v)} contentStyle={tooltipStyle} />
                <Bar dataKey="income" fill="var(--income)" radius={[8, 8, 0, 0]} />
                <Bar dataKey="expense" fill="var(--expense)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="card-soft p-6">
          <p className="eyebrow">Evolução</p>
          <h2 className="mb-4 text-2xl text-primary">Patrimônio acumulado</h2>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={patrimony} margin={{ top: 8, right: 8 }}>
                <defs>
                  <linearGradient id="patri" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--terracotta)" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="var(--terracotta)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis tickLine={false} axisLine={false} fontSize={11} width={64} />
                <Tooltip formatter={(v: number) => fmt(v)} contentStyle={tooltipStyle} />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="var(--terracotta)"
                  strokeWidth={2.5}
                  fill="url(#patri)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="card-soft p-6 lg:col-span-2">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow">Categorias</p>
              <h2 className="text-2xl text-primary">Onde mais se gasta em {MONTHS[period.m]}</h2>
            </div>
            <p className="font-hand text-xl text-terracotta">
              média mensal: {fmt(avgExpense)}
            </p>
          </div>
          <div className="mt-4 h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byCategory} layout="vertical" margin={{ left: 20, right: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                <XAxis type="number" tickLine={false} axisLine={false} fontSize={11} />
                <YAxis
                  type="category"
                  dataKey="name"
                  tickLine={false}
                  axisLine={false}
                  fontSize={12}
                  width={110}
                />
                <Tooltip formatter={(v: number) => fmt(v)} contentStyle={tooltipStyle} />
                <Bar dataKey="value" radius={[0, 10, 10, 0]} barSize={22}>
                  {byCategory.map((c) => (
                    <Cell key={c.name} fill={c.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          {byCategory.length === 0 && (
            <p className="text-center text-sm text-muted-foreground">
              Nenhuma despesa registrada neste período.
            </p>
          )}
        </section>
      </div>
    </AppShell>
  );
}
