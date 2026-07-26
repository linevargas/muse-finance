import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ProgressLine } from "@/components/Motion";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useFinance } from "@/lib/finance/store";
import { formatCurrency, formatDate, monthKey, pct } from "@/lib/finance/format";
import { getIcon } from "@/lib/finance/icons";
import type { CreditCard as CardType } from "@/lib/finance/types";

export const Route = createFileRoute("/cartoes")({
  head: () => ({
    meta: [
      { title: "Cartões e faturas — Nectar Finance" },
      {
        name: "description",
        content: "Cadastre cartões, acompanhe limite disponível, fatura do mês e próximas parcelas.",
      },
      { property: "og:title", content: "Cartões e faturas — Nectar Finance" },
      { property: "og:description", content: "Limite, utilizado e disponível em cartões ilustrados." },
    ],
  }),
  component: CardsPage,
});

const empty = {
  bank: "",
  name: "",
  last4: "",
  limit: 0,
  dueDay: 10,
  bestDay: 3,
  color: "#7C1F2E",
  brand: "Mastercard",
};

function CardsPage() {
  const { cards, transactions, categories, settings, saveCard, removeCard } = useFinance();
  const [open, setOpen] = useState(false);
  const [invoice, setInvoice] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<CardType, "id"> & { id?: string }>(empty);
  const fmt = (n: number) => formatCurrency(n, settings.currency);
  const current = new Date().toISOString().slice(0, 7);

  const usedByCard = useMemo(() => {
    const map = new Map<string, number>();
    transactions
      .filter((t) => t.cardId && monthKey(t.date) === current)
      .forEach((t) => map.set(t.cardId!, (map.get(t.cardId!) ?? 0) + t.amount));
    return map;
  }, [transactions, current]);

  const invoiceCard = cards.find((c) => c.id === invoice);
  const invoiceItems = transactions.filter(
    (t) => t.cardId === invoice && monthKey(t.date) === current,
  );
  const upcoming = transactions.filter(
    (t) => t.cardId === invoice && t.installment && t.date.slice(0, 7) > current,
  );

  return (
    <AppShell
      eyebrow="Plásticos"
      title="Seus cartões, sem susto no fim do mês"
      subtitle="Limite, disponível, fatura aberta e parcelas futuras em um único lugar."
      action={
        <button
          onClick={() => {
            setForm(empty);
            setOpen(true);
          }}
          className="sticker flex items-center gap-2 bg-primary px-5 py-3 text-sm font-bold text-primary-foreground uppercase"
        >
          <Plus className="size-4" /> Novo cartão
        </button>
      }
    >
      <div className="grid gap-6 md:grid-cols-2">
        {cards.map((c) => {
          const used = usedByCard.get(c.id) ?? 0;
          return (
            <article key={c.id} className="card-soft card-hover overflow-hidden">
              <button
                onClick={() => setInvoice(c.id)}
                className="block w-full p-6 text-left"
                style={{
                  background: `linear-gradient(135deg, ${c.color}, color-mix(in oklab, ${c.color} 60%, black))`,
                }}
              >
                <div className="flex items-start justify-between text-[oklch(0.97_0.01_85)]">
                  <div>
                    <p className="text-xs font-bold tracking-[0.18em] uppercase opacity-80">{c.bank}</p>
                    <p className="font-display text-2xl">{c.name}</p>
                  </div>
                  <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
                    {c.brand}
                  </span>
                </div>
                <p className="mt-8 font-mono text-lg tracking-[0.3em] text-[oklch(0.97_0.01_85)]">
                  •••• •••• •••• {c.last4}
                </p>
                <div className="mt-4 flex justify-between text-xs font-semibold text-[oklch(0.97_0.01_85)] opacity-85">
                  <span>Vence dia {c.dueDay}</span>
                  <span>Melhor compra dia {c.bestDay}</span>
                </div>
              </button>
              <div className="p-5">
                <div className="flex justify-between text-sm font-semibold">
                  <span className="text-muted-foreground">Utilizado</span>
                  <span className="text-expense">{fmt(used)}</span>
                </div>
                <div className="mt-2">
                  <ProgressLine value={pct(used, c.limit)} color={c.color} />
                </div>
                <div className="mt-3 flex justify-between text-xs font-semibold text-muted-foreground">
                  <span>Disponível {fmt(Math.max(0, c.limit - used))}</span>
                  <span>Limite {fmt(c.limit)}</span>
                </div>
                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => {
                      setForm(c);
                      setOpen(true);
                    }}
                    className="flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs font-bold hover:bg-accent"
                  >
                    <Pencil className="size-3.5" /> Editar
                  </button>
                  <button
                    onClick={() => removeCard(c.id)}
                    className="flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs font-bold text-expense hover:bg-accent"
                  >
                    <Trash2 className="size-3.5" /> Excluir
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Fatura */}
      <Dialog open={!!invoice} onOpenChange={(v) => !v && setInvoice(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-3xl bg-card sm:max-w-[600px]">
          <DialogHeader className="text-left">
            <p className="eyebrow">Fatura aberta</p>
            <DialogTitle className="font-display text-3xl font-normal text-primary">
              {invoiceCard?.bank} · {invoiceCard?.name}
            </DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-3 gap-3">
            {invoiceCard && (
              <>
                <Stat label="Fatura" value={fmt(usedByCard.get(invoiceCard.id) ?? 0)} />
                <Stat
                  label="Limite restante"
                  value={fmt(Math.max(0, invoiceCard.limit - (usedByCard.get(invoiceCard.id) ?? 0)))}
                />
                <Stat label="Vencimento" value={`Dia ${invoiceCard.dueDay}`} />
              </>
            )}
          </div>
          <div className="mt-3 space-y-2">
            {invoiceItems.map((t) => {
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
                      {formatDate(t.date)}
                      {t.installment && ` · parcela ${t.installment.current}/${t.installment.total}`}
                    </p>
                  </div>
                  <span className="font-display text-lg text-expense">{fmt(t.amount)}</span>
                </div>
              );
            })}
            {invoiceItems.length === 0 && (
              <p className="py-6 text-center text-sm text-muted-foreground">
                Nenhuma compra nesta fatura.
              </p>
            )}
          </div>
          {upcoming.length > 0 && (
            <div className="mt-4">
              <p className="eyebrow mb-2">Próximas parcelas</p>
              <ul className="space-y-1.5 text-sm">
                {upcoming.map((t) => (
                  <li key={t.id} className="flex justify-between rounded-xl bg-muted/60 px-3 py-2">
                    <span>
                      {t.description} · {t.installment!.current}/{t.installment!.total}
                    </span>
                    <span className="font-semibold">{fmt(t.amount)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Cadastro */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="rounded-3xl bg-card sm:max-w-[520px]">
          <DialogHeader className="text-left">
            <p className="eyebrow">{form.id ? "Editar cartão" : "Novo cartão"}</p>
            <DialogTitle className="font-display text-3xl font-normal text-primary">
              Detalhes do plástico
            </DialogTitle>
          </DialogHeader>
          <form
            className="grid gap-4 sm:grid-cols-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (!form.bank) return;
              saveCard(form);
              setOpen(false);
            }}
          >
            <Field label="Banco" value={form.bank} onChange={(v) => setForm({ ...form, bank: v })} />
            <Field label="Nome" value={form.name} onChange={(v) => setForm({ ...form, name: v })} />
            <Field
              label="Últimos 4 dígitos"
              value={form.last4}
              onChange={(v) => setForm({ ...form, last4: v.slice(0, 4) })}
            />
            <Field
              label="Limite"
              type="number"
              value={String(form.limit || "")}
              onChange={(v) => setForm({ ...form, limit: Number(v) })}
            />
            <Field
              label="Vencimento"
              type="number"
              value={String(form.dueDay)}
              onChange={(v) => setForm({ ...form, dueDay: Number(v) })}
            />
            <Field
              label="Melhor dia de compra"
              type="number"
              value={String(form.bestDay)}
              onChange={(v) => setForm({ ...form, bestDay: Number(v) })}
            />
            <Field label="Bandeira" value={form.brand} onChange={(v) => setForm({ ...form, brand: v })} />
            <div>
              <Label className="eyebrow">Cor personalizada</Label>
              <Input
                type="color"
                className="mt-1.5 h-10 rounded-xl p-1"
                value={form.color}
                onChange={(e) => setForm({ ...form, color: e.target.value })}
              />
            </div>
            <button
              type="submit"
              className="sticker sm:col-span-2 bg-primary px-4 py-3 text-sm font-bold text-primary-foreground uppercase"
            >
              Salvar cartão
            </button>
          </form>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-muted/60 px-3 py-2.5">
      <p className="eyebrow">{label}</p>
      <p className="font-display text-lg text-primary">{value}</p>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
}) {
  return (
    <div>
      <Label className="eyebrow">{label}</Label>
      <Input
        type={type}
        className="mt-1.5 rounded-xl"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
