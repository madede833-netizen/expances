/**
 * Represents a single expense record in the system.
 */
export type Expense = {
  id: string;      // Unique identifier (UUID)
  title: string;   // Description of the expense
  amount: number;  // Monetary value
  category: string; // Category name (e.g., Food, Transport)
  date: string;    // ISO date string (YYYY-MM-DD)
};

/**
 * Valid expense categories for classification.
 */
export type Category = 'Food' | 'Transport' | 'Entertainment' | 'Shopping' | 'Utilities' | 'Other';

/**
 * Constant list of categories used for dropdowns and filtering.
 */
export const CATEGORIES: Category[] = [
  'Food',
  'Transport',
  'Entertainment',
  'Shopping',
  'Utilities',
  'Other'
];
