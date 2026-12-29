// Routines: checklists that clear themselves each morning, evening, week or month, and a catch-all for stray thoughts.
// A routine keeps "ticks": one record per day, week or month, so a new period simply starts empty and the old one stays as history.

const WHEN = [['morning', 'Toda manhã'], ['evening', 'Toda noite'], ['week', 'Toda semana'], ['month', 'Todo mês']];
const KITS = [
  ['morning', 'Manhã', ['Arrumar a cama', 'Copo grande de água', 'Escrever três linhas no diário', 'Alongar por 10 minutos', 'Trocar de roupa para o dia']],
  ['morning', 'Cuidados com a pele', ['Sabonete facial suave', 'Vitamina C', 'Protetor solar FPS 50']],
  ['evening', 'Noite', ['Arrumar a casa por 10 minutos', 'Planejar o dia de amanhã', 'Celular no carregador até as 22h', 'Ler 20 páginas']],
  ['evening', 'Cuidados com a pele', ['Limpeza dupla', 'Retinol', 'Hidratante', 'Máscara labial']],
  ['week', 'Faxina de domingo', ['Trocar a roupa de cama', 'Lavar roupa', 'Limpar a geladeira', 'Passar pano na cozinha', 'Levar o lixo para fora', 'Flores frescas']],
  ['month', 'Recomeço do mês', ['Dar uma olhada no meu dinheiro', 'Limpar a caixa de entrada', 'Lavar os pincéis de maquiagem', 'Planejar uma coisa divertida']]
];
TYPES.routine = { n: 'Rotina', cat: 'health', go: 'routines', f: [['title', 'Nome da rotina', 'text', { req: 1, half: 1, ph: 'Manhã' }], ['when', 'Quando ela recomeça', 'select', { opts: WHEN, half: 1 }], ['steps', 'Passos', 'steps', { brand: 1 }]] };
TYPES.thought = { n: 'Pensamento', cat: 'todo', go: 'routines', f: [['title', 'O pensamento', 'area', { req: 1 }]] };

const daily = r => r.when !== 'week' && r.when !== 'month';
const tickKey = (r, d) => r.when === 'week' ? monday(d) : r.when === 'month' ? ym(d) : d;
const bornOn = it => { const d = new Date(it.created || Date.now()); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; };
const routines = () => all('routine').sort((a, b) => (a.created || 0) - (b.created || 0) || a.id.localeCompare(b.id));
// How far a routine got in the period holding day d, as [done, steps]. A past period keeps the number of steps it had then.
function ran(r, d) {
  const k = tickKey(r, d), t = (r.ticks || {})[k], st = r.steps || [];
  if (k === tickKey(r, today())) return [st.filter(s => t?.d?.[s.id]).length, st.length];
  if (!t) return [0, d < today() && tickKey(r, bornOn(r)) <= k ? st.length : 0];
  const n = Object.keys(t.d || {}).length; return [n, Math.max(n, num(t.n))];
}
const sumRan = (l, d) => l.reduce((a, r) => { const [x, y] = ran(r, d); return [a[0] + x, a[1] + y]; }, [0, 0]);

function routineCard(r) {
  const [n, of] = ran(r, today()), t = (r.ticks || {})[tickKey(r, today())]?.d || {};
  return `<section class="rt${of && n === of ? ' all' : ''}"><header><button type="button" class="t" data-a="edit" data-id="${esc(r.id)}">${esc(r.title)}</button>${of ? `<span>${n} de ${of}</span><i class="mini" aria-hidden="true"><b style="width:${n / of * 100}%"></b></i>` : ''}</header>
  <ul>${(r.steps || []).map(s => `<li><button type="button" class="rs${t[s.id] ? ' on' : ''}" role="checkbox" aria-checked="${!!t[s.id]}" id="rs-${esc(r.id)}-${esc(s.id)}" data-a="tick" data-id="${esc(r.id)}" data-i="${esc(s.id)}"><i>${ic('check')}</i><span>${esc(s.t)}</span>${s.b ? `<small>${esc(s.b)}</small>` : ''}</button></li>`).join('')}</ul>
  <button type="button" class="rmore" data-a="routineStep" data-id="${esc(r.id)}">+ Adicionar passo</button></section>`;
}
function routineCol(k, label) {
  const l = routines().filter(r => (r.when || 'morning') === k), un = KITS.map((x, i) => [x, i]).filter(([x]) => x[0] === k && !l.some(r => low(r.title) === low(x[1])));
  return `<section class="rcol"><h2>${label}</h2>${l.map(routineCard).join('')}<div class="radd">${un.map(([x, i]) => btn('+ ' + x[1], 'kit', { k: i }, 'dash')).join('')}${btn(l.length || !un.length ? '+ Nova rotina' : '+ Criar a minha', 'new', { type: 'routine', when: k }, 'dash')}</div></section>`;
}
function routineWeek() {
  const l = routines().filter(r => daily(r) && r.steps?.length), wk = routines().find(r => r.when === 'week' && r.steps?.length), t = today(); if (!l.length && !wk) return '';
  const m = S.rw || (S.rw = monday(t)), ds = [0, 1, 2, 3, 4, 5, 6].map(i => addD(m, i)), sum = ds.map(d => d > t ? [0, 0] : sumRan(l, d)), best = sum.reduce((a, x, i) => x[0] && (a < 0 || x[0] / x[1] > sum[a][0] / sum[a][1]) ? i : a, -1), full = sum.filter(x => x[1] && x[0] === x[1]).length;
  const tile = (k, v, s) => `<div class="rtile"><h3>${esc(k)}</h3><p><b>${esc(v)}</b> ${esc(s)}</p></div>`;
  let late = ''; if (wk) { const ws = Array.from({ length: 8 }, (_, i) => addD(monday(t), -7 * i)).filter(d => d >= monday(bornOn(wk)) || (wk.ticks || {})[d]), ok = ws.filter(d => { const [a, b] = ran(wk, d); return b && a === b; }).length; late = tile(wk.title, `${ok} de ${ws.length}`, ws.length === 1 ? 'semana até agora' : 'últimas semanas'); }
  const names = [...new Map(l.map(r => [low(r.title), r.title])).entries()];
  return `<section class="card rweek" aria-label="Como foi a semana"><div class="rside">${l.length ? tile('Melhor dia', best < 0 ? 'Ainda não' : fDay(ds[best]), best < 0 ? '' : `${sum[best][0]} de ${sum[best][1]} passos`) + tile('Tudo feito', full, full === 1 ? 'dia completo' : 'dias completos') : ''}${late}</div>
  ${l.length ? `<div class="rchart"><header><button type="button" class="round" id="rw-prev" data-a="rwGo" data-k="-1" aria-label="Semana anterior">${ic('left')}</button><h2>${fD(m)} a ${fD(ds[6])}</h2><button type="button" class="round" id="rw-next" data-a="rwGo" data-k="1" aria-label="Próxima semana"${m >= monday(t) ? ' disabled' : ''}>${ic('right')}</button></header>
  <ul>${ds.map((d, i) => { const [a, b] = sum[i], say = `${fLong(d)}: ${d > t ? 'ainda vai chegar' : b ? `${a} de ${b} passos` : 'nenhuma rotina ainda'}`; return `<li data-tip="${esc(say)}" aria-label="${esc(say)}"${d === t ? ' class="now"' : ''}><small>${b ? `${a}/${b}` : '&nbsp;'}</small><i><b style="height:${b ? a / b * 100 : 0}%"></b></i><span>${fDay(d)}</span></li>`; }).join('')}</ul></div>
  <div class="rgrid">${names.map(([k, n]) => { const g = l.filter(r => low(r.title) === k); return `<div class="rtile"><h3>${esc(n)}</h3><ul>${ds.map(d => { const [a, b] = d > t ? [0, 0] : sumRan(g, d); return `<li class="${b && a === b ? 'full' : a ? 'some' : ''}" aria-label="${esc(`${fLong(d)}: ${b ? `${a} de ${b}` : 'nada ainda'}`)}"><b>${fDay(d)[0]}</b><small>${b ? `${a}/${b}` : '&nbsp;'}</small></li>`; }).join('')}</ul></div>`; }).join('')}</div>` : ''}</section>`;
}
function thoughtBar() {
  const l = all('thought').sort((a, b) => (b.created || 0) - (a.created || 0));
  return `<form class="catch" data-f="thought">${ic('edit')}<input type="text" id="qa-thought" value="${esc(S.qa['qa-thought'] || '')}" placeholder="Anote um pensamento, organize depois" aria-label="Anote um pensamento, organize depois" autocomplete="off"><button class="round go" aria-label="Salvar pensamento">${ic('plus')}</button></form>${l.length ? `<section class="caught" aria-label="Pensamentos para organizar"><h2>Para organizar <b>${l.length}</b></h2><ul>${l.map(x => `<li><button type="button" class="t" data-a="edit" data-id="${esc(x.id)}">${esc(x.title)}</button><div>${btn('Tarefa', 'sortTo', { id: x.id, k: 'task' }, 'sm')}${btn('Calendário', 'sortTo', { id: x.id, k: 'appt' }, 'sm')}${xBtn(x)}</div></li>`).join('')}</ul></section>` : ''}`;
}
PAGES.routines = () => thoughtBar() + head('um passinho por vez', `<em>Rotinas</em> <button type="button" class="info" data-a="routineInfo" id="rinfo" aria-expanded="${!!S.sub.rinfo}" aria-label="Como as rotinas funcionam">i</button>`, { sub: 'Listas que se limpam sozinhas toda manhã, toda semana ou uma vez por mês.' + (routines().length ? '' : ' Toque em uma abaixo para adicionar e depois ajuste os passos do seu jeito.'), side: folder(folderOf('routines'), 'art') })
  + (S.sub.rinfo ? '<p class="card rinfo">Toque em um passo para marcar. As listas da manhã e da noite recomeçam à meia-noite, as semanais na segunda-feira e as mensais no dia 1º. Toque no nome da rotina para mudar os passos, colocar uma marca ou excluir.</p>' : '')
  + `<div class="rcols">${WHEN.slice(0, 2).map(([k, n]) => routineCol(k, n)).join('')}<div>${WHEN.slice(2).map(([k, n]) => routineCol(k, n)).join('')}</div></div>` + routineWeek();

Object.assign(MORE, {
  tick: d => {
    const r = get(d.id); if (!r) return; const k = tickKey(r, today()), old = r.ticks || {}, keep = addD(today(), -420), live = new Set((r.steps || []).map(s => s.id));
    const on = Object.fromEntries(Object.entries(old[k]?.d || {}).filter(([i]) => live.has(i))); on[d.i] ? delete on[d.i] : on[d.i] = 1;
    put({ ...r, ticks: { ...Object.fromEntries(Object.entries(old).filter(([x]) => x >= keep)), [k]: { n: live.size, d: on } } });
    if (on[d.i] && Object.keys(on).length === live.size) toast(`${r.title}: tudo feito.`);
  },
  kit: d => { const [when, title, st] = KITS[+d.k]; put({ type: 'routine', title, when, steps: st.map(t => ({ id: uid(), t, b: '' })) }); },
  routineStep: d => { openForm('routine', get(d.id)); $('#f-steps [data-a=stepAdd]')?.click(); },
  routineInfo: () => { S.sub.rinfo = !S.sub.rinfo; render(); },
  rwGo: d => { const m = addD(S.rw, 7 * d.k); if (m <= monday(today())) S.rw = m; render(); },
  sortTo: d => { const i = get(d.id); if (i) openForm(d.k, { ...i, type: d.k, date: today(), cat: d.k === 'task' ? 'todo' : 'appt', done: false }); }
});
FORMS.thought = () => { const i = $('#qa-thought'), t = i.value.trim(); if (t) { delete S.qa['qa-thought']; i.value = ''; put({ type: 'thought', title: t }); } $('#qa-thought').focus(); };
