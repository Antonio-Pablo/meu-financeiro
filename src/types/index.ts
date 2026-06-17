export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: string;
  description: string;
  /** ISO date string (YYYY-MM-DD) */
  date: string;
  createdAt: number;
}

export interface Goal {
  id: string;
  title: string;
  /** valor total a alcançar */
  targetAmount: number;
  /** quanto já foi guardado */
  savedAmount: number;
  /** quanto pretende guardar por mês */
  monthlyContribution: number;
  /** data limite opcional (ISO) */
  deadline: string | null;
  icon: string;
  createdAt: number;
  completedAt: number | null;
}

export interface CategoryDef {
  key: string;
  label: string;
  icon: string;
  color: string;
  type: TransactionType;
}
