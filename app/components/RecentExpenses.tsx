"use client";

import { Expense } from "../types/expense";
import { formatCurrency, formatDate } from "../utils/format";
import CategoryBadge from "./CategoryBadge";

interface Props {
  expenses: Expense[];
  onViewAll: () => void;
}

export default function RecentExpenses({ expenses, onViewAll }: Props) {
  const recent = expenses.slice(0, 5);

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-700">Recent Expenses</h3>
        <button
          onClick={onViewAll}
          className="text-xs text-indigo-600 hover:text-indigo-700 font-medium"
        >
          View all →
        </button>
      </div>
      {recent.length === 0 ? (
        <div className="h-32 flex items-center justify-center text-gray-400 text-sm">
          No expenses yet
        </div>
      ) : (
        <div className="space-y-3">
          {recent.map((e) => (
            <div key={e.id} className="flex items-center gap-3">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800 truncate">
                  {e.description}
                </p>
                <p className="text-xs text-gray-400">{formatDate(e.date)}</p>
              </div>
              <CategoryBadge category={e.category} size="sm" />
              <span className="text-sm font-semibold text-gray-900 whitespace-nowrap">
                {formatCurrency(e.amount)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
