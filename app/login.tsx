import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/store/AuthContext';
import { Palette, radius, spacing } from '@/theme';
import { useTheme } from '@/theme/ThemeContext';

export default function Login() {
  const { signIn, signUp } = useAuth();
  const { colors } = useTheme();
  const styles = makeStyles(colors);

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    setError('');
    if (!email.includes('@') || password.length < 6) {
      setError('Informe um e-mail válido e senha com ao menos 6 caracteres.');
      return;
    }
    setLoading(true);
    const result =
      mode === 'signin' ? await signIn(email, password) : await signUp(email, password);
    setLoading(false);

    if (result.error) {
      setError(result.error);
      return;
    }
    if (result.needsConfirmation) {
      Alert.alert(
        'Confirme seu e-mail',
        'Enviamos um link de confirmação para o seu e-mail. Confirme e depois faça login.',
      );
      setMode('signin');
    }
    // Em caso de sucesso com sessão, o redirecionamento é automático.
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.logo}>
          <Ionicons name="wallet" size={40} color="#fff" />
        </View>
        <Text style={styles.title}>Meu Financeiro</Text>
        <Text style={styles.subtitle}>
          {mode === 'signin'
            ? 'Entre para acessar suas finanças em qualquer aparelho.'
            : 'Crie sua conta — seus dados ficam salvos na nuvem.'}
        </Text>

        <Text style={styles.label}>E-mail</Text>
        <TextInput
          style={styles.input}
          placeholder="voce@email.com"
          placeholderTextColor={colors.textMuted}
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
          value={email}
          onChangeText={setEmail}
        />

        <Text style={styles.label}>Senha</Text>
        <TextInput
          style={styles.input}
          placeholder="••••••"
          placeholderTextColor={colors.textMuted}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <TouchableOpacity
          style={[styles.submitBtn, loading && { opacity: 0.7 }]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitText}>
              {mode === 'signin' ? 'Entrar' : 'Criar conta'}
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.switch}
          onPress={() => {
            setMode((m) => (m === 'signin' ? 'signup' : 'signin'));
            setError('');
          }}
        >
          <Text style={styles.switchText}>
            {mode === 'signin'
              ? 'Não tem conta? '
              : 'Já tem conta? '}
            <Text style={styles.switchLink}>
              {mode === 'signin' ? 'Cadastre-se' : 'Entrar'}
            </Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const makeStyles = (c: Palette) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: c.background },
    content: { flexGrow: 1, justifyContent: 'center', padding: spacing.xl },
    logo: {
      width: 80,
      height: 80,
      borderRadius: 24,
      backgroundColor: c.primary,
      alignItems: 'center',
      justifyContent: 'center',
      alignSelf: 'center',
      marginBottom: spacing.lg,
    },
    title: { fontSize: 26, fontWeight: '800', color: c.text, textAlign: 'center' },
    subtitle: {
      fontSize: 14,
      color: c.textMuted,
      textAlign: 'center',
      marginTop: spacing.sm,
      marginBottom: spacing.xl,
      paddingHorizontal: spacing.md,
    },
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
    error: { color: c.expense, fontSize: 13, marginTop: spacing.md, fontWeight: '600' },
    submitBtn: {
      backgroundColor: c.primary,
      paddingVertical: spacing.lg,
      borderRadius: radius.md,
      alignItems: 'center',
      marginTop: spacing.xl,
    },
    submitText: { color: '#fff', fontWeight: '800', fontSize: 16 },
    switch: { marginTop: spacing.lg, alignItems: 'center' },
    switchText: { color: c.textMuted, fontSize: 14 },
    switchLink: { color: c.primary, fontWeight: '700' },
  });
