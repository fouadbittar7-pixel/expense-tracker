"use client";

import { LayoutDashboard, List, Plus, Share2 } from "lucide-react";

interface Props {
  activeTab: "dashboard" | "expenses";
  onTabChange: (tab: "dashboard" | "expenses") => void;
  onAddExpense: () => void;
  onExportShare: () => void;
}

export default function Navbar({ activeTab, onTabChange, onAddExpense, onExportShare }: Props) {
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-14">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center">
              <span className="text-white text-xs font-bold">$</span>
            </div>
            <span className="font-bold text-gray-900 text-base">ExpenseTracker</span>
          </div>

          {/* Nav tabs */}
          <nav className="flex items-center gap-1">
            <button
              onClick={() => onTabChange("dashboard")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                activeTab === "dashboard"
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
              }`}
            >
              <LayoutDashboard size={15} />
              <span className="hidden sm:inline">Dashboard</span>
            </button>
            <button
              onClick={() => onTabChange("expenses")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                activeTab === "expenses"
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
              }`}
            >
              <List size={15} />
              <span className="hidden sm:inline">Expenses</span>
            </button>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={onExportShare}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-medium rounded-lg hover:opacity-90 transition-opacity shadow-sm"
            >
              <Share2 size={15} />
              <span className="hidden sm:inline">Export & Share</span>
            </button>
            <button
              onClick={onAddExpense}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
            >
              <Plus size={15} />
              <span className="hidden sm:inline">Add Expense</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
