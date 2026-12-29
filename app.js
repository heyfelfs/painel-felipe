// Navigation, clicks, keyboard, charts, desktop app and start-up.
Object.assign(CHANGES, CHANGES_FORA); Object.assign(MORE, ACOES_NUVEM);
const APP_URL = '';
S.year = +today().slice(0, 4);
const NAV = [['today', () => 'Hoje', 'home'], ['week', () => 'Esta semana', 'week'], ['calendar', () => 'Calendário', 'cal']];
function drawNav() {
  if (S.mode !== 'loading') ls.set('pinkdash-title', S.set.title || null);
  $('#brand').textContent = brand();
  applyLook();
  const a = (k, l, i) => `<a href="#${k}" class="${S.route === k ? 'on' : ''}"${S.route === k ? ' aria-current="page"' : ''}>${i}<span>${esc(l)}</span></a>`;
  $('#nav').innerHTML = NAV.map(([k, n, i]) => a(k, n(), ic(i))).join('') + '<p>Minhas pastas</p>' + FOLDERS.map(([k, n]) => a(k, n(), folderFor(k))).join('') + '<p>Mais</p>' + a('setup', 'Ajustes', ic('gear'));
  $('#bottom').innerHTML = NAV.map(([k, n, i]) => a(k, n().replace('Esta s', 'S'), ic(i))).join('') + `<button type="button" data-a="add" class="fab" aria-label="Adicionar algo">${ic('plus')}</button><button type="button" data-a="menu">${ic('menu')}<span>Pastas</span></button>`;
  const b = $('#inst'); b.hidden = !(S.install === 'available' || S.install === 'installed') || !!S.desk?.fs; b.textContent = S.install === 'installed' ? 'Abrir app' : 'Instalar como app';
}
function render() {
  const on = document.activeElement; if (S.drag || (on?.dataset?.live && $('#main').contains(on))) { S.stale = 1; return showSave(); }
  const m = $('#main'), act = document.activeElement, id = m.contains(act) ? act.id : '', sel = id && act.selectionStart != null && /text|search|url|area/.test(act.type) ? [act.selectionStart, act.selectionEnd] : null, typing = id && /^s-|^c[cn]-/.test(id) ? act.value : null;
  drawNav();
  if (S.mode === 'loading') { m.innerHTML = head('um segundo', 'Abrindo <em>seu painel</em>') + (S.slow ? `<section class="card"><p>O navegador está demorando para abrir seus dados. Feche outras abas do painel e recarregue.</p>${btn('Usar este navegador por enquanto', 'local', {}, 'main')}</section>` : `<div class="tiles">${'<div class="tile wait"></div>'.repeat(4)}</div>`); showSave(); return; }
  let warn = '';
  if (S.mode === 'browser') warn = `<p class="banner"><b>Salvando só neste navegador.</b> ${esc(S.why || '')} Por segurança, exporte um backup em Ajustes.</p>`;
  if (S.slow && S.loaded) warn = '<p class="banner">O navegador está lento para responder, então isto pode estar um pouco desatualizado.</p>';
  try { m.innerHTML = warn + PAGES[S.route](); } catch (e) { console.error(e); m.innerHTML = head('poxa', 'Esta página <em>travou</em>') + `<section class="card"><p>Algo salvo aqui não pôde ser mostrado. Suas informações continuam seguras. Exporte um backup e recarregue a página.</p><div class="acts">${btn('Exportar backup', 'export', {}, 'main')}${btn('Ir para Hoje', 'goto', { p: 'today' })}</div></section>`; }
  shelves();
  if (id) { const e = document.getElementById(id); if (e) { if (typing != null) e.value = typing; e.focus({ preventScroll: true }); if (sel) try { e.setSelectionRange(...sel); } catch { } } }
  showSave(); charts(); if (B) drawBook();
  const tr = $('.track'), nowTh = tr && $('.now', tr); if (tr) { tr.scrollLeft = S.trackX ?? (nowTh ? nowTh.offsetLeft - tr.clientWidth + 60 : 0); tr.onscroll = () => S.trackX = tr.scrollLeft; }
}
function route() { const h = location.hash.slice(1), r = PAGES[h] ? h : 'today', moved = r !== S.route; settle(); S.route = r; document.body.classList.remove('open'); render(); if (moved) { scrollTo(0, 0); $('#main h1')?.focus({ preventScroll: true }); } }
const go = p => { if (location.hash.slice(1) === p) render(); else location.hash = p; };

/* ---------- charts ---------- */
const nice = v => { const p = 10 ** Math.floor(Math.log10(v || 1)), n = v / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p; };
const short = v => Math.abs(v) >= 1000 ? (v / 1000).toFixed(v % 1000 ? 1 : 0).replace('.0', '').replace('.', ',') + 'k' : nb(Math.round(v * 10) / 10);
function charts() {
  $$('.chart').forEach(el => {
    const W = el.clientWidth, H = el.dataset.chart === 'flow' ? 240 : 170; if (W < 60) return; let g = '';
    const L = el.dataset.chart === 'flow' ? 62 : 44, R = 8, T = 14, B = 24, ih = H - T - B, txt = (x, y, t, a = 'middle') => `<text x="${x}" y="${y}" text-anchor="${a}">${esc(t)}</text>`;
    if (el.dataset.chart === 'days') {
      const f = el.dataset.k === 'sleep' ? sleepOn : d => waterOn(d) || null, ds = Array.from({ length: 21 }, (_, i) => addD(today(), i - 20)), goal = el.dataset.k === 'sleep' ? 7 : waterGoal(), mx = Math.max(goal + 2, ...ds.map(d => f(d) || 0)), y = v => T + ih - v / mx * ih, bw = (W - L - R) / 21, w = Math.min(16, bw - 3), c = el.dataset.k === 'sleep' ? '#7d6bc4' : '#4f86ba';
      g = `<line x1="${L}" x2="${W - R}" y1="${T + ih}" y2="${T + ih}"/><line x1="${L}" x2="${W - R}" y1="${y(goal)}" y2="${y(goal)}" stroke-dasharray="4 5" style="stroke:${c}"/>` + txt(L - 8, y(goal) + 4, goal, 'end') + txt(L - 8, T + ih + 4, '0', 'end') + ds.map((d, i) => { const v = f(d), x = L + bw * (i + .5), h = v ? T + ih - y(v) : 0, r = Math.min(4, h, w / 2); return (h > 0 ? `<path d="M${x - w / 2} ${T + ih}v${-(h - r)}q0 ${-r} ${r} ${-r}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - r}z" fill="${c}"/>` : '') + `<rect x="${x - bw / 2}" y="${T}" width="${bw}" height="${ih}" fill="transparent" tabindex="0" data-tip="${esc(`${fD(d)}: ${v == null ? 'sem registro' : nb(v) + (el.dataset.k === 'sleep' ? ' horas' : v === 1 ? ' garrafa' : ' garrafas')}`)}"/>`; }).join('') + txt(L, H - 6, fD(ds[0]), 'start') + txt(W - R, H - 6, 'Hoje', 'end');
    } else if (el.dataset.chart === 'flow') {
      const ms = [5, 4, 3, 2, 1, 0].map(k => addYM(S.month, -k)).map(m => { const s = moneySum(moneyRows(mStart(m), mEnd(m))); return { m, i: s.income, o: s.spent + s.giving }; }), mx = nice(Math.max(1, ...ms.flatMap(x => [x.i, x.o]))), y = v => T + ih - Math.max(0, v) / mx * ih, bw = (W - L - R) / 6, w = Math.min(22, bw / 2 - 5);
      g = [0, .5, 1].map(k => `<line x1="${L}" x2="${W - R}" y1="${y(mx * k)}" y2="${y(mx * k)}"/>` + txt(L - 8, y(mx * k) + 4, (S.set.currency || 'R$') + ' ' + short(mx * k), 'end')).join('');
      ms.forEach((x, i) => { const cx = L + bw * (i + .5), one = (v, dx, c, n) => { const h = ih - (y(v) - T), r = Math.min(4, h); return h > 0 ? `<path d="M${cx + dx} ${T + ih}v${-(h - r)}q0 ${-r} ${r} ${-r}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - r}z" fill="${c}"/>` : ''; }; g += one(x.i, -w - 1, SER[0]) + one(x.o, 1, SER[2]) + txt(cx, H - 6, fmt(mStart(x.m), { month: 'short' })) + `<rect x="${cx - bw / 2}" y="${T}" width="${bw}" height="${ih}" fill="transparent" tabindex="0" data-tip="${esc(`${fMon(x.m)}: entrou ${cash(x.i)}, saiu ${cash(x.o)}`)}"/>`; });
    } else {
      const p = all('log').filter(x => x.metric === el.dataset.k && isDate(x.date) && x.date >= addD(today(), -90)).sort(byDate).slice(-90); if (!p.length) return el.innerHTML = '<p class="empty">Nenhum registro nos últimos 90 dias.</p>';
      const vs = p.map(x => num(x.value)), lo0 = Math.min(...vs), hi0 = Math.max(...vs), pad = (hi0 - lo0) * .15 || Math.max(1, hi0 * .05), lo = Math.max(0, lo0 - pad), hi = hi0 + pad, a = toN(p[0].date), z = Math.max(a + 1, toN(p.at(-1).date)), X = d => L + (toN(d) - a) / (z - a) * (W - L - R - 8), Y = v => T + ih - (v - lo) / (hi - lo) * ih;
      g = [lo, (lo + hi) / 2, hi].map(v => `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/>` + txt(L - 8, Y(v) + 4, short(v), 'end')).join('') + `<polyline points="${p.map(x => X(x.date) + ',' + Y(num(x.value))).join(' ')}" fill="none" stroke="${SER[0]}" stroke-width="2" stroke-linejoin="round"/>` + p.map(x => `<circle cx="${X(x.date)}" cy="${Y(num(x.value))}" r="4" fill="${SER[0]}" stroke="#fff" stroke-width="2"/><circle cx="${X(x.date)}" cy="${Y(num(x.value))}" r="13" fill="transparent" tabindex="0" data-tip="${esc(`${fD(x.date)}: ${logText(x)}`)}"/>`).join('') + txt(L, H - 6, fD(p[0].date), 'start') + (p.length > 1 && W > 200 ? txt(W - R, H - 6, fD(p.at(-1).date), 'end') : '');
    }
    el.innerHTML = `<svg width="${W}" height="${H}" role="group" aria-label="Gráfico">${g}</svg>`;
  });
}
const tip = $('#tip'), showTip = e => { const t = e.target.closest?.('[data-tip]'); if (!t) return tip.hidden = true; tip.textContent = t.dataset.tip; tip.hidden = false; const r = t.getBoundingClientRect(), x = e.clientX || r.left + r.width / 2, y = e.clientY || r.top; tip.style.left = Math.max(8, Math.min(innerWidth - tip.offsetWidth - 8, x - tip.offsetWidth / 2)) + 'px'; tip.style.top = Math.max(8, y - tip.offsetHeight - 14) + 'px'; };
addEventListener('pointermove', showTip); addEventListener('focusin', showTip); addEventListener('pointerdown', showTip);
let rs; addEventListener('resize', () => { clearTimeout(rs); rs = setTimeout(charts, 120); });

/* ---------- actions ---------- */
const PRE = ['shelf', 'date', 'time', 'star', 'goalId', 'kind', 'potId', 'title', 'amount', 'month', 'year', 'status', 'platform', 'slot', 'when', 'metric', 'period', 'sub'];
const copyText = async (t, ok) => { try { await navigator.clipboard.writeText(t); toast(ok); } catch { await ask('Copie isto', t, []); } };
const A = {
  new: d => openForm(d.type, null, Object.fromEntries(PRE.filter(k => d[k] !== undefined).map(k => [k, d[k]]))),
  edit: d => { const i = get(d.id); if (!i) return; if (i.type === 'day') return A.calDay({ d: i.date }); openForm(i.type, i); },
  single: d => openForm(d.type, get(d.id) || { id: d.id, type: d.type }),
  hit: d => { $('#find').close(); A.edit(d); },
  del: d => delItem(d.id, d.d),
  delForm: async () => { const id = D.item.id; if (await delItem(id)) { D && (D.saved = true); $('#dlg').close(); } },
  close: () => $('#dlg').close(),
  retry: () => Store.retry(), local: () => useBrowser('Você escolheu isso enquanto a conta demorava para responder.'),
  done: d => { const i = get(d.id); if (i) toggleDone(i, d.d); },
  flag: d => { const i = get(d.id); put({ ...i, [d.k]: !i[d.k], ...(d.k === 'done' ? { doneAt: i.done ? '' : today() } : {}) }); },
  step: d => { const i = get(d.id); put({ ...i, steps: i.steps.map(s => s.id === d.i ? { ...s, done: !s.done, doneAt: s.done ? '' : today() } : s) }); },
  care: d => { const i = get(d.id), t = today(), on = { ...i.doneOn }; on[t] ? delete on[t] : on[t] = 1; put({ ...i, doneOn: on }); },
  got: d => { const i = get(d.id), k = periodKey(i.period), c = { ...i.checks }; c[k] ? delete c[k] : c[k] = { on: today(), amount: has(i.price) ? num(i.price) : '' }; put({ ...i, checks: c }); },
  pay: d => { const b = put(payBill(get(d.id))); toast(b.done ? `${b.title}: paga.` : `${b.title}: paga. Próxima: ${fD(b.date)}.`); },
  unpay: d => { put(unpayBill(get(d.id))); toast('Voltou para não paga.'); },
  planIdea: d => { const i = get(d.id), v = put({ ...i, type: 'post', status: 'Ideia' }); S.sub.content = 'plan'; go('content'); openForm('post', v); },
  copy: d => { const i = get(d.id); copyText(i.body || i.title, 'Copiado.'); },
  clearGro: async () => { const l = all('grocery').filter(x => x.done); if (await ask('Limpar o que já foi comprado?', `Vai sair da lista: ${plural(l.length, 'item marcado')}.`, [['y', 'Limpar', 'main']])) { l.forEach(x => drop(x.id, 1)); render(); } },
  tab: d => { S.sub[d.p] = d.k; render(); }, donut: d => { S.sub.donut = d.k; render(); }, kind: d => { S.sub.kind = d.k; render(); }, buyf: d => { S.sub.buyf = d.k; render(); }, planView: d => { S.sub.planView = d.k; render(); },
  moreTasks: () => { S.sub.moreTasks = !S.sub.moreTasks; render(); },
  goto: d => { if (d.k) S.sub[d.p] = d.k; go(d.p); if (d.to) setTimeout(() => $('#' + d.to)?.scrollIntoView({ block: 'start' }), 60); },
  jump: d => { const e = $('#' + d.to); e?.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); e?.classList.add('ping'); setTimeout(() => e?.classList.remove('ping'), 1200); },
  weekGo: d => { S.week = +d.k ? addD(S.week, 7 * d.k) : monday(today()); render(); },
  yearGo: d => { S.year += +d.k; render(); }, monthGo: d => { S.month = addYM(S.month, +d.k); render(); }, calMonth: d => { S.day = addM(mStart(ym(S.day)), +d.k); render(); },
  calGo: d => { const v = tab('calendar', 'month'), k = +d.k; S.day = !k ? today() : v === 'month' ? addM(mStart(ym(S.day)), k) : addD(S.day, k * (v === 'week' ? 7 : 1)); render(); },
  calDay: d => { S.day = d.d; S.sub.calendar = 'day'; go('calendar'); },
  catHide: d => { const h = { ...S.set.hide }; h[d.id] ? delete h[d.id] : h[d.id] = 1; setting({ hide: h }); },
  catAdd: () => { const id = 'c' + uid(); setting({ cats: { ...S.set.cats, [id]: { name: 'Nova categoria', color: '#f06fa8' } } }); const e = $('#cn-' + id); e?.focus(); e?.select(); },
  catDel: async d => { if (await ask('Excluir esta categoria?', 'O que está nela volta para a cor de Tarefas.', [['y', 'Excluir', 'main']])) { const c = { ...S.set.cats }; delete c[d.id]; setting({ cats: c }); } },
  stepAdd: (d, el) => { const w = el.closest('[data-steps]'); $('.steps', w).insertAdjacentHTML('beforeend', stepRow({}, w.dataset.plain)); $$('.step', w).at(-1).querySelector('input[type=text]').focus(); },
  stepOff: (d, el) => el.closest('.step').remove(),
  imgOff: () => { $('#drop').dataset.img = ''; $('.prev').innerHTML = ''; $('#dropmsg').textContent = 'A imagem será removida quando você salvar.'; },
  add: () => { const d = $('#ask'); d.onclose = null; d.innerHTML = `<h2>Adicionar <em>algo</em></h2><div class="picks">${['task', 'appt', 'bill', 'reply', 'txn', 'buy', 'habit', 'routine', 'book', 'game', 'journal', 'grocery', 'post'].map(t => `<button type="button" class="btn" data-t="${t}">${TYPES[t].n}</button>`).join('')}</div><div class="acts"><button type="button" class="btn quiet" data-t="">Cancelar</button></div>`; d.onclick = e => { const b = e.target.closest('[data-t]'); if (b) { d.close(); if (b.dataset.t) openForm(b.dataset.t); } }; d.showModal(); },
  search: openSearch, menu: () => document.body.classList.toggle('open'), fold: () => { const on = document.documentElement.classList.toggle('slim'); ls.set('pinkdash-slim', on || null); },
  install: async () => { try { const r = await (S.install === 'installed' ? S.desk.install.open() : S.desk.install.request()); if (r === 'installed') S.install = 'installed'; if (r === 'failed' || r === 'unavailable') toast('Não deu certo. Tente pelo menu do navegador, em Instalar ou Adicionar à tela inicial.'); render(); } catch { toast('Não deu certo. Tente pelo menu do navegador, em Instalar ou Adicionar à tela inicial.'); } },
  pingOn: async () => { try { S.pingState === 'denied' ? await S.desk.permissions.manage() : await S.desk.permissions.request(['notifications']); } catch { } S.pingState = await S.desk.permissions.state('notifications').catch(() => 'unavailable'); render(); },
  pingTest: () => S.desk.notification.show({ body: digest() }).then(() => toast('Enviado.'), () => toast('O aparelho bloqueou. Confira as configurações de notificação.')),
  pingCopy: () => { const at = S.set.pingAt || '07:45', z = Intl.DateTimeFormat().resolvedOptions().timeZone; copyText(`Toda manhã às ${fT(at)} (${z}), me mande uma notificação no celular a partir do meu painel${APP_URL ? ' em ' + APP_URL : ` "${brand()}"`}. Leia os meus itens privados salvos lá, só leitura. Inclua os compromissos de hoje com horário, as contas que vencem nos próximos 7 dias com valor e as minhas 3 tarefas principais. Menos de 200 caracteres, em português do Brasil e com carinho. Se não conseguir ler o painel, me avise agora em vez de configurar.`, 'Copiado. Cole no Claude.'); },
  export: async () => {
    const txt = JSON.stringify({ app: 'my-adhd-dashboard', version: 1, exported: new Date().toISOString(), items: [...S.items.values()], pics: await Fora.exportaImagens().catch(() => ({})) }, null, 1), name = `meu-painel-${today()}.json`;
    if (!S.downloads) return copyText(txt, 'Os downloads estão desligados aqui, então o backup foi copiado. Cole em uma nota.');
    try { await S.downloads.save({ filename: name, data: txt }); toast('Backup salvo.'); } catch (e) { if (e?.code !== 'declined') copyText(txt, 'O download falhou, então o backup foi copiado. Cole em uma nota.'); }
  },
  moveLocal: async () => { const l = ls.get(LOCAL) || []; if (await ask('Mover isto para a sua conta?', `Vai para a sua conta: ${plural(l.length, 'item')} deste navegador.`, [['y', 'Mover', 'main']])) { l.forEach(i => { if (i.type === 'settings' && get('settings')) return; put(i, 1); }); ls.set(LOCAL, null); render(); } }
};
Object.assign(A, MORE);
// A backup file is checked piece by piece before anything is saved.
function readBackup(txt) {
  const j = JSON.parse(txt); if (!Array.isArray(j?.items)) throw 0; const out = [];
  const okLog = (o, f) => Object.fromEntries(Object.entries(o && typeof o === 'object' && !Array.isArray(o) ? o : {}).filter(f));
  for (const r of j.items.slice(0, 20000)) {
    if (!r || typeof r !== 'object' || !TYPES[r.type] || !/^[\w.-]{1,80}$/.test(r.id || '')) continue; const i = { ...r };
    for (const [k, v] of Object.entries(i)) if (v && typeof v === 'object' && !['steps', 'paidLog', 'checks', 'doneOn', 'skip', 'cats', 'hide', 'photos', 'wins', 'lines', 'read', 'folders', 'ticks'].includes(k)) delete i[k];
    for (const k of ['date', 'until', 'end', 'doneAt']) if (i[k] && !isDate(i[k]) && !(k === 'end' && /^\d\d:\d\d$/.test(i[k]))) delete i[k];
    if (i.month && !/^\d{4}-\d\d$/.test(i.month)) delete i.month;
    if (i.steps) i.steps = (Array.isArray(i.steps) ? i.steps : []).filter(s => s && s.t).map(s => i.type === 'routine' ? { id: String(s.id || uid()), t: String(s.t), b: String(s.b || '') } : ({ id: String(s.id || uid()), t: String(s.t), done: !!s.done, date: isDate(s.date) ? s.date : '', doneAt: isDate(s.doneAt) ? s.doneAt : '' }));
    if (i.type === 'day' && (!isDate(i.date) || i.id !== 'day-' + i.date)) continue;
    for (const [k, f] of [['photos', p => /^[\w-]{8,80}$/.test(p || '')], ['wins', w => w && w.t], ['lines', l => l && l.t]]) if (i[k]) i[k] = (Array.isArray(i[k]) ? i[k] : []).filter(f);
    if (i.wins) i.wins = i.wins.map(w => ({ id: String(w.id || uid()), t: String(w.t) }));
    if (i.lines) i.lines = i.lines.map(l => ({ id: String(l.id || uid()), k: l.k === 'line' ? 'line' : 'note', t: String(l.t), page: num(l.page) || '', hl: okLog(l.hl, ([k, v]) => /^\d+$/.test(k) && okInk(v)) }));
    if (i.ticks) i.ticks = Object.fromEntries(Object.entries(okLog(i.ticks, ([k, t]) => /^\d{4}-\d\d(-\d\d)?$/.test(k) && t && typeof t === 'object')).map(([k, t]) => [k, { n: num(t.n), d: okLog(t.d, ([, v]) => v === 1) }]));
    if (i.read) i.read = okLog(i.read, ([d, n]) => isDate(d) && num(n) >= 0);
    if (i.paidLog) i.paidLog = (Array.isArray(i.paidLog) ? i.paidLog : []).filter(l => l && isDate(l.on) && isDate(l.due));
    if (i.checks) i.checks = okLog(i.checks, ([, c]) => c && isDate(c.on));
    for (const k of ['doneOn', 'skip']) if (i[k]) i[k] = okLog(i[k], ([d]) => isDate(d));
    if (i.folders) i.folders = okLog(i.folders, ([, c]) => okLook(c));
    if (i.cats) i.cats = Object.fromEntries(Object.entries(okLog(i.cats, ([, c]) => c && typeof c === 'object')).map(([k, c]) => [k, { name: String(c.name || ''), color: String(c.color || '') }]));
    out.push(i);
  } return out;
}
async function importFile(f) {
  let l, pics; try { const t = await f.text(); l = readBackup(t); pics = JSON.parse(t).pics; } catch { return toast('Esse arquivo não é um backup do painel.'); }
  if (!l.length) return toast('Esse backup está vazio.');
  const same = l.filter(i => get(i.id)).length;
  if (await ask('Importar este backup?', `Ele tem ${plural(l.length, 'item')}. ${same ? `O que você já tem (${plural(same, 'item')}) será trocado pela cópia do backup.` : 'Nada do que você tem agora será substituído.'}`, [['y', 'Importar', 'main']])) { await Fora.importaImagens(pics).catch(() => toast('Algumas imagens não couberam.')); l.forEach(i => put(i, 1)); render(); toast(`Backup importado: ${plural(l.length, 'item')}.`); }
}

/* ---------- events ---------- */
document.addEventListener('click', e => { const el = e.target.closest('[data-a]'); if (el && A[el.dataset.a]) { e.preventDefault(); settle(); A[el.dataset.a](el.dataset, el); } else if (e.target.id === 'shade' || e.target.closest('#nav a')) document.body.classList.remove('open'); });
document.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target.dataset.f; if (e.target.id === 'form') return submitForm(); if (FORMS[f]) return FORMS[f](e.target);
  if (f === 'qtask') { const t = $('#qa-task').value.trim(); if (!t) return $('#qa-task').focus(); const date = $('#qa-date').value; delete S.qa['qa-task']; put({ type: 'task', title: t, date, cat: 'todo', done: false }); $('#qa-task').focus(); }
  if (f === 'qgro') { const t = $('#qa-gro').value.trim(); if (!t) return; delete S.qa['qa-gro']; put({ type: 'grocery', title: t, done: false }); $('#qa-gro').focus(); }
  if (f === 'qlog') { const k = e.target.dataset.k, i = $('#qa-log-' + k); if (i.value.trim() === '' || num(i.value) <= 0) return i.focus(); const v = num(i.value), old = all('log').find(x => x.metric === k && x.date === today()); delete S.qa['qa-log-' + k]; put({ ...(old || { type: 'log', metric: k, date: today() }), value: v }); }
});
document.addEventListener('input', e => {
  const t = e.target; if (/^qa-/.test(t.id)) { S.qa[t.id] = t.value; if (/^qa-[jb]-/.test(t.id)) render(); }
  if (t.id === 'f-link' && D) { const n = $('#f-title'); if (n && (!n.value.trim() || n.dataset.auto === n.value)) { const g = nameFrom(t.value.trim()); if (g) { n.value = g; n.dataset.auto = g; } } }
  if (D) keep();
});
document.addEventListener('change', e => {
  const t = e.target, c = t.dataset.c, o = S.set.cats || {};
  if (CHANGES[c]) CHANGES[c](t);
  if (t.dataset.up && t.files.length) { const l = [...t.files], u = t.dataset.up; t.value = ''; upload(l, u, UPS[u]({ ...t.dataset })); }
  if (t.id === 'f-file' && t.files[0]) { takePicture(t.files[0]); t.value = ''; }
  if (t.id === 'import' && t.files[0]) { importFile(t.files[0]); t.value = ''; }
  if (c === 'set' && t.value !== (S.set[t.dataset.k] || '')) setting({ [t.dataset.k]: t.value.trim() });
  if (c === 'platform') { S.sub.platform = t.value; render(); }
  if (c === 'status') put({ ...get(t.dataset.id), status: t.value });
  if (c === 'catColor' || c === 'catName') { const k = t.dataset.id, now = catOf(k); setting({ cats: { ...o, [k]: { name: c === 'catName' ? t.value.trim() || now.name : now.name, color: c === 'catColor' ? t.value : now.color } } }); }
});
document.addEventListener('paste', e => { const f = D && [...(e.clipboardData?.files || [])].find(x => /^image\//.test(x.type)); if (f && $('#drop')) { e.preventDefault(); takePicture(f); } });
for (const ev of ['dragover', 'drop']) document.addEventListener(ev, e => { e.preventDefault(); const b = $('#drop'); b?.classList.toggle('over', ev === 'dragover'); if (ev === 'drop' && b && e.dataTransfer.files[0]) takePicture(e.dataTransfer.files[0]); });
document.addEventListener('error', e => { const i = e.target; if (i.tagName === 'IMG' && i.dataset.mono !== undefined) i.outerHTML = mono(i.dataset.mono); }, true);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { document.body.classList.remove('open'); if ($('#find').open) { e.preventDefault(); $('#find').close(); } }
  if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || $('dialog[open]')) return;
  if (e.key === '/') { e.preventDefault(); openSearch(); } if (e.key === 'n' || e.key === 'N') { e.preventDefault(); openForm('task'); }
});
addEventListener('hashchange', route);
addEventListener('beforeunload', e => { if (S.mode === 'account' && Store.pend.size && S.save === 'saving') e.preventDefault(); });

const canPing = () => !!(S.desk?.fs || S.desk?.web);
/* ---------- morning ping and midnight ---------- */
let dayNow = today();
setInterval(() => {
  const t = today(); if (t !== dayNow) { dayNow = t; render(); }
  const d = new Date(), at = S.set.pingAt || '07:45';
  if (S.pingState === 'granted' && S.loaded && S.mode !== 'loading' && `${p2(d.getHours())}:${p2(d.getMinutes())}` >= at && ls.get('pinkdash-ping') !== t) { ls.set('pinkdash-ping', t); S.desk.notification.show({ body: digest() }).catch(() => ls.set('pinkdash-ping', null)); }
}, 15000);

/* ---------- start ---------- */
const hot = window.claude?.hot;
const keep = () => hot?.snapshot?.(() => ({ sub: S.sub, qa: S.qa, form: D ? { type: D.type, id: D.item?.id || '', base: D.base, v: readForm() } : null }));
async function start(old) {
  if (old?.sub) { S.sub = old.sub; S.qa = old.qa || {}; }
  if (ls.get('pinkdash-slim')) document.documentElement.classList.add('slim');
  keep(); S.route = PAGES[location.hash.slice(1)] ? location.hash.slice(1) : 'today'; render();
  const use = n => window.claude?.use ? window.claude.use(n).catch(() => null) : Promise.resolve(null);
  use('downloads').then(d => S.downloads = d);
  use('desktop').then(async d => {
    S.desk = d; if (!d) return; if (d.web) S.pingState = await d.permissions.state();
    if (d.fs) {
      document.documentElement.classList.add('app');
      appIcon().then(i => d.app.dock.setIcon(i)).catch(console.error);
      d.window.setOptions({ titleBarStyle: 'hiddenInset', dragHeight: 36, width: 1280, height: 860, minWidth: 380, minHeight: 560, backgroundColor: '#fdeaf0' }).catch(console.error);
      S.pingState = await d.permissions.state('notifications').catch(() => 'unavailable');
    } else S.install = await d.install?.state().catch(() => '') || '';
    render();
  });
  const slow = setTimeout(() => { if (S.mode === 'loading') { S.slow = true; render(); } }, 10000);
  const [user, db] = await Promise.all([use('user'), use('db')]), id = db && await user?.id();
  clearTimeout(slow);
  if (S.mode === 'browser') return;
  if (!db || !id) useBrowser('O navegador bloqueou o armazenamento principal (acontece em janela anônima).');
  else Store.open(db.collection('data/users/' + id), id);
  use('sample').then(a => { S.ask = a; });
  use('assets').then(a => { S.assets = S.mode === 'browser' ? null : a; S.assetsKnown = true; if (S.mode === 'account') render(); });
  const f = old?.form; if (f && TYPES[f.type]) { const w = setInterval(() => { if (S.mode === 'loading') return; clearInterval(w); if (!D) openForm(f.type, f.id ? get(f.id) || f.base : null, f.base, f.v); }, 200); }
}
async function appIcon() { const i = new Image(); i.src = 'data:image/svg+xml,' + encodeURIComponent(iconSvg()); await i.decode(); const c = document.createElement('canvas'); c.width = c.height = 256; c.getContext('2d').drawImage(i, 0, 0, 256, 256); return c.toDataURL('image/png'); }
if (hot?.ready) hot.ready(start); else start(hot?.data ?? {});
