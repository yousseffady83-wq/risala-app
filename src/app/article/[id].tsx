import { Image } from 'expo-image';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button, Loading, Message } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { colors } from '@/lib/config';
import { formatDate } from '@/lib/format';
import { supabase, type Article } from '@/lib/supabase';

export default function ArticleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { profile } = useAuth();
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from('articles')
      .select('id, title, summary, body, cover_url, created_at, profiles(display_name)')
      .eq('id', Number(id))
      .maybeSingle()
      .then(({ data }) => {
        setArticle(data as unknown as Article);
        setLoading(false);
      });
  }, [id]);

  function remove() {
    Alert.alert('حذف المقال', 'متأكد إنك عايز تحذف المقال ده؟', [
      { text: 'إلغاء', style: 'cancel' },
      {
        text: 'حذف',
        style: 'destructive',
        onPress: async () => {
          const { error } = await supabase.from('articles').delete().eq('id', Number(id));
          if (error) Alert.alert('خطأ', error.message);
          else router.back();
        },
      },
    ]);
  }

  if (loading) return <Loading />;
  if (!article) return <Message text="المقال مش موجود." />;

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
      <Stack.Screen options={{ title: article.title }} />
      {article.cover_url ? <Image source={{ uri: article.cover_url }} style={styles.cover} contentFit="cover" /> : null}
      <View style={{ padding: 18 }}>
        <Text style={styles.title}>{article.title}</Text>
        <Text style={styles.meta}>
          {article.profiles?.display_name ? `${article.profiles.display_name} · ` : ''}
          {formatDate(article.created_at)}
        </Text>
        <Text style={styles.body} selectable>
          {article.body}
        </Text>
        {profile?.is_admin ? <Button title="حذف المقال" variant="danger" onPress={remove} style={{ marginTop: 28 }} /> : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  cover: { width: '100%', aspectRatio: 2, backgroundColor: '#ddd' },
  title: { fontSize: 24, fontWeight: '800', color: colors.primary, lineHeight: 36 },
  meta: { marginTop: 6, fontSize: 13, color: colors.muted },
  body: { marginTop: 18, fontSize: 17, color: colors.text, lineHeight: 30 },
});
