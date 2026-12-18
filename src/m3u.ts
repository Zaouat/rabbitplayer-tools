/**
 * The M3U checker's analysis, run in the visitor's browser (the RabbitPlayer website sends this function's source to the page)
 * and in the tests. It must stay self-contained plain JavaScript once types are stripped: no imports, no helpers
 * outside the function. It reports counts and problems only, never stream addresses.
 */
export interface M3uReport {
  header: boolean;
  /** An HLS media or master playlist: one stream, not a channel list. */
  hls: boolean;
  /** Looks like a web page or an error message instead of a playlist. */
  notPlaylist: boolean;
  entries: number;
  live: number;
  movies: number;
  series: number;
  groups: number;
  topGroups: [string, number][];
  /** TV guide (XMLTV) address from the #EXTM3U line, or ''. */
  epg: string;
  withId: number;
  withLogo: number;
  /** #EXTINF lines with no address after them. */
  noUrl: number;
  /** Addresses with no #EXTINF line before them. */
  bare: number;
  duplicates: number;
  /** Addresses that are not http(s), rtmp, rtsp, udp, rtp or mms. */
  odd: number;
}

export function analyzeM3u(text: string): M3uReport {
  const lines = text.replace(/^﻿/, '').split(/\r?\n/);
  let first = '';
  for (const l of lines) {
    if (l.trim()) {
      first = l.trim();
      break;
    }
  }
  const head = text.slice(0, 4000);
  const header = /^#EXTM3U/i.test(first);
  const hls = /#EXT-X-(TARGETDURATION|STREAM-INF|MEDIA-SEQUENCE|PLAYLIST-TYPE)/i.test(head);
  const notPlaylist = !header && !/#EXTINF/i.test(head) && !/^[a-z][a-z0-9+.-]*:\/\//i.test(first);
  const em = header ? first.match(/(?:url-tvg|x-tvg-url|tvg-url)\s*=\s*"([^"]*)"/i) : null;
  const epg = em ? em[1].split(',')[0].trim() : '';
  const groups = new Map<string, number>();
  const seen = new Set<string>();
  let entries = 0, live = 0, movies = 0, series = 0, withId = 0, withLogo = 0, noUrl = 0, bare = 0, duplicates = 0, odd = 0;
  let info: string | null = null;
  for (const raw of lines) {
    const l = raw.trim();
    if (!l) continue;
    if (/^#EXTINF/i.test(l)) {
      if (info !== null) noUrl++;
      info = l;
      continue;
    }
    if (l.charAt(0) === '#') continue;
    if (info === null) bare++;
    const meta = info || '';
    info = null;
    entries++;
    if (!/^(https?|rtmps?|rtsp|udp|rtp|mms):\/\//i.test(l)) odd++;
    if (seen.has(l)) duplicates++;
    else seen.add(l);
    const gm = meta.match(/group-title\s*=\s*"([^"]*)"/i);
    const group = (gm ? gm[1].trim() : '') || 'No group';
    groups.set(group, (groups.get(group) || 0) + 1);
    if (/tvg-id\s*=\s*"[^"\s]+/i.test(meta)) withId++;
    if (/tvg-logo\s*=\s*"[^"\s]+/i.test(meta)) withLogo++;
    const path = l.toLowerCase().split('?')[0];
    if (/\/series\//.test(path) || /\b(series|séries|serien|serie|tv shows?)\b/i.test(group)) series++;
    else if (/\/movies?\//.test(path) || /\.(mp4|mkv|avi|mov|wmv|m4v|webm)$/.test(path) || /\b(vod|movies?|films?|cinema|cine|peliculas?|filmes?)\b/i.test(group)) movies++;
    else live++;
  }
  if (info !== null) noUrl++;
  const topGroups = [...groups.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12);
  return { header, hls, notPlaylist, entries, live, movies, series, groups: groups.size, topGroups, epg, withId, withLogo, noUrl, bare, duplicates, odd };
}
