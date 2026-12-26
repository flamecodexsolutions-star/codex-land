// The Broadcasting Center on houseofflamesx.com. It serves its own files, and adds the front door to the lobby's hq3d.js as it passes through.
// To undo: delete the routes that point to hof-broadcast. Nothing in hof-front is changed.
import { MEDIA, PATCH, BASE } from './data.js';
const JS = { 'content-type': 'text/javascript; charset=utf-8', 'cache-control': 'no-cache', 'x-content-type-options': 'nosniff' };
const front = (env, req) => env.FRONT.fetch(req);
const patch = s => { const n = []; for (const [a, b] of PATCH) { const c = s.split(a).length - 1; n.push(c); if (c === 1) s = s.replace(a, () => b); } return { s, n }; };
const sha = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', typeof s === 'string' ? new TextEncoder().encode(s) : s))].map(x => x.toString(16).padStart(2, '0')).join('');
const DOOR = '\n;document.write(\'<script src="air_hook.js"><\\/script>\');\n';
const chunk = async (env, url, m, i) => { const r = await env.ASSETS.fetch(new Request(new URL(`/m/${m.k}.${i}`, url))); if (!r.ok) throw Error('missing part'); return new Uint8Array(await r.arrayBuffer()); };
async function media(req, env, url, m) {
  const H = { 'content-type': m.t, 'accept-ranges': 'bytes', 'cache-control': 'public, max-age=86400', etag: `"${m.k}"`, 'x-content-type-options': 'nosniff' };
  const q = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range') || '');
  let a = 0, b = m.n - 1, part = false;
  if (q && (q[1] || q[2])) { part = true; if (q[1]) { a = +q[1]; if (q[2]) b = Math.min(b, +q[2]); } else a = Math.max(0, m.n - +q[2]); if (a > b || a >= m.n) return new Response(null, { status: 416, headers: { ...H, 'content-range': `bytes */${m.n}` } }); b = Math.min(b, (Math.floor(a / m.c) + 6) * m.c - 1); }
  const head = { ...H, 'content-length': String(b - a + 1) }; if (part) head['content-range'] = `bytes ${a}-${b}/${m.n}`;
  const st = part ? 206 : 200; if (req.method === 'HEAD') return new Response(null, { status: st, headers: head });
  let i = Math.floor(a / m.c); const last = Math.floor(b / m.c);
  const body = new ReadableStream({ async pull(c) { try { if (i > last) return c.close(); const d = await chunk(env, url, m, i), o = i * m.c; c.enqueue(d.subarray(Math.max(0, a - o), Math.min(d.length, b - o + 1))); if (++i > last) c.close(); } catch (e) { c.error(e); } } });
  return new Response(body, { status: st, headers: head });
}
export default { async fetch(req, env) {
  const url = new URL(req.url), p = url.pathname;
  if (req.method !== 'GET' && req.method !== 'HEAD') return front(env, req);
  try {
    if (p === '/hq3d.js') { const r = await front(env, new Request(new URL('/hq3d.js', url))); if (!r.ok) return r; const t = await r.text(), x = patch(t); return new Response(req.method === 'HEAD' ? null : x.s + (t.includes('AIRTV') ? '' : DOOR), { headers: JS }); }
    if (p === '/folk3d.js') { const r = await front(env, new Request(new URL('/folk3d.js', url))); if (!r.ok) return r; const t = await r.text(); if (await sha(t) !== BASE) return new Response(t, { headers: JS }); const m = await env.ASSETS.fetch(new Request(new URL('/folk3d.js', url))); return m.ok ? new Response(m.body, { headers: JS }) : new Response(t, { headers: JS }); }
    if (p === '/broadcast-check') { const g = async f => (await (await front(env, new Request(new URL(f, url)))).text()), h = patch(await g('/hq3d.js')), f = await sha(await g('/folk3d.js')), out = {}; for (const k in MEDIA) { const m = MEDIA[k]; out[k] = (await chunk(env, url, m, Math.floor((m.n - 1) / m.c))).length === m.n - Math.floor((m.n - 1) / m.c) * m.c; } return Response.json({ lobby: h.n, people: f === BASE, media: out }, { headers: { 'cache-control': 'no-store' } }); }
    if (MEDIA[p]) return await media(req, env, url, MEDIA[p]);
    const r = await env.ASSETS.fetch(new Request(new URL(p, url), { method: req.method })); if (!r.ok) return front(env, req);
    const h = new Headers(r.headers); if (/\.(js|css)$/.test(p)) h.set('cache-control', 'no-cache'); else h.set('cache-control', 'public, max-age=3600'); return new Response(r.body, { status: r.status, headers: h });
  } catch (e) { return front(env, req); }
} };
