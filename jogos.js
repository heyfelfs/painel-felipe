// Jogos finalizados: capa, data, nota de 1 a 5 estrelas e o que a pessoa quiser escrever.
// A busca de capas (S.jogos) só existe quando há uma conta conectada; sem ela, dá para escolher uma imagem.
const ESTRELA = 'M12 3l2.700 5.800 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3.100 1.200-6.200L3 9.600l6.300-.8z';
const estrelas = n => `<span class="nota" role="img" aria-label="${n ? plural(n, 'estrela') + ' de 5' : 'Sem nota'}">${[1, 2, 3, 4, 5].map(i => `<svg viewBox="0 0 24 24" class="${i <= n ? 'on' : ''}" aria-hidden="true"><path d="${ESTRELA}"/></svg>`).join('')}</span>`;
const notaDe = j => Math.max(0, Math.min(5, Math.round(num(j.nota))));
const campoNota = (id, v) => `<div class="fld"><span class="lab" id="nota-lab">Nota</span><input type="hidden" id="${id}" value="${v}"><div class="notar" role="group" aria-labelledby="nota-lab">${[1, 2, 3, 4, 5].map(i => `<button type="button" id="nota-${i}" data-a="jogoNota" data-k="${i}" aria-pressed="${v === i}" aria-label="${plural(i, 'estrela')}" class="${i <= v ? 'on' : ''}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ESTRELA}"/></svg></button>`).join('')}</div></div>`;

const capaJogo = j => imgSrc(j.img) ? `<img src="${imgSrc(j.img)}" alt="">` : `<span class="semcapa">${mono(j.title)}</span>`;
const cartaoJogo = j => `<li><button type="button" class="jogo" id="jogo-${esc(j.id)}" data-a="jogo" data-id="${esc(j.id)}"><span class="capa">${capaJogo(j)}</span><b>${esc(j.title)}</b>${estrelas(notaDe(j))}<small>${isDate(j.date) ? fD(j.date) : 'Sem data'}</small>${j.body ? `<span class="trecho">${esc(j.body)}</span>` : ''}</button></li>`;
const jogosRecentes = () => all('game').sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.created || 0) - (a.created || 0));
// Cartão da página Hoje: só aparece depois do primeiro jogo registrado.
const ultimoJogo = () => { const j = jogosRecentes().find(x => isDate(x.date) && x.date <= today()); return j ? card('Último jogo <em>terminado</em>', `<button type="button" class="ultimo" id="ultimo-jogo" data-a="jogo" data-id="${esc(j.id)}"><span class="capa">${capaJogo(j)}</span><span><b>${esc(j.title)}</b>${notaDe(j) ? estrelas(notaDe(j)) : ''}<small>${fD(j.date)}</small></span></button>`, { id: 'c-jogo', side: btn('Ver todos', 'goto', { p: 'games' }, 'sm') }) : ''; };
PAGES.games = () => {
  const l = jogosRecentes(), y = today().slice(0, 4), esteAno = l.filter(j => (j.date || '').startsWith(y)).length, t = tab('games', 'recentes');
  const grade = x => `<ul class="jogos">${x.map(cartaoJogo).join('')}</ul>`, anos = [...new Set(l.map(j => (j.date || '').slice(0, 4)))];
  const corpo = !l.length ? card('Sua lista <em>começa aqui</em>', `<p class="empty">Terminou um jogo? Registre a data, dê uma nota e escreva o que achou.</p>${addBtn('Adicionar jogo', 'game')}`)
    : t === 'nota' ? grade([...l].sort((a, b) => notaDe(b) - notaDe(a))) : t === 'nome' ? grade([...l].sort((a, b) => String(a.title).localeCompare(b.title, 'pt-BR')))
      : anos.map(a => { const x = l.filter(j => (j.date || '').slice(0, 4) === a); return `<section class="ano"><h2>${a || 'Sem data'} <small>${plural(x.length, 'jogo')}</small></h2>${grade(x)}</section>`; }).join('');
  return head('fim de jogo', 'Jogos <em>finalizados</em>', { sub: l.length ? `${plural(esteAno, 'jogo')} em ${y}, ${l.length} no total.` : 'O diário do que você já terminou.', side: btn('Adicionar jogo', 'new', { type: 'game' }, 'main') + folderFor('games', 'art') })
    + (l.length > 1 ? tabs('games', [['recentes', 'Mais recentes'], ['nota', 'Melhores notas'], ['nome', 'De A a Z']]) : '') + corpo
    + (S.jogos || l.some(j => j.igdb) ? '<p class="sub fonte">Capas: <a href="https://www.igdb.com" target="_blank" rel="noopener">IGDB.com</a></p>' : '');
};

/* ---------- busca de capa dentro do formulário ---------- */
const buscaJogoCampo = () => `<div id="jogobusca">${S.jogos ? `<div class="acts">${btn('Buscar capa', 'jogoBusca', {}, 'dash')}</div>` : ''}<p class="sub" role="status"></p><ul></ul></div>`;
const falaJogo = e => ({ sair: 'Entre na sua conta em Ajustes para buscar capas.', conta: 'O Supabase não reconheceu sua conta. Saia e entre de novo em Ajustes.', segredos: 'Faltam as chaves da IGDB nos Secrets do Supabase.', chaves: 'A IGDB não aceitou as chaves. Confira o Client ID e o Client Secret nos Secrets do Supabase.', cheio: 'Muitas buscas seguidas. Espere um segundo e tente de novo.', offline: navigator.onLine ? 'A busca não respondeu. Confira se a função "capas" foi criada no Supabase.' : 'Sem internet. Você pode salvar agora e colocar a capa depois.' })[e?.code] || (e?.status === 404 ? 'A função "capas" ainda não foi criada no Supabase.' : 'A busca não funcionou. Tente de novo ou escolha uma imagem.');
let jogosAchados = [], buscaN = 0;
async function buscaJogo() {
  const cx = $('#jogobusca'), q = $('#f-title')?.value.trim(); if (!cx || !S.jogos) return; const p = $('p', cx), ul = $('ul', cx), n = ++buscaN, vale = () => n === buscaN && cx.isConnected;
  if (!q) { p.textContent = 'Escreva o nome do jogo primeiro.'; return $('#f-title').focus(); }
  p.textContent = 'Procurando.'; ul.innerHTML = '';
  try {
    const l = await S.jogos.busca(q); if (!vale()) return;
    jogosAchados = l.filter(j => typeof j.nome === 'string' && /^[a-z0-9]{3,40}$/i.test(j.capa)).slice(0, 12);
    p.textContent = jogosAchados.length ? 'Toque no jogo certo para usar o nome e a capa.' : 'Não achei esse jogo. Tente o nome em inglês ou escolha uma imagem.';
    ul.innerHTML = jogosAchados.map((j, i) => `<li><button type="button" id="ja-${i}" data-a="jogoUsa" data-k="${i}"><img src="https://images.igdb.com/igdb/image/upload/t_cover_big/${j.capa}.jpg" alt="" loading="lazy"><b>${esc(j.nome)}</b><small>${/^\d{4}$/.test(j.ano) ? j.ano : ''}</small></button></li>`).join('');
  } catch (e) { if (vale()) p.textContent = falaJogo(e); }
}
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'f-title' && D?.type === 'game' && S.jogos && !$('#drop')?.dataset.img && !$('#jogobusca li')) { e.preventDefault(); buscaJogo(); } });
Object.assign(MORE, {
  jogoNota: d => { const i = $('#f-nota'), v = +i.value === +d.k ? 0 : +d.k; i.value = v; $$('.notar button').forEach((b, n) => { b.classList.toggle('on', n < v); b.setAttribute('aria-pressed', n + 1 === v); }); },
  jogoBusca: buscaJogo,
  jogoUsa: async d => {
    const j = jogosAchados[+d.k], form = D, cx = $('#jogobusca'); if (!j || !form || form.busy) return; const p = $('p', cx);
    $('#f-title').value = j.nome; p.textContent = 'Trazendo a capa.'; form.busy = true;
    let b; try { b = await S.jogos.capa(j.capa); } catch (e) { form.busy = false; if (D === form) p.textContent = falaJogo(e); return; }
    form.busy = false; if (D !== form) return; await takePicture(new File([b], 'capa.jpg', { type: b.type || 'image/jpeg' })); if (D !== form) return;
    form.base.igdb = j.id; $('ul', cx).innerHTML = ''; p.textContent = 'Nome e capa prontos. Falta a data, a nota e o que você achou.';
  },
  jogo: d => {
    const j = get(d.id), x = $('#ask'); if (!j) return; x.onclose = null;
    x.innerHTML = `<header class="dtop"><h2>${esc(j.title)}</h2><button type="button" class="round" data-k="" aria-label="Fechar">${ic('x')}</button></header><div class="verjogo"><span class="capa">${capaJogo(j)}</span><div>${estrelas(notaDe(j))}<p class="sub">${isDate(j.date) ? 'Terminado em ' + low(fmt(j.date, { day: 'numeric', month: 'long', year: 'numeric' })) : 'Sem data'}</p>${j.body ? `<p class="texto">${esc(j.body)}</p>` : '<p class="sub">Você ainda não escreveu sobre este jogo.</p>'}</div></div><div class="acts"><button type="button" class="btn main" data-k="edita">Editar</button><button type="button" class="btn" data-k="">Fechar</button></div>`;
    x.onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; x.close(); if (b.dataset.k) openForm('game', get(j.id)); }; x.showModal();
  }
});
