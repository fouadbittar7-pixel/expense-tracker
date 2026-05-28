"use client";

import { useState, useEffect, useCallback } from "react";
import { Expense, ExpenseFormData } from "../types/expense";
import { SEED_EXPENSES } from "../utils/seedData";

const STORAGE_KEY = "expense-tracker-data";
const SEEDED_KEY = "expense-tracker-seeded";

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function useExpenses() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      const seeded = localStorage.getItem(SEEDED_KEY);
      if (stored) {
        setExpenses(JSON.parse(stored));
      } else if (!seeded) {
        setExpenses(SEED_EXPENSES);
        localStorage.setItem(SEEDED_KEY, "1");
      }
    } catch {
      // ignore parse errors
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
    }
  }, [expenses, isLoaded]);

  const addExpense = useCallback((data: ExpenseFormData): Expense => {
    const expense: Expense = {
      id: generateId(),
      date: data.date,
      amount: parseFloat(data.amount),
      category: data.category,
      description: data.description.trim(),
      createdAt: new Date().toISOString(),
    };
    setExpenses((prev) => [expense, ...prev]);
    return expense;
  }, []);

  const updateExpense = useCallback(
    (id: string, data: ExpenseFormData): void => {
      setExpenses((prev) =>
        prev.map((e) =>
          e.id === id
            ? {
                ...e,
                date: data.date,
                amount: parseFloat(data.amount),
                category: data.category,
                description: data.description.trim(),
              }
            : e
        )
      );
    },
    []
  );

  const deleteExpense = useCallback((id: string): void => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const deleteMany = useCallback((ids: string[]): void => {
    const set = new Set(ids);
    setExpenses((prev) => prev.filter((e) => !set.has(e.id)));
  }, []);

  return {
    expenses,
    isLoaded,
    addExpense,
    updateExpense,
    deleteExpense,
    deleteMany,
  };
}
