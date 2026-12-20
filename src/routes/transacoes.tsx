import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Copy, Pencil, Plus, Search, Trash2, Wallet } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { CraftIcon } from "@/components/CraftIcon";
import { craftColor, CRAFT_COLORS } from "@/lib/finance/colors";
import { TransactionModal } from "@/components/TransactionModal";
import { useFinance } from "@/lib/finance/store";
import { formatCurrency, formatDate } from "@/lib/finance/format";
import { getIcon } from "@/lib/finance/icons";
import type { Transaction } from "@/lib/finance/types";

export const Route = createFileRoute("/transacoes")({
  head: () => ({
    meta: [
      { title: "Transações — Cofri" },
      {
        name: "description",
        content:
          "Filtre, pesquise e organize todas as suas receitas e despesas, incluindo compras parceladas.",
      },
      { property: "og:title", content: "Transações — Cofri" },
      { property: "og:description", content: "Todo o histórico financeiro em uma tabela elegante." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TransactionsPage,
});

function TransactionsPage() {
  const {
    transactions,
    categories,
    cards,
    accounts,
    settings,
    removeTransaction,
    duplicateTransaction,
    togglePaid,
  } = useFinance();
  const [type, setType] = useState<"all" | "income" | "expense">("all");
  const [categoryId, setCategoryId] = useState("");
  const [cardId, setCardId] = useState("");
  const [accountId, setAccountId] = useState("");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [open, setOpen] = useState(false);

  const fmt = (n: number) => formatCurrency(n, settings.currency);

  const rows = useMemo(
    () =>
      transactions
        .filter((t) => (type === "all" ? true : t.type === type))
        .filter((t) => (categoryId ? t.categoryId === categoryId : true))
        .filter((t) => (cardId ? t.cardId === cardId : true))
        .filter((t) => (accountId ? t.accountId === accountId : true))
        .filter((t) => t.description.toLowerCase().includes(query.toLowerCase()))
        .sort((a, b) => b.date.localeCompare(a.date)),
    [transactions, type, categoryId, cardId, accountId, query],
  );

  const select = "rounded-xl border border-border bg-card px-3 py-2 text-sm";

  return (
    <AppShell
      eyebrow="Histórico"
      title="Cada centavo tem sua história"
      subtitle="Filtre por tipo, categoria, cartão ou conta e encontre qualquer lançamento em segundos."
      action={
        <button
          onClick={() => {
            setEditing(null);
            setOpen(true);
          }}
          className="sticker flex items-center gap-2 bg-action px-5 py-3 text-sm font-bold text-action-foreground uppercase"
        >
          <Plus className="size-4" /> Nova transação
        </button>
      }
    >
      <TransactionModal open={open} onOpenChange={setOpen} editing={editing} />

      <div className="card-soft mb-5 flex flex-wrap items-center gap-3 p-4">
        <div className="flex rounded-xl bg-muted p-1">
          {(
            [
              ["all", "Todos"],
              ["income", "Receitas"],
              ["expense", "Despesas"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setType(key)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold uppercase transition-all ${
                type === key ? "bg-primary text-primary-foreground" : "text-muted-foreground"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <select className={select} value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
          <option value="">Categoria</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select className={select} value={cardId} onChange={(e) => setCardId(e.target.value)}>
          <option value="">Cartão</option>
          {cards.map((c) => (
            <option key={c.id} value={c.id}>
              {c.bank} {c.name}
            </option>
          ))}
        </select>
        <select className={select} value={accountId} onChange={(e) => setAccountId(e.target.value)}>
          <option value="">Conta</option>
          {accounts.map((a) => (
            <option key={a.id} value={a.id}>
              {a.bank}
            </option>
          ))}
        </select>
        <div className="ml-auto flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2">
          <Search className="size-4 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Pesquisar"
            className="w-40 bg-transparent text-sm outline-none"
          />
        </div>
      </div>

      <div className="card-soft overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50 text-left">
                {["Descrição", "Categoria", "Cartão / Conta", "Data", "Parcela", "Status", "Valor", ""].map(
                  (h) => (
                    <th key={h} className="eyebrow px-4 py-3">
                      {h}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {rows.map((t) => {
                const cat = categories.find((c) => c.id === t.categoryId);
                const Icon = getIcon(t.icon ?? cat?.icon);
                const card = cards.find((c) => c.id === t.cardId);
                const acc = accounts.find((a) => a.id === t.accountId);
                return (
                  <tr
                    key={t.id}
                    className="group border-b border-border/60 transition-colors last:border-0 hover:bg-accent/30"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <CraftIcon icon={Icon} swatch={craftColor(cat?.color)} size="md" />
                        <span className="font-semibold">{t.description}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3"><span className="tag-chip bg-pale-blue/45">{cat?.name}</span></td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {card ? `${card.bank} ·${card.last4}` : acc ? acc.bank : "—"}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{formatDate(t.date)}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {t.installment ? `${t.installment.current}/${t.installment.total}` : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => togglePaid(t.id)}
                        className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase transition-colors ${
                          t.paid
                            ? "bg-sage/25 text-income"
                            : "bg-muted text-muted-foreground hover:bg-accent"
                        }`}
                      >
                        {t.paid ? (t.type === "income" ? "Recebido" : "Pago") : "Pendente"}
                      </button>
                    </td>
                    <td
                      className="px-4 py-3 text-right font-display text-lg"
                      style={{ color: t.type === "income" ? "var(--income)" : "var(--expense)" }}
                    >
                      {t.type === "income" ? "+" : "−"} {fmt(t.amount)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1 opacity-100 transition-opacity">
                        <button
                          className="rounded-full p-2 hover:bg-accent"
                          onClick={() => {
                            setEditing(t);
                            setOpen(true);
                          }}
                          aria-label="Editar"
                        >
                          <Pencil className="size-4" />
                        </button>
                        <button
                          className="rounded-full p-2 hover:bg-accent"
                          onClick={() => duplicateTransaction(t.id)}
                          aria-label="Duplicar"
                        >
                          <Copy className="size-4" />
                        </button>
                        <button
                          className="rounded-full p-2 text-expense hover:bg-accent"
                          onClick={() => removeTransaction(t.id)}
                          aria-label="Excluir"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-muted-foreground">
                    <div className="flex flex-col items-center gap-3"><CraftIcon icon={Wallet} tone="blue" size="xl" /><span>Nenhum lançamento encontrado com esses filtros.</span></div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
