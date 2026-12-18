/**
 * The Xtream ⇄ M3U link builder's logic, run in the visitor's browser (the RabbitPlayer website sends these functions' source to the
 * page) and in the tests. Each function must stay self-contained plain JavaScript once types are stripped.
 * Nothing here talks to a server: the links are only built from text.
 */
export interface XtreamLinks {
  /** Server as the app should get it: scheme, host and port, no path. */
  server: string;
  m3u: string;
  epg: string;
  /** player_api.php: shows whether the login works, the status and the end date. */
  api: string;
}

/** Builds the M3U, TV guide and account-check links from an Xtream Codes login. Null when the server is not usable. */
export function buildXtream(serverIn: string, username: string, password: string, plus: boolean, hls: boolean): XtreamLinks | null {
  let s = serverIn.trim();
  if (!s) return null;
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(s)) s = 'http://' + s;
  let u: URL;
  try {
    u = new URL(s);
  } catch {
    return null;
  }
  if ((u.protocol !== 'http:' && u.protocol !== 'https:') || !u.hostname) return null;
  // Keep a path prefix some servers use (http://host:port/sub), but drop the Xtream file names people paste by mistake.
  let path = u.pathname.replace(/\/(get|player_api|xmltv|panel_api)\.php.*$/i, '').replace(/\/+$/, '');
  if (path === '/c' || path.endsWith('/c')) path = path.slice(0, -2);
  const server = u.protocol + '//' + u.host + path;
  const q = 'username=' + encodeURIComponent(username.trim()) + '&password=' + encodeURIComponent(password.trim());
  return {
    server,
    m3u: server + '/get.php?' + q + '&type=' + (plus ? 'm3u_plus' : 'm3u') + '&output=' + (hls ? 'm3u8' : 'ts'),
    epg: server + '/xmltv.php?' + q,
    api: server + '/player_api.php?' + q,
  };
}

/** Splits an Xtream M3U link (get.php?username=…&password=…) back into server, username and password. */
export function parseXtream(link: string): { server: string; username: string; password: string } | null {
  let s = link.trim();
  if (!s) return null;
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(s)) s = 'http://' + s;
  let u: URL;
  try {
    u = new URL(s);
  } catch {
    return null;
  }
  const username = u.searchParams.get('username');
  const password = u.searchParams.get('password');
  if (!username || password == null) return null;
  const path = u.pathname.replace(/\/[^/]*\.php$/i, '').replace(/\/+$/, '');
  return { server: u.protocol + '//' + u.host + path, username, password };
}
