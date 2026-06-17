import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Palette, spacing } from '@/theme';
import { useTheme } from '@/theme/ThemeContext';

export interface BarDatum {
  label: string;
  income: number;
  expense: number;
}

/**
 * Gráfico de barras simples (receita x despesa por mês) construído só com
 * Views — sem dependências externas de charting.
 */
export function BarChart({ data }: { data: BarDatum[] }) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const max = Math.max(1, ...data.map((d) => Math.max(d.income, d.expense)));

  return (
    <View>
      <View style={styles.chart}>
        {data.map((d, i) => (
          <View key={i} style={styles.group}>
            <View style={styles.bars}>
              <View
                style={[
                  styles.bar,
                  { height: `${(d.income / max) * 100}%`, backgroundColor: colors.income },
                ]}
              />
              <View
                style={[
                  styles.bar,
                  { height: `${(d.expense / max) * 100}%`, backgroundColor: colors.expense },
                ]}
              />
            </View>
            <Text style={styles.label}>{d.label}</Text>
          </View>
        ))}
      </View>
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: colors.income }]} />
          <Text style={styles.legendText}>Receitas</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: colors.expense }]} />
          <Text style={styles.legendText}>Despesas</Text>
        </View>
      </View>
    </View>
  );
}

const makeStyles = (c: Palette) =>
  StyleSheet.create({
    chart: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      justifyContent: 'space-around',
      height: 160,
    },
    group: { flex: 1, alignItems: 'center', height: '100%', justifyContent: 'flex-end' },
    bars: { flexDirection: 'row', alignItems: 'flex-end', gap: 3, height: '85%' },
    bar: { width: 12, borderTopLeftRadius: 4, borderTopRightRadius: 4, minHeight: 2 },
    label: { marginTop: spacing.xs, fontSize: 11, color: c.textMuted, fontWeight: '600' },
    legend: { flexDirection: 'row', justifyContent: 'center', gap: spacing.lg, marginTop: spacing.md },
    legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    dot: { width: 10, height: 10, borderRadius: 5 },
    legendText: { fontSize: 12, color: c.textMuted },
  });
