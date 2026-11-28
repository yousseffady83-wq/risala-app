import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

import { SUPABASE_ANON_KEY, SUPABASE_URL } from './config';

export const isSupabaseConfigured =
  SUPABASE_URL.startsWith('https://') && !SUPABASE_URL.includes('YOUR-PROJECT');

export const supabase = createClient(
  isSupabaseConfigured ? SUPABASE_URL : 'https://placeholder.supabase.co',
  isSupabaseConfigured ? SUPABASE_ANON_KEY : 'placeholder',
  {
    auth: {
      storage: Platform.OS === 'web' && typeof window === 'undefined' ? undefined : AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  },
);

// تجديد الجلسة تلقائياً فقط والتطبيق مفتوح قدام المستخدم
AppState.addEventListener('change', (state) => {
  if (state === 'active') {
    supabase.auth.startAutoRefresh();
  } else {
    supabase.auth.stopAutoRefresh();
  }
});

export type Profile = {
  id: string;
  display_name: string | null;
  is_admin: boolean;
};

export type Post = {
  id: number;
  author_id: string;
  content: string;
  created_at: string;
  profiles: { display_name: string | null } | null;
};

export type Article = {
  id: number;
  title: string;
  summary: string | null;
  body: string;
  cover_url: string | null;
  created_at: string;
  profiles: { display_name: string | null } | null;
};
