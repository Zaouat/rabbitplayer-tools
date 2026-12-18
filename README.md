# RabbitPlayer tools: M3U checker and Xtream ⇄ M3U link builder

Two small, dependency-free TypeScript functions behind the free web tools on
[rabbitplayer.online](https://rabbitplayer.online/tools):

- **[IPTV playlist checker](https://rabbitplayer.online/tools/m3u-checker)** (`src/m3u.ts`): reads an M3U or M3U8
  playlist and reports how many live channels, movies and series it has, its groups, whether it has a TV guide (EPG /
  XMLTV) address, and what is broken: a missing `#EXTM3U` header, entries without an address, duplicates, odd links,
  missing `tvg-id` or logos. It also tells a single HLS stream apart from a channel list, and a web page or error
  message apart from a playlist.
- **[Xtream Codes to M3U converter](https://rabbitplayer.online/tools/xtream-to-m3u)** (`src/xtream.ts`): builds the
  M3U link (`get.php`, `m3u` or `m3u_plus`, TS or HLS), the TV guide link (`xmltv.php`) and the account check link
  (`player_api.php`) from a server, username and password, or splits an M3U link back into those three.

Both run in the browser on the website. Neither function makes a network request.

**No content is included.** This project contains no playlists, channels, Xtream codes or logins, and does not
provide any. Use the details your own provider gave you.

## Use

```ts
import { analyzeM3u } from './src/m3u.ts';
import { buildXtream, parseXtream } from './src/xtream.ts';

const report = analyzeM3u(playlistText);
// { header, hls, notPlaylist, entries, live, movies, series, groups, topGroups, epg, withId, withLogo, noUrl, bare, duplicates, odd }

const links = buildXtream('example.com:8080', 'user', 'pass', true, false);
// { server, m3u, epg, api }

const login = parseXtream('http://example.com:8080/get.php?username=user&password=pass&type=m3u_plus');
// { server, username, password }
```

Each function is self-contained plain JavaScript once its types are removed, so it can be inlined into a page.

## Tests

Node.js 22.6 or newer (runs TypeScript directly):

```bash
npm test
```

## About RabbitPlayer

[RabbitPlayer](https://rabbitplayer.online) is an Android player for your own M3U playlists and Xtream Codes logins,
with a TV guide, movies and series. It does not provide any channels or content.

Guides: [What is an M3U playlist?](https://rabbitplayer.online/blog/what-is-an-m3u-playlist) ·
[What are Xtream Codes?](https://rabbitplayer.online/blog/what-is-xtream-codes) ·
[What is EPG?](https://rabbitplayer.online/blog/what-is-epg-tv-guide)

## License

MIT
