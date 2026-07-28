import { useEffect } from "react";
import { toast } from "sonner";
import { useFinance, periodKey } from "@/lib/finance/store";
import { monthKey, MONTHS } from "@/lib/finance/format";
import { addFlag, hasFlag } from "@/lib/finance/flags";
import { fireCheck, fireConfetti } from "@/lib/celebrate";

/**
 * Watches the data for milestones and celebrates them once:
 * · a goal reaching 100%  → confetti
 * · every expense of the selected month settled → animated check
 */
export function CelebrationWatcher() {
  const { goals, transactions, period } = useFinance();
  const key = periodKey(period);

  useEffect(() => {
    goals.forEach((g) => {
      if (g.target <= 0 || g.saved < g.target) return;
      if (hasFlag("goalDone", g.id)) return;
      addFlag("goalDone", g.id);
      fireConfetti();
      toast.success(`Meta "${g.name}" conquistada!`, {
        description: "Você chegou aos 100%. Hora de comemorar (com moderação) ✦",
      });
    });
  }, [goals]);

  useEffect(() => {
    const expenses = transactions.filter((t) => t.type === "expense" && monthKey(t.date) === key);
    const done = expenses.length > 0 && expenses.every((t) => t.paid);
    if (!done) return;
    if (hasFlag("monthClear", key)) return;
    addFlag("monthClear", key);
    fireCheck(`${MONTHS[period.m]} quitado!`);
    toast.success("Todas as despesas do mês foram pagas", {
      description: `Nenhuma pendência em ${MONTHS[period.m]} de ${period.y}.`,
    });
  }, [transactions, key, period.m, period.y]);

  return null;
}
