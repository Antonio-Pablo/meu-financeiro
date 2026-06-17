import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { AppState } from 'react-native';
import { Goal, Transaction } from '@/types';
import { useAuth } from '@/store/AuthContext';
import {
  deleteGoalRow,
  deleteTransactionRow,
  fetchGoals,
  fetchTransactions,
  insertGoal,
  insertTransaction,
  updateGoalRow,
  updateTransactionRow,
} from '@/lib/supabaseData';
import { currentMonthKey, monthKey } from '@/utils/format';
import { summarize } from '@/utils/insights';

interface FinanceContextValue {
  ready: boolean;
  syncing: boolean;
  transactions: Transaction[];
  goals: Goal[];
  refresh: () => Promise<void>;
  addTransaction: (data: Omit<Transaction, 'id' | 'createdAt'>) => Promise<void>;
  updateTransaction: (
    id: string,
    data: Omit<Transaction, 'id' | 'createdAt'>,
  ) => Promise<void>;
  removeTransaction: (id: string) => Promise<void>;
  addGoal: (
    data: Omit<Goal, 'id' | 'createdAt' | 'savedAmount' | 'completedAt'> & {
      savedAmount?: number;
    },
  ) => Promise<void>;
  addToGoal: (id: string, amount: number) => Promise<void>;
  removeGoal: (id: string) => Promise<void>;
  monthSummary: { income: number; expense: number; balance: number };
  totalBalance: number;
}

const FinanceContext = createContext<FinanceContextValue | null>(null);

function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
}

export function FinanceProvider({ children }: { children: React.ReactNode }) {
  const { userId } = useAuth();
  const [ready, setReady] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);

  const refresh = useCallback(async () => {
    if (!userId) {
      setTransactions([]);
      setGoals([]);
      setReady(true);
      return;
    }
    setSyncing(true);
    try {
      const [tx, gl] = await Promise.all([fetchTransactions(), fetchGoals()]);
      setTransactions(tx);
      setGoals(gl);
    } catch (e) {
      console.warn('[Finance] Falha ao sincronizar:', e);
    } finally {
      setSyncing(false);
      setReady(true);
    }
  }, [userId]);

  // Carrega quando o usuário entra/sai.
  useEffect(() => {
    setReady(false);
    refresh();
  }, [refresh]);

  // Recarrega ao voltar para o app (sincroniza alterações de outros aparelhos).
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active' && userId) refresh();
    });
    return () => sub.remove();
  }, [userId, refresh]);

  const addTransaction = useCallback(
    async (data: Omit<Transaction, 'id' | 'createdAt'>) => {
      if (!userId) return;
      const t: Transaction = { ...data, id: uid(), createdAt: Date.now() };
      await insertTransaction(t, userId);
      await refresh();
    },
    [userId, refresh],
  );

  const updateTransaction = useCallback(
    async (id: string, data: Omit<Transaction, 'id' | 'createdAt'>) => {
      if (!userId) return;
      const existing = transactions.find((t) => t.id === id);
      if (!existing) return;
      const updated: Transaction = { ...existing, ...data };
      await updateTransactionRow(updated, userId);
      await refresh();
    },
    [userId, transactions, refresh],
  );

  const removeTransaction = useCallback(
    async (id: string) => {
      setTransactions((prev) => prev.filter((t) => t.id !== id));
      await deleteTransactionRow(id);
    },
    [],
  );

  const addGoal = useCallback<FinanceContextValue['addGoal']>(
    async (data) => {
      if (!userId) return;
      const g: Goal = {
        ...data,
        savedAmount: data.savedAmount ?? 0,
        id: uid(),
        createdAt: Date.now(),
        completedAt: null,
      };
      await insertGoal(g, userId);
      await refresh();
    },
    [userId, refresh],
  );

  const addToGoal = useCallback(
    async (id: string, amount: number) => {
      if (!userId) return;
      const goal = goals.find((g) => g.id === id);
      if (!goal) return;
      const saved = Math.max(0, goal.savedAmount + amount);
      const completed = saved >= goal.targetAmount ? goal.completedAt ?? Date.now() : null;
      const updated: Goal = { ...goal, savedAmount: saved, completedAt: completed };
      setGoals((prev) => prev.map((g) => (g.id === id ? updated : g)));
      await updateGoalRow(updated, userId);
    },
    [userId, goals],
  );

  const removeGoal = useCallback(async (id: string) => {
    setGoals((prev) => prev.filter((g) => g.id !== id));
    await deleteGoalRow(id);
  }, []);

  const monthSummary = useMemo(() => {
    const cur = currentMonthKey();
    return summarize(transactions.filter((t) => monthKey(t.date) === cur));
  }, [transactions]);

  const totalBalance = useMemo(() => summarize(transactions).balance, [transactions]);

  const value: FinanceContextValue = {
    ready,
    syncing,
    transactions,
    goals,
    refresh,
    addTransaction,
    updateTransaction,
    removeTransaction,
    addGoal,
    addToGoal,
    removeGoal,
    monthSummary,
    totalBalance,
  };

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance(): FinanceContextValue {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error('useFinance deve ser usado dentro de FinanceProvider');
  return ctx;
}
