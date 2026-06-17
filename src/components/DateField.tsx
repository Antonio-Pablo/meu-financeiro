import React, { useState } from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import DateTimePicker, {
  DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/theme/ThemeContext';
import { radius, spacing } from '@/theme';
import { formatDate } from '@/utils/format';

function isoToDate(iso: string): Date {
  if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) return new Date(iso + 'T00:00:00');
  return new Date();
}

function dateToISO(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate(),
  ).padStart(2, '0')}`;
}

export function DateField({
  value,
  onChange,
  placeholder = 'Selecionar data',
  clearable = false,
  onClear,
}: {
  value: string;
  onChange: (iso: string) => void;
  placeholder?: string;
  clearable?: boolean;
  onClear?: () => void;
}) {
  const { colors, isDark } = useTheme();
  const [show, setShow] = useState(false);
  const styles = makeStyles(colors);

  const handleChange = (event: DateTimePickerEvent, selected?: Date) => {
    // No Android o diálogo fecha sozinho; no iOS controlamos manualmente.
    if (Platform.OS === 'android') setShow(false);
    if (event.type === 'set' && selected) {
      onChange(dateToISO(selected));
    }
  };

  return (
    <View>
      <TouchableOpacity
        style={styles.field}
        onPress={() => setShow(true)}
        activeOpacity={0.7}
      >
        <Ionicons name="calendar-outline" size={20} color={colors.primary} />
        <Text style={[styles.text, !value && styles.placeholder]}>
          {value ? formatDate(value) : placeholder}
        </Text>
        {clearable && value ? (
          <TouchableOpacity onPress={onClear} hitSlop={10}>
            <Ionicons name="close-circle" size={20} color={colors.textMuted} />
          </TouchableOpacity>
        ) : (
          <Ionicons name="chevron-down" size={18} color={colors.textMuted} />
        )}
      </TouchableOpacity>

      {show && (
        <>
          <DateTimePicker
            value={isoToDate(value)}
            mode="date"
            display={Platform.OS === 'ios' ? 'inline' : 'default'}
            onChange={handleChange}
            themeVariant={isDark ? 'dark' : 'light'}
          />
          {Platform.OS === 'ios' && (
            <TouchableOpacity style={styles.doneBtn} onPress={() => setShow(false)}>
              <Text style={styles.doneText}>Concluir</Text>
            </TouchableOpacity>
          )}
        </>
      )}
    </View>
  );
}

const makeStyles = (c: ReturnType<typeof useTheme>['colors']) =>
  StyleSheet.create({
    field: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      backgroundColor: c.card,
      borderWidth: 1,
      borderColor: c.border,
      borderRadius: radius.md,
      padding: spacing.md,
    },
    text: { flex: 1, fontSize: 16, color: c.text },
    placeholder: { color: c.textMuted },
    doneBtn: {
      alignSelf: 'flex-end',
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.lg,
      marginTop: spacing.sm,
      backgroundColor: c.primary,
      borderRadius: radius.md,
    },
    doneText: { color: '#fff', fontWeight: '700' },
  });
