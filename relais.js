// Relais entre ton site et MVSEP
const SITE = 'https://rbwn69zyd8-gif.github.io';

export default {
  async fetch(request) {
    const cors = { 'Access-Control-Allow-Origin': SITE, 'Access-Control-Allow-Methods': 'GET, POST' };
    const refuse = (text, status) => new Response(JSON.stringify({ success: false, data: { message: text } }), { status, headers: cors });
    if (request.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (request.headers.get('Origin') !== SITE) return refuse('site non autorisé', 403);

    const url = new URL(request.url);
    let target;
    if (url.pathname.startsWith('/api/separation/')) target = new URL('https://mvsep.com' + url.pathname + url.search);
    else if (url.pathname === '/file') target = new URL(url.searchParams.get('url'));
    else return refuse('adresse inconnue', 404);
    if (target.hostname !== 'mvsep.com' && !target.hostname.endsWith('.mvsep.com')) return refuse('serveur refusé : ' + target.hostname, 403);

    const type = request.headers.get('Content-Type');
    const answer = await fetch(target, {
      method: request.method,
      headers: type ? { 'Content-Type': type } : {},
      body: request.method === 'POST' ? request.body : undefined
    });
    const out = new Response(answer.body, answer);
    for (const k in cors) out.headers.set(k, cors[k]);
    return out;
  }
};
