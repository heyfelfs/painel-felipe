// Camada que faz o painel funcionar fora do Claude, em qualquer hospedagem de site.
// O resto do código pede recursos por claude.use(nome); aqui cada um deles é feito com o que o navegador já tem:
// os dados e as imagens ficam no IndexedDB deste aparelho, e só saem dele se a pessoa entrar na conta para sincronizar (nuvem.js).
const Fora = (() => {
  const canal = 'BroadcastChannel' in window ? new BroadcastChannel('painel') : null;
  const urls = new Map(); // id da imagem -> endereço temporário para mostrar na tela
  const pede = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const banco = new Promise((ok, no) => {
    const r = indexedDB.open('painel-felipe', 2);
    r.onupgradeneeded = e => { const d = r.result; if (e.oldVersion < 1) { d.createObjectStore('itens', { keyPath: 'id' }); d.createObjectStore('imagens'); } d.createObjectStore('fila', { keyPath: 'id' }); d.createObjectStore('filaImg', { keyPath: 'id' }); };
    r.onsuccess = () => { r.result.onversionchange = () => r.result.close(); ok(r.result); }; r.onerror = () => no(r.error);
  });
  // Uma gravação por inteiro ou nada: usa várias gavetas do banco de uma vez.
  const troca = async (lojas, faz) => {
    const t = (await banco).transaction(lojas, 'readwrite'), fim = new Promise((ok, no) => { t.oncomplete = ok; t.onerror = t.onabort = () => no({ code: t.error?.name === 'QuotaExceededError' ? 'quota_or_state' : 'erro' }); }); fim.catch(() => { });
    let v; try { v = await faz(Object.fromEntries(lojas.map(n => [n, t.objectStore(n)]))); } catch (e) { try { t.abort(); } catch { } throw e; } await fim; return v;
  };
  const grava = (loja, faz) => troca([loja], async o => { faz(o[loja]); });
  let aoMudar = () => { }, atualiza = () => { }; const naNuvem = () => !!ls.get('painel-nuvem-dono'); // só enche a fila quem já entrou numa conta
  const loja = async n => (await banco).transaction(n).objectStore(n);
  const mostra = (id, b) => { if (urls.has(id)) URL.revokeObjectURL(urls.get(id)); urls.set(id, URL.createObjectURL(b)); };
  async function carregaImagens() { const s = await loja('imagens'), [ks, vs] = await Promise.all([pede(s.getAllKeys()), pede(s.getAll())]); ks.forEach((k, i) => urls.has(k) || mostra(k, vs[i])); }

  const db = { collection: () => ({
    doc: id => ({
      set: async v => {
        await troca(['itens', 'fila'], async ({ itens, fila }) => { const a = await pede(itens.get(id)), t = a && a.updated >= v.updated && JSON.stringify(a) !== JSON.stringify({ ...v, id }) ? a.updated + 1 : v.updated || Date.now(), n = { ...v, id, updated: t }; itens.put(n); if (naNuvem()) fila.put({ id, v: n, t }); });
        canal?.postMessage('mudou'); aoMudar();
      },
      delete: async () => { await troca(['itens', 'fila'], async ({ itens, fila }) => { const a = await pede(itens.get(id)); itens.delete(id); if (naNuvem()) fila.put({ id, v: null, t: Math.max(Date.now(), (a?.updated || 0) + 1) }); }); canal?.postMessage('mudou'); aoMudar(); }
    }),
    onSnapshot: (ver, erro) => {
      const le = async () => { try { await carregaImagens(); const l = await pede((await loja('itens')).getAll()); ver({ metadata: { fromCache: false }, docs: l.map(x => ({ id: x.id, data: () => x })) }); } catch (e) { erro(e); } };
      atualiza = le; if (canal) canal.onmessage = le; le(); // outra aba aberta também se atualiza
    }
  }) };

  const guardaImagem = async (id, b, daNuvem) => { await troca(['imagens', 'filaImg'], async o => { o.imagens.put(b, id); if (!daNuvem && naNuvem()) o.filaImg.put({ id, t: Date.now() }); }); mostra(id, b); if (!daNuvem) aoMudar(); };
  const assets = {
    upload: async b => { const id = 'img-' + uid(); await guardaImagem(id, b); return { id, url: urls.get(id) }; },
    delete: async id => { await troca(['imagens', 'filaImg'], async o => { o.imagens.delete(id); if (naNuvem()) o.filaImg.put({ id, apaga: true, t: Date.now() }); }); aoMudar(); if (urls.has(id)) URL.revokeObjectURL(urls.get(id)); urls.delete(id); }
  };
  // O backup leva as imagens junto, como texto, para dar para trocar de aparelho.
  const exportaImagens = async () => { const s = await loja('imagens'), [ks, vs] = await Promise.all([pede(s.getAllKeys()), pede(s.getAll())]), o = {}; for (let i = 0; i < ks.length; i++) o[ks[i]] = await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(vs[i]); }); return o; };
  async function importaImagens(o) {
    let n = 0; for (const [id, d] of Object.entries(o && typeof o === 'object' ? o : {})) {
      const m = /^[\w-]{8,80}$/.test(id) && /^data:(image\/(?:jpeg|png|gif|webp));base64,([A-Za-z0-9+/=]+)$/.exec(d); if (!m) continue;
      await guardaImagem(id, new Blob([Uint8Array.from(atob(m[2]), c => c.charCodeAt(0))], { type: m[1] })); n++;
    } return n;
  }

  const downloads = { save: async ({ filename, data }) => { const a = document.createElement('a'), u = URL.createObjectURL(new Blob([data], { type: 'application/json' })); a.href = u; a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); } };

  // Leitura de extratos, agenda e livros: opcional, com a chave da API da própria pessoa, guardada só neste navegador.
  const chave = () => ls.get('painel-chave') || '';
  const b64 = b => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result.split(',')[1]); f.readAsDataURL(b); });
  const claude = {
    limits: async () => ({ images: { maxCount: 10 }, webSearch: true }),
    json: async (texto, o = {}) => {
      const conteudo = []; for (const b of o.images || []) conteudo.push({ type: 'image', source: { type: 'base64', media_type: b.type || 'image/jpeg', data: await b64(b) } });
      const messages = [{ role: 'user', content: [...conteudo, { type: 'text', text: texto }] }]; let j;
      for (let volta = 0; volta < 4; volta++) {
        let r; try {
          r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', signal: o.signal, headers: { 'content-type': 'application/json', 'x-api-key': chave(), 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' }, body: JSON.stringify({ model: 'claude-sonnet-5-6', max_tokens: 16000, messages, ...(o.webSearch ? { tools: [{ type: 'web_search_20250305', name: 'web_search', max_uses: 5 }] } : {}) }) });
        } catch (e) { throw { code: e?.name === 'AbortError' ? 'cancelled' : 'offline' }; }
        if (!r.ok) throw { code: { 401: 'chave', 403: 'chave', 413: 'prompt_too_large', 429: 'rate_limited' }[r.status] || (r.status === 400 && /credit/i.test(await r.text()) ? 'sem_credito' : 'upstream_error') };
        j = await r.json(); if (j.stop_reason !== 'pause_turn') break; messages.push({ role: 'assistant', content: j.content });
      }
      const t = (j.content || []).filter(c => c.type === 'text').map(c => c.text).join(''), a = t.indexOf('{'), z = t.lastIndexOf('}');
      try { return JSON.parse(t.slice(a, z + 1)); } catch { throw { code: 'upstream_error' }; }
    }
  };

  // Instalar como app e avisar de manhã, quando o navegador deixa.
  let convite = null; const temAviso = 'Notification' in window && location.protocol !== 'file:', noApp = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); convite = e; S.install = 'available'; render(); });
  addEventListener('appinstalled', () => { convite = null; S.install = ''; render(); });
  const desktop = {
    web: temAviso,
    install: { state: async () => convite ? 'available' : '', request: async () => { if (!convite) return 'failed'; convite.prompt(); const r = await convite.userChoice; convite = null; S.install = ''; return r.outcome === 'accepted' ? '' : 'declined'; } },
    permissions: { state: async () => temAviso ? Notification.permission : 'unavailable', request: () => Notification.requestPermission(), manage: async () => toast('Libere as notificações nas configurações do navegador para este site.') },
    notification: { show: async ({ body }) => { const r = await navigator.serviceWorker?.getRegistration(), o = { body, icon: 'icone-mosaico-192.png', lang: 'pt-BR' }; if (r?.showNotification) return r.showNotification(brand(), o); new Notification(brand(), o); } }
  };

  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(console.error));
  navigator.storage?.persist?.().catch(() => { }); // pede ao navegador para não limpar os dados sozinho
  const tudo = { user: { id: async () => 'eu' }, assets, downloads, desktop, sample: null };
  window.claude = { use: async n => n === 'db' ? banco.then(() => db, () => null) : n === 'assets' ? banco.then(() => assets, () => null) : n === 'sample' ? (chave() ? claude : null) : tudo[n] ?? null };
  // O que o nuvem.js usa para conversar com o banco deste aparelho.
  const base = {
    troca, le: pede, tudo: async n => pede((await loja(n)).getAll()), chaves: async n => pede((await loja(n)).getAllKeys()), um: async (n, id) => pede((await loja(n)).get(id)),
    imagem: (id, b) => guardaImagem(id, b, true), avisa: () => { canal?.postMessage('mudou'); atualiza(); },
    enfileiraTudo: () => troca(['itens', 'imagens', 'fila', 'filaImg'], async o => { for (const v of await pede(o.itens.getAll())) o.fila.put({ id: v.id, v, t: v.updated || 1 }); for (const id of await pede(o.imagens.getAllKeys())) o.filaImg.put({ id, t: Date.now() }); }),
    limpa: () => troca(['itens', 'imagens', 'fila', 'filaImg'], async o => { for (const s of Object.values(o)) s.clear(); })
  };
  return { base, aoMudar: f => { aoMudar = f; }, url: id => urls.get(id) || '', chave, exportaImagens, importaImagens, noApp, mudaChave: v => { ls.set('painel-chave', v || null); S.ask = v ? claude : null; } };
})();
const CHANGES_FORA = { chave: t => { Fora.mudaChave(t.value.trim()); render(); toast(Fora.chave() ? 'Chave guardada neste navegador.' : 'Chave removida.'); } };
