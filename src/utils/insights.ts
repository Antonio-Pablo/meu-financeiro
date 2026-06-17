import { Goal, Transaction } from '@/types';
import { getCategory } from '@/theme';
import { currentMonthKey, formatCurrency, monthKey } from './format';

export type InsightTone = 'positive' | 'warning' | 'neutral' | 'tip';

export interface Insight {
  id: string;
  icon: string;
  title: string;
  message: string;
  tone: InsightTone;
}

interface MonthStats {
  income: number;
  expense: number;
  byCategory: Record<string, number>;
}

function groupByMonth(transactions: Transaction[]): Record<string, MonthStats> {
  const map: Record<string, MonthStats> = {};
  for (const t of transactions) {
    const key = monthKey(t.date);
    if (!map[key]) map[key] = { income: 0, expense: 0, byCategory: {} };
    if (t.type === 'income') {
      map[key].income += t.amount;
    } else {
      map[key].expense += t.amount;
      map[key].byCategory[t.category] = (map[key].byCategory[t.category] || 0) + t.amount;
    }
  }
  return map;
}

function previousMonthKey(): string {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() - 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

/**
 * Motor de "IA local": analisa o histórico financeiro e gera recomendações
 * usando estatísticas (médias, tendências, proporções) e regras de finanças
 * pessoais. Tudo roda no aparelho, sem custo nem chamadas externas.
 */
export function generateInsights(transactions: Transaction[], goals: Goal[]): Insight[] {
  const insights: Insight[] = [];

  if (transactions.length === 0) {
    insights.push({
      id: 'empty',
      icon: 'sparkles',
      title: 'Comece a registrar',
      message:
        'Adicione suas receitas e despesas para que eu possa analisar seus hábitos e dar dicas personalizadas.',
      tone: 'tip',
    });
    return insights;
  }

  const months = groupByMonth(transactions);
  const curKey = currentMonthKey();
  const prevKey = previousMonthKey();
  const cur = months[curKey];
  const prev = months[prevKey];

  // Histórico de meses anteriores (exclui o mês atual) para médias.
  const pastKeys = Object.keys(months).filter((k) => k !== curKey);
  const avgExpense =
    pastKeys.length > 0
      ? pastKeys.reduce((s, k) => s + months[k].expense, 0) / pastKeys.length
      : 0;

  // 1. Taxa de poupança do mês atual
  if (cur && cur.income > 0) {
    const rate = ((cur.income - cur.expense) / cur.income) * 100;
    if (rate >= 20) {
      insights.push({
        id: 'savings-good',
        icon: 'trophy',
        title: 'Ótima taxa de poupança',
        message: `Você está guardando ${rate.toFixed(
          0,
        )}% da sua renda este mês. Continue assim — acima de 20% é excelente!`,
        tone: 'positive',
      });
    } else if (rate >= 0) {
      insights.push({
        id: 'savings-low',
        icon: 'pulse',
        title: 'Dá para guardar mais',
        message: `Você guardou ${rate.toFixed(
          0,
        )}% da renda. Tente chegar a 20% reduzindo gastos não essenciais.`,
        tone: 'tip',
      });
    } else {
      insights.push({
        id: 'savings-negative',
        icon: 'warning',
        title: 'Gastos acima da renda',
        message: `Atenção: este mês você gastou ${formatCurrency(
          cur.expense - cur.income,
        )} a mais do que recebeu.`,
        tone: 'warning',
      });
    }
  }

  // 2. Comparação de gastos com o mês anterior
  if (cur && prev && prev.expense > 0) {
    const diff = cur.expense - prev.expense;
    const pct = (diff / prev.expense) * 100;
    if (pct > 15) {
      insights.push({
        id: 'spend-up',
        icon: 'trending-up',
        title: 'Gastos subindo',
        message: `Seus gastos estão ${pct.toFixed(
          0,
        )}% maiores que no mês passado (${formatCurrency(diff)} a mais).`,
        tone: 'warning',
      });
    } else if (pct < -10) {
      insights.push({
        id: 'spend-down',
        icon: 'trending-down',
        title: 'Gastos em queda',
        message: `Parabéns! Você gastou ${Math.abs(pct).toFixed(
          0,
        )}% menos que no mês passado. Economia de ${formatCurrency(Math.abs(diff))}.`,
        tone: 'positive',
      });
    }
  }

  // 3. Categoria que mais pesa no orçamento (mês atual)
  if (cur && cur.expense > 0) {
    const entries = Object.entries(cur.byCategory).sort((a, b) => b[1] - a[1]);
    if (entries.length > 0) {
      const [topKey, topValue] = entries[0];
      const share = (topValue / cur.expense) * 100;
      const cat = getCategory(topKey);
      if (share >= 35) {
        insights.push({
          id: 'top-category',
          icon: cat?.icon ?? 'pie-chart',
          title: `${cat?.label ?? 'Uma categoria'} concentra seus gastos`,
          message: `${share.toFixed(0)}% das suas despesas do mês são em ${
            cat?.label ?? 'essa categoria'
          } (${formatCurrency(topValue)}). Vale revisar.`,
          tone: 'tip',
        });
      }
    }
  }

  // 4. Detecção de gasto fora do padrão na categoria vs média histórica
  if (cur && pastKeys.length >= 2) {
    const avgByCat: Record<string, number> = {};
    for (const k of pastKeys) {
      for (const [c, v] of Object.entries(months[k].byCategory)) {
        avgByCat[c] = (avgByCat[c] || 0) + v;
      }
    }
    for (const c of Object.keys(avgByCat)) avgByCat[c] /= pastKeys.length;

    for (const [c, v] of Object.entries(cur.byCategory)) {
      const avg = avgByCat[c];
      if (avg && avg > 50 && v > avg * 1.6) {
        const cat = getCategory(c);
        insights.push({
          id: `anomaly-${c}`,
          icon: 'alert-circle',
          title: `Pico em ${cat?.label ?? c}`,
          message: `Você gastou ${formatCurrency(
            v,
          )} em ${cat?.label ?? c} este mês, bem acima da sua média de ${formatCurrency(
            avg,
          )}.`,
          tone: 'warning',
        });
        break; // só o primeiro pico para não poluir
      }
    }
  }

  // 5. Projeção para metas com base na sobra média mensal
  const activeGoals = goals.filter((g) => !g.completedAt);
  if (activeGoals.length > 0) {
    const avgIncome =
      pastKeys.length > 0
        ? pastKeys.reduce((s, k) => s + months[k].income, 0) / pastKeys.length
        : cur?.income ?? 0;
    const avgSurplus = Math.max(0, avgIncome - avgExpense);

    const goal = activeGoals[0];
    const remaining = goal.targetAmount - goal.savedAmount;
    if (remaining > 0 && goal.monthlyContribution > 0) {
      const monthsNeeded = Math.ceil(remaining / goal.monthlyContribution);
      const affordable = avgSurplus >= goal.monthlyContribution;
      insights.push({
        id: `goal-${goal.id}`,
        icon: 'flag',
        title: `Meta "${goal.title}"`,
        message: affordable
          ? `No ritmo de ${formatCurrency(
              goal.monthlyContribution,
            )}/mês, você alcança em ~${monthsNeeded} ${
              monthsNeeded === 1 ? 'mês' : 'meses'
            }. Sua sobra média (${formatCurrency(avgSurplus)}) cobre isso. 👏`
          : `Para guardar ${formatCurrency(
              goal.monthlyContribution,
            )}/mês sua sobra média precisa subir — hoje é ${formatCurrency(
              avgSurplus,
            )}. Reduza gastos para não atrasar a meta.`,
        tone: affordable ? 'positive' : 'tip',
      });
    }
  }

  // 6. Dica geral se houver poucos insights
  if (insights.length < 2) {
    insights.push({
      id: 'tip-general',
      icon: 'bulb',
      title: 'Dica do mês',
      message:
        'Registre todas as despesas, mesmo as pequenas. Cafés e apps de delivery costumam somar bem mais do que parecem no fim do mês.',
      tone: 'tip',
    });
  }

  return insights;
}

/** Resumo numérico de um conjunto de transações (para um período/mês). */
export function summarize(transactions: Transaction[]) {
  let income = 0;
  let expense = 0;
  for (const t of transactions) {
    if (t.type === 'income') income += t.amount;
    else expense += t.amount;
  }
  return { income, expense, balance: income - expense };
}
