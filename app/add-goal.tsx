import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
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
import { DateField } from '@/components/DateField';
import { Palette, radius, spacing } from '@/theme';
import { useTheme } from '@/theme/ThemeContext';
import { formatCurrency } from '@/utils/format';

const ICONS = [
  'laptop', 'phone-portrait', 'car', 'airplane', 'home', 'bicycle',
  'camera', 'headset', 'gift', 'school', 'fitness', 'game-controller',
];

export default function AddGoal() {
  const { addGoal } = useFinance();
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const [title, setTitle] = useState('');
  const [target, setTarget] = useState('');
  const [monthly, setMonthly] = useState('');
  const [saved, setSaved] = useState('');
  const [icon, setIcon] = useState('laptop');
  const [deadline, setDeadline] = useState('');
  const [error, setError] = useState('');

  const targetNum = parseFloat(target.replace(',', '.'));
  const monthlyNum = parseFloat(monthly.replace(',', '.'));
  const estimate =
    !isNaN(targetNum) && !isNaN(monthlyNum) && monthlyNum > 0
      ? Math.ceil(targetNum / monthlyNum)
      : null;

  const handleSave = async () => {
    if (!title.trim()) {
      setError('Dê um nome para sua meta.');
      return;
    }
    if (isNaN(targetNum) || targetNum <= 0) {
      setError('Informe o valor total da meta.');
      return;
    }
    if (isNaN(monthlyNum) || monthlyNum <= 0) {
      setError('Informe quanto pretende guardar por mês.');
      return;
    }
    const savedNum = parseFloat(saved.replace(',', '.'));
    await addGoal({
      title: title.trim(),
      targetAmount: targetNum,
      monthlyContribution: monthlyNum,
      savedAmount: isNaN(savedNum) ? 0 : savedNum,
      deadline: deadline || null,
      icon,
    });
    router.back();
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.screen}
        contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxl }}
      >
        <Text style={styles.label}>Nome da meta</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex: Comprar um notebook"
          placeholderTextColor={colors.textMuted}
          value={title}
          onChangeText={setTitle}
          autoFocus
        />

        <Text style={styles.label}>Ícone</Text>
        <View style={styles.iconGrid}>
          {ICONS.map((ic) => (
            <TouchableOpacity
              key={ic}
              style={[styles.iconChip, icon === ic && styles.iconChipActive]}
              onPress={() => setIcon(ic)}
            >
              <Ionicons
                name={ic as any}
                size={22}
                color={icon === ic ? '#fff' : colors.textMuted}
              />
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Valor total (R$)</Text>
        <TextInput
          style={styles.input}
          keyboardType="decimal-pad"
          placeholder="Ex: 4000,00"
          placeholderTextColor={colors.textMuted}
          value={target}
          onChangeText={setTarget}
        />

        <Text style={styles.label}>Quanto guardar por mês (R$)</Text>
        <TextInput
          style={styles.input}
          keyboardType="decimal-pad"
          placeholder="Ex: 400,00"
          placeholderTextColor={colors.textMuted}
          value={monthly}
          onChangeText={setMonthly}
        />

        <Text style={styles.label}>Já guardado (opcional)</Text>
        <TextInput
          style={styles.input}
          keyboardType="decimal-pad"
          placeholder="0,00"
          placeholderTextColor={colors.textMuted}
          value={saved}
          onChangeText={setSaved}
        />

        <Text style={styles.label}>Data limite (opcional)</Text>
        <DateField
          value={deadline}
          onChange={setDeadline}
          placeholder="Sem prazo definido"
          clearable
          onClear={() => setDeadline('')}
        />

        {estimate !== null && (
          <View style={styles.estimate}>
            <Ionicons name="time" size={18} color={colors.primary} />
            <Text style={styles.estimateText}>
              Guardando {formatCurrency(monthlyNum)}/mês, você alcança em ~{estimate}{' '}
              {estimate === 1 ? 'mês' : 'meses'}.
            </Text>
          </View>
        )}

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
          <Text style={styles.saveText}>Criar meta</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const makeStyles = (c: Palette) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: c.background },
    label: {
      fontSize: 13,
      fontWeight: '700',
      color: c.textMuted,
      marginBottom: spacing.sm,
      marginTop: spacing.md,
    },
    input: {
      backgroundColor: c.card,
      borderWidth: 1,
      borderColor: c.border,
      borderRadius: radius.md,
      padding: spacing.md,
      fontSize: 16,
      color: c.text,
    },
    iconGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
    iconChip: {
      width: 48,
      height: 48,
      borderRadius: 12,
      backgroundColor: c.card,
      borderWidth: 1,
      borderColor: c.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    iconChipActive: { backgroundColor: c.primary, borderColor: c.primary },
    estimate: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      backgroundColor: c.primaryLight,
      padding: spacing.md,
      borderRadius: radius.md,
      marginTop: spacing.lg,
    },
    estimateText: { flex: 1, color: c.text, fontSize: 13, fontWeight: '600' },
    error: { color: c.expense, fontSize: 13, marginTop: spacing.md, fontWeight: '600' },
    saveBtn: {
      backgroundColor: c.primary,
      paddingVertical: spacing.lg,
      borderRadius: radius.md,
      alignItems: 'center',
      marginTop: spacing.xl,
    },
    saveText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  });
