import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl } from 'react-native';

import { Loading, Message } from '@/components/ui';
import { VideoCard } from '@/components/VideoCard';
import { colors } from '@/lib/config';
import { getVideos, type Video } from '@/lib/youtube';

export default function VideosScreen() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [next, setNext] = useState<string | undefined>();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      const res = await getVideos();
      setVideos(res.videos);
      setNext(res.nextPageToken);
    } catch (e: any) {
      setError(e?.message ?? 'حصل خطأ');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function loadMore() {
    if (!next || loadingMore) return;
    setLoadingMore(true);
    try {
      const res = await getVideos(next);
      setVideos((v) => {
        const seen = new Set(v.map((x) => x.id));
        return [...v, ...res.videos.filter((x) => !seen.has(x.id))];
      });
      setNext(res.nextPageToken);
    } catch {
      // نسيبها، المستخدم يقدر يسحب لتحت تاني
    } finally {
      setLoadingMore(false);
    }
  }

  if (loading) return <Loading />;
  if (error && videos.length === 0) {
    return <Message text={`مقدرناش نجيب الفيديوهات.\n${error}`} action="حاول تاني" onAction={load} />;
  }

  return (
    <FlatList
      data={videos}
      keyExtractor={(v) => v.id}
      renderItem={({ item }) => <VideoCard video={item} />}
      contentContainerStyle={{ padding: 14 }}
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
      ListFooterComponent={loadingMore ? <ActivityIndicator style={{ margin: 16 }} color={colors.primary} /> : undefined}
      ListEmptyComponent={<Message text="مفيش فيديوهات لسه." />}
    />
  );
}
