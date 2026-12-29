// Sincroniza o painel entre aparelhos usando o Supabase. É opcional: sem entrar na conta, tudo continua só neste navegador.
// O painel sempre lê e grava primeiro neste aparelho. Cada mudança entra numa fila, que é enviada quando há internet.
// A chave abaixo é a pública (publishable). Quem protege os dados são o login e as regras do arquivo supabase.sql.
const Nuvem = (() => {
  const URL_BASE = 'https://bvwsjjguunjpubtizgqp.supabase.co', CHAVE = 'sb_publishable_5MLw740I0QAN-O6ZoolmbQ_6ENI3LHN', BALDE = 'painel-imagens';
  const K = { sessao: 'painel-sessao', dono: 'painel-nuvem-dono', desde: 'painel-nuvem-desde' };
  const B = Fora.base, sessao = () => ls.get(K.sessao), dono = () => ls.get(K.dono) || '', eu = () => sessao()?.uid || '';
  let estado = sessao() ? 'espera' : '', detalhe = '', ultima = 0, timer = null, rodando = false, deNovo = false; const semImagem = new Set();
  const muda = (e, d = '') => { const antes = estado + detalhe; estado = e; detalhe = d; showSave(); if (antes !== e + d && S.route === 'setup' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) render(); };

  async function pede(caminho, { metodo = 'GET', corpo, token, tipo = 'application/json', extra = {} } = {}) {
    let r; try {
      r = await fetch(URL_BASE + caminho, { method: metodo, cache: 'no-store', headers: { apikey: CHAVE, ...(token ? { authorization: 'Bearer ' + token } : {}), ...(corpo === undefined ? {} : { 'content-type': tipo }), ...extra }, body: corpo === undefined ? undefined : corpo instanceof Blob ? corpo : JSON.stringify(corpo) });
    } catch { throw { code: 'offline' }; }
    if (r.ok) return r;
    const j = await r.json().catch(() => ({})); throw { status: r.status, code: String(j.error_code || j.code || j.error || r.status), msg: j.msg || j.message || '' };
  }
  const guarda = j => ls.set(K.sessao, { access: j.access_token, refresh: j.refresh_token, ate: Date.now() + (j.expires_in || 3600) * 1000, uid: j.user.id, email: j.user.email });
  const tranca = (nome, faz, o = {}) => navigator.locks ? navigator.locks.request(nome, o, faz) : faz(true);
  // Só uma aba por vez renova o acesso, porque cada renovação vale uma única vez.
  const token = (forca = '') => tranca('painel-sessao', async () => {
    const s = sessao(); if (!s) throw { code: 'sair' };
    if (s.ate > Date.now() + 60000 && s.access !== forca) return s.access;
    try { guarda(await (await pede('/auth/v1/token?grant_type=refresh_token', { metodo: 'POST', corpo: { refresh_token: s.refresh } })).json()); }
    catch (e) { if (e.status >= 400 && e.status < 500 && e.status !== 429) { ls.set(K.sessao, null); throw { code: 'sair' }; } throw e; }
    return sessao().access;
  });
  async function comConta(caminho, o) { const t = await token(); try { return await pede(caminho, { ...o, token: t }); } catch (e) { if (e.status !== 401 && !/jwt expired/i.test(e.msg || '')) throw e; return pede(caminho, { ...o, token: await token(t) }); } }

  /* ---------- itens ---------- */
  // Grava aqui o que veio da nuvem, menos o que foi mudado neste aparelho depois.
  const aplica = linhas => B.troca(['itens', 'fila'], async ({ itens, fila }) => {
    let n = 0; for (const l of linhas) {
      const f = await B.le(fila.get(l.id)); if (f && f.t > l.mudou_em) continue;
      const a = await B.le(itens.get(l.id)); if (f) fila.delete(l.id);
      if (a && (a.updated || 0) >= l.mudou_em && l.dados) continue;
      if (l.dados) itens.put({ ...l.dados, id: l.id, updated: l.mudou_em }); else if (a) itens.delete(l.id); else continue;
      n++;
    } return n;
  });
  async function baixa() {
    const campos = 'select=id,dados,mudou_em,gravado_em&order=gravado_em.asc,id.asc&limit=500', d = ls.get(K.desde); let n = 0, fim = null;
    // Volta dois minutos para não perder uma gravação que ainda estava terminando.
    let filtro = d ? '&gravado_em=gte.' + encodeURIComponent(new Date(Date.parse(d) - 120000).toISOString()) : '';
    for (; ;) {
      const l = await (await comConta(`/rest/v1/painel_itens?${campos}${filtro}`)).json(); if (!l.length) break;
      n += await aplica(l); fim = l.at(-1); if (l.length < 500) break;
      filtro = '&or=' + encodeURIComponent(`(gravado_em.gt."${fim.gravado_em}",and(gravado_em.eq."${fim.gravado_em}",id.gt."${fim.id}"))`);
    }
    if (fim) ls.set(K.desde, fim.gravado_em); return n;
  }
  async function envia() {
    let n = 0; for (; ;) {
      const l = (await B.tudo('fila')).slice(0, 200); if (!l.length) return n;
      const uid = eu(), linhas = l.map(f => ({ dono: uid, id: f.id, dados: f.v, mudou_em: f.t }));
      const aceitos = new Set((await (await comConta('/rest/v1/painel_itens?on_conflict=dono,id&select=id', { metodo: 'POST', corpo: linhas, extra: { prefer: 'resolution=merge-duplicates,return=representation' } })).json()).map(x => x.id));
      await B.troca(['fila'], async ({ fila }) => { for (const f of l) if ((await B.le(fila.get(f.id)))?.t === f.t) fila.delete(f.id); });
      // Recusado quer dizer que outro aparelho mudou depois: busca a versão dele.
      const fora = l.filter(f => !aceitos.has(f.id)).map(f => `"${f.id}"`);
      for (let i = 0; i < fora.length; i += 40) n += await aplica(await (await comConta('/rest/v1/painel_itens?select=id,dados,mudou_em&id=in.' + encodeURIComponent(`(${fora.slice(i, i + 40)})`))).json());
    }
  }

  /* ---------- imagens ---------- */
  const caminho = id => `/storage/v1/object/${BALDE}/${eu()}/${id}`;
  async function enviaImagens() {
    let ruim = 0; for (const f of await B.tudo('filaImg')) {
      try {
        if (f.apaga) await comConta(`/storage/v1/object/${BALDE}`, { metodo: 'DELETE', corpo: { prefixes: [`${eu()}/${f.id}`] } });
        else { const b = await B.um('imagens', f.id); if (b) await comConta(caminho(f.id), { metodo: 'POST', corpo: b, tipo: b.type || 'image/jpeg', extra: { 'x-upsert': 'true' } }); }
        await B.troca(['filaImg'], async ({ filaImg }) => { if ((await B.le(filaImg.get(f.id)))?.t === f.t) filaImg.delete(f.id); });
      } catch (e) { if (!e.status || e.status === 429 || e.status >= 500) throw e; console.error('imagem', f.id, e); ruim++; }
    } return ruim;
  }
  async function baixaImagens() {
    const tem = new Set(await B.chaves('imagens')), quer = new Set(); let n = 0;
    for (const i of await B.tudo('itens')) for (const m of JSON.stringify(i).matchAll(/"(img-[\w-]{4,76})"/g)) if (!tem.has(m[1]) && !semImagem.has(m[1])) quer.add(m[1]);
    for (const id of quer) try { await B.imagem(id, await (await comConta(caminho(id).replace('/object/', '/object/authenticated/'))).blob()); n++; } catch (e) { if (!e.status || e.status === 429 || e.status >= 500) throw e; semImagem.add(id); }
    return n;
  }

  /* ---------- quando sincronizar ---------- */
  async function sincroniza() {
    if (!sessao() || S.mode !== 'account') return; if (rodando) { deNovo = true; return; } rodando = true;
    try {
      await tranca('painel-sincroniza', async vez => {
        if (!vez) return; if (estado !== 'ok') muda('indo');
        const ruim = await enviaImagens(); let n = await baixa(); n += await envia(); if (n) { semImagem.clear(); B.avisa(); }
        if (await baixaImagens()) B.avisa();
        ultima = Date.now(); muda(ruim ? 'imagens' : 'ok');
      }, { ifAvailable: true });
    } catch (e) {
      if (e?.code !== 'offline') console.error('sincronização', e);
      muda(e?.code === 'sair' ? 'sair' : e?.code === 'offline' ? 'offline' : /^(PGRST205|42P01|42501)$/.test(e?.code) ? 'preparar' : 'erro', e?.msg || e?.code || String(e));
    }
    rodando = false; if (deNovo) { deNovo = false; logo(); }
  }
  const logo = (ms = 1200) => { if (!sessao()) return; clearTimeout(timer); timer = setTimeout(sincroniza, ms); };
  Fora.aoMudar(() => logo());
  addEventListener('online', () => logo(100)); document.addEventListener('visibilitychange', () => { logo(100); });
  setInterval(() => { if (!document.hidden) logo(0); }, 20000);
  const comeca = setInterval(() => { if (S.mode === 'loading') return; clearInterval(comeca); logo(0); }, 200);

  /* ---------- conta ---------- */
  const aqui = () => location.origin + location.pathname;
  const limpa = async () => { await B.limpa(); for (const k of [K.dono, K.desde, 'pinkdash-unsent:eu', 'pinkdash-tema']) ls.set(k, null); };
  async function assume(j) {
    const novo = j.user.id, antes = dono();
    if (antes && antes !== novo) {
      const falta = (await B.tudo('fila')).length;
      if (!await ask('Trocar de conta?', `Este aparelho tem os dados de outra conta. Para entrar nesta, eles precisam sair daqui.${falta ? ` Atenção: ${plural(falta, 'alteração')} ainda não foi para a nuvem e se perderia.` : ' Eles continuam na nuvem da outra conta.'}`, [['y', 'Apagar daqui e entrar', 'main']])) return false;
      await limpa();
    }
    if (antes !== novo) { ls.set(K.dono, novo); ls.set(K.desde, null); await B.enfileiraTudo(); } // o que já estava aqui sobe para a conta
    guarda(j); if (antes && antes !== novo) { location.reload(); return false; } // tira da tela tudo que era da outra conta
    semImagem.clear(); muda('indo'); sincroniza(); return true;
  }
  const erros = { offline: 'Sem conexão com o servidor. Confira a internet e tente de novo.', invalid_credentials: 'E-mail ou senha não conferem.', email_not_confirmed: 'Falta confirmar o e-mail. Procure a mensagem do Supabase na sua caixa de entrada ou no spam.', signup_disabled: 'O cadastro de contas novas está desligado no Supabase.', weak_password: 'Essa senha é fraca demais. Use uma mais longa, com letras e números.', same_password: 'Essa já é a sua senha. Escolha outra.', over_email_send_rate_limit: 'O Supabase já enviou e-mails demais agora há pouco. Espere uma hora e tente de novo.', over_request_rate_limit: 'Muitas tentativas seguidas. Espere uns minutos.', email_address_invalid: 'Esse e-mail não parece válido.', validation_failed: 'Confira o e-mail e a senha.', user_already_exists: 'Já existe uma conta com esse e-mail. Use Entrar.' };
  const fala = e => erros[e?.code] || `Não deu certo${e?.msg ? ': ' + e.msg : '. Tente de novo.'}`;

  let tokenSenha = '';
  function janela(modo = 'entrar', aviso = '', email = '') {
    let d = $('#conta'); if (!d) { d = document.createElement('dialog'); d.id = 'conta'; d.setAttribute('aria-label', 'Minha conta'); document.body.append(d); }
    const T = { entrar: ['Entrar na <em>minha conta</em>', 'Entrar'], criar: ['Criar <em>minha conta</em>', 'Criar conta'], esqueci: ['Trocar <em>a senha</em>', 'Enviar e-mail'], senha: ['Nova <em>senha</em>', 'Salvar senha'] }[modo];
    const liga = (m, t) => `<button type="button" class="btn" data-m="${m}">${t}</button>`;
    d.innerHTML = `<form method="post"><header><h2>${T[0]}</h2><button type="button" class="round" data-m="" aria-label="Fechar">${ic('x')}</button></header>
      <p class="aviso" role="status">${esc(aviso)}</p>
      ${modo === 'senha' ? '' : `<div class="fld"><label class="lab" for="ct-email">E-mail</label><input type="email" id="ct-email" name="email" autocomplete="username" required value="${esc(email)}"></div>`}
      ${modo === 'esqueci' ? '' : `<div class="fld"><label class="lab" for="ct-senha">Senha</label><input type="password" id="ct-senha" name="senha" autocomplete="${modo === 'entrar' ? 'current-password' : 'new-password'}" required ${modo === 'entrar' ? '' : 'minlength="8"'}></div>`}
      ${modo === 'criar' ? '<p class="sub">Pelo menos 8 caracteres. Use uma senha que você não usa em outro lugar.</p>' : ''}
      <div class="acts"><button class="btn main">${T[1]}</button></div>
      <div class="acts">${modo === 'entrar' ? liga('criar', 'Criar conta') + liga('esqueci', 'Esqueci a senha') : modo === 'senha' ? '' : liga('entrar', 'Já tenho conta')}</div></form>`;
    const diz = t => { $('.aviso', d).textContent = t; }, val = () => $('#ct-email', d)?.value.trim() || '';
    d.onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; b.dataset.m ? janela(b.dataset.m, '', val()) : d.close(); };
    $('form', d).onsubmit = async e => {
      e.preventDefault(); const bt = $('.btn.main', d), mail = val(), senha = $('#ct-senha', d)?.value || ''; bt.disabled = true; diz('Um segundo.');
      try {
        if (modo === 'entrar') { const j = await (await pede('/auth/v1/token?grant_type=password', { metodo: 'POST', corpo: { email: mail, password: senha } })).json(); if (await assume(j)) { d.close(); render(); toast('Conta conectada. Sincronizando.'); } else diz(''); }
        else if (modo === 'criar') {
          const j = await (await pede('/auth/v1/signup?redirect_to=' + encodeURIComponent(aqui()), { metodo: 'POST', corpo: { email: mail, password: senha } })).json();
          if (j.access_token) { if (await assume(j)) { d.close(); render(); toast('Conta criada. Sincronizando.'); } }
          else if (Array.isArray(j.identities) && !j.identities.length) janela('entrar', 'Já existe uma conta com esse e-mail. Entre com a sua senha.', mail);
          else janela('entrar', 'Enviei um e-mail de confirmação. Toque no link dele e depois entre aqui. Se não chegar, olhe o spam.', mail);
        }
        else if (modo === 'esqueci') { await pede('/auth/v1/recover?redirect_to=' + encodeURIComponent(aqui()), { metodo: 'POST', corpo: { email: mail } }); janela('entrar', 'Se houver uma conta com esse e-mail, o link para trocar a senha está a caminho.', mail); }
        else { await pede('/auth/v1/user', { metodo: 'PUT', corpo: { password: senha }, token: tokenSenha }); tokenSenha = ''; janela('entrar', 'Senha trocada. Entre com a nova.'); }
      } catch (x) { diz(fala(x)); }
      bt.disabled = false;
    };
    if (!d.open) d.showModal(); ($('#ct-email', d)?.value ? $('#ct-senha', d) : $('input', d))?.focus();
  }
  async function sair() {
    if (sessao()) await sincroniza(); const falta = (await B.tudo('fila')).length + (await B.tudo('filaImg')).length;
    const r = await ask('Sair da conta?', `Seus dados continuam na nuvem.${falta ? ` Atenção: ${plural(falta, 'alteração')} ainda não foi enviada. Se apagar daqui, ela se perde.` : ''} Em um aparelho que não é seu, apague também a cópia daqui.`, [['fica', 'Sair e manter aqui', 'main'], ['apaga', 'Sair e apagar daqui']]);
    if (!r) return; const s = sessao(); if (s) pede('/auth/v1/logout?scope=local', { metodo: 'POST', token: s.access }).catch(() => { });
    ls.set(K.sessao, null); muda('');
    if (r === 'apaga') { await limpa(); location.reload(); } else { render(); toast('Você saiu. O painel continua funcionando só neste aparelho.'); }
  }

  // Volta dos links de e-mail. O acesso que vem no endereço nunca é guardado: a pessoa sempre entra com a senha dela.
  const h = new URLSearchParams(location.hash.slice(1));
  if (h.has('access_token') || h.has('error_code') || h.has('error_description')) {
    history.replaceState(null, '', location.pathname + '#setup'); const rec = h.get('type') === 'recovery'; if (rec) tokenSenha = h.get('access_token') || '';
    addEventListener('load', () => setTimeout(() => tokenSenha ? janela('senha') : janela('entrar', h.has('access_token') ? 'E-mail confirmado. Agora entre com a sua senha.' : 'Esse link expirou ou já foi usado. Se a conta já estava confirmada, é só entrar.'), 400));
  }

  const TEXTO = { espera: ['Sincronizando', ''], indo: ['Sincronizando', ''], ok: ['Sincronizado', 'ok'], imagens: ['Sincronizado, menos algumas imagens', 'bad'], offline: ['Sem internet. Envio quando voltar', ''], sair: ['Entre de novo para sincronizar', 'bad'], preparar: ['Falta preparar o Supabase', 'bad'], erro: ['Não consegui sincronizar. Vou tentar de novo', 'bad'] };
  const cartao = () => {
    if (S.mode !== 'account') return '';
    const s = sessao(), t = TEXTO[estado];
    return card('Sincronizar <em>aparelhos</em>', s ? `<p>Conectado como <b>${esc(s.email)}</b>.</p><p>${esc(t?.[0] || '')}.${ultima ? ` Última vez às ${fT(new Date(ultima).toTimeString().slice(0, 5))}.` : ''}</p>${estado === 'preparar' ? '<p>Cole o conteúdo do arquivo supabase.sql no SQL Editor do Supabase e toque em Run.</p>' : estado === 'erro' ? `<p class="sub">Detalhe: ${esc(detalhe)}</p>` : ''}<div class="acts">${btn('Sincronizar agora', 'nuvemJa', {}, 'main')}${btn('Sair da conta', 'nuvemSair')}</div>`
      : `<p>${estado === 'sair' || dono() ? 'Você não está conectado. O que mudar aqui fica guardado e sobe quando você entrar de novo.' : 'Entre com a mesma conta em cada aparelho e veja tudo em todos: tarefas, contas, hábitos, fotos e tema. O que já está aqui vai junto.'}</p><div class="acts">${btn('Entrar', 'nuvemEntrar', {}, 'main')}${dono() ? '' : btn('Criar conta', 'nuvemCriar')}</div>`, { id: 'c-nuvem' });
  };
  // Busca de jogos: a função "capas", no Supabase, fala com a IGDB. A chave dela nunca passa por aqui.
  const jogos = { busca: async busca => (await (await comConta('/functions/v1/capas', { metodo: 'POST', corpo: { busca } })).json()).jogos || [], capa: async capa => (await comConta('/functions/v1/capas', { metodo: 'POST', corpo: { capa } })).blob() };
  S.jogos = jogos;
  return { cartao, janela, sair, sincroniza, conectado: () => !!sessao(), texto: () => sessao() || estado === 'sair' ? TEXTO[estado] : null };
})();
const ACOES_NUVEM = { nuvemEntrar: () => Nuvem.janela('entrar'), nuvemCriar: () => Nuvem.janela('criar'), nuvemSair: () => Nuvem.sair(), nuvemJa: () => Nuvem.sincroniza() };
