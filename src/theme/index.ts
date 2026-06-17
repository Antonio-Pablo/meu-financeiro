import { CategoryDef } from '@/types';

export interface Palette {
  primary: string;
  primaryDark: string;
  primaryLight: string;
  income: string;
  incomeLight: string;
  expense: string;
  expenseLight: string;
  warning: string;
  background: string;
  card: string;
  text: string;
  textMuted: string;
  border: string;
  accent: string;
  /** estilo da status bar para esse tema */
  statusBar: 'light' | 'dark';
}

export const lightColors: Palette = {
  primary: '#0F766E',
  primaryDark: '#115E59',
  primaryLight: '#CCFBF1',
  income: '#16A34A',
  incomeLight: '#DCFCE7',
  expense: '#DC2626',
  expenseLight: '#FEE2E2',
  warning: '#D97706',
  background: '#F8FAFC',
  card: '#FFFFFF',
  text: '#0F172A',
  textMuted: '#64748B',
  border: '#E2E8F0',
  accent: '#6366F1',
  statusBar: 'light',
};

export const darkColors: Palette = {
  primary: '#2DD4BF',
  primaryDark: '#0D9488',
  primaryLight: '#134E4A',
  income: '#4ADE80',
  incomeLight: '#14331F',
  expense: '#F87171',
  expenseLight: '#3B1414',
  warning: '#FBBF24',
  background: '#0B1120',
  card: '#1E293B',
  text: '#F1F5F9',
  textMuted: '#94A3B8',
  border: '#334155',
  accent: '#818CF8',
  statusBar: 'light',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
};

export const EXPENSE_CATEGORIES: CategoryDef[] = [
  { key: 'food', label: 'Alimentação', icon: 'fast-food', color: '#F97316', type: 'expense' },
  { key: 'transport', label: 'Transporte', icon: 'car', color: '#3B82F6', type: 'expense' },
  { key: 'home', label: 'Moradia', icon: 'home', color: '#8B5CF6', type: 'expense' },
  { key: 'health', label: 'Saúde', icon: 'medkit', color: '#EC4899', type: 'expense' },
  { key: 'education', label: 'Educação', icon: 'school', color: '#0EA5E9', type: 'expense' },
  { key: 'leisure', label: 'Lazer', icon: 'game-controller', color: '#F59E0B', type: 'expense' },
  { key: 'shopping', label: 'Compras', icon: 'cart', color: '#EF4444', type: 'expense' },
  { key: 'bills', label: 'Contas', icon: 'receipt', color: '#64748B', type: 'expense' },
  { key: 'other_expense', label: 'Outros', icon: 'ellipsis-horizontal', color: '#94A3B8', type: 'expense' },
];

export const INCOME_CATEGORIES: CategoryDef[] = [
  { key: 'salary', label: 'Salário', icon: 'cash', color: '#16A34A', type: 'income' },
  { key: 'freelance', label: 'Freelance', icon: 'laptop', color: '#0D9488', type: 'income' },
  { key: 'investment', label: 'Investimentos', icon: 'trending-up', color: '#22C55E', type: 'income' },
  { key: 'gift', label: 'Presente', icon: 'gift', color: '#84CC16', type: 'income' },
  { key: 'other_income', label: 'Outros', icon: 'add-circle', color: '#10B981', type: 'income' },
];

export const ALL_CATEGORIES = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];

export function getCategory(key: string): CategoryDef | undefined {
  return ALL_CATEGORIES.find((c) => c.key === key);
}
