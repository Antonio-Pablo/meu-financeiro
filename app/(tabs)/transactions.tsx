import React, { useMemo, useState } from 'react';
import { Alert, SectionList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useFinance } from '@/store/FinanceContext';
import { EmptyState } from '@/components/ui';
import { Palette, getCategory, radius, spacing } from '@/theme';
import { useTheme } from '@/theme/ThemeContext';
import { formatCurrency, formatDate, monthKey, monthLabelFull } from '@/utils/format';
import { Transaction, TransactionType } from '@/types';

type Filter = 'all' | TransactionType;

export default function Transactions() {
  const { transactions, removeTransaction } = useFinance();
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const [filter, setFilter] = useState<Filter>('all');

  const sections = useMemo(() => {
    const filtered =
      filter === 'all' ? transactions : transactions.filter((t) => t.type === filter);
    const groups: Record<string, Transaction[]> = {};
    for (const t of filtered) {
      const key = monthKey(t.date);
      if (!groups[key]) groups[key] = [];
      groups[key].push(t);
    }
    return Object.keys(groups)
      .sort((a, b) => b.localeCompare(a))
      .map((key) => {
        const [year, month] = key.split('-');
        return {
          title: `${monthLabelFull(Number(month) - 1)} ${year}`,
          data: groups[key],
        };
      });
  }, [transactions, filter]);

  const openActions = (t: Transaction) => {
    Alert.alert(
      t.description || getCategory(t.category)?.label || 'Transação',
      'O que você deseja fazer?',
      [
        {
          text: 'Editar',
          onPress: () => router.push(`/add-transaction?id=${t.id}`),
        },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: () =>
            Alert.alert('Excluir transação', 'Tem certeza que deseja remover?', [
              { text: 'Cancelar', style: 'cancel' },
              {
                text: 'Excluir',
                style: 'destructive',
                onPress: () => removeTransaction(t.id),
              },
            ]),
        },
        { text: 'Cancelar', style: 'cancel' },
      ],
    );
  };

  return (
    <View style={styles.screen}>
      <View style={styles.filters}>
        {(['all', 'income', 'expense'] as Filter[]).map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.filterChip, filter === f && styles.filterChipActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f === 'all' ? 'Todas' : f === 'income' ? 'Receitas' : 'Despesas'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: spacing.lg, paddingBottom: 90 }}
        ListEmptyComponent={
          <EmptyState
            icon={<Ionicons name="receipt-outline" size={48} color={colors.textMuted} />}
            title="Nenhuma transação ainda"
            subtitle="Toque no botão + para registrar sua primeira receita ou despesa."
          />
        }
        renderSectionHeader={({ section }) => (
          <Text style={styles.sectionHeader}>{section.title}</Text>
        )}
        renderItem={({ item }) => {
          const cat = getCategory(item.category);
          const isIncome = item.type === 'income';
          return (
            <TouchableOpacity
              style={styles.row}
              onPress={() => openActions(item)}
              onLongPress={() => openActions(item)}
              activeOpacity={0.7}
            >
              <View
                style={[styles.icon, { backgroundColor: (cat?.color ?? colors.primary) + '22' }]}
              >
                <Ionicons
                  name={(cat?.icon ?? 'pricetag') as any}
                  size={20}
                  color={cat?.color ?? colors.primary}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.desc}>{item.description || cat?.label || 'Transação'}</Text>
                <Text style={styles.meta}>
                  {cat?.label} · {formatDate(item.date)}
                </Text>
              </View>
              <Text
                style={[styles.amount, { color: isIncome ? colors.income : colors.expense }]}
              >
                {isIncome ? '+' : '-'} {formatCurrency(item.amount)}
              </Text>
            </TouchableOpacity>
          );
        }}
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/add-transaction')}
        activeOpacity={0.9}
      >
        <Ionicons name="add" size={30} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const makeStyles = (c: Palette) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: c.background },
    filters: { flexDirection: 'row', gap: spacing.sm, padding: spacing.lg, paddingBottom: spacing.sm },
    filterChip: {
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.sm,
      borderRadius: 999,
      backgroundColor: c.card,
      borderWidth: 1,
      borderColor: c.border,
    },
    filterChipActive: { backgroundColor: c.primary, borderColor: c.primary },
    filterText: { color: c.textMuted, fontWeight: '600', fontSize: 13 },
    filterTextActive: { color: '#fff' },
    sectionHeader: {
      fontSize: 13,
      fontWeight: '700',
      color: c.textMuted,
      textTransform: 'uppercase',
      marginTop: spacing.md,
      marginBottom: spacing.sm,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      backgroundColor: c.card,
      padding: spacing.md,
      borderRadius: radius.md,
      marginBottom: spacing.sm,
      borderWidth: 1,
      borderColor: c.border,
    },
    icon: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
    desc: { fontSize: 15, fontWeight: '600', color: c.text },
    meta: { fontSize: 12, color: c.textMuted, marginTop: 2 },
    amount: { fontSize: 15, fontWeight: '700' },
    fab: {
      position: 'absolute',
      right: spacing.lg,
      bottom: spacing.lg,
      width: 58,
      height: 58,
      borderRadius: 29,
      backgroundColor: c.primary,
      alignItems: 'center',
      justifyContent: 'center',
      elevation: 5,
      shadowColor: '#000',
      shadowOpacity: 0.2,
      shadowRadius: 6,
      shadowOffset: { width: 0, height: 3 },
    },
  });
