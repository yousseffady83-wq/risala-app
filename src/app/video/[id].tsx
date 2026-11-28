import { Image } from 'expo-image';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';

import { Button } from '@/components/ui';
import { colors } from '@/lib/config';
import { formatDate } from '@/lib/format';
import { getVideo, type Video } from '@/lib/youtube';

// YouTube بيطلب Referer صحيح علشان الـ embed يشتغل جوه WebView
const ORIGIN = 'https://com.youssefabouelela.risala';

function playerHtml(id: string) {
  return `<!DOCTYPE html><html><head>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
<style>html,body{margin:0;padding:0;background:#000;height:100%;overflow:hidden}
iframe{position:absolute;top:0;left:0;width:100%;height:100%;border:0}</style></head>
<body><iframe src="https://www.youtube.com/embed/${id}?playsinline=1&rel=0&modestbranding=1&origin=${encodeURIComponent(ORIGIN)}"
allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></body></html>`;
}

export default function VideoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [video, setVideo] = useState<Video | null>(null);

  useEffect(() => {
    if (id) getVideo(id).then(setVideo).catch(() => {});
  }, [id]);

  const youtubeUrl = `https://www.youtube.com/watch?v=${id}`;

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
      <Stack.Screen options={{ title: video?.title ?? 'فيديو' }} />
      <View style={styles.player}>
        <WebView
          source={{ html: playerHtml(id), baseUrl: ORIGIN }}
          allowsFullscreenVideo
          allowsInlineMediaPlayback
          mediaPlaybackRequiresUserAction={false}
          javaScriptEnabled
          style={{ backgroundColor: '#000' }}
          onShouldStartLoadWithRequest={(req) => {
            // أي رابط خارج المشغل يفتح برا التطبيق
            if (req.url.startsWith('https://www.youtube.com/embed') || req.url.startsWith(ORIGIN) || req.url === 'about:blank') {
              return true;
            }
            if (req.isTopFrame === false) return true;
            Linking.openURL(req.url);
            return false;
          }}
        />
      </View>
      <View style={styles.body}>
        {video ? (
          <>
            <View style={styles.row}>
              <Image source={{ uri: video.thumbnail }} style={styles.thumb} contentFit="cover" />
              <View style={{ flex: 1 }}>
                <Text style={styles.title}>{video.title}</Text>
                <Text style={styles.date}>{formatDate(video.publishedAt)}</Text>
              </View>
            </View>
            {video.description ? (
              <Text style={styles.desc} selectable>
                {video.description}
              </Text>
            ) : null}
          </>
        ) : null}
        <Button title="فتح على يوتيوب" variant="outline" onPress={() => Linking.openURL(youtubeUrl)} style={{ marginTop: 20 }} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  player: { width: '100%', aspectRatio: 16 / 9, backgroundColor: '#000' },
  body: { padding: 16 },
  row: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  thumb: { width: 96, height: 54, borderRadius: 8, backgroundColor: '#ddd' },
  title: { fontSize: 17, fontWeight: '700', color: colors.text, lineHeight: 26 },
  date: { fontSize: 13, color: colors.muted, marginTop: 4 },
  desc: { marginTop: 16, fontSize: 15, color: colors.text, lineHeight: 26 },
});
