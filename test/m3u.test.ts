import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyzeM3u } from '../src/m3u.ts';

const LIST = `#EXTM3U url-tvg="https://guide.example/epg.xml.gz,https://other.example/b.xml"
#EXTINF:-1 tvg-id="one.ex" tvg-logo="https://img.example/1.png" group-title="News",Channel One
https://stream.example/live/u/p/1.ts
#EXTINF:-1 tvg-id="" group-title="News",Channel Two
https://stream.example/live/u/p/2.ts
#EXTINF:-1 group-title="Movies",A film
https://stream.example/movie/u/p/10.mkv
#EXTINF:-1 group-title="Kids",A show S01E01
https://stream.example/series/u/p/20.mp4
#EXTINF:-1 group-title="News",Channel One again
https://stream.example/live/u/p/1.ts
#EXTINF:-1,No address
http://bare.example/no-info.m3u8
`;

test('counts entries, kinds, groups and the TV guide', () => {
  const r = analyzeM3u(LIST);
  assert.equal(r.header, true);
  assert.equal(r.hls, false);
  assert.equal(r.notPlaylist, false);
  assert.equal(r.entries, 6);
  assert.equal(r.movies, 1);
  assert.equal(r.series, 1);
  assert.equal(r.live, 4);
  assert.equal(r.epg, 'https://guide.example/epg.xml.gz');
  assert.equal(r.withId, 1);
  assert.equal(r.withLogo, 1);
  assert.equal(r.duplicates, 1);
  assert.equal(r.noUrl, 0);
  assert.deepEqual(r.topGroups[0], ['News', 3]);
  assert.equal(r.groups, 4);
});

test('spots missing addresses, bare lines and odd links', () => {
  const r = analyzeM3u('#EXTINF:-1,A\n#EXTINF:-1,B\nhttp://x.example/b\nfoo/bar\n#EXTINF:-1,C\n');
  assert.equal(r.header, false);
  assert.equal(r.noUrl, 2);
  assert.equal(r.bare, 1);
  assert.equal(r.odd, 1);
});

test('recognises a single HLS stream and a web page', () => {
  assert.equal(analyzeM3u('#EXTM3U\n#EXT-X-TARGETDURATION:6\n#EXTINF:6.0,\nseg1.ts\n').hls, true);
  assert.equal(analyzeM3u('<!doctype html><html><body>Error</body></html>').notPlaylist, true);
  assert.equal(analyzeM3u('﻿#EXTM3U\n').header, true);
});
