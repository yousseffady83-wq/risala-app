import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';

import { Button, Loading, Message } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { colors } from '@/lib/config';
import { formatDate } from '@/lib/format';
import { isSupabaseConfigured, supabase, type Post } from '@/lib/supabase';

const PAGE = 20;

export default function PostsScreen() {
  const { session, profile } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPage = useCallback(async (from: number) => {
    const { data, error } = await supabase
      .from('posts')
      .select('id, author_id, content, created_at, profiles(display_name)')
      .order('created_at', { ascending: false })
      .range(from, from + PAGE - 1);
    if (error) throw error;
    return (data ?? []) as unknown as Post[];
  }, []);

  const load = useCallback(async () => {
    try {
      const page = await fetchPage(0);
      setPosts(page);
      setHasMore(page.length === PAGE);
      setError(null);
    } catch (e: any) {
      setError(e?.message ?? 'حصل خطأ');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [fetchPage]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  async function loadMore() {
    if (!hasMore || loading) return;
    try {
      const page = await fetchPage(posts.length);
      setPosts((p) => {
        const seen = new Set(p.map((x) => x.id));
        return [...p, ...page.filter((x) => !seen.has(x.id))];
      });
      setHasMore(page.length === PAGE);
    } catch {}
  }

  function remove(post: Post) {
    Alert.alert('حذف المنشور', 'متأكد إنك عايز تحذف المنشور ده؟', [
      { text: 'إلغاء', style: 'cancel' },
      {
        text: 'حذف',
        style: 'destructive',
        onPress: async () => {
          const { error } = await supabase.from('posts').delete().eq('id', post.id);
          if (error) Alert.alert('خطأ', error.message);
          else setPosts((p) => p.filter((x) => x.id !== post.id));
        },
      },
    ]);
  }

  if (!isSupabaseConfigured) return <Message text="لازم تظبط بيانات Supabase الأول." />;
  if (loading) return <Loading />;

  return (
    <View style={{ flex: 1 }}>
      <FlatList
        data={posts}
        keyExtractor={(p) => String(p.id)}
        contentContainerStyle={{ padding: 14, paddingBottom: 90, flexGrow: 1 }}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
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
          !session ? (
            <View style={styles.banner}>
              <Text style={styles.bannerText}>سجّل دخولك علشان تقدر تكتب منشور وتشارك الأقلية المهتمة.</Text>
              <Button title="تسجيل الدخول / حساب جديد" onPress={() => router.push('/auth')} style={{ marginTop: 10 }} />
            </View>
          ) : undefined
        }
        ListEmptyComponent={<Message text={error ? `حصل خطأ: ${error}` : 'مفيش منشورات لسه. كن أول واحد!'} />}
        renderItem={({ item }) => {
          const canDelete = session?.user.id === item.author_id || profile?.is_admin;
          return (
            <View style={styles.card}>
              <View style={styles.header}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{(item.profiles?.display_name ?? '؟').charAt(0)}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>{item.profiles?.display_name ?? 'مستخدم'}</Text>
                  <Text style={styles.date}>{formatDate(item.created_at)}</Text>
                </View>
                {canDelete ? (
                  <Pressable onPress={() => remove(item)} hitSlop={10} accessibilityLabel="حذف">
                    <Ionicons name="trash-outline" size={20} color={colors.muted} />
                  </Pressable>
                ) : null}
              </View>
              <Text style={styles.content} selectable>
                {item.content}
              </Text>
            </View>
          );
        }}
      />
      {session ? (
        <Pressable style={styles.fab} onPress={() => router.push('/post/new')} accessibilityLabel="منشور جديد">
          <Ionicons name="create" size={26} color="#fff" />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  bannerText: { fontSize: 15, color: colors.text, lineHeight: 24 },
  card: {
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#fff', fontSize: 18, fontWeight: '800' },
  name: { fontSize: 15, fontWeight: '700', color: colors.text },
  date: { fontSize: 12, color: colors.muted, marginTop: 2 },
  content: { fontSize: 16, color: colors.text, lineHeight: 26 },
  fab: {
    position: 'absolute',
    bottom: 20,
    end: 20,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
});
