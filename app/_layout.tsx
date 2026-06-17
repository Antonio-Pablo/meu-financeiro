import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { FinanceProvider } from '@/store/FinanceContext';
import { AuthProvider, useAuth } from '@/store/AuthContext';
import { ThemeProvider, useTheme } from '@/theme/ThemeContext';
import { isSupabaseConfigured } from '@/lib/supabase';
import { spacing } from '@/theme';

function LoadingScreen() {
  const { colors } = useTheme();
  return (
    <View style={[styles.center, { backgroundColor: colors.background }]}>
      <ActivityIndicator size="large" color={colors.primary} />
    </View>
  );
}

function ConfigNotice() {
  const { colors } = useTheme();
  return (
    <View style={[styles.center, { backgroundColor: colors.background, padding: spacing.xl }]}>
      <Ionicons name="cloud-offline-outline" size={56} color={colors.textMuted} />
      <Text style={[styles.noticeTitle, { color: colors.text }]}>
        Configure o Supabase
      </Text>
      <Text style={[styles.noticeText, { color: colors.textMuted }]}>
        Crie um arquivo <Text style={{ fontWeight: '700' }}>.env</Text> na raiz do projeto
        com EXPO_PUBLIC_SUPABASE_URL e EXPO_PUBLIC_SUPABASE_ANON_KEY, depois reinicie com{' '}
        <Text style={{ fontWeight: '700' }}>npx expo start -c</Text>. Veja o passo a passo
        em SETUP_SUPABASE.md.
      </Text>
    </View>
  );
}

function RootNavigator() {
  const { colors, isDark } = useTheme();
  const { session, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    const inAuthScreen = segments[0] === 'login';
    if (!session && !inAuthScreen) {
      router.replace('/login');
    } else if (session && inAuthScreen) {
      router.replace('/');
    }
  }, [session, loading, segments]);

  if (loading) return <LoadingScreen />;

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.primary },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: '700' },
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="add-transaction"
          options={{ presentation: 'modal', title: 'Nova transação' }}
        />
        <Stack.Screen
          name="add-goal"
          options={{ presentation: 'modal', title: 'Nova meta' }}
        />
      </Stack>
    </>
  );
}

function Gate() {
  if (!isSupabaseConfigured) return <ConfigNotice />;
  return (
    <AuthProvider>
      <FinanceProvider>
        <RootNavigator />
      </FinanceProvider>
    </AuthProvider>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <Gate />
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  noticeTitle: { fontSize: 20, fontWeight: '800', marginTop: spacing.lg, textAlign: 'center' },
  noticeText: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: spacing.md,
    lineHeight: 21,
  },
});
