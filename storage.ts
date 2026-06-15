import type { Expense } from '../types';

/**
 * Key used for storing expense data in browser's LocalStorage.
 */
const STORAGE_KEY = 'expenses_data';

/**
 * Saves the current list of expenses to LocalStorage.
 * @param expenses - Array of Expense objects to persist.
 */
export const saveExpenses = (expenses: Expense[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
};

/**
 * Retrieves saved expenses from LocalStorage.
 * @returns An array of Expense objects or an empty array if none exist.
 */
export const loadExpenses = (): Expense[] => {
  const data = localStorage.getItem(STORAGE_KEY);
  // Parse JSON data if it exists, otherwise return empty list
  return data ? JSON.parse(data) : [];
};

/**
 * Formats a number as Rwandan Franc (RWF).
 * Rwandan Franc typically doesn't use decimals for everyday transactions.
 */
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-RW', {
    style: 'currency',
    currency: 'RWF',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};
