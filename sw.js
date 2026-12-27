/* Cozy: serves saved games with no internet. The hub fills "cozy-files"; this only reads it. Produced by Jack Orville Rose Jr */
const HUB = 'cozy-hub', FILES = 'cozy-files', ROOT = new URL('./', location.href).href;
const SHELL = ['', 'index.html', 'hub/style.css', 'hub/app.js', 'hub/games.json', 'hub/app.webmanifest', 'hub/art/valley.jpg', 'hub/art/table.webp', 'hub/art/linen.webp', 'hub/art/icon-192.png', 'hub/art/icon-512.png', 'hub/fonts/gluten-800.woff2', 'hub/fonts/nunito-700.woff2', 'hub/fonts/nunito-800.woff2'];
addEventListener('install', e => e.waitUntil((async () => { const c = await caches.open(HUB); await c.addAll(SHELL.map(p => new Request(ROOT + p, { cache: 'reload' }))); skipWaiting(); try { const g = await (await c.match(ROOT + 'hub/games.json')).json(); await Promise.all(g.flatMap(x => [c.add(ROOT + 'hub/covers/' + x.id + '.webp'), c.add(ROOT + 'hub/files/' + x.id + '.json')].map(p => p.catch(() => { })))); } catch (x) { } })()));
addEventListener('activate', e => e.waitUntil(clients.claim()));
// music and video ask for a slice of a file, so a saved file has to answer with that slice
async function part(req, res) {
  const h = req.headers.get('range'); if (!h || !res) return res; const m = /bytes=(\d*)-(\d*)/.exec(h); if (!m) return res;
  const b = await res.blob(), n = b.size; let s = m[1] ? +m[1] : n - +m[2], t = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1; s = Math.max(0, s); if (s >= n) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + n } });
  return new Response(b.slice(s, t + 1), { status: 206, headers: { 'Content-Type': res.headers.get('Content-Type') || '', 'Content-Range': `bytes ${s}-${t}/${n}`, 'Content-Length': t - s + 1, 'Accept-Ranges': 'bytes' } });
}
addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || !u.href.startsWith(ROOT)) return; u.search = u.hash = ''; let key = u.href; if (key.endsWith('/') && key !== ROOT) key += 'index.html';
  e.respondWith((async () => {
    if (key.startsWith(ROOT + 'games/')) { const hit = await (await caches.open(FILES)).match(key); if (hit) return part(r, hit); try { return await fetch(r); } catch (x) { if (r.mode === 'navigate') return new Response('<!doctype html><meta name=viewport content="width=device-width"><title>Not saved yet</title><body style="font:700 20px/1.5 Nunito,sans-serif;background:#fff3dc;color:#33283f;padding:12vh 8vw"><h1>This game is not saved on this device</h1><p>Connect to the internet, open it in Cozy and choose “Save for offline”.</p><p><a href="' + ROOT + '">Back to Cozy</a></p>', { status: 503, headers: { 'Content-Type': 'text/html;charset=utf-8' } }); throw x; } }
    const c = await caches.open(HUB); try { const n = await fetch(r); if (n.ok && n.status === 200) c.put(key, n.clone()); return n; } catch (x) { const hit = await c.match(key); if (hit) return hit; throw x; }
  })());
});
