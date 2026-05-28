"use client";

import { useState, useCallback } from "react";
import { Download, Plus } from "lucide-react";
import { useExpenses } from "./hooks/useExpenses";
import {
  FilterState,
  Expense,
  ExpenseFormData,
} from "./types/expense";
import {
  filterExpenses,
  exportToCSV,
  totalAmount,
  formatCurrency,
} from "./utils/format";
import Navbar from "./components/Navbar";
import SummaryCards from "./components/SummaryCards";
import Charts from "./components/Charts";
import CategoryBreakdown from "./components/CategoryBreakdown";
import RecentExpenses from "./components/RecentExpenses";
import ExpenseList from "./components/ExpenseList";
import FilterBar from "./components/FilterBar";
import ExpenseForm from "./components/ExpenseForm";
import Modal from "./components/Modal";
import ExportHub from "./components/ExportHub";
import ToastContainer, { ToastData } from "./components/Toast";

const DEFAULT_FILTERS: FilterState = {
  search: "",
  category: "All",
  dateFrom: "",
  dateTo: "",
};

export default function Home() {
  const { expenses, isLoaded, addExpense, updateExpense, deleteExpense, deleteMany } =
    useExpenses();

  const [activeTab, setActiveTab] = useState<"dashboard" | "expenses">(
    "dashboard"
  );
  const [showModal, setShowModal]       = useState(false);
  const [showExportHub, setShowExportHub] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [toasts, setToasts] = useState<ToastData[]>([]);

  function addToast(message: string, type: "success" | "error") {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
  }

  function dismissToast(id: string) {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }

  function openAdd() {
    setEditingExpense(null);
    setShowModal(true);
  }

  function openEdit(expense: Expense) {
    setEditingExpense(expense);
    setShowModal(true);
  }

  function closeModal() {
    setShowModal(false);
    setEditingExpense(null);
  }

  function handleSubmit(data: ExpenseFormData) {
    if (editingExpense) {
      updateExpense(editingExpense.id, data);
      addToast("Expense updated successfully", "success");
    } else {
      addExpense(data);
      addToast("Expense added successfully", "success");
    }
    closeModal();
  }

  function handleDelete(id: string) {
    deleteExpense(id);
    addToast("Expense deleted", "success");
  }

  function handleDeleteMany(ids: string[]) {
    deleteMany(ids);
    addToast(`${ids.length} expense${ids.length !== 1 ? "s" : ""} deleted`, "success");
  }

  function handleExport() {
    const toExport = filtered.length > 0 ? filtered : expenses;
    if (toExport.length === 0) {
      addToast("No expenses to export", "error");
      return;
    }
    exportToCSV(toExport);
    addToast(`Exported ${toExport.length} expenses`, "success");
  }

  const filtered = filterExpenses(expenses, filters);

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-gray-500">Loading your expenses...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onAddExpense={openAdd}
        onExportShare={() => setShowExportHub(true)}
      />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {/* Dashboard Tab */}
        {activeTab === "dashboard" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
                <p className="text-sm text-gray-500 mt-0.5">
                  Your financial overview
                </p>
              </div>
              <button
                onClick={openAdd}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
              >
                <Plus size={15} />
                Add Expense
              </button>
            </div>

            <SummaryCards expenses={expenses} />
            <Charts expenses={expenses} />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <CategoryBreakdown expenses={expenses} />
              <RecentExpenses
                expenses={expenses}
                onViewAll={() => setActiveTab("expenses")}
              />
            </div>
          </div>
        )}

        {/* Expenses Tab */}
        {activeTab === "expenses" && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Expenses</h1>
                <p className="text-sm text-gray-500 mt-0.5">
                  {filtered.length} expense{filtered.length !== 1 ? "s" : ""}
                  {filtered.length !== expenses.length &&
                    ` (filtered from ${expenses.length})`}
                  {filtered.length > 0 &&
                    ` · ${formatCurrency(totalAmount(filtered))} total`}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleExport}
                  className="flex items-center gap-1.5 px-3 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors"
                  title="Export to CSV"
                >
                  <Download size={15} />
                  <span className="hidden sm:inline">Export CSV</span>
                </button>
                <button
                  onClick={openAdd}
                  className="flex items-center gap-1.5 px-3 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  <Plus size={15} />
                  <span className="hidden sm:inline">Add Expense</span>
                </button>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
              <FilterBar filters={filters} onChange={setFilters} />
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
              <ExpenseList
                expenses={filtered}
                onEdit={openEdit}
                onDelete={handleDelete}
                onDeleteMany={handleDeleteMany}
              />
            </div>
          </div>
        )}
      </main>

      {showModal && (
        <Modal
          title={editingExpense ? "Edit Expense" : "Add New Expense"}
          onClose={closeModal}
        >
          <ExpenseForm
            onSubmit={handleSubmit}
            onCancel={closeModal}
            initial={editingExpense}
          />
        </Modal>
      )}

      {showExportHub && (
        <ExportHub expenses={expenses} onClose={() => setShowExportHub(false)} />
      )}

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
