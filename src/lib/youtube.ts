import { CHANNEL_HANDLE, YT_API_KEY } from './config';

const API = 'https://www.googleapis.com/youtube/v3';

export type Video = {
  id: string;
  title: string;
  description: string;
  publishedAt: string;
  thumbnail: string;
};

type Thumbs = Record<string, { url: string } | undefined>;

function bestThumb(t: Thumbs | undefined, id: string): string {
  return (
    t?.maxres?.url ??
    t?.standard?.url ??
    t?.high?.url ??
    t?.medium?.url ??
    t?.default?.url ??
    `https://i.ytimg.com/vi/${id}/hqdefault.jpg`
  );
}

async function get<T>(path: string, params: Record<string, string>): Promise<T> {
  if (!YT_API_KEY || YT_API_KEY.startsWith('YOUR-')) {
    throw new Error('مفتاح YouTube API مش متظبط (EXPO_PUBLIC_YT_API_KEY).');
  }
  const qs = new URLSearchParams({ ...params, key: YT_API_KEY }).toString();
  const res = await fetch(`${API}/${path}?${qs}`);
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json?.error?.message ?? `YouTube API error ${res.status}`);
  }
  return json as T;
}

let uploadsPlaylistId: string | null = null;

export type Channel = {
  title: string;
  description: string;
  thumbnail: string;
  subscriberCount?: string;
  videoCount?: string;
  uploadsPlaylistId: string;
};

let channelCache: Channel | null = null;

export async function getChannel(): Promise<Channel> {
  if (channelCache) return channelCache;
  const data = await get<{ items?: any[] }>('channels', {
    part: 'snippet,contentDetails,statistics',
    forHandle: CHANNEL_HANDLE,
  });
  const ch = data.items?.[0];
  if (!ch) throw new Error('القناة مش موجودة.');
  channelCache = {
    title: ch.snippet.title,
    description: ch.snippet.description,
    thumbnail: ch.snippet.thumbnails?.high?.url ?? ch.snippet.thumbnails?.default?.url,
    subscriberCount: ch.statistics?.hiddenSubscriberCount ? undefined : ch.statistics?.subscriberCount,
    videoCount: ch.statistics?.videoCount,
    uploadsPlaylistId: ch.contentDetails.relatedPlaylists.uploads,
  };
  uploadsPlaylistId = channelCache.uploadsPlaylistId;
  return channelCache;
}

/** بيجيب فيديوهات القناة بالترتيب من الأحدث، صفحة صفحة */
export async function getVideos(pageToken?: string): Promise<{ videos: Video[]; nextPageToken?: string }> {
  if (!uploadsPlaylistId) await getChannel();
  const data = await get<{ items?: any[]; nextPageToken?: string }>('playlistItems', {
    part: 'snippet,contentDetails',
    playlistId: uploadsPlaylistId!,
    maxResults: '20',
    ...(pageToken ? { pageToken } : {}),
  });
  const videos: Video[] = (data.items ?? [])
    .filter((it) => it.snippet?.title !== 'Private video' && it.snippet?.title !== 'Deleted video')
    .map((it) => {
      const id: string = it.contentDetails?.videoId ?? it.snippet?.resourceId?.videoId;
      return {
        id,
        title: it.snippet.title,
        description: it.snippet.description ?? '',
        publishedAt: it.contentDetails?.videoPublishedAt ?? it.snippet.publishedAt,
        thumbnail: bestThumb(it.snippet.thumbnails, id),
      };
    });
  return { videos, nextPageToken: data.nextPageToken };
}

export async function getVideo(id: string): Promise<Video | null> {
  const data = await get<{ items?: any[] }>('videos', { part: 'snippet', id });
  const v = data.items?.[0];
  if (!v) return null;
  return {
    id,
    title: v.snippet.title,
    description: v.snippet.description ?? '',
    publishedAt: v.snippet.publishedAt,
    thumbnail: bestThumb(v.snippet.thumbnails, id),
  };
}
