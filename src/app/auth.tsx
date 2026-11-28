import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput } from 'react-native';

import { Button } from '@/components/ui';
import { colors } from '@/lib/config';
import { supabase } from '@/lib/supabase';

export default function AuthScreen() {
  const [mode, setMode] = useState<'signIn' | 'signUp'>('signIn');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (!email.trim() || password.length < 6) {
      Alert.alert('تنبيه', 'اكتب إيميل صحيح وكلمة سر 6 حروف على الأقل.');
      return;
    }
    setBusy(true);
    if (mode === 'signIn') {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      setBusy(false);
      if (error) Alert.alert('خطأ', error.message);
      else router.back();
    } else {
      if (!name.trim()) {
        setBusy(false);
        Alert.alert('تنبيه', 'اكتب اسمك اللي هيظهر للناس.');
        return;
      }
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: { data: { display_name: name.trim() } },
      });
      setBusy(false);
      if (error) Alert.alert('خطأ', error.message);
      else if (!data.session) {
        Alert.alert('تم إنشاء الحساب', 'بعتنالك رسالة تأكيد على الإيميل. أكّد الحساب وبعدين سجّل دخولك.');
        setMode('signIn');
      } else router.back();
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ padding: 20 }} keyboardShouldPersistTaps="handled">
        <Text style={styles.heading}>{mode === 'signIn' ? 'أهلاً بيك تاني' : 'حساب جديد'}</Text>
        {mode === 'signUp' ? (
          <>
            <Text style={styles.label}>الاسم</Text>
            <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="اسمك" />
          </>
        ) : null}
        <Text style={styles.label}>الإيميل</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          placeholder="name@example.com"
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
        />
        <Text style={styles.label}>كلمة السر</Text>
        <TextInput
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          placeholder="••••••"
          secureTextEntry
          autoComplete={mode === 'signIn' ? 'password' : 'new-password'}
        />
        <Button
          title={busy ? '...' : mode === 'signIn' ? 'دخول' : 'إنشاء الحساب'}
          onPress={submit}
          disabled={busy}
          style={{ marginTop: 22 }}
        />
        <Button
          title={mode === 'signIn' ? 'معندكش حساب؟ اعمل حساب جديد' : 'عندك حساب؟ سجّل دخول'}
          variant="outline"
          onPress={() => setMode(mode === 'signIn' ? 'signUp' : 'signIn')}
          style={{ marginTop: 12 }}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  heading: { fontSize: 24, fontWeight: '800', color: colors.primary, marginBottom: 10 },
  label: { fontSize: 14, fontWeight: '700', color: colors.primary, marginTop: 14, marginBottom: 6 },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    color: colors.text,
  },
});
