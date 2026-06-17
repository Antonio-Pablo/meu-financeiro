import React, { useState } from 'react';
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useFinance } from '@/store/FinanceContext';
import { Card, EmptyState, ProgressBar, SectionTitle } from '@/components/ui';
import { Palette, radius, spacing } from '@/theme';
import { useTheme } from '@/theme/ThemeContext';
import { formatCurrency } from '@/utils/format';
import { Goal } from '@/types';

export default function Goals() {
  const { goals, addToGoal, removeGoal } = useFinance();
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const [depositGoal, setDepositGoal] = useState<Goal | null>(null);
  const [depositValue, setDepositValue] = useState('');

  const active = goals.filter((g) => !g.completedAt);
  const completed = goals.filter((g) => g.completedAt);

  const handleDeposit = () => {
    const value = parseFloat(depositValue.replace(',', '.'));
    if (depositGoal && !isNaN(value) && value > 0) {
      addToGoal(depositGoal.id, value);
    }
    setDepositGoal(null);
    setDepositValue('');
  };

  const confirmDelete = (g: Goal) => {
    Alert.alert('Excluir meta', `Remover "${g.title}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: () => removeGoal(g.id) },
    ]);
  };

  const monthsLeft = (g: Goal) => {
    const remaining = g.targetAmount - g.savedAmount;
    if (remaining <= 0 || g.monthlyContribution <= 0) return null;
    return Math.ceil(remaining / g.monthlyContribution);
  };

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 90 }}>
        {goals.length === 0 && (
          <EmptyState
            icon={<Ionicons name="flag-outline" size={48} color={colors.textMuted} />}
            title="Defina sua primeira conquista"
            subtitle="Ex: guardar R$ 400/mês para comprar um notebook de R$ 4.000."
          />
        )}

        {active.length > 0 && <SectionTitle>Metas em andamento</SectionTitle>}
        {active.map((g) => {
          const progress = g.savedAmount / g.targetAmount;
          const left = monthsLeft(g);
          return (
            <Card key={g.id} style={{ marginBottom: spacing.md }}>
              <View style={styles.goalHeader}>
                <View style={styles.goalIcon}>
                  <Ionicons name={g.icon as any} size={22} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.goalTitle}>{g.title}</Text>
                  <Text style={styles.goalSub}>
                    {formatCurrency(g.savedAmount)} de {formatCurrency(g.targetAmount)}
                  </Text>
                </View>
                <TouchableOpacity onPress={() => confirmDelete(g)} hitSlop={10}>
                  <Ionicons name="trash-outline" size={20} color={colors.textMuted} />
                </TouchableOpacity>
              </View>

              <ProgressBar progress={progress} />
              <View style={styles.goalFooter}>
                <Text style={styles.pct}>{Math.round(progress * 100)}%</Text>
                {left !== null && (
                  <Text style={styles.eta}>
                    ~{left} {left === 1 ? 'mês' : 'meses'} restantes
                  </Text>
                )}
              </View>

              <TouchableOpacity
                style={styles.depositBtn}
                onPress={() => {
                  setDepositGoal(g);
                  setDepositValue(String(g.monthlyContribution || ''));
                }}
              >
                <Ionicons name="add" size={18} color="#fff" />
                <Text style={styles.depositText}>Guardar dinheiro</Text>
              </TouchableOpacity>
            </Card>
          );
        })}

        {completed.length > 0 && (
          <>
            <SectionTitle>🏆 Conquistas realizadas</SectionTitle>
            {completed.map((g) => (
              <Card key={g.id} style={[styles.completedCard, { marginBottom: spacing.md }]}>
                <View style={styles.goalHeader}>
                  <View style={[styles.goalIcon, { backgroundColor: colors.incomeLight }]}>
                    <Ionicons name="checkmark-circle" size={24} color={colors.income} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.goalTitle}>{g.title}</Text>
                    <Text style={styles.goalSub}>
                      Concluída! {formatCurrency(g.targetAmount)} 🎉
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => confirmDelete(g)} hitSlop={10}>
                    <Ionicons name="trash-outline" size={20} color={colors.textMuted} />
                  </TouchableOpacity>
                </View>
              </Card>
            ))}
          </>
        )}
      </ScrollView>

      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/add-goal')}
        activeOpacity={0.9}
      >
        <Ionicons name="add" size={30} color="#fff" />
      </TouchableOpacity>

      {/* Modal de depósito */}
      <Modal visible={!!depositGoal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Guardar em "{depositGoal?.title}"</Text>
            <Text style={styles.modalSub}>Quanto você quer adicionar?</Text>
            <TextInput
              style={styles.input}
              keyboardType="decimal-pad"
              placeholder="0,00"
              placeholderTextColor={colors.textMuted}
              value={depositValue}
              onChangeText={setDepositValue}
              autoFocus
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalCancel]}
                onPress={() => {
                  setDepositGoal(null);
                  setDepositValue('');
                }}
              >
                <Text style={styles.modalCancelText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalConfirm]}
                onPress={handleDeposit}
              >
                <Text style={styles.modalConfirmText}>Guardar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const makeStyles = (c: Palette) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: c.background },
    goalHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      marginBottom: spacing.md,
    },
    goalIcon: {
      width: 44,
      height: 44,
      borderRadius: 12,
      backgroundColor: c.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
    },
    goalTitle: { fontSize: 16, fontWeight: '700', color: c.text },
    goalSub: { fontSize: 13, color: c.textMuted, marginTop: 2 },
    goalFooter: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.sm },
    pct: { fontSize: 13, fontWeight: '700', color: c.primary },
    eta: { fontSize: 13, color: c.textMuted },
    depositBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      backgroundColor: c.primary,
      paddingVertical: spacing.md,
      borderRadius: radius.md,
      marginTop: spacing.md,
    },
    depositText: { color: '#fff', fontWeight: '700', fontSize: 14 },
    completedCard: { backgroundColor: c.incomeLight, borderColor: c.income + '44' },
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
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.5)',
      justifyContent: 'center',
      padding: spacing.xl,
    },
    modalCard: { backgroundColor: c.card, borderRadius: radius.lg, padding: spacing.xl },
    modalTitle: { fontSize: 17, fontWeight: '700', color: c.text },
    modalSub: { fontSize: 13, color: c.textMuted, marginTop: 4, marginBottom: spacing.md },
    input: {
      borderWidth: 1,
      borderColor: c.border,
      borderRadius: radius.md,
      padding: spacing.md,
      fontSize: 20,
      fontWeight: '700',
      color: c.text,
      backgroundColor: c.background,
    },
    modalActions: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.lg },
    modalBtn: { flex: 1, paddingVertical: spacing.md, borderRadius: radius.md, alignItems: 'center' },
    modalCancel: { backgroundColor: c.background, borderWidth: 1, borderColor: c.border },
    modalCancelText: { color: c.textMuted, fontWeight: '700' },
    modalConfirm: { backgroundColor: c.primary },
    modalConfirmText: { color: '#fff', fontWeight: '700' },
  });
