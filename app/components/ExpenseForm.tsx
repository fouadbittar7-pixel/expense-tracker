"use client";

import { useState, useEffect } from "react";
import { X, Save, Plus } from "lucide-react";
import { Expense, ExpenseFormData, CATEGORIES, Category } from "../types/expense";
import { todayISO } from "../utils/format";

interface Props {
  onSubmit: (data: ExpenseFormData) => void;
  onCancel: () => void;
  initial?: Expense | null;
}

const EMPTY: ExpenseFormData = {
  date: todayISO(),
  amount: "",
  category: "Food",
  description: "",
};

interface FormErrors {
  date?: string;
  amount?: string;
  description?: string;
}

export default function ExpenseForm({ onSubmit, onCancel, initial }: Props) {
  const [form, setForm] = useState<ExpenseFormData>(EMPTY);
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (initial) {
      setForm({
        date: initial.date,
        amount: initial.amount.toString(),
        category: initial.category,
        description: initial.description,
      });
    } else {
      setForm({ ...EMPTY, date: todayISO() });
    }
    setErrors({});
    setTouched({});
  }, [initial]);

  function validate(data: ExpenseFormData): FormErrors {
    const e: FormErrors = {};
    if (!data.date) e.date = "Date is required";
    const amt = parseFloat(data.amount);
    if (!data.amount) e.amount = "Amount is required";
    else if (isNaN(amt) || amt <= 0) e.amount = "Enter a valid positive amount";
    else if (amt > 1_000_000) e.amount = "Amount is too large";
    if (!data.description.trim()) e.description = "Description is required";
    else if (data.description.trim().length > 200)
      e.description = "Description must be under 200 characters";
    return e;
  }

  function handleBlur(field: string) {
    setTouched((t) => ({ ...t, [field]: true }));
    setErrors(validate(form));
  }

  function handleChange(
    field: keyof ExpenseFormData,
    value: string
  ) {
    const updated = { ...form, [field]: value };
    setForm(updated);
    if (touched[field]) {
      setErrors(validate(updated));
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const allTouched = { date: true, amount: true, description: true };
    setTouched(allTouched);
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    onSubmit(form);
  }

  const isEdit = !!initial;

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Date <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            value={form.date}
            max={todayISO()}
            onChange={(e) => handleChange("date", e.target.value)}
            onBlur={() => handleBlur("date")}
            className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
              touched.date && errors.date
                ? "border-red-400 bg-red-50"
                : "border-gray-300"
            }`}
          />
          {touched.date && errors.date && (
            <p className="mt-1 text-xs text-red-600">{errors.date}</p>
          )}
        </div>

        {/* Amount */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Amount ($) <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">
              $
            </span>
            <input
              type="number"
              step="0.01"
              min="0.01"
              value={form.amount}
              onChange={(e) => handleChange("amount", e.target.value)}
              onBlur={() => handleBlur("amount")}
              placeholder="0.00"
              className={`w-full pl-7 pr-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                touched.amount && errors.amount
                  ? "border-red-400 bg-red-50"
                  : "border-gray-300"
              }`}
            />
          </div>
          {touched.amount && errors.amount && (
            <p className="mt-1 text-xs text-red-600">{errors.amount}</p>
          )}
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Category <span className="text-red-500">*</span>
          </label>
          <select
            value={form.category}
            onChange={(e) => handleChange("category", e.target.value as Category)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={form.description}
            onChange={(e) => handleChange("description", e.target.value)}
            onBlur={() => handleBlur("description")}
            placeholder="What did you spend on?"
            className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
              touched.description && errors.description
                ? "border-red-400 bg-red-50"
                : "border-gray-300"
            }`}
          />
          {touched.description && errors.description && (
            <p className="mt-1 text-xs text-red-600">{errors.description}</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3 mt-6">
        <button
          type="submit"
          className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
        >
          {isEdit ? (
            <>
              <Save size={16} />
              Save Changes
            </>
          ) : (
            <>
              <Plus size={16} />
              Add Expense
            </>
          )}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="flex items-center gap-2 px-5 py-2.5 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors"
        >
          <X size={16} />
          Cancel
        </button>
      </div>
    </form>
  );
}
