import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFinance } from '@/store/FinanceContext';
import { Card } from '@/components/ui';
import { Palette, radius, spacing } from '@/theme';
import { useTheme } from '@/theme/ThemeContext';
import { generateInsights, InsightTone } from '@/utils/insights';

export default function Insights() {
  const { transactions, goals } = useFinance();
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  const toneStyle: Record<InsightTone, { bg: string; color: string }> = {
    positive: { bg: colors.incomeLight, color: colors.income },
    warning: { bg: colors.expenseLight, color: colors.expense },
    tip: { bg: colors.primaryLight, color: colors.primary },
    neutral: { bg: colors.border, color: colors.textMuted },
  };

  const insights = useMemo(
    () => generateInsights(transactions, goals),
    [transactions, goals],
  );

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxl }}
    >
      <Card style={styles.hero}>
        <View style={styles.heroRow}>
          <Ionicons name="sparkles" size={26} color={colors.primary} />
          <Text style={styles.heroTitle}>Seu assistente financeiro</Text>
        </View>
        <Text style={styles.heroText}>
          Análises geradas automaticamente no seu aparelho a partir do seu histórico.
          Nada sai do celular.
        </Text>
      </Card>

      {insights.map((ins) => {
        const tone = toneStyle[ins.tone];
        return (
          <Card key={ins.id} style={{ marginBottom: spacing.md }}>
            <View style={styles.insightRow}>
              <View style={[styles.insightIcon, { backgroundColor: tone.bg }]}>
                <Ionicons name={ins.icon as any} size={22} color={tone.color} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.insightTitle}>{ins.title}</Text>
                <Text style={styles.insightMessage}>{ins.message}</Text>
              </View>
            </View>
          </Card>
        );
      })}
    </ScrollView>
  );
}

const makeStyles = (c: Palette) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: c.background },
    hero: { backgroundColor: c.primaryLight, borderColor: c.primaryLight, marginBottom: spacing.lg },
    heroRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    heroTitle: { fontSize: 17, fontWeight: '800', color: c.primary },
    heroText: { fontSize: 13, color: c.text, marginTop: spacing.sm, lineHeight: 19 },
    insightRow: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' },
    insightIcon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
    insightTitle: { fontSize: 15, fontWeight: '700', color: c.text, marginBottom: 4 },
    insightMessage: { fontSize: 14, color: c.textMuted, lineHeight: 20 },
  });
