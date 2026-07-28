import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { seedData } from "./seed";
import { addMonths, monthKey } from "./format";
import type {
  Account,
  Category,
  CreditCard,
  FinanceData,
  Goal,
  Settings,
  Transaction,
} from "./types";

const STORAGE_KEY = "cofri-finance-v1";
const PERIOD_KEY = "cofri-period-v1";

const uid = () => Math.random().toString(36).slice(2, 10);

export interface Period {
  y: number;
  m: number;
}

export const periodKey = (p: Period) => `${p.y}-${String(p.m + 1).padStart(2, "0")}`;

export interface NewTransactionInput {
  type: Transaction["type"];
  description: string;
  categoryId: string;
  accountId?: string;
  cardId?: string;
  amount: number;
  date: string;
  icon?: string;
  notes?: string;
  paid: boolean;
  installments?: number;
  /** When set (>1), replicates the entry on the following months. */
  recurringMonths?: number;
}

interface FinanceContextValue extends FinanceData {
  period: Period;
  setPeriod: (p: Period) => void;
  addTransaction: (input: NewTransactionInput) => void;
  updateTransaction: (id: string, patch: Partial<Transaction>) => void;
  removeTransaction: (id: string) => void;
  duplicateTransaction: (id: string) => void;
  togglePaid: (id: string) => void;
  setPaidMany: (ids: string[], paid: boolean) => void;
  saveCategory: (category: Omit<Category, "id"> & { id?: string }) => void;
  removeCategory: (id: string) => void;
  saveCard: (card: Omit<CreditCard, "id"> & { id?: string }) => void;
  removeCard: (id: string) => void;
  saveGoal: (goal: Omit<Goal, "id"> & { id?: string }) => void;
  removeGoal: (id: string) => void;
  saveAccount: (account: Omit<Account, "id"> & { id?: string }) => void;
  removeAccount: (id: string) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  resetData: () => void;
  categoryById: (id: string) => Category | undefined;
  cardById: (id: string) => CreditCard | undefined;
}

const FinanceContext = createContext<FinanceContextValue | null>(null);

export function FinanceProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<FinanceData>(seedData);
  const [hydrated, setHydrated] = useState(false);
  const now = new Date();
  const [period, setPeriodState] = useState<Period>({ y: now.getFullYear(), m: now.getMonth() });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setData({ ...seedData, ...(JSON.parse(raw) as FinanceData) });
      const rawPeriod = localStorage.getItem(PERIOD_KEY);
      if (rawPeriod) {
        const parsed = JSON.parse(rawPeriod) as Period;
        if (typeof parsed?.y === "number" && typeof parsed?.m === "number") setPeriodState(parsed);
      }
    } catch {
      /* ignore corrupted storage */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(PERIOD_KEY, JSON.stringify(period));
  }, [period, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.classList.toggle("dark", data.settings.theme === "dark");
  }, [data.settings.theme, hydrated]);

  const patch = useCallback(
    (fn: (prev: FinanceData) => FinanceData) => setData((prev) => fn(prev)),
    [],
  );

  const setPeriod = useCallback((p: Period) => setPeriodState(p), []);

  const value = useMemo<FinanceContextValue>(() => {
    const upsert = <T extends { id: string }>(list: T[], item: T) =>
      list.some((i) => i.id === item.id)
        ? list.map((i) => (i.id === item.id ? item : i))
        : [...list, item];

    return {
      ...data,
      period,
      setPeriod,
      addTransaction: (input) =>
        patch((prev) => {
          const parts = Math.max(1, input.installments ?? 1);
          const repeats = Math.max(1, input.recurringMonths ?? 1);
          const installmentGroup = uid();
          const recurrenceGroup = uid();
          const each = parts > 1 ? Number((input.amount / parts).toFixed(2)) : input.amount;
          const created: Transaction[] = [];

          // Recurrence duplicates the whole entry across the following months.
          for (let r = 0; r < repeats; r += 1) {
            for (let i = 0; i < parts; i += 1) {
              created.push({
                id: uid(),
                type: input.type,
                description: input.description,
                categoryId: input.categoryId,
                accountId: input.accountId,
                cardId: input.cardId,
                icon: input.icon,
                amount: each,
                date: addMonths(input.date, r + i),
                notes: input.notes,
                paid: r === 0 && i === 0 ? input.paid : false,
                installment:
                  parts > 1 ? { current: i + 1, total: parts, groupId: installmentGroup } : undefined,
                recurrence:
                  repeats > 1 ? { index: r + 1, total: repeats, groupId: recurrenceGroup } : undefined,
              });
            }
          }
          return { ...prev, transactions: [...prev.transactions, ...created] };
        }),
      updateTransaction: (id, p) =>
        patch((prev) => ({
          ...prev,
          transactions: prev.transactions.map((t) => (t.id === id ? { ...t, ...p } : t)),
        })),
      removeTransaction: (id) =>
        patch((prev) => ({
          ...prev,
          transactions: prev.transactions.filter((t) => t.id !== id),
        })),
      duplicateTransaction: (id) =>
        patch((prev) => {
          const t = prev.transactions.find((x) => x.id === id);
          if (!t) return prev;
          return {
            ...prev,
            transactions: [
              ...prev.transactions,
              { ...t, id: uid(), installment: undefined, recurrence: undefined },
            ],
          };
        }),
      togglePaid: (id) =>
        patch((prev) => ({
          ...prev,
          transactions: prev.transactions.map((t) => (t.id === id ? { ...t, paid: !t.paid } : t)),
        })),
      setPaidMany: (ids, paid) =>
        patch((prev) => ({
          ...prev,
          transactions: prev.transactions.map((t) => (ids.includes(t.id) ? { ...t, paid } : t)),
        })),
      saveCategory: (category) =>
        patch((prev) => ({
          ...prev,
          categories: upsert(prev.categories, { ...category, id: category.id ?? uid() }),
        })),
      removeCategory: (id) =>
        patch((prev) => ({ ...prev, categories: prev.categories.filter((c) => c.id !== id) })),
      saveCard: (card) =>
        patch((prev) => ({
          ...prev,
          cards: upsert(prev.cards, { ...card, id: card.id ?? uid() }),
        })),
      removeCard: (id) => patch((prev) => ({ ...prev, cards: prev.cards.filter((c) => c.id !== id) })),
      saveGoal: (goal) =>
        patch((prev) => ({
          ...prev,
          goals: upsert(prev.goals, { ...goal, id: goal.id ?? uid() }),
        })),
      removeGoal: (id) => patch((prev) => ({ ...prev, goals: prev.goals.filter((g) => g.id !== id) })),
      saveAccount: (account) =>
        patch((prev) => ({
          ...prev,
          accounts: upsert(prev.accounts, { ...account, id: account.id ?? uid() }),
        })),
      removeAccount: (id) =>
        patch((prev) => ({ ...prev, accounts: prev.accounts.filter((a) => a.id !== id) })),
      updateSettings: (p) => patch((prev) => ({ ...prev, settings: { ...prev.settings, ...p } })),
      resetData: () => setData(seedData),
      categoryById: (id) => data.categories.find((c) => c.id === id),
      cardById: (id) => data.cards.find((c) => c.id === id),
    };
  }, [data, patch, period, setPeriod]);

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance() {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error("useFinance must be used inside FinanceProvider");
  return ctx;
}

/** Global period shared by every screen (dashboard, calendar, cards, reports…). */
export function usePeriod() {
  const { period, setPeriod } = useFinance();
  return { period, setPeriod, key: periodKey(period) };
}

/** Aggregations for a given month key (yyyy-mm). */
export function useMonthSummary(month: string) {
  const { transactions } = useFinance();
  return useMemo(() => {
    const inMonth = transactions.filter((t) => monthKey(t.date) === month);
    const income = inMonth.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
    const expense = inMonth.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
    return { inMonth, income, expense, balance: income - expense };
  }, [transactions, month]);
}
