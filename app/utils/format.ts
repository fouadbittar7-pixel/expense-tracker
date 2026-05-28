import { format, parseISO, startOfMonth, endOfMonth, isWithinInterval } from "date-fns";
import { Expense, Category, FilterState } from "../types/expense";

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

export function formatDate(dateStr: string): string {
  return format(parseISO(dateStr), "MMM d, yyyy");
}

export function formatShortDate(dateStr: string): string {
  return format(parseISO(dateStr), "MM/dd/yyyy");
}

export function todayISO(): string {
  return format(new Date(), "yyyy-MM-dd");
}

export function filterExpenses(
  expenses: Expense[],
  filters: FilterState
): Expense[] {
  return expenses.filter((e) => {
    if (
      filters.search &&
      !e.description.toLowerCase().includes(filters.search.toLowerCase()) &&
      !e.category.toLowerCase().includes(filters.search.toLowerCase())
    ) {
      return false;
    }
    if (filters.category !== "All" && e.category !== filters.category) {
      return false;
    }
    if (filters.dateFrom && e.date < filters.dateFrom) return false;
    if (filters.dateTo && e.date > filters.dateTo) return false;
    return true;
  });
}

export function totalAmount(expenses: Expense[]): number {
  return expenses.reduce((sum, e) => sum + e.amount, 0);
}

export function spendingByCategory(
  expenses: Expense[]
): { category: Category; amount: number; count: number }[] {
  const map: Record<string, { amount: number; count: number }> = {};
  for (const e of expenses) {
    if (!map[e.category]) map[e.category] = { amount: 0, count: 0 };
    map[e.category].amount += e.amount;
    map[e.category].count += 1;
  }
  return Object.entries(map)
    .map(([category, data]) => ({
      category: category as Category,
      amount: data.amount,
      count: data.count,
    }))
    .sort((a, b) => b.amount - a.amount);
}

export function monthlyTotals(
  expenses: Expense[]
): { month: string; amount: number }[] {
  const map: Record<string, number> = {};
  for (const e of expenses) {
    const key = e.date.slice(0, 7); // YYYY-MM
    map[key] = (map[key] || 0) + e.amount;
  }
  return Object.entries(map)
    .map(([month, amount]) => ({ month, amount }))
    .sort((a, b) => a.month.localeCompare(b.month))
    .slice(-6); // last 6 months
}

export function currentMonthExpenses(expenses: Expense[]): Expense[] {
  const now = new Date();
  const start = format(startOfMonth(now), "yyyy-MM-dd");
  const end = format(endOfMonth(now), "yyyy-MM-dd");
  return expenses.filter((e) => e.date >= start && e.date <= end);
}

export function exportToCSV(expenses: Expense[]): void {
  const headers = ["Date", "Category", "Amount", "Description"];
  const rows = expenses.map((e) => [
    e.date,
    e.amount.toFixed(2),
    e.category,
    `"${e.description.replace(/"/g, '""')}"`,
  ]);
  const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `expenses-${todayISO()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
