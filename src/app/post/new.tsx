import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button, Message } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { colors } from '@/lib/config';
import { supabase } from '@/lib/supabase';

const MAX = 2000;

export default function NewPostScreen() {
  const { session } = useAuth();
  const [content, setContent] = useState('');
  const [saving, setSaving] = useState(false);

  if (!session) {
    return <Message text="لازم تسجل دخولك الأول." action="تسجيل الدخول" onAction={() => router.replace('/auth')} />;
  }

  async function publish() {
    const text = content.trim();
    if (!text) return;
    setSaving(true);
    const { error } = await supabase.from('posts').insert({ content: text, author_id: session!.user.id });
    setSaving(false);
    if (error) Alert.alert('خطأ', error.message);
    else router.back();
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={{ flex: 1, padding: 16 }}>
        <TextInput
          style={styles.input}
          value={content}
          onChangeText={setContent}
          placeholder="اكتب اللي في بالك..."
          multiline
          autoFocus
          maxLength={MAX}
        />
        <Text style={styles.counter}>
          {content.length} / {MAX}
        </Text>
        <Button
          title={saving ? 'جاري النشر...' : 'نشر'}
          onPress={publish}
          disabled={saving || !content.trim()}
          style={{ marginTop: 12 }}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  input: {
    flex: 1,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 14,
    fontSize: 17,
    lineHeight: 28,
    color: colors.text,
    textAlignVertical: 'top',
  },
  counter: { marginTop: 6, fontSize: 12, color: colors.muted },
});
