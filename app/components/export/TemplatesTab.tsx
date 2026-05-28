"use client";

import { Sparkles } from "lucide-react";
import { Expense } from "../../types/expense";
import { TEMPLATES, ExportTemplate, applyTemplate } from "../../utils/exportCloud";
import { formatCurrency } from "../../utils/format";

interface Props {
  expenses: Expense[];
  selected: ExportTemplate | null;
  onSelect: (t: ExportTemplate) => void;
  onContinue: () => void;
}

const ACCENT: Record<string, string> = {
  violet:  "bg-violet-50  border-violet-200  text-violet-700",
  blue:    "bg-blue-50    border-blue-200    text-blue-700",
  emerald: "bg-emerald-50 border-emerald-200 text-emerald-700",
  gray:    "bg-gray-50    border-gray-200    text-gray-700",
  orange:  "bg-orange-50  border-orange-200  text-orange-700",
  indigo:  "bg-indigo-50  border-indigo-200  text-indigo-700",
};

const FORMAT_CHIP: Record<string, string> = {
  csv:  "bg-emerald-100 text-emerald-700",
  json: "bg-blue-100   text-blue-700",
  pdf:  "bg-orange-100 text-orange-700",
};

export default function TemplatesTab({ expenses, selected, onSelect, onContinue }: Props) {
  return (
    <div className="p-6 space-y-5">
      <div>
        <h3 className="text-base font-semibold text-gray-900">Choose a template</h3>
        <p className="text-sm text-gray-500 mt-0.5">
          Templates pre-configure format, sorting, and grouping for common use-cases.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {TEMPLATES.map((t) => {
          const preview = applyTemplate(expenses, t);
          const total   = preview.reduce((s, e) => s + e.amount, 0);
          const active  = selected?.id === t.id;
          const accent  = ACCENT[t.accent] ?? ACCENT.gray;

          return (
            <button
              key={t.id}
              onClick={() => onSelect(t)}
              className={`relative text-left rounded-xl border-2 p-4 transition-all hover:shadow-sm ${
                active
                  ? "border-indigo-500 bg-indigo-50 shadow-sm"
                  : "border-gray-200 bg-white hover:border-gray-300"
              }`}
            >
              {t.badge && (
                <span className="absolute top-3 right-3 text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-indigo-100 text-indigo-700">
                  {t.badge}
                </span>
              )}

              <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-lg mb-3 border ${
                active ? "bg-indigo-100 border-indigo-200" : accent
              }`}>
                {t.icon}
              </div>

              <p className={`text-sm font-semibold ${active ? "text-indigo-900" : "text-gray-900"}`}>
                {t.name}
              </p>
              <p className="text-xs text-gray-500 mt-0.5 leading-snug">{t.tagline}</p>

              <div className="flex items-center gap-2 mt-3">
                <span className={`text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded ${FORMAT_CHIP[t.format]}`}>
                  {t.format}
                </span>
                <span className="text-[11px] text-gray-400">
                  {preview.length} records · {formatCurrency(total)}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <div className="pt-2">
        <button
          onClick={onContinue}
          disabled={!selected}
          className="w-full flex items-center justify-center gap-2 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Sparkles size={15} />
          {selected ? `Continue with "${selected.name}" →` : "Select a template to continue"}
        </button>
      </div>
    </div>
  );
}
