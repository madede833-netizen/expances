import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Wallet, 
  TrendingDown, 
  Calendar, 
  Plus, 
  LayoutDashboard, 
  History as HistoryIcon, 
  PieChart as PieIcon
} from 'lucide-react';
import ExpenseForm from './components/ExpenseForm';
import ExpenseList from './components/ExpenseList';
import WeeklyReport from './components/WeeklyReport';
import CategoryBreakdown from './components/CategoryBreakdown';
import DateFilter from './components/DateFilter';
import type { DateRangeType } from './components/DateFilter';
import type { Expense } from './types';
import { loadExpenses, saveExpenses, formatCurrency } from './utils/storage';
import { isWithinInterval, parseISO, startOfDay, endOfDay } from 'date-fns';

/**
 * Main Application Dashboard.
 * This component orchestrates the entire user experience, 
 * managing global state and responsive layout.
 */
function App() {
  // --- State Management ---
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  
  // Date Filtering State
  const [dateRange, setDateRange] = useState<{ start: Date | null, end: Date | null }>({ start: null, end: null });
  const [activeRangeType, setActiveRangeType] = useState<DateRangeType>('all');

  // Load data on startup
  useEffect(() => {
    setExpenses(loadExpenses());
  }, []);

  // --- Handlers ---
  
  const handleDateRangeChange = (start: Date | null, end: Date | null, type?: DateRangeType) => {
    setDateRange({ start, end });

    if (type) {
      setActiveRangeType(type);
    } else if (!start && !end) {
      setActiveRangeType('all');
    } else {
      setActiveRangeType('custom');
    }
  };

  /**
   * Opens the form in "Add" mode.
   */
  const handleOpenAddForm = () => {
    setEditingExpense(null);
    setIsFormOpen(true);
  };

  /**
   * Opens the form in "Edit" mode for a specific expense.
   */
  const handleEditExpense = (expense: Expense) => {
    setEditingExpense(expense);
    setIsFormOpen(true);
  };

  /**
   * Saves an expense (either creating a new one or updating an existing one).
   */
  const handleSaveExpense = (expenseData: Omit<Expense, 'id'>) => {
    let updatedExpenses: Expense[];
    
    if (editingExpense) {
      updatedExpenses = expenses.map((e) => 
        e.id === editingExpense.id ? { ...expenseData, id: e.id } : e
      );
    } else {
      const newExpense: Expense = { 
        ...expenseData, 
        id: Date.now().toString() + Math.random().toString(36).substring(2) 
      };
      updatedExpenses = [newExpense, ...expenses];
    }

    setExpenses(updatedExpenses);
    saveExpenses(updatedExpenses);
    setIsFormOpen(false);
    setEditingExpense(null);
  };

  /**
   * Deletes an expense by ID.
   */
  const handleDeleteExpense = (id: string) => {
    const updated = expenses.filter((e) => e.id !== id);
    setExpenses(updated);
    saveExpenses(updated);
  };

  // --- Derived Data (Filtered by Date) ---
  const filteredExpenses = useMemo(() => {
    if (!dateRange.start || !dateRange.end) return expenses;

    return expenses.filter(exp => {
      const expDate = parseISO(exp.date);
      return isWithinInterval(expDate, { 
        start: startOfDay(dateRange.start!), 
        end: endOfDay(dateRange.end!) 
      });
    });
  }, [expenses, dateRange]);

  // Stats based on filtered data
  const stats = useMemo(() => {
    const total = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);
    
    // Current Week Calculation (always show current week for the small card)
    const now = new Date();
    const startOfCurrentWeek = new Date(now.setDate(now.getDate() - now.getDay() + (now.getDay() === 0 ? -6 : 1)));
    startOfCurrentWeek.setHours(0, 0, 0, 0);
    
    const weekTotal = expenses
      .filter(e => new Date(e.date) >= startOfCurrentWeek)
      .reduce((sum, e) => sum + e.amount, 0);

    return { total, weekTotal, count: filteredExpenses.length };
  }, [filteredExpenses, expenses]);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50 dark:bg-slate-950">
      
      {/* --- Sidebar Navigation --- */}
      <aside className="lg:w-64 glass lg:h-screen sticky top-0 z-40 p-6 flex flex-col gap-8">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 p-2 rounded-xl shadow-lg shadow-indigo-200 dark:shadow-none transition-transform hover:scale-105">
            <Wallet className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-black tracking-tight text-slate-900 dark:text-white uppercase">
            Expense<span className="text-indigo-600">Pro</span>
          </span>
        </div>

        <nav className="flex flex-col gap-2">
          <button className="flex items-center gap-3 px-4 py-3 rounded-xl bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 font-semibold transition-all group">
            <LayoutDashboard className="w-5 h-5 group-hover:scale-110 transition-transform" />
            Dashboard
          </button>
          <button
            onClick={() => document.getElementById('history-section')?.scrollIntoView({ behavior: 'smooth' })}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all group"
          >
            <HistoryIcon className="w-5 h-5 group-hover:scale-110 transition-transform" />
            History
          </button>
          <button className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all group">
            <PieIcon className="w-5 h-5 group-hover:scale-110 transition-transform" />
            Analytics
          </button>
        </nav>

        <div className="mt-auto pt-6 border-t border-slate-200 dark:border-slate-800">
          <button 
            onClick={handleOpenAddForm}
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-bold shadow-lg shadow-indigo-200 dark:shadow-none transition-all active:scale-95"
          >
            <Plus className="w-5 h-5" />
            New Expense
          </button>
        </div>
      </aside>

      {/* --- Main Content Area --- */}
      <main className="flex-grow p-4 lg:p-10 space-y-8">
        
        {/* Summary Stats Grid */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="glass p-6 rounded-2xl flex flex-col gap-2 relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
              <Wallet className="w-16 h-16" />
            </div>
            <span className="text-slate-500 dark:text-slate-400 font-medium">Period Balance</span>
            <span className="text-3xl font-black text-slate-900 dark:text-white">
              {formatCurrency(stats.total)}
            </span>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="glass p-6 rounded-2xl flex flex-col gap-2 relative overflow-hidden group border-l-4 border-indigo-500"
          >
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform text-indigo-500">
              <TrendingDown className="w-16 h-16" />
            </div>
            <span className="text-slate-500 dark:text-slate-400 font-medium">Spent This Week</span>
            <span className="text-3xl font-black text-indigo-600 dark:text-indigo-400">
              {formatCurrency(stats.weekTotal)}
            </span>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="glass p-6 rounded-2xl flex flex-col gap-2 relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
              <Calendar className="w-16 h-16" />
            </div>
            <span className="text-slate-500 dark:text-slate-400 font-medium">Filtered Records</span>
            <span className="text-3xl font-black text-slate-900 dark:text-white">{stats.count}</span>
          </motion.div>
        </section>

        {/* Charts and Visualizations */}
        <section className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 }}>
            <WeeklyReport expenses={filteredExpenses} />
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4 }}>
            <CategoryBreakdown expenses={filteredExpenses} />
          </motion.div>
        </section>

        {/* Expense List Table with Integrated Filter */}
        <section id="history-section">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
            <ExpenseList 
              expenses={filteredExpenses} 
              onDeleteExpense={handleDeleteExpense} 
              onEditExpense={handleEditExpense}
              activeRangeType={activeRangeType}
              onRangeChange={handleDateRangeChange}
            />
          </motion.div>
        </section>
      </main>

      {/* --- Add/Edit Expense Modal --- */}
      <AnimatePresence>
        {isFormOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsFormOpen(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-8">
                <ExpenseForm 
                  onSaveExpense={handleSaveExpense} 
                  onCancel={() => setIsFormOpen(false)} 
                  initialData={editingExpense}
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
