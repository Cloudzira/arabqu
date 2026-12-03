/* ============================================================================
   ArabQu - perantara (proxy) ke API Quran Foundation.   File: functions/api/quran.js
   Untuk CLOUDFLARE PAGES. Cukup taruh file ini di repo pada folder  functions/api/  (alamatnya otomatis /api/quran).

   Kenapa perlu? API Quran Foundation memakai kunci rahasia (client secret). Kunci itu TIDAK BOLEH
   ada di index.html. Aplikasi memanggil /api/quran milik kamu sendiri, dan file ini yang memanggil
   Quran Foundation membawa kunci rahasianya.

   Pengaturan (Cloudflare > Workers & Pages > proyek ArabQu > Settings > Variables and Secrets):
     QF_CLIENT_ID      wajib    - Client ID dari Developer Console Quran Foundation  (jenis: Secret)
     QF_CLIENT_SECRET  wajib    - Client Secret                                       (jenis: Secret)
     QF_ENV            opsional - "prelive" (uji coba, hanya surah 1-2) atau "production". Bawaan: prelive
     QF_SCOPE          opsional - bawaan "content.quran.read"
   ============================================================================ */
const AUTH = { prelive: 'https://prelive-oauth2.quran.foundation', production: 'https://oauth2.quran.foundation' };
const BASE = { prelive: 'https://apis-prelive.quran.foundation', production: 'https://apis.quran.foundation' };
const UA = 'ArabQu/1.0 (+https://kurniapedia.my.id)';
let TOKEN = null, TOKEN_EXP = 0;

async function getToken(env, mode, force) {
  if (!force && TOKEN && Date.now() < TOKEN_EXP - 60000) return TOKEN;
  const r = await fetch(AUTH[mode] + '/oauth2/token', {
    method: 'POST',
    headers: { Authorization: 'Basic ' + btoa(env.QF_CLIENT_ID + ':' + env.QF_CLIENT_SECRET), 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': UA },
    body: new URLSearchParams({ grant_type: 'client_credentials', scope: env.QF_SCOPE || 'content.quran.read' })
  });
  if (!r.ok) throw new Error('token_' + r.status);
  const j = await r.json();
  TOKEN = j.access_token; TOKEN_EXP = Date.now() + (j.expires_in || 3600) * 1000;
  return TOKEN;
}

/* Hanya permintaan yang memang dipakai ArabQu yang diteruskan (bukan proxy terbuka). */
function buildUpstream(sp) {
  const m = /^verses\/by_chapter\/(\d{1,3})$/.exec(sp.get('path') || '');
  if (!m || +m[1] < 1 || +m[1] > 114) return null;
  const page = Math.max(1, Math.min(300, parseInt(sp.get('page'), 10) || 1));
  const per = Math.max(1, Math.min(50, parseInt(sp.get('per_page'), 10) || 50));
  const fields = (sp.get('word_fields') || 'text_uthmani,code_v2,v2_page,page_number').split(',')
    .filter(f => ['text_uthmani', 'code_v2', 'v2_page', 'page_number'].includes(f)).join(',');
  const p = new URLSearchParams({ language: 'id', words: 'true', word_fields: fields, per_page: String(per), page: String(page) });
  return '/content/api/v4/verses/by_chapter/' + m[1] + '?' + p.toString();
}

const json = (o, s) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json; charset=utf-8', 'X-Content-Type-Options': 'nosniff' } });

export async function onRequestGet({ request, env }) {
  if (!env.QF_CLIENT_ID || !env.QF_CLIENT_SECRET) return json({ error: 'not_configured' }, 503);
  const url = new URL(request.url);
  let sameSite = request.headers.get('sec-fetch-site') === 'same-origin';
  try { const ref = request.headers.get('referer'); if (!sameSite && ref) sameSite = new URL(ref).host === url.host; } catch (e) {}
  if (!sameSite) return json({ error: 'forbidden' }, 403);

  const path = buildUpstream(url.searchParams);
  if (!path) return json({ error: 'bad_request' }, 400);
  const mode = env.QF_ENV === 'production' ? 'production' : 'prelive';

  const cache = caches.default, key = new Request(url.toString(), { method: 'GET' });
  const hit = await cache.match(key);
  if (hit) return hit;

  try {
    let up;
    for (let i = 0; i < 2; i++) {   // percobaan ke-2 hanya jika token ditolak (401)
      const token = await getToken(env, mode, i === 1);
      up = await fetch(BASE[mode] + path, { headers: { 'x-auth-token': token, 'x-client-id': env.QF_CLIENT_ID, 'User-Agent': UA } });
      if (up.status !== 401) break;
    }
    const body = await up.text();
    const res = new Response(body, { status: up.status, headers: {
      'Content-Type': 'application/json; charset=utf-8', 'X-Content-Type-Options': 'nosniff',
      'Cache-Control': up.ok ? 'public, max-age=3600, s-maxage=86400' : 'no-store' } });
    if (up.ok) await cache.put(key, res.clone());   // simpan di cache Cloudflare maks. 1 hari
    return res;
  } catch (e) {
    return json({ error: 'upstream_error' }, 502);
  }
}
