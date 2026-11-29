/**
 * YouTube video links, read the other way from share.ts: given a web address,
 * which video is it (and from what time), so the app can play it itself.
 * Matched by hand because React Native's URL class is incomplete.
 */

export type VideoLink = {
  id: string;
  /** Seconds, when the link names a time (?t=90, ?t=1m30s, ?start=90). */
  start?: number;
};

const YOUTUBE = /^https?:\/\/(?:(?:www|m|music)\.)?(youtu\.be|youtube\.com|youtube-nocookie\.com)\/([^?#]*)(.*)$/i;
const VIDEO_ID = /^[\w-]{11}$/;

/** The value of a query (or #fragment) parameter, from everything after the path. */
const param = (rest: string, name: string) => new RegExp(`[?&#]${name}=([^&#]*)`).exec(rest)?.[1];

/** "90", "90s" or "1h2m3s" as seconds. */
function seconds(t?: string): number | undefined {
  const m = t ? /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/.exec(t) : null;
  if (!m) return undefined;
  return Number(m[1] ?? 0) * 3600 + Number(m[2] ?? 0) * 60 + Number(m[3] ?? 0);
}

/** The video a link points at, or null for anything else (channels, playlists, other sites). */
export function parseVideoLink(url: string): VideoLink | null {
  const m = YOUTUBE.exec(url);
  if (!m) return null;
  const [, host, path, rest] = m;
  const [first, second] = path.split('/');
  let id: string | undefined;
  if (host.toLowerCase() === 'youtu.be') id = first;
  else if (first === 'watch') id = param(rest, 'v');
  else if (['shorts', 'live', 'embed', 'v'].includes(first)) id = second;
  // "embed/videoseries" is a playlist, though it is as long as a video id.
  if (!id || !VIDEO_ID.test(id) || id === 'videoseries') return null;
  return { id, start: seconds(param(rest, 't') ?? param(rest, 'start')) };
}
