import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useFinance } from "@/lib/finance/store";
import { CraftIcon } from "@/components/CraftIcon";
import { getIcon, ICON_KEYS } from "@/lib/finance/icons";
import type { Transaction } from "@/lib/finance/types";

const todayISO = () => new Date().toISOString().slice(0, 10);

export function TransactionModal({
  open,
  onOpenChange,
  editing,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  editing?: Transaction | null;
}) {
  const { categories, accounts, cards, addTransaction, updateTransaction } = useFinance();
  const [type, setType] = useState<"income" | "expense">("expense");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [accountId, setAccountId] = useState(accounts[0]?.id ?? "");
  const [cardId, setCardId] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(todayISO());
  const [notes, setNotes] = useState("");
  const [paid, setPaid] = useState(true);
  const [icon, setIcon] = useState<string>("cart");

  const [split, setSplit] = useState(false);
  const [installments, setInstallments] = useState(2);

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setType(editing.type);
      setDescription(editing.description);
      setCategoryId(editing.categoryId);
      setAccountId(editing.accountId ?? "");
      setCardId(editing.cardId ?? "");
      setAmount(String(editing.amount));
      setDate(editing.date);
      setNotes(editing.notes ?? "");
      setPaid(editing.paid);
      setIcon(editing.icon ?? categories.find((c) => c.id === editing.categoryId)?.icon ?? "cart");
      setSplit(false);
    } else {
      setDescription("");
      setAmount("");
      setDate(todayISO());
      setNotes("");
      setPaid(true);
      setIcon(categories.find((c) => c.id === categoryId)?.icon ?? "cart");
      setSplit(false);
      setInstallments(2);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editing]);


  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const value = Number(amount.replace(",", "."));
    if (!description || !value) return;
    if (editing) {
      updateTransaction(editing.id, {
        type,
        description,
        categoryId,
        accountId: accountId || undefined,
        cardId: cardId || undefined,
        amount: value,
        date,
        icon,
        notes,
        paid,

      });
    } else {
      addTransaction({
        type,
        description,
        categoryId,
        accountId: accountId || undefined,
        cardId: cardId || undefined,
        amount: value,
        date,
        icon,
        notes,
        paid,

        installments: split ? installments : 1,
      });
    }
    onOpenChange(false);
  };

  const field = "w-full rounded-xl border border-border bg-card px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring/40";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto rounded-3xl border-border bg-card p-0 sm:max-w-[620px]">
        <div aria-hidden className="pattern-vichy h-7 w-full" />
        <div className="px-6 pb-7">
          <DialogHeader className="mb-5 text-left">
            <p className="eyebrow">{editing ? "Editar lançamento" : "Novo lançamento"}</p>
            <DialogTitle className="font-display text-3xl font-bold text-primary">
              {editing ? "Ajustar transação" : "O que aconteceu com seu dinheiro?"}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={submit} className="space-y-4">
            <div className="grid grid-cols-2 gap-2 rounded-2xl bg-muted p-1.5">
              {(["income", "expense"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setType(t)}
                  className={`rounded-xl px-3 py-2.5 text-sm font-bold transition-all ${
                    type === t
                      ? t === "income"
                        ? "bg-income text-primary-foreground shadow-[var(--shadow-soft)]"
                        : "bg-expense text-primary-foreground shadow-[var(--shadow-soft)]"
                      : "text-muted-foreground hover:bg-card"
                  }`}
                >
                  {t === "income" ? "Receita" : "Despesa"}
                </button>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label className="eyebrow">Descrição</Label>
                <Input
                  className="mt-1.5 rounded-xl"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ex.: Mercado da semana"
                />
              </div>

              <div>
                <Label className="eyebrow">Categoria</Label>
                <select
                  className={`mt-1.5 ${field}`}
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Label className="eyebrow">Valor</Label>
                <Input
                  className="mt-1.5 rounded-xl"
                  inputMode="decimal"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0,00"
                />
              </div>

              <div>
                <Label className="eyebrow">Conta bancária</Label>
                <select
                  className={`mt-1.5 ${field}`}
                  value={accountId}
                  onChange={(e) => setAccountId(e.target.value)}
                >
                  <option value="">Nenhuma</option>
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.bank} · {a.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Label className="eyebrow">Cartão (opcional)</Label>
                <select
                  className={`mt-1.5 ${field}`}
                  value={cardId}
                  onChange={(e) => setCardId(e.target.value)}
                >
                  <option value="">Nenhum</option>
                  {cards.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.bank} · {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Label className="eyebrow">Data</Label>
                <Input
                  type="date"
                  className="mt-1.5 rounded-xl"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>

              <div className="flex items-end">
                <label className="flex w-full items-center justify-between rounded-xl border border-border bg-card px-3 py-2.5 text-sm font-semibold">
                  {type === "income" ? "Recebido" : "Pago"}
                  <Switch checked={paid} onCheckedChange={setPaid} />
                </label>
              </div>

              <div className="sm:col-span-2">
                <Label className="eyebrow">Ícone da transação</Label>
                <div className="mt-2 max-h-44 overflow-y-auto rounded-2xl border border-border bg-background p-3">
                  <div className="grid grid-cols-8 gap-1.5 sm:grid-cols-12">
                    {ICON_KEYS.map((key) => {
                      const Icon = getIcon(key);
                      const active = icon === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          title={key}
                          onClick={() => setIcon(key)}
                          className={`flex aspect-square items-center justify-center rounded-xl border transition-all hover:-translate-y-0.5 ${
                            active
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border bg-card text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          <CraftIcon icon={Icon} size="xs" tone="pink" />
                        </button>
                      );
                    })}
                  </div>
                </div>
                <p className="mt-1.5 text-xs text-muted-foreground">
                  {ICON_KEYS.length} ícones disponíveis — o escolhido aparece nas listas de lançamentos.
                </p>
              </div>


              <div className="sm:col-span-2">
                <Label className="eyebrow">Observações</Label>
                <Textarea
                  className="mt-1.5 rounded-xl"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Anote um detalhe para lembrar depois"
                />
              </div>
            </div>

            {!editing && (
              <div className="rounded-2xl border border-dashed border-primary/30 bg-accent/40 p-4">
                <label className="flex items-center justify-between text-sm font-bold text-primary">
                  Compra parcelada
                  <Switch checked={split} onCheckedChange={setSplit} />
                </label>
                {split && (
                  <div className="mt-3 flex items-center gap-3">
                    <Input
                      type="number"
                      min={2}
                      max={48}
                      className="w-24 rounded-xl"
                      value={installments}
                      onChange={(e) => setInstallments(Number(e.target.value))}
                    />
                    <p className="text-xs text-muted-foreground">
                      Criaremos {installments} parcelas (1/{installments} … {installments}/
                      {installments}), uma por mês.
                    </p>
                  </div>
                )}
              </div>
            )}

            <button
              type="submit"
              className="sticker w-full bg-action px-4 py-3 text-sm font-bold tracking-wide text-action-foreground uppercase"
            >
              {editing ? "Salvar alterações" : "Adicionar transação"}
            </button>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
