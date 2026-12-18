import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildXtream, parseXtream } from '../src/xtream.ts';

test('builds the M3U, TV guide and account links', () => {
  const r = buildXtream(' example.com:8080/ ', 'me', 'p@ss word', true, false)!;
  assert.equal(r.server, 'http://example.com:8080');
  assert.equal(r.m3u, 'http://example.com:8080/get.php?username=me&password=p%40ss%20word&type=m3u_plus&output=ts');
  assert.equal(r.epg, 'http://example.com:8080/xmltv.php?username=me&password=p%40ss%20word');
  assert.equal(r.api, 'http://example.com:8080/player_api.php?username=me&password=p%40ss%20word');
  assert.match(buildXtream('https://tv.example', 'a', 'b', false, true)!.m3u, /^https:\/\/tv\.example\/get\.php\?username=a&password=b&type=m3u&output=m3u8$/);
});

test('cleans pasted server addresses', () => {
  assert.equal(buildXtream('http://x.example:80/get.php?username=a&password=b', 'a', 'b', true, false)!.server, 'http://x.example');
  assert.equal(buildXtream('http://x.example:2095/player_api.php', 'a', 'b', true, false)!.server, 'http://x.example:2095');
  assert.equal(buildXtream('http://x.example/c/', 'a', 'b', true, false)!.server, 'http://x.example');
  assert.equal(buildXtream('http://x.example/sub/', 'a', 'b', true, false)!.server, 'http://x.example/sub');
  assert.equal(buildXtream('', 'a', 'b', true, false), null);
  assert.equal(buildXtream('ftp://x.example', 'a', 'b', true, false), null);
});

test('splits an M3U link back into a login', () => {
  assert.deepEqual(parseXtream('http://x.example:8080/get.php?username=me&password=p%40ss&type=m3u_plus&output=ts'), { server: 'http://x.example:8080', username: 'me', password: 'p@ss' });
  assert.deepEqual(parseXtream('x.example/get.php?username=a&password=b'), { server: 'http://x.example', username: 'a', password: 'b' });
  assert.equal(parseXtream('http://x.example/list.m3u'), null);
});
