import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { APP_NAME, CHANNEL_URL, colors } from '@/lib/config';
import { formatNumber } from '@/lib/format';
import { supabase } from '@/lib/supabase';
import { getChannel, type Channel } from '@/lib/youtube';

export default function ChannelScreen() {
  const { session, profile } = useAuth();
  const [channel, setChannel] = useState<Channel | null>(null);

  useEffect(() => {
    getChannel().then(setChannel).catch(() => {});
  }, []);

  return (
    <ScrollView contentContainerStyle={{ padding: 20, alignItems: 'stretch' }}>
      <View style={styles.hero}>
        {channel?.thumbnail ? (
          <Image source={{ uri: channel.thumbnail }} style={styles.avatar} contentFit="cover" />
        ) : (
          <View style={[styles.avatar, { alignItems: 'center', justifyContent: 'center' }]}>
            <Ionicons name="logo-youtube" size={48} color={colors.accent} />
          </View>
        )}
        <Text style={styles.name}>{channel?.title ?? APP_NAME}</Text>
        {channel ? (
          <Text style={styles.stats}>
            {channel.subscriberCount ? `${formatNumber(channel.subscriberCount)} مشترك · ` : ''}
            {formatNumber(channel.videoCount)} فيديو
          </Text>
        ) : null}
      </View>

      <Button title="افتح القناة على يوتيوب" onPress={() => Linking.openURL(CHANNEL_URL)} style={{ marginTop: 18 }} />
      <Button
        title="اشترك في القناة"
        variant="outline"
        onPress={() => Linking.openURL(`${CHANNEL_URL}?sub_confirmation=1`)}
        style={{ marginTop: 10 }}
      />

      {channel?.description ? (
        <View style={styles.box}>
          <Text style={styles.boxTitle}>عن القناة</Text>
          <Text style={styles.desc} selectable>
            {channel.description}
          </Text>
        </View>
      ) : null}

      <View style={styles.box}>
        <Text style={styles.boxTitle}>حسابي</Text>
        {session ? (
          <>
            <Text style={styles.desc}>
              {profile?.display_name ?? session.user.email}
              {profile?.is_admin ? ' (مشرف)' : ''}
            </Text>
            <Button title="تسجيل الخروج" variant="outline" onPress={() => supabase.auth.signOut()} style={{ marginTop: 12 }} />
          </>
        ) : (
          <Button title="تسجيل الدخول / حساب جديد" onPress={() => router.push('/auth')} style={{ marginTop: 6 }} />
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', backgroundColor: colors.primary, borderRadius: 18, padding: 24 },
  avatar: { width: 110, height: 110, borderRadius: 55, borderWidth: 3, borderColor: colors.accent, backgroundColor: '#123' },
  name: { marginTop: 14, fontSize: 22, fontWeight: '800', color: '#fff', textAlign: 'center' },
  stats: { marginTop: 6, fontSize: 14, color: '#E8DDB5' },
  box: {
    marginTop: 18,
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  boxTitle: { fontSize: 16, fontWeight: '800', color: colors.primary, marginBottom: 8 },
  desc: { fontSize: 15, color: colors.text, lineHeight: 25 },
});
