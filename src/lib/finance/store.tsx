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

const uid = () => Math.random().toString(36).slice(2, 10);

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
}

interface FinanceContextValue extends FinanceData {
  addTransaction: (input: NewTransactionInput) => void;
  updateTransaction: (id: string, patch: Partial<Transaction>) => void;
  removeTransaction: (id: string) => void;
  duplicateTransaction: (id: string) => void;
  togglePaid: (id: string) => void;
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

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setData({ ...seedData, ...(JSON.parse(raw) as FinanceData) });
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
    document.documentElement.classList.toggle("dark", data.settings.theme === "dark");
  }, [data.settings.theme, hydrated]);

  const patch = useCallback(
    (fn: (prev: FinanceData) => FinanceData) => setData((prev) => fn(prev)),
    [],
  );

  const value = useMemo<FinanceContextValue>(() => {
    const upsert = <T extends { id: string }>(list: T[], item: T) =>
      list.some((i) => i.id === item.id)
        ? list.map((i) => (i.id === item.id ? item : i))
        : [...list, item];

    return {
      ...data,
      addTransaction: (input) =>
        patch((prev) => {
          const total = Math.max(1, input.installments ?? 1);
          const groupId = uid();
          const each = total > 1 ? Number((input.amount / total).toFixed(2)) : input.amount;
          const created: Transaction[] = Array.from({ length: total }, (_, i) => ({
            id: uid(),
            type: input.type,
            description: input.description,
            categoryId: input.categoryId,
            accountId: input.accountId,
            cardId: input.cardId,
            icon: input.icon,

            amount: each,
            date: addMonths(input.date, i),
            notes: input.notes,
            paid: i === 0 ? input.paid : false,
            installment: total > 1 ? { current: i + 1, total, groupId } : undefined,
          }));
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
            transactions: [...prev.transactions, { ...t, id: uid(), installment: undefined }],
          };
        }),
      togglePaid: (id) =>
        patch((prev) => ({
          ...prev,
          transactions: prev.transactions.map((t) =>
            t.id === id ? { ...t, paid: !t.paid } : t,
          ),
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
      updateSettings: (p) =>
        patch((prev) => ({ ...prev, settings: { ...prev.settings, ...p } })),
      resetData: () => setData(seedData),
      categoryById: (id) => data.categories.find((c) => c.id === id),
      cardById: (id) => data.cards.find((c) => c.id === id),
    };
  }, [data, patch]);

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance() {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error("useFinance must be used inside FinanceProvider");
  return ctx;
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
