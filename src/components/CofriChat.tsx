import { useEffect, useMemo, useRef, useState } from "react";
import { CornerDownLeft, PiggyBank, RotateCcw } from "lucide-react";
import { useFinance, periodKey } from "@/lib/finance/store";
import { formatCurrency, monthKey } from "@/lib/finance/format";
import { cardUsed } from "@/lib/finance/cards";

type Msg = { role: "user" | "assistant"; content: string };

const SUGGESTIONS = [
  "Quanto gastei com alimentação este mês?",
  "Qual categoria teve maior gasto?",
  "Quanto falta para atingir minha meta?",
  "Quanto tenho disponível nas contas?",
  "Qual será meu saldo no próximo mês?",
  "Quanto ainda tenho de limite no cartão?",
];

export function CofriChat() {
  const { transactions, categories, cards, accounts, goals, settings, period } = useFinance();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, busy]);

  useEffect(() => {
    if (!busy) inputRef.current?.focus();
  }, [busy]);

  const snapshot = useMemo(() => {
    const cat = (id: string) => categories.find((c) => c.id === id)?.name ?? "Outros";
    return {
      hoje: new Date().toISOString().slice(0, 10),
      periodoSelecionado: periodKey(period),
      moeda: settings.currency,
      contas: accounts.map((a) => ({ banco: a.bank, nome: a.name, saldo: a.balance })),
      cartoes: cards.map((c) => ({
        id: c.id,
        banco: c.bank,
        nome: c.name,
        limite: c.limit,
        limiteUtilizado: cardUsed(transactions, c.id),
        limiteDisponivel: Math.max(0, c.limit - cardUsed(transactions, c.id)),
        vencimentoDia: c.dueDay,
      })),
      metas: goals.map((g) => ({
        nome: g.name,
        alvo: g.target,
        guardado: g.saved,
        falta: Math.max(0, g.target - g.saved),
        prazo: g.deadline,
      })),
      lancamentos: transactions
        .filter((t) => {
          const k = monthKey(t.date);
          return k >= periodKey({ y: period.y, m: period.m - 3 }) && k <= periodKey({ y: period.y, m: period.m + 3 });
        })
        .map((t) => ({
          tipo: t.type === "income" ? "receita" : "despesa",
          descricao: t.description,
          categoria: cat(t.categoryId),
          valor: t.amount,
          data: t.date,
          pago: t.paid,
          cartao: cards.find((c) => c.id === t.cardId)?.bank,
          parcela: t.installment ? `${t.installment.current}/${t.installment.total}` : undefined,
        })),
    };
  }, [transactions, categories, cards, accounts, goals, settings.currency, period]);

  const send = async (question: string) => {
    const q = question.trim();
    if (!q || busy) return;
    setError(null);
    setInput("");
    const history = messages;
    setMessages([...history, { role: "user", content: q }, { role: "assistant", content: "" }]);
    setBusy(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q, history, snapshot }),
      });
      if (res.status === 429) throw new Error("Muitas perguntas seguidas. Tente de novo em instantes.");
      if (res.status === 402) throw new Error("Os créditos de IA acabaram. Adicione créditos para continuar.");
      if (!res.ok || !res.body) throw new Error("Não consegui responder agora. Tente novamente.");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setMessages((prev) => {
          const next = [...prev];
          next[next.length - 1] = { role: "assistant", content: acc };
          return next;
        });
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro inesperado");
      setMessages((prev) => prev.slice(0, -1));
    } finally {
      setBusy(false);
    }
  };

  const fmt = (n: number) => formatCurrency(n, settings.currency);

  return (
    <div className="mt-5 rounded-2xl border border-border bg-background p-3">
      <div className="flex items-center justify-between px-1 pb-2">
        <p className="eyebrow">Converse com o Cofri</p>
        {messages.length > 0 && (
          <button
            onClick={() => setMessages([])}
            className="flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-bold text-muted-foreground transition-colors hover:bg-accent hover:text-primary"
          >
            <RotateCcw className="size-3" /> Limpar
          </button>
        )}
      </div>

      <div ref={listRef} className="max-h-[240px] space-y-2.5 overflow-y-auto px-1">
        {messages.length === 0 && (
          <div className="space-y-2.5">
            <p className="text-sm leading-relaxed text-muted-foreground">
              Pergunte qualquer coisa sobre suas finanças — eu respondo usando apenas os dados
              cadastrados aqui. Hoje você tem {fmt(accounts.reduce((s, a) => s + a.balance, 0))} nas
              contas.
            </p>
            <div className="flex flex-wrap gap-1.5">
              {SUGGESTIONS.slice(0, 4).map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  className="rounded-full border border-primary/25 bg-card px-3 py-1.5 text-left text-[11px] font-semibold transition-all hover:-translate-y-0.5 hover:bg-accent"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, i) => (
          <div key={i} className={m.role === "user" ? "flex justify-end" : "flex gap-2"}>
            {m.role === "assistant" && (
              <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-accent text-primary">
                <PiggyBank className="size-3.5" />
              </span>
            )}
            <div
              className={
                m.role === "user"
                  ? "pop-in max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-3.5 py-2 text-sm text-primary-foreground"
                  : "pop-in max-w-[88%] text-sm leading-relaxed whitespace-pre-wrap"
              }
            >
              {m.content || (busy ? <span className="text-muted-foreground">Pensando…</span> : null)}
            </div>
          </div>
        ))}

        {error && <p className="text-xs font-semibold text-expense">{error}</p>}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="mt-2.5 flex items-end gap-2 rounded-2xl border border-border bg-card p-2"
      >
        <textarea
          ref={inputRef}
          rows={1}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send(input);
            }
          }}
          placeholder="Ex.: quanto gastei com mercado?"
          className="max-h-24 min-h-9 flex-1 resize-none bg-transparent px-2 py-1.5 text-sm outline-none"
        />
        <button
          type="submit"
          disabled={busy || !input.trim()}
          aria-label="Enviar pergunta"
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform duration-200 hover:-translate-y-0.5 disabled:opacity-40"
        >
          <CornerDownLeft className="size-4" />
        </button>
      </form>
    </div>
  );
}
