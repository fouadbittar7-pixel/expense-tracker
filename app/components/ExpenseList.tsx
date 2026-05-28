"use client";

import { useState } from "react";
import { Pencil, Trash2, ChevronUp, ChevronDown, ChevronsUpDown } from "lucide-react";
import { Expense } from "../types/expense";
import { formatCurrency, formatDate } from "../utils/format";
import CategoryBadge from "./CategoryBadge";

type SortField = "date" | "amount" | "category" | "description";
type SortDir = "asc" | "desc";

interface Props {
  expenses: Expense[];
  onEdit: (expense: Expense) => void;
  onDelete: (id: string) => void;
  onDeleteMany: (ids: string[]) => void;
}

export default function ExpenseList({
  expenses,
  onEdit,
  onDelete,
  onDeleteMany,
}: Props) {
  const [sortField, setSortField] = useState<SortField>("date");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  function toggleSort(field: SortField) {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("desc");
    }
  }

  const sorted = [...expenses].sort((a, b) => {
    let cmp = 0;
    if (sortField === "date") cmp = a.date.localeCompare(b.date);
    else if (sortField === "amount") cmp = a.amount - b.amount;
    else if (sortField === "category") cmp = a.category.localeCompare(b.category);
    else cmp = a.description.localeCompare(b.description);
    return sortDir === "asc" ? cmp : -cmp;
  });

  function SortIcon({ field }: { field: SortField }) {
    if (sortField !== field) return <ChevronsUpDown size={14} className="text-gray-400" />;
    return sortDir === "asc" ? (
      <ChevronUp size={14} className="text-indigo-600" />
    ) : (
      <ChevronDown size={14} className="text-indigo-600" />
    );
  }

  function toggleSelect(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function toggleAll() {
    if (selected.size === sorted.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(sorted.map((e) => e.id)));
    }
  }

  function handleBulkDelete() {
    onDeleteMany(Array.from(selected));
    setSelected(new Set());
  }

  if (expenses.length === 0) {
    return (
      <div className="text-center py-16 text-gray-400">
        <div className="text-5xl mb-3">💸</div>
        <p className="text-lg font-medium text-gray-500">No expenses found</p>
        <p className="text-sm mt-1">Try adjusting your filters or add a new expense.</p>
      </div>
    );
  }

  return (
    <div>
      {selected.size > 0 && (
        <div className="flex items-center justify-between mb-3 px-1">
          <span className="text-sm text-gray-600">
            {selected.size} selected
          </span>
          <button
            onClick={handleBulkDelete}
            className="flex items-center gap-1.5 text-sm text-red-600 hover:text-red-700 font-medium"
          >
            <Trash2 size={14} />
            Delete selected
          </button>
        </div>
      )}

      {/* Desktop table */}
      <div className="hidden md:block overflow-x-auto rounded-xl border border-gray-200">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="w-10 px-4 py-3">
                <input
                  type="checkbox"
                  checked={selected.size === sorted.length && sorted.length > 0}
                  onChange={toggleAll}
                  className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                />
              </th>
              {(
                [
                  { field: "date", label: "Date" },
                  { field: "amount", label: "Amount" },
                  { field: "category", label: "Category" },
                  { field: "description", label: "Description" },
                ] as { field: SortField; label: string }[]
              ).map(({ field, label }) => (
                <th
                  key={field}
                  onClick={() => toggleSort(field)}
                  className="px-4 py-3 text-left font-medium text-gray-600 cursor-pointer hover:text-gray-900 select-none"
                >
                  <div className="flex items-center gap-1">
                    {label}
                    <SortIcon field={field} />
                  </div>
                </th>
              ))}
              <th className="px-4 py-3 text-right font-medium text-gray-600">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {sorted.map((expense) => (
              <tr
                key={expense.id}
                className={`hover:bg-gray-50 transition-colors ${
                  selected.has(expense.id) ? "bg-indigo-50" : ""
                }`}
              >
                <td className="px-4 py-3">
                  <input
                    type="checkbox"
                    checked={selected.has(expense.id)}
                    onChange={() => toggleSelect(expense.id)}
                    className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                  />
                </td>
                <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                  {formatDate(expense.date)}
                </td>
                <td className="px-4 py-3 font-semibold text-gray-900 whitespace-nowrap">
                  {formatCurrency(expense.amount)}
                </td>
                <td className="px-4 py-3">
                  <CategoryBadge category={expense.category} />
                </td>
                <td className="px-4 py-3 text-gray-700 max-w-xs truncate">
                  {expense.description}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      onClick={() => onEdit(expense)}
                      className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                      title="Edit"
                    >
                      <Pencil size={15} />
                    </button>
                    {deleteConfirm === expense.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => {
                            onDelete(expense.id);
                            setDeleteConfirm(null);
                          }}
                          className="px-2 py-1 text-xs bg-red-600 text-white rounded-md hover:bg-red-700"
                        >
                          Confirm
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(null)}
                          className="px-2 py-1 text-xs border border-gray-300 rounded-md hover:bg-gray-50"
                        >
                          No
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setDeleteConfirm(expense.id)}
                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="md:hidden space-y-3">
        {sorted.map((expense) => (
          <div
            key={expense.id}
            className={`bg-white border rounded-xl p-4 shadow-sm ${
              selected.has(expense.id) ? "border-indigo-400 bg-indigo-50" : "border-gray-200"
            }`}
          >
            <div className="flex items-start justify-between gap-2 mb-2">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={selected.has(expense.id)}
                  onChange={() => toggleSelect(expense.id)}
                  className="rounded border-gray-300 text-indigo-600 mt-0.5"
                />
                <div>
                  <p className="font-semibold text-gray-900">
                    {formatCurrency(expense.amount)}
                  </p>
                  <p className="text-xs text-gray-500">{formatDate(expense.date)}</p>
                </div>
              </div>
              <CategoryBadge category={expense.category} size="sm" />
            </div>
            <p className="text-sm text-gray-700 ml-6">{expense.description}</p>
            <div className="flex justify-end gap-2 mt-3">
              <button
                onClick={() => onEdit(expense)}
                className="flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-700 font-medium"
              >
                <Pencil size={12} /> Edit
              </button>
              {deleteConfirm === expense.id ? (
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      onDelete(expense.id);
                      setDeleteConfirm(null);
                    }}
                    className="text-xs bg-red-600 text-white px-2 py-0.5 rounded"
                  >
                    Confirm
                  </button>
                  <button
                    onClick={() => setDeleteConfirm(null)}
                    className="text-xs border border-gray-300 px-2 py-0.5 rounded"
                  >
                    No
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setDeleteConfirm(expense.id)}
                  className="flex items-center gap-1 text-xs text-red-500 hover:text-red-600 font-medium"
                >
                  <Trash2 size={12} /> Delete
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
