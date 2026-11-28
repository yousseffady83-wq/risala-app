import { Image } from 'expo-image';
import { Link, router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';

import { Button, Loading, Message } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { colors } from '@/lib/config';
import { formatDate } from '@/lib/format';
import { isSupabaseConfigured, supabase, type Article } from '@/lib/supabase';

export default function ArticlesScreen() {
  const { profile } = useAuth();
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from('articles')
      .select('id, title, summary, body, cover_url, created_at, profiles(display_name)')
      .eq('published', true)
      .order('created_at', { ascending: false });
    if (error) setError(error.message);
    else {
      setError(null);
      setArticles((data ?? []) as unknown as Article[]);
    }
    setLoading(false);
    setRefreshing(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  if (!isSupabaseConfigured) return <Message text="لازم تظبط بيانات Supabase الأول." />;
  if (loading) return <Loading />;

  return (
    <FlatList
      data={articles}
      keyExtractor={(a) => String(a.id)}
      contentContainerStyle={{ padding: 14, flexGrow: 1 }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            load();
          }}
          colors={[colors.primary]}
        />
      }
      ListHeaderComponent={
        profile?.is_admin ? (
          <Button title="+ اكتب مقال جديد" onPress={() => router.push('/article/new')} style={{ marginBottom: 14 }} />
        ) : undefined
      }
      ListEmptyComponent={<Message text={error ? `حصل خطأ: ${error}` : 'مفيش مقالات لسه.'} />}
      renderItem={({ item }) => (
        <Link href={{ pathname: '/article/[id]', params: { id: String(item.id) } }} asChild>
          <Pressable style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}>
            {item.cover_url ? <Image source={{ uri: item.cover_url }} style={styles.cover} contentFit="cover" /> : null}
            <View style={{ padding: 14 }}>
              <Text style={styles.title}>{item.title}</Text>
              {item.summary ? (
                <Text style={styles.summary} numberOfLines={3}>
                  {item.summary}
                </Text>
              ) : null}
              <Text style={styles.meta}>
                {item.profiles?.display_name ? `${item.profiles.display_name} · ` : ''}
                {formatDate(item.created_at)}
              </Text>
            </View>
          </Pressable>
        </Link>
      )}
    />
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 14,
    marginBottom: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  cover: { width: '100%', aspectRatio: 2, backgroundColor: '#ddd' },
  title: { fontSize: 18, fontWeight: '800', color: colors.primary, lineHeight: 28 },
  summary: { marginTop: 6, fontSize: 15, color: colors.text, lineHeight: 24 },
  meta: { marginTop: 10, fontSize: 13, color: colors.muted },
});
