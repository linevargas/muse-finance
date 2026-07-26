import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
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
import { useFinance } from "@/lib/finance/store";
import { formatCurrency, MONTHS, monthKey } from "@/lib/finance/format";

export const Route = createFileRoute("/relatorios")({
  head: () => ({
    meta: [
      { title: "Relatórios — Nectar Finance" },
      {
        name: "description",
        content: "Receitas x despesas, categorias, evolução do patrimônio e resumo anual em gráficos.",
      },
      { property: "og:title", content: "Relatórios — Nectar Finance" },
      { property: "og:description", content: "Entenda seus padrões financeiros de forma visual." },
    ],
  }),
  component: ReportsPage,
});

function ReportsPage() {
  const { transactions, categories, settings } = useFinance();
  const fmt = (n: number) => formatCurrency(n, settings.currency);

  const monthly = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const list = transactions.filter((t) => monthKey(t.date) === key);
      const income = list.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
      const expense = list.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
      return { month: MONTHS[d.getMonth()].slice(0, 3), income, expense, balance: income - expense };
    });
  }, [transactions]);

  const patrimony = useMemo(() => {
    let acc = 0;
    return monthly.map((m) => {
      acc += m.balance;
      return { month: m.month, value: acc };
    });
  }, [monthly]);

  const byCategory = useMemo(() => {
    const map = new Map<string, number>();
    transactions
      .filter((t) => t.type === "expense")
      .forEach((t) => map.set(t.categoryId, (map.get(t.categoryId) ?? 0) + t.amount));
    return [...map.entries()]
      .map(([id, value]) => {
        const c = categories.find((x) => x.id === id);
        return { name: c?.name ?? "Outros", value, color: c?.color ?? "#B4472F" };
      })
      .sort((a, b) => b.value - a.value)
      .slice(0, 8);
  }, [transactions, categories]);

  const expenses = transactions.filter((t) => t.type === "expense");
  const incomes = transactions.filter((t) => t.type === "income");
  const biggestExpense = expenses.reduce((a, b) => (b.amount > (a?.amount ?? 0) ? b : a), expenses[0]);
  const biggestIncome = incomes.reduce((a, b) => (b.amount > (a?.amount ?? 0) ? b : a), incomes[0]);
  const totalIncome = incomes.reduce((s, t) => s + t.amount, 0);
  const totalExpense = expenses.reduce((s, t) => s + t.amount, 0);

  const tooltipStyle = {
    borderRadius: 14,
    border: "1px solid var(--border)",
    background: "var(--card)",
    fontSize: 12,
  };

  const highlights = [
    ["Maior gasto", biggestExpense ? `${biggestExpense.description} · ${fmt(biggestExpense.amount)}` : "—"],
    ["Maior receita", biggestIncome ? `${biggestIncome.description} · ${fmt(biggestIncome.amount)}` : "—"],
    ["Resumo anual", `${fmt(totalIncome)} in · ${fmt(totalExpense)} out`],
    ["Média mensal de gastos", fmt(totalExpense / 6)],
  ];

  return (
    <AppShell
      eyebrow="Panorama"
      title="Relatórios para enxergar padrões"
      subtitle="Seis meses de história financeira em gráficos suaves — sem parecer planilha corporativa."
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {highlights.map(([label, value]) => (
          <article key={label} className="card-soft card-hover p-5">
            <p className="eyebrow">{label}</p>
            <p className="mt-1.5 font-display text-xl leading-snug text-primary">{value}</p>
          </article>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="card-soft p-6">
          <p className="eyebrow">Receitas x Despesas</p>
          <h2 className="mb-4 text-2xl text-primary">Comparação mensal</h2>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthly}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis tickLine={false} axisLine={false} fontSize={11} width={60} />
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
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={patrimony}>
                <defs>
                  <linearGradient id="patri" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--terracotta)" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="var(--terracotta)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis tickLine={false} axisLine={false} fontSize={11} width={60} />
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
          <p className="eyebrow">Categorias</p>
          <h2 className="mb-4 text-2xl text-primary">Onde mais se gasta</h2>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byCategory} layout="vertical" margin={{ left: 30 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                <XAxis type="number" tickLine={false} axisLine={false} fontSize={11} />
                <YAxis
                  type="category"
                  dataKey="name"
                  tickLine={false}
                  axisLine={false}
                  fontSize={12}
                  width={100}
                />
                <Tooltip formatter={(v: number) => fmt(v)} contentStyle={tooltipStyle} />
                <Bar dataKey="value" radius={[0, 10, 10, 0]}>
                  {byCategory.map((c) => (
                    <Cell key={c.name} fill={c.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Exportação em PDF chega em uma próxima versão — a estrutura de dados já está pronta.
          </p>
        </section>
      </div>
    </AppShell>
  );
}
