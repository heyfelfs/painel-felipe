// Habits, water, sleep, mood, the page for each day, and the library.

/* ---------- one record per day: mood, energy, water, gratitude, photos, wins ---------- */
const dayOf = d => get('day-' + d) || { id: 'day-' + d, type: 'day', date: d };
const setDay = (d, o, quiet) => put({ ...dayOf(d), ...o }, quiet);
const waterOn = d => num(dayOf(d).garrafas), waterGoal = () => Math.max(1, Math.min(12, Math.round(num(S.set.metaGarrafas)) || 4)); // garrafas de 500 ml
const sleepLog = d => all('log').filter(x => x.metric === 'sleep' && x.date === d).sort((a, b) => (b.updated || 0) - (a.updated || 0))[0];
const sleepOn = d => { const l = sleepLog(d); return l ? num(l.value) : null; };
const pagesOn = d => all('book').reduce((a, b) => a + Math.max(0, num((b.read || {})[d])), 0);
const saveSleep = v => { const d = today(), l = sleepLog(d); return put({ ...(l || { type: 'log', metric: 'sleep', date: d }), value: v }); };

const MOODS = [['Péssimo', '#aebbd2', 'M15 31q7-7 14 0'], ['Pra baixo', '#c3cce0', 'M16 30q6-4 12 0'], ['Ok', '#f0dea0', 'M16 29h12'], ['Bem', '#f5c9a3', 'M15 27q7 6 14 0'], ['Ótimo', '#ee8fb8', 'M14 25h16q-2 9-8 9t-8-9z']];
const face = (n, c = '') => { const m = MOODS[n - 1]; return m ? `<svg class="face ${c}" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="21" fill="${m[1]}"/><ellipse cx="16" cy="13" rx="10" ry="6" fill="#fff" opacity=".35"/><circle cx="16" cy="19" r="2.200" fill="#3f1030"/><circle cx="28" cy="19" r="2.200" fill="#3f1030"/><path d="${m[2]}" fill="${n === 5 ? '#3f1030' : 'none'}" stroke="#3f1030" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>` : ''; };
const moodPick = d => { const v = num(dayOf(d).mood); return `<div class="moods" role="group" aria-label="Humor">${MOODS.map(([n], i) => `<button type="button" id="mood-${i + 1}" class="mood${v === i + 1 ? ' on' : ''}" aria-pressed="${v === i + 1}" data-a="mood" data-d="${d}" data-k="${i + 1}">${face(i + 1)}<span>${n}</span></button>`).join('')}</div>`; };
const slide = (id, c, v, min, max, label, o = {}) => `<input type="range" class="slide" id="${id}" data-c="${c}"${data(o)} min="${min}" max="${max}" value="${v}" aria-label="${esc(label)}" style="--p:${max > min ? (v - min) / (max - min) * 100 : 0}%">`;
const energy = d => { const v = num(dayOf(d).energy); return `<div class="energy"><p><b>Energia</b><span id="en-out">${v ? v + ' de 10' : 'Deslize para marcar'}</span></p>${slide('en-in', 'energy', v || 5, 1, 10, 'Energia de 1 a 10', { d })}</div>`; };

/* ---------- água, em garrafas de 500 ml ---------- */
const litros = n => n * 500 >= 1000 ? nb(n / 2) + ' L' : nb(n * 500) + ' ml';
function waterCard() {
  const n = waterOn(today()), g = waterGoal(), y = k => k ? 140 - Math.min(1, k / g) * 140 : 175, was = S.pour ?? n; S.pour = null;
  const forma = 'M87 20v24q0 11-15 19-19 10-19 32v91q0 19 19 19h56q19 0 19-19V95q0-22-19-32-15-8-15-19V20z';
  return `<section class="card water" id="c-water"><header><div><h2>Beber água</h2><p class="sub"><b>${nb(n)}</b> de ${plural(g, 'garrafa')}</p><p class="sub">${litros(n)} de ${litros(g)}</p></div></header>
  <button type="button" class="glass" id="glass" data-a="pour" data-k="1" aria-label="Toque na garrafa para adicionar uma de 500 ml. ${nb(n)} de ${g} até agora"><svg viewBox="0 0 200 226" aria-hidden="true"><defs><clipPath id="gl"><path d="${forma}"/></clipPath><linearGradient id="wg" x2="0" y2="1"><stop offset="0" stop-color="#8fbce0"/><stop offset="1" stop-color="#4f86ba"/></linearGradient></defs>
  <ellipse cx="100" cy="213" rx="54" ry="7" fill="#4f86ba" opacity=".22"/><g clip-path="url(#gl)"><rect width="200" height="226" fill="#fff" opacity=".35"/><g class="wat" style="--y:${y(n)}px;--y0:${y(was)}px"><rect y="62" width="200" height="300" fill="url(#wg)"/><ellipse cx="100" cy="62" rx="50" ry="4" fill="#c4dff2"/></g>${was < n ? '<path class="stream" d="M100 0v200" stroke="#8fbce0" stroke-width="9" stroke-linecap="round"/>' : ''}</g>
  <path d="${forma}" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><path d="M81 17h38" stroke="#fff" stroke-width="8" stroke-linecap="round"/><path d="M65 96v84" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/><g stroke="#fff" stroke-width="2.500" stroke-linecap="round" opacity=".9">${Array.from({ length: g - 1 }, (_, i) => `<path d="M144 ${62 + 140 - (i + 1) / g * 140}h-15"/>`).join('')}</g></svg></button>
  <div class="pour"><button type="button" class="round" id="water-less" data-a="pour" data-k="-1" aria-label="Tirar uma garrafa"${n ? '' : ' disabled'}>${ic('minus')}</button><button type="button" class="btn" id="water-more" data-a="pour" data-k="1" aria-label="Adicionar 1 garrafa de 500 ml">${ic('plus')}1 garrafa</button></div></section>`;
}

/* ---------- sleep ---------- */
const moonAt = v => { const a = Math.PI * (1 - Math.min(12, v) / 12); return [120 + 95 * Math.cos(a), 118 - 95 * Math.sin(a)].map(n => Math.round(n * 10) / 10); };
const sleepSay = v => v == null ? 'Quantas horas você dormiu esta noite?' : v < 6 ? 'Noite curta. Pegue leve hoje.' : v < 7 ? 'Um pouco curta. Seja gentil com você.' : v <= 9.5 ? 'Bom descanso. Muito bem.' : 'Um sono longo e profundo.';
function sleepCard() {
  const t = today(), v = sleepOn(t), k = v ?? 7, [x, y] = moonAt(k), m = monday(t);
  return `<section class="card sleep"><h2>Sono</h2><p class="sub" id="sl-say">${sleepSay(v)}</p>
  <svg id="dial" viewBox="0 0 240 140" role="slider" tabindex="0" aria-label="Horas de sono" aria-valuemin="0" aria-valuemax="12" aria-valuenow="${k}" aria-valuetext="${v == null ? 'Sem registro ainda' : nb(v) + ' horas'}" data-v="${k}"><g fill="#fff" opacity=".7"><circle cx="30" cy="20" r="1.200"/><circle cx="206" cy="14" r="1.500"/><circle cx="84" cy="48" r="1"/><circle cx="168" cy="58" r="1.200"/><circle cx="220" cy="62" r="1"/></g><path d="M25 118A95 95 0 0 1 215 118" fill="none" stroke="#5b5aa0" stroke-width="4" stroke-linecap="round"/><path id="arc" d="M25 118A95 95 0 0 1 215 118" pathLength="12" fill="none" stroke="#f3dc93" stroke-width="5" stroke-linecap="round" stroke-dasharray="${v == null ? 0 : Math.min(12, k)} 24"/><text x="120" y="106" class="hrs" id="sl-n">${v == null ? '?' : nb(v)}<tspan class="h"> h</tspan></text><text x="120" y="128">Arraste a lua</text><g id="moon" transform="translate(${x} ${y})"><circle r="24" fill="#f3dc93" opacity=".22"/><circle r="15" fill="#fbeeb5"/><circle cx="-4" cy="-3" r="2.600" fill="#ecd68b"/><circle cx="5" cy="5" r="2" fill="#ecd68b"/></g></svg>
  <ul class="nights">${[0, 1, 2, 3, 4, 5, 6].map(i => { const d = addD(m, i), h = sleepOn(d); return `<li aria-label="${fLong(d)}: ${h == null ? 'sem registro' : nb(h) + ' horas'}" data-tip="${fDay(d)}: ${h == null ? 'sem registro' : nb(h) + ' horas'}"><i><b style="height:${h == null ? 0 : Math.min(100, h / 10 * 100)}%" class="${h >= 7 ? 'ok' : ''}"></b></i>${fDay(d)[0]}</li>`; }).join('')}</ul></section>`;
}

/* ---------- habits ---------- */
const HC = { blue: ['Azul', '#b5d1ea', '#4f86ba'], peach: ['Pêssego', '#f6cfc0', '#dd8a68'], lilac: ['Lilás', '#d6cdf5', '#7d6bc4'], pink: ['Rosa', '#fbc3d8', '#d23f82'], sage: ['Sálvia', '#bfdcc8', '#55936b'], honey: ['Mel', '#f0d9ae', '#a87a1f'] };
const HCK = Object.keys(HC), TRACK = [['', 'Eu mesmo marco'], ['garrafas', 'Garrafas de água que eu bebo'], ['sleep', 'Horas de sono que registro'], ['pages', 'Páginas que leio']];
const STARTERS = [['Beber água', '', 'blue', 'garrafas', 4], ['Me mexer 30 minutos', '30 min', 'peach', '', ''], ['Dormir 7 horas', '', 'lilac', 'sleep', 7], ['Alongar', '', 'pink', '', ''], ['Meditar', '10 min', 'sage', '', ''], ['Ler 20 páginas', '', 'honey', 'pages', 20]];
const habits = () => all('habit').sort((a, b) => (a.created || 0) - (b.created || 0));
const habitNow = (h, d) => h.track === 'garrafas' ? waterOn(d) : h.track === 'sleep' ? sleepOn(d) || 0 : h.track === 'pages' ? pagesOn(d) : (h.doneOn || {})[d] ? 1 : 0;
const habitGoal = h => h.track === 'garrafas' ? num(h.goal) || waterGoal() : h.track === 'sleep' ? num(h.goal) || 7 : h.track === 'pages' ? num(h.goal) || 20 : 1;
const habitDone = (h, d) => habitNow(h, d) >= habitGoal(h);
const streak = h => { let d = today(), n = 0; if (!habitDone(h, d)) d = addD(d, -1); while (n < 730 && habitDone(h, d)) { n++; d = addD(d, -1); } return n; };
const flower = (c, on, i) => `<svg class="flower" viewBox="0 0 48 70" aria-hidden="true"><path d="M24 70V${on ? 26 : 44}M24 58q-13 0-15-10 13-1 15 10zM24 52q12-1 15-11-13-1-15 11z" fill="#5f9a6d" stroke="#5f9a6d" stroke-width="2.400"/>${on ? (i % 3 === 2 ? `<g fill="${c}">${[8, 15, 22, 29].map((y, k) => `<ellipse cx="${18 - k}" cy="${y}" rx="5" ry="4"/><ellipse cx="${30 + k}" cy="${y}" rx="5" ry="4"/>`).join('')}<circle cx="24" cy="4" r="4"/></g>` : `<g transform="translate(24 20)"><g fill="${c}">${Array.from({ length: i % 3 ? 10 : 6 }, (_, k) => `<ellipse cy="-10" rx="${i % 3 ? 3.4 : 5.6}" ry="8" transform="rotate(${k * (i % 3 ? 36 : 60)})"/>`).join('')}</g><circle r="5" fill="#fbe7a8"/></g>`) : `<path d="M24 46q-7-7 0-15 7 8 0 15z" fill="${c}" opacity=".75"/>`}</svg>`;
function habitTile(h, i) {
  const d = today(), on = habitDone(h, d), n = habitNow(h, d), g = habitGoal(h), [, bg, fg] = HC[h.color] || HC[HCK[i % 6]], s = streak(h), u = { garrafas: 'garrafas', sleep: 'horas', pages: 'páginas' }[h.track];
  return `<li class="habit${on ? ' on' : ''}" style="--h:${bg};--f:${fg}"><button type="button" class="hck" role="checkbox" aria-checked="${on}" aria-label="${esc(h.title)}${u ? `, ${nb(n)} de ${g} ${u}` : ''}" id="hb-${esc(h.id)}" data-a="habit" data-id="${esc(h.id)}" data-d="${d}" style="--q:${Math.min(100, n / g * 100)}%">${ic('check')}</button>${s > 1 ? `<span class="fire" title="Dias seguidos">${s} dias</span>` : ''}<button type="button" class="t" data-a="edit" data-id="${esc(h.id)}">${esc(h.title)}</button><small>${esc(u ? `${nb(n)} de ${g} ${u}` : on ? 'Feito' : h.note || 'Toque no círculo')}</small>${flower(fg, on, i)}</li>`;
}
function habitCard() {
  const l = habits(), d = today(), n = l.filter(h => habitDone(h, d)).length, un = STARTERS.map((s, i) => [s, i]).filter(([s]) => !l.some(h => low(h.title) === low(s[0])));
  return `<section class="card habits" id="c-habits"><header><div><h2>Hábitos</h2><p class="sub">${l.length ? `${plural(n, 'feito')} de ${l.length}${n === l.length ? '. Olha só o seu jardim.' : ''}` : 'Escolha um ou dois para começar. Cada um faz crescer uma flor quando você cumpre.'}</p></div>${l.length && S.route !== 'habits' ? btn('Ver o mês', 'goto', { p: 'habits' }, 'sm') : ''}</header>${l.length ? `<ul class="garden">${l.map(habitTile).join('')}</ul>` : `<div class="starters">${un.map(([s, i]) => btn('+ ' + s[0], 'starter', { k: i }, 'dash')).join('')}</div>`}${addBtn(l.length ? 'Adicionar hábito' : 'Criar o meu', 'habit')}</section>`;
}
function habitMonth() {
  const m = S.month || (S.month = ym(today())), n = lastDay(+m.slice(0, 4), +m.slice(5)), t = today(), l = habits(), ds = Array.from({ length: n }, (_, i) => `${m}-${p2(i + 1)}`);
  return `<div class="strip">${stepper(fMon(m), 'monthGo')}</div>${card('Mapa <em>de hábitos</em>', l.length ? `<div class="track" tabindex="0" role="region" aria-label="Pontos dos hábitos de ${esc(low(fMon(m)))}"><table><thead><tr><th scope="col">Hábito</th>${ds.map(d => `<th scope="col"${d === t ? ' class="now"' : ''}>${+d.slice(8)}</th>`).join('')}</tr></thead><tbody>${l.map((h, i) => `<tr style="--f:${(HC[h.color] || HC[HCK[i % 6]])[2]}"><th scope="row"><button type="button" class="t" data-a="edit" data-id="${esc(h.id)}">${esc(h.title)}</button></th>${ds.map(d => { const on = habitDone(h, d); return `<td>${h.track || d > t ? `<i class="hd${on ? ' on' : ''}${d > t ? ' off' : ''}" role="img" aria-label="${fD(d)} ${on ? 'feito' : 'não feito'}"></i>` : `<button type="button" class="hd${on ? ' on' : ''}" id="hd-${esc(h.id)}-${d}" data-a="habit" data-id="${esc(h.id)}" data-d="${d}" aria-pressed="${on}" aria-label="${esc(h.title)}, ${fD(d)}"></button>`}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div><p class="sub">Toque em um ponto para preencher um dia que passou. Água, sono e leitura se preenchem sozinhos.</p>` : '<p class="empty">Nenhum hábito ainda. Adicione um ou escolha uma sugestão na página Hoje.</p>')}`;
}

PAGES.habits = () => { const l = habits(), n = l.filter(h => habitDone(h, today())).length; return head('pouquinho a pouquinho', 'Meus <em>hábitos</em>', { sub: l.length ? `${plural(n, 'feito')} de ${l.length} hoje.` : 'Comece com um. Dá para adicionar mais depois.', side: folderFor('habits', 'art') }) + habitCard() + (l.length ? habitMonth() : ''); };

/* ---------- week of rings and top three, for Today ---------- */
function weekRings() {
  const t = today(), m = S.tw || (S.tw = monday(t)), ds = [0, 1, 2, 3, 4, 5, 6].map(i => addD(m, i)), l = habits(), past = ds.filter(d => d <= t), dn = past.reduce((a, d) => a + l.filter(h => habitDone(h, d)).length, 0), of = past.length * l.length;
  return `<section class="rings"><header><h2>${fD(m)} a ${fD(ds[6])}</h2><div>${`<button type="button" class="round" id="tw-prev" data-a="ringGo" data-k="-1" aria-label="Semana anterior">${ic('left')}</button>${m !== monday(t) ? btn('Esta semana', 'ringGo', { k: 0 }, 'sm') : ''}<button type="button" class="round" id="tw-next" data-a="ringGo" data-k="1" aria-label="Próxima semana">${ic('right')}</button>`}</div></header><div class="rday">${ds.map(d => { const k = l.length && d <= t ? l.filter(h => habitDone(h, d)).length / l.length : 0, md = num(dayOf(d).mood); return `<button type="button" id="rg-${d}" class="${d === t ? 'now' : ''}" data-a="calDay" data-d="${d}" aria-label="Abrir ${fLong(d)}"><span>${fDay(d)}</span><i style="--q:${k * 100}%"><b>${+d.slice(8)}</b></i>${md ? face(md) : '<em></em>'}</button>`; }).join('')}</div><p>${of ? `${Math.round(dn / of * 100)}%, ${dn} de ${of} hábitos feitos${m === monday(t) ? ' até agora' : ''}. ` : ''}Toque em um dia para abrir a página dele.</p></section>`;
}
const starBtn = t => { const on = t.top === today(); return `<button type="button" class="star${on ? ' on' : ''}" id="st-${esc(t.id)}" data-a="top" data-id="${esc(t.id)}" aria-pressed="${on}" aria-label="${on ? 'Tirar das' : 'Colocar nas'} três principais: ${esc(t.title)}">${ic('star', on ? 'full' : '')}</button>`; };
const topThree = () => all('task').filter(t => t.top === today()).sort((a, b) => (a.topAt || 0) - (b.topAt || 0));
function topCard() {
  const l = topThree();
  return card('Três principais <em>de hoje</em>', (l.length ? `<ul class="top3">${l.map(t => { const d = taskDay(t), on = isDone(t, d); return `<li class="row${on ? ' done' : ''}">${ck(on, 'done', { id: t.id, d, i: 'top' }, t.title).replace(`id="ck-${esc(t.id)}`, `id="tk-${esc(t.id)}`)}<div class="body"><button type="button" class="t" data-a="edit" data-id="${esc(t.id)}">${esc(t.title)}</button></div>${starBtn(t).replace('id="st-', 'id="ts-')}</li>`; }).join('')}</ul>` : '<p class="empty">Só três. Escreva uma aqui ou toque na estrela de qualquer tarefa.</p>') + (l.length < 3 ? `<form class="quick" data-f="qtop"><input type="text" id="qa-top" value="${esc(S.qa['qa-top'] || '')}" placeholder="${['A coisa que mais importa', 'E a segunda', 'Mais uma e pronto'][l.length]}" aria-label="Adicionar às três principais" autocomplete="off"><button class="btn main">Adicionar</button></form>` : ''), { n: '01', id: 'c-top', cls: 'topc' });
}

/* ---------- scenery ---------- */
const scene = k => ceuDoTema(desenho(k), k);
function desenho(k) {
  const petals = (n, c) => Array.from({ length: n }, (_, i) => `<ellipse cx="${(i * 137 + 40) % 1200}" cy="${60 + (i * 71) % 200}" rx="4" ry="2.500" transform="rotate(${i * 40} ${(i * 137 + 40) % 1200} ${60 + (i * 71) % 200})" fill="${c}"/>`).join('');
  const puff = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}"><circle r="46"/><circle cx="50" cy="14" r="38"/><circle cx="-48" cy="16" r="36"/><circle cx="18" cy="-26" r="36"/><circle cx="-24" cy="-22" r="32"/></g>`;
  if (k === 'day') return `<svg class="scn" viewBox="0 0 1200 330" preserveAspectRatio="xMaxYMax slice" aria-hidden="true"><defs><linearGradient id="sk" x2="0" y2="1"><stop offset="0" stop-color="#cfd9f3"/><stop offset=".55" stop-color="#f9dbe6"/><stop offset="1" stop-color="#fdeaf0"/></linearGradient><linearGradient id="fa"><stop offset="0" stop-color="#fdeaf0"/><stop offset=".62" stop-color="#fdeaf0" stop-opacity="0"/></linearGradient></defs><rect width="1200" height="330" fill="url(#sk)"/><circle cx="905" cy="84" r="42" fill="#fff3cf"/><g fill="#fff" opacity=".85"><ellipse cx="1010" cy="100" rx="60" ry="11"/><ellipse cx="985" cy="92" rx="30" ry="11"/><ellipse cx="560" cy="66" rx="46" ry="8"/></g><path d="M390 246L640 104q30-16 60 0l250 142z" fill="#a9b4d6"/><path d="M566 146l74-42q30-16 60 0l74 42-34 12-28-14-30 18-34-18-34 18z" fill="#fff"/><path d="M0 240q300-22 600-6t600-8v30H0z" fill="#f7b3cc"/><path d="M0 250h1200v80H0z" fill="#c9dcef"/><g stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"><path d="M420 272h90M640 284h130M820 268h70M300 290h60"/></g><path d="M1088 330q12-70 4-110l18-2q0 60 12 112z" fill="#7a3a52"/>${puff(1100, 196, 1.15, '#f59cbf')}${puff(1160, 176, .8, '#f9b8d0')}${puff(1040, 214, .7, '#fbc9db')}<path d="M0 306q200-16 420-6t420-4 360 2v32H0z" fill="#b9d6a4"/><path d="M1200 0H960q60 26 130 24t110 26z" fill="#7a3a52" opacity=".0"/>${petals(16, '#f27fb0')}<rect width="1200" height="330" fill="url(#fa)"/></svg>`;
  if (k === 'night') return `<svg class="scn" viewBox="0 0 1200 330" preserveAspectRatio="xMaxYMax slice" aria-hidden="true"><defs><linearGradient id="sk" x2="0" y2="1"><stop offset="0" stop-color="#2b1c55"/><stop offset=".7" stop-color="#6f3b78"/><stop offset="1" stop-color="#a84f7e"/></linearGradient></defs><rect width="1200" height="330" fill="url(#sk)"/><g fill="#fff" opacity=".7">${Array.from({ length: 34 }, (_, i) => `<circle cx="${(i * 173 + 20) % 1200}" cy="${(i * 47) % 170}" r="${i % 3 ? 1.2 : 2}"/>`).join('')}</g><circle cx="905" cy="84" r="42" fill="#fff3cf"/><path d="M0 250q240-40 480-18t420-20 300 20v98H0z" fill="#3a2360"/><path d="M0 266h1200v64H0z" fill="#4b2f70"/>${[[700, 74, 1.1], [790, 188, .75], [1010, 160, 1.1], [1100, 80, .9], [1150, 210, .8], [690, 214, .6], [900, 222, .55]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="30" fill="#ffc46b" opacity=".2"/><path d="M-10-14h20l3 24h-26z" fill="#ffc46b"/><path d="M-7 10h14v4H-7z" fill="#d98a35"/></g>`).join('')}<g stroke="#ffc46b" stroke-width="3" stroke-linecap="round" opacity=".5"><path d="M580 292h50M690 304h70M1000 296h80M460 306h40"/></g></svg>`;
  const G = { sea: ['#8cc3d3', '#bfe0e6'], dusk: ['#a58bc4', '#f3bfc4'], reef: ['#7fbccb', '#c3e2e6'], board: ['#f6b4cd', '#fbdce7'] }[k];
  return `<svg class="scn soft" viewBox="0 0 700 170" preserveAspectRatio="xMaxYMid slice" aria-hidden="true"><defs><linearGradient id="s1" x2="0" y2="1"><stop offset="0" stop-color="${G[1]}"/><stop offset="1" stop-color="${G[0]}"/></linearGradient></defs><rect width="700" height="170" fill="url(#s1)"/><g stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".55" fill="none"><path d="M260 40q40-6 80 0M420 66q50-6 90 0M560 34q40-6 90 0M340 96q40-6 70 0M590 92q30-5 60 0"/></g>${k === 'reef' ? '<g class="x"><g fill="none" stroke="#f3c178" stroke-width="7" stroke-linecap="round"><path d="M560 130V80M560 104l-18-18M560 96l17-22"/></g><g fill="#c79ad6"><circle cx="630" cy="72" r="34"/></g><path d="M630 130V56M630 90l-18-20M630 90l18-20" stroke="#9d6db3" stroke-width="3" fill="none"/></g>' : ''}</svg>`;
}

/* ---------- the page for one day ---------- */
const dayStrip = d => { const t = today(), end = addD(d, 6) <= t ? addD(d, 6) : d > t ? addD(d, 6) : t; return `<div class="dstrip" role="group" aria-label="Dias">${Array.from({ length: 14 }, (_, i) => addD(end, i - 13)).map(x => { const m = num(dayOf(x).mood); return `<button type="button" id="ds-${x}" class="${x === d ? 'on' : ''}" aria-pressed="${x === d}" aria-label="${fLong(x)}${m ? ', ' + MOODS[m - 1]?.[0] : ''}" data-a="calDay" data-d="${x}"><span>${fDay(x)}</span><b>${+x.slice(8)}</b><i style="background:${MOODS[m - 1]?.[1] || 'transparent'}"></i></button>`; }).join('')}</div>`; };
function dayWins(d) {
  const w = [], add = (t, s, it, un) => w.push({ t, s, it, un });
  for (const g of all('goal')) { if (g.done && g.doneAt === d) add(g.title, 'Meta alcançada', g, { id: g.id }); for (const s of g.steps || []) if (s.done && s.doneAt === d) add(s.t, g.title, g, { id: g.id, i: s.id }); }
  for (const g of all('mgoal')) if (g.done && g.doneAt === d) add(g.title, 'Meta do mês', g, { id: g.id });
  for (const g of all('bucket')) if (g.done && g.doneAt === d) add(g.title, 'Sonho de vida', g, { id: g.id });
  for (const g of all('pic')) if (g.done && g.doneAt === d) add(g.title || 'Um sonho', 'Quadro de visão', g, { id: g.id });
  return w;
}
const openGoals = d => [...all('mgoal').filter(g => !g.done && g.month === ym(d)).map(g => ({ t: g.title, s: 'Meta do mês', id: g.id })), ...all('goal').filter(g => !g.done).flatMap(g => [...(g.steps || []).filter(s => !s.done).map(s => ({ t: s.t, s: g.title, id: g.id, i: s.id })), { t: g.title, s: 'A meta inteira', id: g.id }])];
function dayPage(d, plan) {
  const D0 = dayOf(d), fut = d > today(), ph = (D0.photos || []).filter(imgSrc), wins = dayWins(d), own = D0.wins || [], og = openGoals(d), hs = habits(), did = all('task').filter(t => t.repeat ? (t.doneOn || {})[d] : t.done && t.doneAt === d).length;
  const live = (k, ph, l) => `<input type="text" id="d-${k}" data-live="${k}" data-d="${d}" value="${esc(D0[k] || '')}" placeholder="${ph}" aria-label="${l}" autocomplete="off">`;
  const planCard = card(fut ? 'Planos' : 'Planos desse dia', plan + btn('+ Adicionar a este dia', 'new', { type: 'appt', date: d }, 'dash'), { cls: 'plan' });
  const note = card(fut ? 'Uma nota para este dia' : 'Como foi o dia', `<textarea class="page" id="d-note" data-live="note" data-d="${d}" rows="6" placeholder="${fut ? 'Algo para lembrar?' : 'O que aconteceu? O que você sentiu?'}" aria-label="Notas sobre este dia">${esc(D0.note || '')}</textarea>`);
  const photos = card('Fotos', (ph.length ? `<div class="snaps">${ph.map((id, i) => `<button type="button" class="snap" data-a="snap" data-d="${d}" data-k="${esc(id)}" aria-label="Abrir foto ${i + 1}"><img src="${imgSrc(id)}" alt="Foto ${i + 1} de ${fLong(d)}" loading="lazy"></button>`).join('')}</div>` : '') + upBtn('Adicionar fotos', 'dayphotos', { d }));
  return `${dayStrip(d)}<div class="stacks day2${fut ? '' : ' past'}"><div>${fut ? planCard + note + photos : note + photos + planCard}</div><div>
  ${card('Humor', moodPick(d) + energy(d))}
  ${card('Gratidão por', `<div class="thanks">${live('g1', 'Alguém', 'Alguém por quem sou grato')}${live('g2', 'Algo pequeno', 'Algo pequeno pelo qual sou grato')}${live('g3', 'Algo de hoje', 'Algo de hoje pelo qual sou grato')}</div>`)}
  ${card('Metas <em>cumpridas</em>', (wins.length + own.length ? `<ul class="rows">${wins.map(w => `<li class="row">${ck(true, 'unwin', { ...w.un, d }, w.t)}<div class="body"><button type="button" class="t" data-a="edit" data-id="${esc(w.it.id)}">${esc(w.t)}</button><div class="sub">${esc(w.s)}</div></div></li>`).join('')}${own.map(w => `<li class="row"><span class="tickd">${ic('check')}</span><div class="body"><span class="t">${esc(w.t)}</span></div><button type="button" class="x" data-a="winDel" data-d="${d}" data-i="${esc(w.id)}" aria-label="Remover ${esc(w.t)}">${ic('x')}</button></li>`).join('')}</ul>` : '<p class="empty">Grande ou pequena, conta.</p>') + `<form class="quick" data-f="qwin" data-d="${d}"><input type="text" id="qa-win" value="${esc(S.qa['qa-win'] || '')}" placeholder="Eu consegui..." aria-label="Uma meta que cumpri" autocomplete="off"><button class="btn main">Adicionar</button></form>` + (did ? `<p class="sub">Tarefas concluídas neste dia: ${did}.</p>` : '') + (og.length ? `<details${S.sub.og ? ' open' : ''} data-keep="og"><summary>Marcar uma das minhas metas</summary><ul class="rows">${og.slice(0, 30).map(g => `<li class="row">${ck(false, 'winGoal', { id: g.id, ...(g.i ? { i: g.i } : {}), d }, g.t)}<div class="body"><span class="t">${esc(g.t)}</span><div class="sub">${esc(g.s)}</div></div></li>`).join('')}</ul></details>` : ''))}
  ${hs.length && !fut ? card('Hábitos', `<ul class="hlist">${hs.map((h, i) => { const on = habitDone(h, d); return `<li style="--f:${(HC[h.color] || HC[HCK[i % 6]])[2]}">${h.track ? `<i class="hd${on ? ' on' : ''}"></i>` : `<button type="button" class="hd${on ? ' on' : ''}" id="hl-${esc(h.id)}" data-a="habit" data-id="${esc(h.id)}" data-d="${d}" aria-pressed="${on}" aria-label="${esc(h.title)}"></button>`}<span>${esc(h.title)}</span></li>`; }).join('')}</ul>`) : ''}</div></div>`;
}
const upBtn = (label, id, o = {}, cls = 'dash') => S.assets ? `<label class="btn ${cls}">${ic('photo')}<span>${S.up === id ? 'Enviando' : label}</span><input type="file" accept="image/*" multiple data-up="${id}"${data(o)}></label>` : `<p class="sub">${S.mode === 'account' && !S.assetsKnown ? 'Verificando o espaço para imagens.' : 'Este navegador não deixou guardar imagens.'}</p>`;
async function upload(files, id, each) {
  const l = [...files].filter(f => /^image\//.test(f.type)).slice(0, 20); if (!l.length) return toast('Escolha um arquivo de imagem.');
  S.up = id; render(); let n = 0, full = false;
  for (const f of l) try { const r = await S.assets.upload(await shrink(f)); each(r.id); n++; } catch (e) { if (e?.code === 'quota_or_state') { full = true; break; } }
  S.up = ''; render();
  toast(full ? 'O espaço para imagens acabou. Remova algumas e tente de novo.' : n === l.length ? `${plural(n, 'imagem')} no lugar.` : `${n} de ${plural(l.length, 'imagem')} no lugar. Tente as outras em JPG ou PNG.`);
}

/* ---------- library ---------- */
const BC = ['#8f2a58', '#2f3f5f', '#1f5b48', '#d1553a', '#b8801f', '#6b4fa3', '#d2608f', '#3d7d86'];
const hash = s => [...String(s || '')].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const bookC = b => BC[hash(b.title) % BC.length];
const cover = b => imgSrc(b.img) ? `<img class="cover" src="${imgSrc(b.img)}" alt="Capa de ${esc(b.title)}" loading="lazy">` : `<span class="cover made" style="--b:${bookC(b)}" aria-hidden="true"><b>${esc(b.title)}</b><small>${esc(b.author || '')}</small></span>`;
const stOf = b => b.status || 'Want to read';
const pageTxt = b => num(b.pages) ? `<b>${num(b.page)}</b> de ${num(b.pages)} páginas` : num(b.page) ? `Na página <b>${num(b.page)}</b>` : 'Ainda não começado';
const spineW = b => 38 + hash(b.title) % 13 + (String(b.title).length > 34 ? 14 : 0);
const spine = b => { const h = hash(b.title); return imgSrc(b.img) ? `<button type="button" class="bk pic" data-a="book" data-id="${esc(b.id)}" aria-label="Abrir ${esc(b.title)}">${cover(b)}</button>` : `<button type="button" class="bk" data-a="book" data-id="${esc(b.id)}" aria-label="Abrir ${esc(b.title)}" style="--b:${bookC(b)};--hh:${128 + h % 34}px;width:${spineW(b)}px"><span>${esc(b.title)}</span></button>`; };
const bookend = `<img class="bookend" src="bookend.png" alt="">`;
/* The bookcase. Levels 1 and 2 start the Next and Finished books, and a list that fills its level carries on to an empty one.
   A book added on any other level stays there ("shelf": 3). There are always five levels, and always an empty one at the bottom. */
function shelve(W, k) {
  const L = [], at = i => { while (L.length <= i) L.push({ n: L.length + 1, items: [], used: 0, tag: '' }); return L[i]; };
  const size = b => imgSrc(b.img) ? 104 * k + 11 : spineW(b) + 3, room = W - 74 * k - 64; // room left after the bookend and the plus
  const add = (l, b) => { const w = size(b); if (l.items.length && l.used + w > room) return false; l.items.push(b); l.used += w; return true; };
  const l = all('book').filter(b => stOf(b) !== 'Reading').sort((a, b) => (a.doneAt || '').localeCompare(b.doneAt || '') || (a.created || 0) - (b.created || 0) || a.id.localeCompare(b.id));
  at(1); L[0].tag = 'Want to read'; L[1].tag = 'Finished'; const own = b => num(b.shelf) >= 3 && num(b.shelf) <= 500;
  for (const b of l.filter(own).sort((a, b) => num(a.shelf) - num(b.shelf))) { let i = num(b.shelf) - 1; while (!add(at(i), b)) i++; }
  for (const [s, first] of [['Want to read', 0], ['Finished', 1]]) {
    let cur = L[first]; const mine = l.filter(b => !own(b) && stOf(b) === s); cur.count = mine.length;
    for (const b of mine) if (!add(cur, b)) { let i = 2; while (at(i).items.length || at(i).tag) i++; cur = L[i]; cur.tag = s; add(cur, b); }
  }
  at(4); if (L.at(-1).items.length) at(L.length); return L;
}
let caseEye;
function shelves() {
  const e = $('#case'); if (!e) return; const cs = getComputedStyle(e), W = e.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); if (W < 100) return;
  const L = shelve(W, parseFloat(cs.getPropertyValue('--k')) || 1); S.levels = L.length; e.dataset.w = e.clientWidth;
  e.innerHTML = L.map(l => { const name = l.tag === 'Finished' ? 'Terminados' : l.tag ? 'Próximos' : ''; return `<div class="shelfrow">${name ? `<p class="plaque">${name}${l.count !== undefined ? ` <b>${l.count}</b>` : ''}</p>` : ''}<div class="books">${l.items.map(spine).join('')}${l.items.length ? bookend : ''}<button type="button" class="bk add" id="shelf-add-${l.n}" data-a="new" data-type="book" data-status="${l.tag || 'Want to read'}"${l.tag ? '' : ` data-shelf="${l.n}"`} aria-label="Adicionar um livro em ${name && l.count !== undefined ? name : 'prateleira ' + l.n}">${ic('plus')}</button></div></div>`; }).join('');
  caseEye ||= new ResizeObserver(x => { const c = x[0].target; if (c.isConnected && +c.dataset.w !== c.clientWidth) shelves(); }); caseEye.disconnect(); caseEye.observe(e);
}
PAGES.library = () => {
  const l = all('book').sort((a, b) => (b.updated || 0) - (a.updated || 0)), by = s => l.filter(b => stOf(b) === s), now = by('Reading'), y = today().slice(0, 4), fin = l.filter(b => stOf(b) === 'Finished' && (b.doneAt || '').startsWith(y)).length, m = monday(today()), wk = [0, 1, 2, 3, 4, 5, 6].reduce((a, i) => a + pagesOn(addD(m, i)), 0);
  return head('só mais um capítulo', 'Minha <em>biblioteca</em>', { sub: `${plural(fin, 'terminado')} em ${y}. ${plural(wk, 'página')} nesta semana.`, side: btn('Adicionar livro', 'new', { type: 'book', status: 'Reading' }, 'main'), scn: 'dusk' })
    + (now.length ? `<div class="three reading">${now.map(b => `<section class="card"><button type="button" class="coverb" data-a="book" data-id="${esc(b.id)}" aria-label="Abrir ${esc(b.title)}">${cover(b)}</button><div><h2><button type="button" class="t" data-a="book" data-id="${esc(b.id)}">${esc(b.title)}</button></h2><p class="sub">${esc(b.author || '')}</p><p>${pageTxt(b)}</p>${num(b.pages) ? bar(num(b.page) / num(b.pages) * 100, `Progresso de ${b.title}`) : ''}${btn('Continuar', 'book', { id: b.id }, 'sm soft')}</div></section>`).join('')}</div>` : `<section class="card"><p class="empty">Nenhum livro aberto agora. Adicione o que está na sua cabeceira, com a foto da capa se quiser.</p></section>`)
    + `<section class="case" id="case" aria-label="Estante"></section>`;
};

/* A saved line or note keeps its highlights by word: {"3": "pink-mark"}. */
const INK = [['pink', 'Rosa', '#ff9cc6'], ['yellow', 'Amarelo', '#ffe27a'], ['green', 'Verde', '#b5e39a'], ['blue', 'Azul', '#a5d6f5'], ['purple', 'Roxo', '#d0b5f5']], PEN = [['mark', 'Destacar'], ['line', 'Sublinhar'], ['wave', 'Ondinha']];
const okInk = s => typeof s === 'string' && INK.some(i => i[0] === s.split('-')[0]) && PEN.some(p => p[0] === s.split('-')[1]);
const words = t => String(t || '').split(/\s+/).filter(Boolean);
function inked(l) {
  let out = '', cur = '', gap = '', i = 0;
  for (const k of String(l.t || '').split(/(\s+)/)) {
    if (!k) continue; if (/^\s/.test(k)) { gap = k; continue; }
    const s = okInk((l.hl || {})[i]) ? l.hl[i] : '';
    out += s === cur ? gap : (cur ? '</mark>' : '') + gap + (s ? `<mark class="${s.replace('-', ' ')}">` : ''); cur = s; gap = '';
    out += `<span data-w="${i++}">${esc(k)}</span>`;
  } return out + (cur ? '</mark>' : '');
}
function moveInk(hl, a, b) { // keep highlights on the words that did not change
  let p = 0, s = 0; while (p < a.length && p < b.length && a[p] === b[p]) p++; while (s < a.length - p && s < b.length - p && a[a.length - 1 - s] === b[b.length - 1 - s]) s++;
  return Object.fromEntries(Object.entries(hl || {}).flatMap(([k, v]) => +k < p ? [[k, v]] : +k >= a.length - s ? [[+k + b.length - a.length, v]] : []));
}
let B = null; // the open book: {id, edit}
const bk = () => B && get(B.id), saveBook = o => put({ ...bk(), ...o }), saveLine = (i, o) => saveBook({ lines: (bk().lines || []).map(l => l.id === i ? { ...l, ...o } : l) });
function setPage(v) {
  const b = bk(); v = Math.max(0, Math.round(v)); if (num(b.pages)) v = Math.min(v, num(b.pages)); const d = today(), gain = v - num(b.page); if (!gain) return drawBook(1);
  saveBook({ page: v, read: { ...b.read, [d]: Math.max(0, num((b.read || {})[d]) + gain) }, ...(stOf(b) === 'Want to read' ? { status: 'Reading' } : {}) }); drawBook(1);
}
function openBook(id) {
  let b = get(id); if (!b) return; if (b.note) b = put({ ...b, note: '', lines: [...(b.lines || []), { id: uid(), k: 'note', t: b.note, page: '' }] }, 1);
  B = { id, edit: '' }; const d = $('#book');
  d.innerHTML = `<div class="opened"><div><div class="spread" id="bk-pages"></div><div class="pens" id="bk-pens"></div></div><section class="card bkp"><button type="button" class="round" data-a="bookClose" aria-label="Fechar livro">${ic('x')}</button><div id="bk-top"></div>
  ${[['line', 'Frases para guardar', 'Escreva uma frase que você amou'], ['note', 'Notas', 'O que ficou com você?']].map(([k, l, p]) => `<form data-f="bline" data-k="${k}"><label class="lab" for="bk-${k}">${l}</label><textarea id="bk-${k}" rows="2" placeholder="${p}"></textarea><button class="btn sm soft">Salvar no livro</button></form>`).join('')}<div class="acts" id="bk-acts"></div></section></div>`;
  d.onclose = () => { flushLines(); B = null; S.drag = 0; render(); }; drawBook(); d.showModal(); $('#bk-pg')?.focus({ preventScroll: true });
}
const flushLines = () => ['line', 'note'].forEach(k => { const e = $('#bk-' + k); if (e?.value.trim() && bk()) { const t = e.value.trim(); e.value = ''; saveBook({ lines: [...(bk().lines || []), { id: uid(), k, t, page: num(bk().page) || '' }] }); } });
function drawBook(force) {
  const b = bk(); if (!b) { if ($('#book').open) $('#book').close(); return; } const n = num(b.pages), pg = num(b.page), P = S.pen, act = document.activeElement?.id;
  if (force || !/^bk-(num|tot)$/.test(act || '')) $('#bk-top').innerHTML = `<p class="sub">${{ Reading: 'Lendo agora', Finished: 'Terminado' + (b.doneAt ? ' em ' + fD(b.doneAt) : '') }[stOf(b)] || 'Na fila'}</p><h2>${esc(b.title)}</h2><p class="sub">${esc(b.author || '')}</p>${linkOut(b.link, 'Página do livro')}<div class="pgline"><label for="bk-num">Página</label><input type="number" id="bk-num" data-c="bpage" min="0"${n ? ` max="${n}"` : ''} value="${pg}" inputmode="numeric"><span>${n ? 'de ' + n : ''}</span></div>${n ? slide('bk-pg', 'bpage', pg, 0, n, 'Página em que estou') : `<div class="pgline"><label for="bk-tot">Quantas páginas ele tem?</label><input type="number" id="bk-tot" data-c="btotal" min="1" inputmode="numeric"></div>`}`;
  $('#bk-acts').innerHTML = (stOf(b) === 'Finished' ? btn('Ler de novo', 'bookAgain') : btn('Terminei', 'bookFin', {}, 'main')) + btn('Editar detalhes', 'edit', { id: b.id }, 'soft');
  $('#bk-pens').innerHTML = `<p><b>Marca-textos</b> ${P ? (P.c === 'erase' ? 'Arraste sobre as palavras para apagar.' : 'Agora arraste sobre as palavras ou toque em uma.') : 'Escolha uma cor para começar.'}</p><div class="inks" role="group" aria-label="Cor">${INK.map(([k, n, c]) => `<button type="button" id="ink-${k}" class="ink${P?.c === k ? ' on' : ''}" style="--i:${c}" aria-pressed="${P?.c === k}" aria-label="${n}" data-a="pen" data-c="${k}"></button>`).join('')}<button type="button" id="ink-erase" class="btn sm${P?.c === 'erase' ? ' main' : ''}" aria-pressed="${P?.c === 'erase'}" data-a="pen" data-c="erase">Borracha</button></div><div class="tabs in" role="group" aria-label="Estilo">${PEN.map(([k, n]) => `<button type="button" id="penk-${k}" class="tab${(S.penK || 'mark') === k ? ' on' : ''}" aria-pressed="${(S.penK || 'mark') === k}" data-a="penKind" data-k="${k}">${n}</button>`).join('')}</div>`;
  if (!(B.edit && $('#bk-ed')?.dataset.i === B.edit)) {
    const side = (k, t, e) => { const l = (b.lines || []).filter(x => (x.k === 'line') === (k === 'line')); return `<section class="pg"><h3>${t}</h3><div class="scroll${P ? ' pen' : ''}">${l.length ? l.map(x => `<article>${B.edit === x.id ? `<textarea id="bk-ed" data-i="${esc(x.id)}" rows="3" aria-label="Editar">${esc(x.t)}</textarea><div class="acts">${btn('Salvar', 'lineSave', { i: x.id }, 'sm main')}${btn('Cancelar', 'lineEdit', { i: '' }, 'sm')}</div>` : `<p class="ink-t" data-l="${esc(x.id)}">${inked(x)}</p><footer><span>${x.page ? 'Página ' + num(x.page) : ''}</span>${P ? btn(P.c === 'erase' ? 'Apagar tudo' : 'Marcar tudo', 'inkAll', { i: x.id }, 'tiny') : ''}${btn('Editar', 'lineEdit', { i: x.id }, 'tiny')}${btn('Excluir', 'lineDel', { i: x.id }, 'tiny')}</footer>`}</article>`).join('') : `<p class="empty">${e}</p>`}</div>${k === 'note' ? `<p class="pgn">Página ${pg}</p>` : ''}</section>`; };
    const old = $$('#bk-pages .scroll').map(e => e.scrollTop); $('#bk-pages').innerHTML = side('line', 'Frases para guardar', 'As frases que você salvar aparecem aqui.') + side('note', 'Notas', 'Suas notas aparecem aqui.'); $$('#bk-pages .scroll').forEach((e, i) => e.scrollTop = old[i] || 0);
  }
  if (act && document.activeElement?.id !== act && $('#book').contains(document.getElementById(act))) document.getElementById(act).focus({ preventScroll: true });
}
const penStyle = () => S.pen?.c === 'erase' ? '' : `${S.pen.c}-${S.penK || 'mark'}`;
function inkRange(i, a, z) { const l = (bk().lines || []).find(x => x.id === i); if (!l) return; const hl = { ...l.hl }, s = penStyle(); for (let k = Math.min(a, z); k <= Math.max(a, z); k++) s ? hl[k] = s : delete hl[k]; saveLine(i, { hl }); }

/* ---------- actions, forms and pointer work used by app.js ---------- */
const markGoal = (id, i, on, d) => { const g = get(id); if (!g) return; put(i ? { ...g, steps: g.steps.map(s => s.id === i ? { ...s, done: on, doneAt: on ? d : '' } : s) } : { ...g, done: on, doneAt: on ? d : '' }); };
const MORE = {
  mood: d => { const v = num(dayOf(d.d).mood) === +d.k ? '' : +d.k; setDay(d.d, { mood: v }); },
  pour: d => { const n = waterOn(today()), v = Math.max(0, Math.min(20, n + +d.k)); if (v === n) return; S.pour = n; setDay(today(), { garrafas: v }); if (n < waterGoal() && v >= waterGoal()) toast('Essa era toda a água de hoje.'); },
  habit: d => { const h = get(d.id); if (!h) return; if (h.track === 'garrafas') return MORE.pour({ k: 1 }); if (h.track === 'sleep') { S.sub.health = 'checkin'; return go('health'); } if (h.track === 'pages') return go('library'); const on = { ...h.doneOn }; on[d.d] ? delete on[d.d] : on[d.d] = 1; put({ ...h, doneOn: on }); },
  starter: d => { const [title, note, color, track, goal] = STARTERS[+d.k]; put({ type: 'habit', title, note, color, track, goal }); },
  ringGo: d => { S.tw = +d.k ? addD(S.tw, 7 * d.k) : monday(today()); render(); },
  top: d => { const t = get(d.id), on = t.top === today(); if (!on && topThree().length >= 3) return toast('Você já tem três. Termine uma ou tire a estrela antes.'); put({ ...t, top: on ? '' : today(), topAt: on ? '' : Date.now() }); },
  unwin: d => markGoal(d.id, d.i, false), winGoal: d => { S.sub.og = 1; markGoal(d.id, d.i, true, d.d); },
  winDel: d => setDay(d.d, { wins: (dayOf(d.d).wins || []).filter(w => w.id !== d.i) }),
  snap: async d => { const e = $('#ask'); e.innerHTML = `<img class="bigpic" src="${imgSrc(d.k)}" alt="Foto de ${fLong(d.d)}"><div class="acts"><button type="button" class="btn main" data-k="">Fechar</button><button type="button" class="btn" data-k="rm">Remover foto</button></div>`; e.onclose = null; e.onclick = async x => { const b = x.target.closest('[data-k]'); if (!b) return; const rm = b.dataset.k; e.close(); if (rm && await ask('Remover esta foto?', 'Ela será apagada deste dia. Não dá para desfazer.', [['y', 'Remover', 'main']])) { setDay(d.d, { photos: (dayOf(d.d).photos || []).filter(p => p !== d.k) }); dropAsset(d.k); } }; e.showModal(); },
  dream: d => { const i = get(d.id); put({ ...i, done: !i.done, doneAt: i.done ? '' : today() }); },
  dreams: d => { S.sub.dreams = d.k; render(); },
  book: d => openBook(d.id), bookClose: () => $('#book').close(),
  bookFin: () => { const b = bk(); flushLines(); const gain = num(b.pages) - num(b.page); saveBook({ status: 'Finished', doneAt: today(), ...(gain > 0 ? { page: num(b.pages), read: { ...b.read, [today()]: num((b.read || {})[today()]) + gain } } : {}) }); toast(`${b.title} foi para a prateleira dos terminados.`); },
  bookAgain: () => saveBook({ status: 'Reading', doneAt: '', page: 0 }),
  pen: d => { S.pen = S.pen?.c === d.c ? null : { c: d.c }; drawBook(); }, penKind: d => { S.penK = d.k; if (!S.pen || S.pen.c === 'erase') S.pen = { c: 'pink' }; drawBook(); },
  inkAll: d => { const l = bk().lines.find(x => x.id === d.i); inkRange(d.i, 0, words(l.t).length - 1); },
  lineEdit: d => { B.edit = d.i; if (!d.i) $('#bk-ed')?.remove(); drawBook(); $('#bk-ed')?.focus(); },
  lineSave: d => { const t = $('#bk-ed').value.trim(), l = bk().lines.find(x => x.id === d.i); if (!t) return $('#bk-ed').focus(); B.edit = ''; $('#bk-ed').remove(); saveLine(d.i, { t, hl: moveInk(l.hl, words(l.t), words(t)) }); },
  lineDel: async d => { const l = bk().lines.find(x => x.id === d.i); if (await ask('Excluir isto?', `"${l.t.slice(0, 80)}" será removido. Não dá para desfazer.`, [['y', 'Excluir', 'main']])) saveBook({ lines: bk().lines.filter(x => x.id !== d.i) }); }
};
const FORMS = {
  qtop: () => { const e = $('#qa-top'), t = e.value.trim(); if (!t) return e.focus(); delete S.qa['qa-top']; put({ type: 'task', title: t, date: today(), cat: 'todo', done: false, top: today(), topAt: Date.now() }); $('#qa-top')?.focus(); },
  qwin: f => { const t = $('#qa-win').value.trim(), d = f.dataset.d; if (!t) return $('#qa-win').focus(); delete S.qa['qa-win']; setDay(d, { wins: [...(dayOf(d).wins || []), { id: uid(), t }] }); $('#qa-win')?.focus(); },
  qdream: () => { const t = $('#qa-dream').value.trim(); if (!t) return $('#qa-dream').focus(); delete S.qa['qa-dream']; put({ type: 'pic', title: t, year: S.year, img: '' }); $('#qa-dream')?.focus(); },
  bline: f => { const e = $('#bk-' + f.dataset.k); if (!e.value.trim()) return e.focus(); flushLines(); e.focus(); }
};
const CHANGES = {
  energy: t => setDay(t.dataset.d, { energy: +t.value }), bpage: t => setPage(num(t.value)), btotal: t => { if (num(t.value) > 0) { saveBook({ pages: Math.round(num(t.value)) }); drawBook(1); } }
};
const UPS = { dayphotos: o => id => setDay(o.d, { photos: [...(dayOf(o.d).photos || []), id] }, 1), dreams: () => id => put({ type: 'pic', title: '', year: S.year, img: id }, 1) };
// Words typed on a day page save by themselves shortly after typing stops, and again when leaving the box.
let liveT; const saveLive = t => { clearTimeout(liveT); const { live: k, d } = t.dataset; if ((dayOf(d)[k] || '') !== t.value) setDay(d, { [k]: t.value }, 1); };
const settle = () => { const a = document.activeElement; if (a?.dataset?.live) { saveLive(a); a.blur(); } };
const flushDraw = () => { if (S.stale) { S.stale = 0; render(); } };
document.addEventListener('input', e => {
  const t = e.target; if (t.dataset.live) { clearTimeout(liveT); liveT = setTimeout(() => saveLive(t), 900); }
  if (t.type === 'range') { t.style.setProperty('--p', (t.value - t.min) / (t.max - t.min) * 100 + '%'); if (t.id === 'en-in') $('#en-out').textContent = t.value + ' de 10'; if (t.id === 'bk-pg') $('#bk-num').value = t.value; }
});
document.addEventListener('focusout', e => { if (e.target.dataset?.live) { saveLive(e.target); setTimeout(flushDraw); } });
addEventListener('pagehide', settle); document.addEventListener('visibilitychange', () => { const a = document.activeElement; if (document.hidden && a?.dataset?.live) saveLive(a); });
document.addEventListener('toggle', e => { const k = e.target.dataset?.keep; if (k) S.sub[k] = e.target.open ? 1 : 0; }, true);
function dialTo(v) { const e = $('#dial'), [x, y] = moonAt(v); e.dataset.v = v; e.setAttribute('aria-valuenow', v); e.setAttribute('aria-valuetext', nb(v) + ' horas'); $('#moon').setAttribute('transform', `translate(${x} ${y})`); $('#arc').setAttribute('stroke-dasharray', `${v} 24`); $('#sl-n').firstChild.data = nb(v); $('#sl-say').textContent = sleepSay(v); }
const dialFrom = e => { const r = $('#dial').getBoundingClientRect(), k = 240 / r.width, x = (e.clientX - r.left) * k - 120, y = 118 - (e.clientY - r.top) * k, a = Math.atan2(Math.max(0, y), x); dialTo(Math.round((1 - a / Math.PI) * 24) / 2); };
let ink = null; const wordAt = e => document.elementFromPoint(e.clientX, e.clientY)?.closest?.('[data-w]');
const inkShow = () => $$(`[data-l="${CSS.escape(ink.l)}"] [data-w]`).forEach(w => w.classList.toggle('pre', +w.dataset.w >= Math.min(ink.a, ink.z) && +w.dataset.w <= Math.max(ink.a, ink.z)));
document.addEventListener('pointerdown', e => {
  if (e.target.type === 'range') S.drag = 1;
  if (e.target.closest?.('#dial') && !e.button) { S.drag = 'dial'; dialFrom(e); }
  const w = S.pen && e.target.closest?.('.pen .ink-t [data-w]'); if (w && !e.button) { e.preventDefault(); ink = { l: w.closest('[data-l]').dataset.l, a: +w.dataset.w, z: +w.dataset.w }; S.drag = 'ink'; inkShow(); }
});
document.addEventListener('pointermove', e => { if (S.drag === 'dial') dialFrom(e); if (S.drag === 'ink') { const w = wordAt(e); if (w && w.closest('[data-l]').dataset.l === ink.l && +w.dataset.w !== ink.z) { ink.z = +w.dataset.w; inkShow(); } } });
for (const ev of ['pointerup', 'pointercancel']) document.addEventListener(ev, () => { const k = S.drag; if (!k) return; S.drag = 0; if (k === 'dial') saveSleep(+$('#dial').dataset.v); else if (k === 'ink') { const i = ink; ink = null; inkRange(i.l, i.a, i.z); } else setTimeout(flushDraw, 30); });
document.addEventListener('keydown', e => { if (e.target.id !== 'dial') return; const s = { ArrowRight: .5, ArrowUp: .5, ArrowLeft: -.5, ArrowDown: -.5 }[e.key]; if (s) { e.preventDefault(); const v = Math.max(0, Math.min(12, +e.target.dataset.v + s)); dialTo(v); saveSleep(v); } });
