import { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, Bell, CalendarClock, CreditCard, PiggyBank, Sparkles } from "lucide-react";
import { CraftIcon } from "./CraftIcon";
import { useFinance } from "@/lib/finance/store";
import { formatCurrency, formatDate, monthKey } from "@/lib/finance/format";
import { invoiceItems, invoiceTotal, isInvoicePaid, dueDateOf } from "@/lib/finance/cards";
import { addFlag, hasFlag } from "@/lib/finance/flags";

type Note = {
  id: string;
  title: string;
  detail: string;
  tone: "alert" | "info" | "good";
  icon: typeof Bell;
};

const toneClass = {
  alert: "bg-expense/15 text-expense",
  info: "bg-accent text-primary",
  good: "bg-sage/25 text-income",
} as const;

export function NotificationBell() {
  const { transactions, cards, goals, settings } = useFinance();
  const [open, setOpen] = useState(false);
  const [readTick, setReadTick] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const fmt = (n: number) => formatCurrency(n, settings.currency);

  const todayISO = new Date().toISOString().slice(0, 10);
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowISO = tomorrow.toISOString().slice(0, 10);

  const notes = useMemo<Note[]>(() => {
    const list: Note[] = [];

    cards.forEach((c) => {
      [todayISO, tomorrowISO].forEach((iso, idx) => {
        const month = monthKey(iso);
        const items = invoiceItems(transactions, c.id, month);
        if (!items.length || isInvoicePaid(items)) return;
        if (dueDateOf(c, month) !== iso) return;
        list.push({
          id: `invoice-${c.id}-${iso}`,
          title: idx === 0 ? `A fatura do ${c.bank} vence hoje` : `A fatura do ${c.bank} vence amanhã`,
          detail: `${fmt(invoiceTotal(items))} · ${items.length} lançamento${items.length === 1 ? "" : "s"}`,
          tone: idx === 0 ? "alert" : "info",
          icon: CreditCard,
        });
      });
    });

    const dueToday = transactions.filter(
      (t) => t.type === "expense" && !t.paid && t.date === todayISO,
    );
    if (dueToday.length)
      list.push({
        id: `due-${todayISO}`,
        title: "Existem despesas vencendo hoje",
        detail: `${dueToday.length} lançamento${dueToday.length === 1 ? "" : "s"} · ${fmt(
          dueToday.reduce((s, t) => s + t.amount, 0),
        )}`,
        tone: "alert",
        icon: CalendarClock,
      });

    const incomeToday = transactions.filter(
      (t) => t.type === "income" && !t.paid && t.date === todayISO,
    );
    if (incomeToday.length)
      list.push({
        id: `income-${todayISO}`,
        title: "Você possui receitas previstas para hoje",
        detail: `${fmt(incomeToday.reduce((s, t) => s + t.amount, 0))} a receber`,
        tone: "good",
        icon: PiggyBank,
      });

    const late = transactions.filter((t) => !t.paid && t.date < todayISO);
    if (late.length)
      list.push({
        id: `late-${todayISO}-${late.length}`,
        title: "Há lançamentos em atraso",
        detail: `${late.length} pendência${late.length === 1 ? "" : "s"} desde ${formatDate(
          late.map((t) => t.date).sort()[0],
        )}`,
        tone: "alert",
        icon: AlertTriangle,
      });

    goals
      .filter((g) => g.saved < g.target && g.saved / g.target >= 0.9)
      .forEach((g) =>
        list.push({
          id: `goal-${g.id}-near`,
          title: `Sua meta "${g.name}" está quase lá`,
          detail: `Faltam apenas ${fmt(g.target - g.saved)}`,
          tone: "good",
          icon: Sparkles,
        }),
      );

    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transactions, cards, goals, settings.currency, todayISO, tomorrowISO]);

  const unread = useMemo(
    () => notes.filter((n) => !hasFlag("readNotes", n.id)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [notes, readTick],
  );

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => {
      notes.forEach((n) => addFlag("readNotes", n.id));
      setReadTick((v) => v + 1);
    }, 900);
    return () => clearTimeout(t);
  }, [open, notes]);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Notificações"
        className="relative flex size-11 items-center justify-center rounded-full border border-primary/25 bg-card text-primary shadow-[var(--shadow-soft)] transition-transform duration-200 hover:-translate-y-0.5"
      >
        <CraftIcon icon={Bell} size="sm" tone="lime" className={unread.length ? "soft-pulse" : ""} />
        {unread.length > 0 && (
          <span className="absolute -top-1 -right-1 flex min-w-5 items-center justify-center rounded-full bg-expense px-1.5 text-[10px] font-bold text-primary-foreground">
            {unread.length}
          </span>
        )}
      </button>

      {open && (
        <div className="pop-in absolute right-0 z-50 mt-3 w-[min(92vw,360px)] overflow-hidden rounded-[1.5rem] border border-primary/20 bg-card shadow-[var(--shadow-lift)]">
          <div className="flex items-center justify-between bg-primary px-5 py-3.5 text-primary-foreground">
            <div>
              <p className="text-[0.65rem] font-bold tracking-[0.18em] uppercase opacity-80">
                Central de avisos
              </p>
              <p className="font-display text-xl leading-none">Notificações</p>
            </div>
            <span className="rounded-full bg-primary-foreground/15 px-2.5 py-1 text-xs font-bold">
              {notes.length}
            </span>
          </div>

          <div className="max-h-[60vh] overflow-y-auto p-3">
            {notes.map((n, i) => (
              <div
                key={n.id}
                className="pop-in mb-2 flex gap-3 rounded-2xl border border-border bg-background p-3 last:mb-0"
                style={{ animationDelay: `${i * 45}ms` }}
              >
                <span
                  className={`flex size-9 shrink-0 items-center justify-center rounded-full ${toneClass[n.tone]}`}
                >
                  <CraftIcon icon={n.icon} size="sm" tone={n.tone === "good" ? "lime" : "blue"} />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold">{n.title}</p>
                  <p className="text-xs text-muted-foreground">{n.detail}</p>
                </div>
              </div>
            ))}
            {notes.length === 0 && (
              <p className="px-3 py-8 text-center text-sm text-muted-foreground">
                Tudo em dia por aqui. Respire fundo.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
