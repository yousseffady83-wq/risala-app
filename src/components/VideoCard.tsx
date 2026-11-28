import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/lib/config';
import { formatDate } from '@/lib/format';
import type { Video } from '@/lib/youtube';

export function VideoCard({ video }: { video: Video }) {
  return (
    <Link href={{ pathname: '/video/[id]', params: { id: video.id } }} asChild>
      <Pressable style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}>
        <Image
          source={{ uri: video.thumbnail }}
          style={styles.thumb}
          contentFit="cover"
          transition={200}
          accessibilityLabel={video.title}
        />
        <View style={styles.body}>
          <Text style={styles.title} numberOfLines={2}>
            {video.title}
          </Text>
          <Text style={styles.date}>{formatDate(video.publishedAt)}</Text>
        </View>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  thumb: { width: '100%', aspectRatio: 16 / 9, backgroundColor: '#ddd' },
  body: { padding: 12 },
  title: { fontSize: 16, fontWeight: '700', color: colors.text, lineHeight: 24 },
  date: { marginTop: 6, fontSize: 13, color: colors.muted },
});
