// Supabase Edge Function "capas": procura jogos na IGDB sem mostrar a senha dela no site.
// Precisa de dois Secrets: TWITCH_CLIENT_ID e TWITCH_CLIENT_SECRET. Só responde a quem entrou na conta do painel.
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization, apikey, content-type', 'access-control-allow-methods': 'POST, OPTIONS' };
const responde = (corpo: unknown, status = 200) => new Response(JSON.stringify(corpo), { status, headers: { ...CORS, 'content-type': 'application/json' } });
let acesso = { token: '', ate: 0 };

async function entraNaTwitch(id: string, segredo: string) {
  if (acesso.token && acesso.ate > Date.now() + 60000) return acesso.token;
  const r = await fetch('https://id.twitch.tv/oauth2/token', { method: 'POST', body: new URLSearchParams({ client_id: id, client_secret: segredo, grant_type: 'client_credentials' }) });
  if (!r.ok) return '';
  const j = await r.json(); acesso = { token: j.access_token, ate: Date.now() + j.expires_in * 1000 }; return acesso.token;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  if (req.method !== 'POST') return responde({ code: 'metodo' }, 405);
  try {
    // Confere com o próprio Supabase se quem pediu está mesmo conectado.
    const quem = await fetch(Deno.env.get('SUPABASE_URL') + '/auth/v1/user', { headers: { apikey: req.headers.get('apikey') || '', authorization: req.headers.get('authorization') || '' } });
    if (!quem.ok) return responde({ code: 'conta' }, 401);
    const pedido = await req.json().catch(() => ({}));

    if (typeof pedido.capa === 'string') { // traz a imagem da capa escolhida
      if (!/^[a-z0-9]{3,40}$/i.test(pedido.capa)) return responde({ code: 'pedido' }, 400);
      const img = await fetch(`https://images.igdb.com/igdb/image/upload/t_cover_big_2x/${pedido.capa}.jpg`);
      if (!img.ok) return responde({ code: 'imagem' }, 502);
      return new Response(await img.arrayBuffer(), { headers: { ...CORS, 'content-type': 'image/jpeg' } });
    }

    const busca = String(pedido.busca || '').replace(/["\\;\u0000-\u001f]/g, ' ').trim().slice(0, 100);
    if (!busca) return responde({ code: 'pedido' }, 400);
    const id = Deno.env.get('TWITCH_CLIENT_ID')?.trim(), segredo = Deno.env.get('TWITCH_CLIENT_SECRET')?.trim();
    if (!id || !segredo) return responde({ code: 'segredos' }, 500);
    for (let vez = 0; vez < 2; vez++) {
      const token = await entraNaTwitch(id, segredo); if (!token) return responde({ code: 'chaves' }, 502);
      const r = await fetch('https://api.igdb.com/v4/games', { method: 'POST', headers: { 'Client-ID': id, Authorization: 'Bearer ' + token }, body: `search "${busca}"; fields name,first_release_date,cover.image_id; where cover != null & version_parent = null; limit 12;` });
      if (r.status === 401) { acesso = { token: '', ate: 0 }; continue; }
      if (r.status === 429) return responde({ code: 'cheio' }, 429);
      if (!r.ok) return responde({ code: 'igdb' }, 502);
      const l = await r.json();
      return responde({ jogos: l.map((j: any) => ({ id: j.id, nome: j.name, ano: j.first_release_date ? String(new Date(j.first_release_date * 1000).getUTCFullYear()) : '', capa: j.cover?.image_id || '' })) });
    }
    return responde({ code: 'chaves' }, 502);
  } catch (e) { console.error(e); return responde({ code: 'erro' }, 500); }
});
