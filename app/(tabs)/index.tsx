import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useFinance } from '@/store/FinanceContext';
import { Card, ProgressBar, SectionTitle } from '@/components/ui';
import { BarChart, BarDatum } from '@/components/BarChart';
import { Palette, getCategory, radius, spacing } from '@/theme';
import { useTheme } from '@/theme/ThemeContext';
import { formatCurrency, monthKey, monthLabel } from '@/utils/format';

export default function Dashboard() {
  const { transactions, goals, monthSummary, totalBalance } = useFinance();
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  const chartData = useMemo<BarDatum[]>(() => {
    const result: BarDatum[] = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const monthTx = transactions.filter((t) => monthKey(t.date) === key);
      let income = 0;
      let expense = 0;
      for (const t of monthTx) {
        if (t.type === 'income') income += t.amount;
        else expense += t.amount;
      }
      result.push({ label: monthLabel(d.getMonth()), income, expense });
    }
    return result;
  }, [transactions]);

  const topCategories = useMemo(() => {
    const map: Record<string, number> = {};
    const curKey = `${new Date().getFullYear()}-${String(
      new Date().getMonth() + 1,
    ).padStart(2, '0')}`;
    for (const t of transactions) {
      if (t.type === 'expense' && monthKey(t.date) === curKey) {
        map[t.category] = (map[t.category] || 0) + t.amount;
      }
    }
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4);
  }, [transactions]);

  const activeGoal = goals.find((g) => !g.completedAt);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxl }}
    >
      {/* Saldo total */}
      <Card style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>Saldo total</Text>
        <Text style={styles.balanceValue}>{formatCurrency(totalBalance)}</Text>
        <View style={styles.balanceRow}>
          <View style={styles.balanceItem}>
            <Ionicons name="arrow-up-circle" size={18} color="#fff" />
            <View>
              <Text style={styles.balanceItemLabel}>Receitas (mês)</Text>
              <Text style={styles.balanceItemValue}>
                {formatCurrency(monthSummary.income)}
              </Text>
            </View>
          </View>
          <View style={styles.balanceItem}>
            <Ionicons name="arrow-down-circle" size={18} color="#fff" />
            <View>
              <Text style={styles.balanceItemLabel}>Despesas (mês)</Text>
              <Text style={styles.balanceItemValue}>
                {formatCurrency(monthSummary.expense)}
              </Text>
            </View>
          </View>
        </View>
      </Card>

      {/* Ações rápidas */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: colors.incomeLight }]}
          onPress={() => router.push('/add-transaction?type=income')}
        >
          <Ionicons name="add-circle" size={22} color={colors.income} />
          <Text style={[styles.actionText, { color: colors.income }]}>Receita</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: colors.expenseLight }]}
          onPress={() => router.push('/add-transaction?type=expense')}
        >
          <Ionicons name="remove-circle" size={22} color={colors.expense} />
          <Text style={[styles.actionText, { color: colors.expense }]}>Despesa</Text>
        </TouchableOpacity>
      </View>

      {/* Gráfico */}
      <SectionTitle>Últimos 6 meses</SectionTitle>
      <Card style={{ marginBottom: spacing.lg }}>
        <BarChart data={chartData} />
      </Card>

      {/* Top categorias */}
      <SectionTitle>Maiores gastos do mês</SectionTitle>
      <Card style={{ marginBottom: spacing.lg }}>
        {topCategories.length === 0 ? (
          <Text style={styles.muted}>Nenhuma despesa registrada este mês.</Text>
        ) : (
          topCategories.map(([key, value]) => {
            const cat = getCategory(key);
            const max = topCategories[0][1];
            return (
              <View key={key} style={styles.catRow}>
                <View
                  style={[
                    styles.catIcon,
                    { backgroundColor: (cat?.color ?? colors.primary) + '22' },
                  ]}
                >
                  <Ionicons
                    name={(cat?.icon ?? 'pricetag') as any}
                    size={18}
                    color={cat?.color ?? colors.primary}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.catTop}>
                    <Text style={styles.catLabel}>{cat?.label ?? key}</Text>
                    <Text style={styles.catValue}>{formatCurrency(value)}</Text>
                  </View>
                  <ProgressBar
                    progress={value / max}
                    color={cat?.color ?? colors.primary}
                    height={6}
                  />
                </View>
              </View>
            );
          })
        )}
      </Card>

      {/* Meta em destaque */}
      {activeGoal && (
        <>
          <SectionTitle>Meta em destaque</SectionTitle>
          <TouchableOpacity onPress={() => router.push('/(tabs)/goals')} activeOpacity={0.8}>
            <Card>
              <View style={styles.goalTop}>
                <Ionicons name={activeGoal.icon as any} size={22} color={colors.primary} />
                <Text style={styles.goalTitle}>{activeGoal.title}</Text>
              </View>
              <ProgressBar progress={activeGoal.savedAmount / activeGoal.targetAmount} />
              <Text style={styles.goalMeta}>
                {formatCurrency(activeGoal.savedAmount)} de{' '}
                {formatCurrency(activeGoal.targetAmount)}
              </Text>
            </Card>
          </TouchableOpacity>
        </>
      )}
    </ScrollView>
  );
}

const makeStyles = (c: Palette) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: c.background },
    balanceCard: { backgroundColor: c.primary, borderColor: c.primary, marginBottom: spacing.lg },
    balanceLabel: { color: c.primaryLight, fontSize: 14 },
    balanceValue: { color: '#fff', fontSize: 34, fontWeight: '800', marginTop: 2 },
    balanceRow: { flexDirection: 'row', gap: spacing.lg, marginTop: spacing.lg },
    balanceItem: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
    balanceItemLabel: { color: c.primaryLight, fontSize: 11 },
    balanceItemValue: { color: '#fff', fontSize: 15, fontWeight: '700' },
    actions: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.xl },
    actionBtn: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      paddingVertical: spacing.md,
      borderRadius: radius.md,
    },
    actionText: { fontWeight: '700', fontSize: 15 },
    muted: { color: c.textMuted, fontSize: 14 },
    catRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.md },
    catIcon: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
    catTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4, gap: spacing.sm },
    catLabel: { fontSize: 14, fontWeight: '600', color: c.text, flex: 1 },
    catValue: { fontSize: 14, fontWeight: '700', color: c.text, flexShrink: 0 },
    goalTop: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: spacing.md },
    goalTitle: { fontSize: 16, fontWeight: '700', color: c.text },
    goalMeta: { marginTop: spacing.sm, color: c.textMuted, fontSize: 13 },
  });
