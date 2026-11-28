import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput } from 'react-native';

import { Button, Message } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { colors } from '@/lib/config';
import { supabase } from '@/lib/supabase';

export default function NewArticleScreen() {
  const { session, profile } = useAuth();
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [body, setBody] = useState('');
  const [cover, setCover] = useState('');
  const [saving, setSaving] = useState(false);

  if (!profile?.is_admin) return <Message text="كتابة المقالات متاحة للمشرفين بس." />;

  async function save() {
    if (!title.trim() || !body.trim()) {
      Alert.alert('ناقص حاجة', 'العنوان والمحتوى مطلوبين.');
      return;
    }
    setSaving(true);
    const { error } = await supabase.from('articles').insert({
      title: title.trim(),
      summary: summary.trim() || null,
      body: body.trim(),
      cover_url: cover.trim() || null,
      author_id: session!.user.id,
      published: true,
    });
    setSaving(false);
    if (error) Alert.alert('خطأ', error.message);
    else router.back();
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
        <Text style={styles.label}>العنوان</Text>
        <TextInput style={styles.input} value={title} onChangeText={setTitle} placeholder="عنوان المقال" />
        <Text style={styles.label}>ملخص (اختياري)</Text>
        <TextInput style={styles.input} value={summary} onChangeText={setSummary} placeholder="سطرين عن المقال" multiline />
        <Text style={styles.label}>رابط صورة الغلاف (اختياري)</Text>
        <TextInput
          style={styles.input}
          value={cover}
          onChangeText={setCover}
          placeholder="https://..."
          autoCapitalize="none"
          keyboardType="url"
        />
        <Text style={styles.label}>المحتوى</Text>
        <TextInput
          style={[styles.input, { minHeight: 260, textAlignVertical: 'top' }]}
          value={body}
          onChangeText={setBody}
          placeholder="اكتب المقال هنا..."
          multiline
        />
        <Button title={saving ? 'جاري النشر...' : 'نشر المقال'} onPress={save} disabled={saving} style={{ marginTop: 20 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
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
