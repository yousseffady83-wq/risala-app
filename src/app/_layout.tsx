import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { I18nManager } from 'react-native';

import { AuthProvider } from '@/lib/auth';
import { colors } from '@/lib/config';

// احتياطي لو التطبيق اشتغل في Expo Go (الـ build الحقيقي بيفرض RTL من app.json)
if (!I18nManager.isRTL) {
  I18nManager.allowRTL(true);
  I18nManager.forceRTL(true);
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.primary },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: '700' },
          contentStyle: { backgroundColor: colors.background },
        }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="video/[id]" options={{ title: 'فيديو' }} />
        <Stack.Screen name="article/[id]" options={{ title: 'مقال' }} />
        <Stack.Screen name="article/new" options={{ title: 'مقال جديد', presentation: 'modal' }} />
        <Stack.Screen name="post/new" options={{ title: 'منشور جديد', presentation: 'modal' }} />
        <Stack.Screen name="auth" options={{ title: 'تسجيل الدخول', presentation: 'modal' }} />
      </Stack>
    </AuthProvider>
  );
}
