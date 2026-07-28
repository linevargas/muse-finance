import { monthKey } from "./format";
import type { CreditCard, Transaction } from "./types";

/** Expenses that compose the invoice of a card for a given month (yyyy-mm). */
export function invoiceItems(transactions: Transaction[], cardId: string, month: string) {
  return transactions
    .filter((t) => t.cardId === cardId && t.type === "expense" && monthKey(t.date) === month)
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function invoiceTotal(items: Transaction[]) {
  return items.reduce((s, t) => s + t.amount, 0);
}

/** An invoice is "paid" when every expense inside it is settled. */
export function isInvoicePaid(items: Transaction[]) {
  return items.length > 0 && items.every((t) => t.paid);
}

/**
 * Limit control: the full purchase (all future installments included) is held
 * against the limit until each entry is settled. Paying frees the limit back.
 */
export function cardUsed(transactions: Transaction[], cardId: string) {
  return transactions
    .filter((t) => t.cardId === cardId && t.type === "expense" && !t.paid)
    .reduce((s, t) => s + t.amount, 0);
}

export function cardAvailable(card: CreditCard, transactions: Transaction[]) {
  return Math.max(0, card.limit - cardUsed(transactions, card.id));
}

export function dueDateOf(card: CreditCard, month: string) {
  const [y, m] = month.split("-").map(Number);
  const last = new Date(y, m, 0).getDate();
  return `${month}-${String(Math.min(card.dueDay, last)).padStart(2, "0")}`;
}
