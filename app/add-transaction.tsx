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
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useFinance } from '@/store/FinanceContext';
import { DateField } from '@/components/DateField';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, Palette, radius, spacing } from '@/theme';
import { useTheme } from '@/theme/ThemeContext';
import { todayISO } from '@/utils/format';
import { TransactionType } from '@/types';

export default function AddTransaction() {
  const { transactions, addTransaction, updateTransaction } = useFinance();
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const params = useLocalSearchParams<{ type?: string; id?: string }>();

  const editing = params.id ? transactions.find((t) => t.id === params.id) : undefined;

  const [type, setType] = useState<TransactionType>(
    editing?.type ?? (params.type === 'income' ? 'income' : 'expense'),
  );
  const [amount, setAmount] = useState(editing ? String(editing.amount) : '');
  const [category, setCategory] = useState(editing?.category ?? '');
  const [description, setDescription] = useState(editing?.description ?? '');
  const [date, setDate] = useState(editing?.date ?? todayISO());
  const [error, setError] = useState('');

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleSave = async () => {
    const value = parseFloat(amount.replace(',', '.'));
    if (isNaN(value) || value <= 0) {
      setError('Informe um valor válido maior que zero.');
      return;
    }
    if (!category) {
      setError('Selecione uma categoria.');
      return;
    }
    const payload = { type, amount: value, category, description: description.trim(), date };
    if (editing) {
      await updateTransaction(editing.id, payload);
    } else {
      await addTransaction(payload);
    }
    router.back();
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Stack.Screen options={{ title: editing ? 'Editar transação' : 'Nova transação' }} />
      <ScrollView
        style={styles.screen}
        contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxl }}
      >
        {/* Tipo */}
        <View style={styles.typeToggle}>
          <TouchableOpacity
            style={[styles.typeBtn, type === 'expense' && styles.typeBtnExpense]}
            onPress={() => {
              setType('expense');
              setCategory('');
            }}
          >
            <Text style={[styles.typeText, type === 'expense' && styles.typeTextActive]}>
              Despesa
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.typeBtn, type === 'income' && styles.typeBtnIncome]}
            onPress={() => {
              setType('income');
              setCategory('');
            }}
          >
            <Text style={[styles.typeText, type === 'income' && styles.typeTextActive]}>
              Receita
            </Text>
          </TouchableOpacity>
        </View>

        {/* Valor */}
        <Text style={styles.label}>Valor (R$)</Text>
        <TextInput
          style={styles.amountInput}
          keyboardType="decimal-pad"
          placeholder="0,00"
          placeholderTextColor={colors.textMuted}
          value={amount}
          onChangeText={setAmount}
          autoFocus={!editing}
        />

        {/* Categoria */}
        <Text style={styles.label}>Categoria</Text>
        <View style={styles.catGrid}>
          {categories.map((cat) => {
            const selected = category === cat.key;
            return (
              <TouchableOpacity
                key={cat.key}
                style={[
                  styles.catChip,
                  selected && { backgroundColor: cat.color + '22', borderColor: cat.color },
                ]}
                onPress={() => setCategory(cat.key)}
              >
                <Ionicons name={cat.icon as any} size={18} color={cat.color} />
                <Text
                  style={[styles.catChipText, selected && { color: cat.color, fontWeight: '700' }]}
                >
                  {cat.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Descrição */}
        <Text style={styles.label}>Descrição (opcional)</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex: Mercado, Uber, salário..."
          placeholderTextColor={colors.textMuted}
          value={description}
          onChangeText={setDescription}
        />

        {/* Data */}
        <Text style={styles.label}>Data</Text>
        <DateField value={date} onChange={setDate} />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
          <Text style={styles.saveText}>{editing ? 'Salvar alterações' : 'Salvar'}</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const makeStyles = (c: Palette) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: c.background },
    typeToggle: {
      flexDirection: 'row',
      backgroundColor: c.card,
      borderRadius: radius.md,
      padding: 4,
      borderWidth: 1,
      borderColor: c.border,
      marginBottom: spacing.lg,
    },
    typeBtn: { flex: 1, paddingVertical: spacing.md, borderRadius: radius.sm, alignItems: 'center' },
    typeBtnExpense: { backgroundColor: c.expense },
    typeBtnIncome: { backgroundColor: c.income },
    typeText: { fontWeight: '700', color: c.textMuted },
    typeTextActive: { color: '#fff' },
    label: {
      fontSize: 13,
      fontWeight: '700',
      color: c.textMuted,
      marginBottom: spacing.sm,
      marginTop: spacing.md,
    },
    amountInput: {
      backgroundColor: c.card,
      borderWidth: 1,
      borderColor: c.border,
      borderRadius: radius.md,
      padding: spacing.lg,
      fontSize: 28,
      fontWeight: '800',
      color: c.text,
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
    catGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
    catChip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.md,
      borderRadius: radius.md,
      backgroundColor: c.card,
      borderWidth: 1,
      borderColor: c.border,
      flexGrow: 1,
      flexBasis: '42%',
      minWidth: 0,
    },
    catChipText: { fontSize: 13, color: c.text, flex: 1 },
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
