import { supabase } from './supabase';
import { Goal, Transaction } from '@/types';

// ---------- Mapeamento (camelCase no app <-> snake_case no Postgres) ----------

function rowToTransaction(r: any): Transaction {
  return {
    id: r.id,
    type: r.type,
    amount: Number(r.amount),
    category: r.category,
    description: r.description ?? '',
    date: r.date,
    createdAt: Number(r.created_at),
  };
}

function transactionToRow(t: Transaction, userId: string) {
  return {
    id: t.id,
    user_id: userId,
    type: t.type,
    amount: t.amount,
    category: t.category,
    description: t.description,
    date: t.date,
    created_at: t.createdAt,
  };
}

function rowToGoal(r: any): Goal {
  return {
    id: r.id,
    title: r.title,
    targetAmount: Number(r.target_amount),
    savedAmount: Number(r.saved_amount),
    monthlyContribution: Number(r.monthly_contribution),
    deadline: r.deadline ?? null,
    icon: r.icon,
    createdAt: Number(r.created_at),
    completedAt: r.completed_at != null ? Number(r.completed_at) : null,
  };
}

function goalToRow(g: Goal, userId: string) {
  return {
    id: g.id,
    user_id: userId,
    title: g.title,
    target_amount: g.targetAmount,
    saved_amount: g.savedAmount,
    monthly_contribution: g.monthlyContribution,
    deadline: g.deadline,
    icon: g.icon,
    created_at: g.createdAt,
    completed_at: g.completedAt,
  };
}

// ---------- Transações ----------

export async function fetchTransactions(): Promise<Transaction[]> {
  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .order('date', { ascending: false })
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []).map(rowToTransaction);
}

export async function insertTransaction(t: Transaction, userId: string): Promise<void> {
  const { error } = await supabase.from('transactions').insert(transactionToRow(t, userId));
  if (error) throw error;
}

export async function updateTransactionRow(t: Transaction, userId: string): Promise<void> {
  const { error } = await supabase
    .from('transactions')
    .update(transactionToRow(t, userId))
    .eq('id', t.id);
  if (error) throw error;
}

export async function deleteTransactionRow(id: string): Promise<void> {
  const { error } = await supabase.from('transactions').delete().eq('id', id);
  if (error) throw error;
}

// ---------- Metas ----------

export async function fetchGoals(): Promise<Goal[]> {
  const { data, error } = await supabase
    .from('goals')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []).map(rowToGoal);
}

export async function insertGoal(g: Goal, userId: string): Promise<void> {
  const { error } = await supabase.from('goals').insert(goalToRow(g, userId));
  if (error) throw error;
}

export async function updateGoalRow(g: Goal, userId: string): Promise<void> {
  const { error } = await supabase.from('goals').update(goalToRow(g, userId)).eq('id', g.id);
  if (error) throw error;
}

export async function deleteGoalRow(id: string): Promise<void> {
  const { error } = await supabase.from('goals').delete().eq('id', id);
  if (error) throw error;
}
