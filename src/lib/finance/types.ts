// Domain types for the finance platform. Kept framework-agnostic so the data
// layer can later be swapped for an API / database without touching the UI.

export type TransactionType = "income" | "expense";

export interface Category {
  id: string;
  name: string;
  icon: string; // lucide icon key, see lib/finance/icons.ts
  color: string; // css color token or hex
  description?: string;
  type?: TransactionType | "both";
}

export interface Account {
  id: string;
  name: string;
  bank: string;
  balance: number;
}

export interface CreditCard {
  id: string;
  bank: string;
  name: string;
  last4: string;
  limit: number;
  dueDay: number;
  bestDay: number;
  color: string;
  brand: string;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  description: string;
  categoryId: string;
  accountId?: string;
  cardId?: string;
  amount: number;
  date: string; // ISO yyyy-mm-dd
  icon?: string; // optional per-transaction lucide icon key

  notes?: string;
  paid: boolean;
  installment?: { current: number; total: number; groupId: string };
  recurrence?: { index: number; total: number; groupId: string };
}

export interface Goal {
  id: string;
  name: string;
  target: number;
  saved: number;
  deadline: string;
  description?: string;
  image?: string;
}

export interface Settings {
  name: string;
  email: string;
  currency: "BRL" | "USD" | "EUR";
  theme: "light" | "dark";
  notifications: { weekly: boolean; bills: boolean; goals: boolean };
}

export interface FinanceData {
  categories: Category[];
  accounts: Account[];
  cards: CreditCard[];
  transactions: Transaction[];
  goals: Goal[];
  settings: Settings;
}
