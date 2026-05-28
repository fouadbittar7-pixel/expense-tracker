"use client";

import { TrendingUp, Calendar, Tag, Receipt } from "lucide-react";
import { Expense } from "../types/expense";
import {
  formatCurrency,
  totalAmount,
  currentMonthExpenses,
  spendingByCategory,
} from "../utils/format";

interface Props {
  expenses: Expense[];
}

export default function SummaryCards({ expenses }: Props) {
  const total = totalAmount(expenses);
  const thisMonth = currentMonthExpenses(expenses);
  const monthTotal = totalAmount(thisMonth);
  const byCat = spendingByCategory(expenses);
  const topCat = byCat[0];
  const avgExpense = expenses.length > 0 ? total / expenses.length : 0;

  const cards = [
    {
      title: "Total Spending",
      value: formatCurrency(total),
      sub: `${expenses.length} expense${expenses.length !== 1 ? "s" : ""}`,
      icon: Receipt,
      color: "text-indigo-600",
      bg: "bg-indigo-50",
    },
    {
      title: "This Month",
      value: formatCurrency(monthTotal),
      sub: `${thisMonth.length} expense${thisMonth.length !== 1 ? "s" : ""}`,
      icon: Calendar,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      title: "Top Category",
      value: topCat?.category ?? "—",
      sub: topCat ? formatCurrency(topCat.amount) : "No data",
      icon: Tag,
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
    {
      title: "Avg. per Expense",
      value: formatCurrency(avgExpense),
      sub: "across all time",
      icon: TrendingUp,
      color: "text-rose-600",
      bg: "bg-rose-50",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map(({ title, value, sub, icon: Icon, color, bg }) => (
        <div
          key={title}
          className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                {title}
              </p>
              <p className={`text-xl font-bold mt-1 ${color}`}>{value}</p>
              <p className="text-xs text-gray-400 mt-0.5">{sub}</p>
            </div>
            <div className={`p-2 rounded-lg ${bg}`}>
              <Icon size={18} className={color} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
