import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router/tabs';

import { APP_NAME, colors } from '@/lib/config';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: '700' },
        headerTitleAlign: 'center',
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
        sceneStyle: { backgroundColor: colors.background },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'الفيديوهات',
          headerTitle: APP_NAME,
          tabBarIcon: ({ color, size }) => <Ionicons name="play-circle" color={color as string} size={size} />,
        }}
      />
      <Tabs.Screen
        name="articles"
        options={{
          title: 'المقالات',
          tabBarIcon: ({ color, size }) => <Ionicons name="document-text" color={color as string} size={size} />,
        }}
      />
      <Tabs.Screen
        name="posts"
        options={{
          title: 'المنشورات',
          tabBarIcon: ({ color, size }) => <Ionicons name="chatbubbles" color={color as string} size={size} />,
        }}
      />
      <Tabs.Screen
        name="channel"
        options={{
          title: 'القناة',
          tabBarIcon: ({ color, size }) => <Ionicons name="logo-youtube" color={color as string} size={size} />,
        }}
      />
    </Tabs>
  );
}
