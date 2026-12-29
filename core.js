// Dates, escaping, repeat rules and the one data store every page reads from.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const p2 = n => String(n).padStart(2, '0');
const today = () => { const d = new Date(); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; };
const isDate = s => typeof s === 'string' && /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(s);
const toN = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5; };
const fromN = n => new Date(n * 864e5).toISOString().slice(0, 10);
const addD = (s, k) => fromN(toN(s) + k);
const dow = s => (new Date(toN(s) * 864e5).getUTCDay() + 6) % 7; // Monday is 0
const monday = s => addD(s, -dow(s));
const lastDay = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();
const addM = (s, k, anchor) => {
  const [y0, m0, d] = s.split('-').map(Number), t = y0 * 12 + m0 - 1 + k, y = Math.floor(t / 12), m = t % 12 + 1;
  return `${y}-${p2(m)}-${p2(Math.min(anchor || d, lastDay(y, m)))}`;
};
const ym = s => s.slice(0, 7), mStart = m => m + '-01', mEnd = m => `${m}-${p2(lastDay(+m.slice(0, 4), +m.slice(5)))}`;
const addYM = (m, k) => ym(addM(mStart(m), k));
const fmt = (s, o) => isDate(s) ? new Date(toN(s) * 864e5).toLocaleDateString('pt-BR', { timeZone: 'UTC', ...o }).replace(/\./g, '').replace(o.month === 'short' ? / de /g : /$^/g, ' ').replace(/^\p{L}/u, c => c.toUpperCase()) : '';
const ord = s => s.replace(/(^|, )1 de /, '$11º de ');
const fD = s => fmt(s, s && s.slice(0, 4) === today().slice(0, 4) ? { month: 'short', day: 'numeric' } : { month: 'short', day: 'numeric', year: 'numeric' });
const fDay = s => fmt(s, { weekday: 'short' }), fLong = s => ord(fmt(s, { weekday: 'long', month: 'long', day: 'numeric' }));
const fMon = m => fmt(mStart(m), { month: 'long', year: 'numeric' });
const fT = t => { if (!/^\d\d:\d\d$/.test(t || '')) return ''; const [h, m] = t.split(':').map(Number); return `${h}:${p2(m)}`; };
// Números digitados à brasileira: 1.234,56 vale 1234.56, e 12.50 continua valendo 12.5.
const num = v => { if (typeof v === 'number') return Number.isFinite(v) ? v : 0; let s = String(v ?? '').replace(/[^0-9.,\-]/g, ''); if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.'); else if (/^-?[1-9]\d{0,2}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ''); const n = parseFloat(s); return Number.isFinite(n) ? n : 0; };
const nb = v => num(v).toLocaleString('pt-BR', { maximumFractionDigits: 2 });
const has = v => v !== '' && v != null;
const cash = v => { const n = Math.round(num(v) * 100) / 100, c = S.set.currency || 'R$'; return (n < 0 ? '-' : '') + c + '\u00a0' + Math.abs(n).toLocaleString('pt-BR', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }); };
const inDays = s => { const n = toN(s) - toN(today()); return n === 0 ? 'Hoje' : n === 1 ? 'Amanhã' : n > 1 ? `Em ${n} dias` : n === -1 ? 'Venceu ontem' : `Venceu há ${-n} dias`; };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
const PL = { item: 'itens', imagem: 'imagens', 'alteração': 'alterações', 'item marcado': 'itens marcados', 'conta no débito automático': 'contas no débito automático' };
const plural = (n, w) => `${n} ${n === 1 ? w : PL[w] || w + 's'}`;

const DAYS = { daily: 1, weekly: 7, biweekly: 14 }, MONTHS = { monthly: 1, quarterly: 3, yearly: 12 };
// Every date an item falls on between two days. Repeats are worked out here, never stored as copies.
function occ(it, from, to) {
  const s = it.date; if (!isDate(s) || from > to) return [];
  const r = it.repeat, end = isDate(it.until) && it.until < to ? it.until : to, out = [];
  if (!r) return s >= from && s <= to ? [s] : [];
  if (r === 'weekdays') { for (let n = toN(s > from ? s : from); n <= toN(end); n++) { const d = fromN(n); if (dow(d) < 5) out.push(d); } }
  else if (DAYS[r]) { const st = DAYS[r]; for (let n = toN(s) + Math.max(0, Math.ceil((toN(from) - toN(s)) / st)) * st; n <= toN(end); n += st) out.push(fromN(n)); }
  else if (MONTHS[r]) {
    const st = MONTHS[r], gap = (+from.slice(0, 4) - +s.slice(0, 4)) * 12 + +from.slice(5, 7) - +s.slice(5, 7);
    for (let k = Math.max(0, Math.floor(gap / st) - 1); ; k++) { const d = addM(s, k * st, it.anchor); if (d > end) break; if (d >= from) out.push(d); }
  }
  return out.filter(d => !(it.skip && it.skip[d]));
}
const nextOcc = (it, from = today()) => occ(it, from, it.repeat ? addD(from, 400) : '9999-12-31')[0];

const S = { items: new Map(), set: {}, mode: 'loading', loaded: false, slow: false, save: '', err: '', route: 'today', sub: {}, qa: {}, vOff: 0, assets: null, assetsKnown: false, downloads: null, desk: null, install: '' };
const all = t => { const r = []; for (const i of S.items.values()) if (i.type === t) r.push(i); return r; };
const get = id => S.items.get(id);
const byDate = (a, b) => (a.date || '9999').localeCompare(b.date || '9999') || (a.time || '99').localeCompare(b.time || '99') || String(a.title || '').localeCompare(String(b.title || ''));
const newest = (a, b) => (b.date || '').localeCompare(a.date || '') || (b.created || 0) - (a.created || 0);

const ls = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } } };
const LOCAL = 'pinkdash-browser';
const Store = {
  col: null, pend: new Map(), busy: new Set(), key: '', active: 0, wait: [],
  apply(map) {
    for (const [id, v] of this.pend) v ? map.set(id, v) : map.delete(id);
    for (const [id, v] of map) { const n = emGarrafas(v); if (n !== v) map.set(id, n); }
    S.items = map; S.set = map.get('settings') || {};
  },
  stash() { if (this.key) ls.set(this.key, this.pend.size ? [...this.pend] : null); },
  change(id, v) {
    v ? S.items.set(id, v) : S.items.delete(id);
    if (id === 'settings') S.set = v || {};
    if (S.mode === 'account') { this.pend.set(id, v); this.stash(); this.send(id); }
    else this.saveLocal();
  },
  saveLocal() { S.save = ls.set(LOCAL, [...S.items.values()]) ? 'browser' : 'none'; showSave(); },
  async slot() { if (this.active >= 4) await new Promise(r => this.wait.push(r)); this.active++; },
  free() { this.active--; this.wait.shift()?.(); },
  async send(id) {
    if (this.busy.has(id)) return; this.busy.add(id); S.save = 'saving'; showSave();
    let tries = 0;
    await this.slot();
    while (this.pend.has(id)) {
      const v = this.pend.get(id);
      try {
        await (v ? this.col.doc(id).set(v) : this.col.doc(id).delete());
        if (this.pend.get(id) === v) this.pend.delete(id);
        this.stash(); tries = 0;
      } catch (e) {
        const code = e?.code || 'unavailable';
        if (tries < 3 && (code === 'unavailable' || code === 'resource_exhausted')) { await new Promise(r => setTimeout(r, [1200, 4000, 9000][tries++] + Math.random() * 500)); continue; }
        S.err = code; break;
      }
    }
    this.free(); this.busy.delete(id);
    if (!this.busy.size) { S.save = this.pend.size ? 'failed' : 'saved'; if (!this.pend.size) S.err = ''; }
    showSave();
  },
  retry() { S.err = ''; for (const id of this.pend.keys()) this.send(id); },
  open(col, id) {
    this.col = col; this.key = 'pinkdash-unsent:' + id;
    const old = ls.get(this.key); if (Array.isArray(old)) this.pend = new Map(old);
    const slow = setTimeout(() => { S.slow = true; render(); }, 10000);
    col.onSnapshot(q => {
      if (S.mode === 'browser') return;
      const sure = !q.metadata.fromCache;
      if (!sure && !S.loaded && !q.docs.length) return;
      if (sure) { clearTimeout(slow); S.slow = false; }
      const first = sure && !S.loaded; if (sure) S.loaded = true;
      S.mode = S.loaded ? 'account' : 'loading';
      this.apply(new Map(q.docs.map(d => [d.id, { ...d.data(), id: d.id }])));
      if (first) for (const k of this.pend.keys()) this.send(k);
      render();
    }, e => { clearTimeout(slow); S.err = e?.code || 'unavailable'; if (S.loaded) { S.save = 'failed'; showSave(); render(); } else useBrowser('Não consegui abrir os dados deste navegador.'); });
  }
};
function useBrowser(why) {
  S.mode = 'browser'; S.loaded = true; S.slow = false; S.why = why || '';
  const a = ls.get(LOCAL); S.items = new Map((Array.isArray(a) ? a : []).filter(x => x && x.id).map(x => [x.id, emGarrafas(x)])); S.set = get('settings') || {};
  S.save = 'browser'; showSave(); render();
}
// A água já foi contada em copos de 250 ml. Registro antigo vira garrafa de 500 ml ao ser lido: 2 copos = 1 garrafa.
function emGarrafas(v) {
  if (v?.type === 'day' && 'water' in v) { const { water, ...r } = v; return { ...r, garrafas: num(water) / 2 }; }
  if (v?.type === 'habit' && v.track === 'water') return { ...v, track: 'garrafas', goal: num(v.goal) ? Math.ceil(num(v.goal) / 2) : v.goal };
  if (v?.type === 'settings' && 'waterGoal' in v) { const { waterGoal, ...r } = v; return { ...r, metaGarrafas: Math.ceil(num(waterGoal) / 2) || '' }; }
  return v;
}
const clean = o => JSON.parse(JSON.stringify(o));
function put(it, quiet) {
  const v = emGarrafas(clean({ ...it, id: it.id || uid(), created: it.created || Date.now(), updated: Date.now() }));
  Store.change(v.id, v); if (!quiet) render(); return v;
}
function drop(id, quiet) { Store.change(id, null); if (!quiet) render(); }
const setting = o => put({ ...S.set, id: 'settings', type: 'settings', ...o });

const DEFCATS = [['appt', 'Compromissos', '#a5245c'], ['todo', 'Tarefas', '#ef7bac'], ['bill', 'Contas', '#e0a21b'], ['reply', 'Respostas', '#c86bd1'], ['goal', 'Metas', '#d9673a'], ['money', 'Dinheiro', '#3f9160'], ['health', 'Saúde', '#2f9aa0'], ['content', 'Conteúdo', '#e4572e'], ['family', 'Família e amigos', '#d13b7a'], ['travel', 'Viagens', '#4a7fc1'], ['buy', 'Compras', '#a87446'], ['journal', 'Diário', '#8d6f7c']];
const cats = () => { const o = S.set.cats || {}, own = Object.entries(o).filter(([k]) => !DEFCATS.some(d => d[0] === k)).map(([k, v]) => [k, v.name, v.color]); return [...DEFCATS.map(([k, n, c]) => [k, o[k]?.name || n, o[k]?.color || c]), ...own].map(([id, name, color]) => ({ id, name, color: /^#[0-9a-f]{6}$/i.test(color) ? color : '#ef7bac' })); };

// Bills: "date" is always the next unpaid due date. Payments live on the bill itself.
const freqStep = (d, f, a) => DAYS[f] ? addD(d, DAYS[f]) : addM(d, MONTHS[f] || 1, a);
function payBill(b) {
  if (!isDate(b.date)) return b;
  const anchor = b.anchor || +b.date.slice(8), f = b.freq || 'monthly';
  const v = { ...b, anchor, paidLog: [...(b.paidLog || []), { due: b.date, on: today(), amount: num(b.amount) }] };
  if (f === 'once') v.done = true; else v.date = freqStep(b.date, f, anchor);
  return v;
}
function unpayBill(b) { const log = [...(b.paidLog || [])], l = log.pop(); return l ? { ...b, paidLog: log, date: l.due, done: false } : b; }
const lastPaid = b => (b.paidLog || []).at(-1);
const justPaid = b => { const l = lastPaid(b); return !!l && (b.done || (l.on >= addD(today(), -7) && toN(b.date) - toN(today()) > 3)); };
const billsDue = (days = 7) => all('bill').filter(b => !b.done && isDate(b.date) && b.date <= addD(today(), days)).sort(byDate);

// Purchases: a check belongs to one week (Monday), month or year.
const periodKey = (p, d = today()) => p === 'weekly' ? monday(d) : p === 'yearly' ? d.slice(0, 4) : ym(d);
const gotIt = b => !!(b.checks || {})[periodKey(b.period)];
const perMonth = b => num(b.price) * (b.period === 'weekly' ? 52 / 12 : b.period === 'yearly' ? 1 / 12 : 1);
const nextRenew = b => nextOcc({ date: b.date, repeat: b.period });

// Repeating to-dos remember which days were done.
function taskDay(t) {
  if (!t.repeat) return t.date || '';
  const d = today(), past = occ(t, addD(d, t.repeat === 'yearly' ? -370 : -95), d).at(-1);
  return past || nextOcc(t, d) || t.date;
}
const isDone = (t, d) => t.repeat ? !!(t.doneOn || {})[d] : !!t.done;
function toggleDone(t, d) {
  if (t.repeat) { const doneOn = { ...t.doneOn }; doneOn[d] ? delete doneOn[d] : doneOn[d] = today(); return put({ ...t, doneOn }); }
  return put({ ...t, done: !t.done, doneAt: t.done ? '' : today() });
}
const goalParts = g => { const st = g.steps || [], ts = all('task').filter(t => t.goalId === g.id), done = st.filter(x => x.done).length + ts.filter(t => isDone(t, taskDay(t))).length, n = st.length + ts.length; return { st, ts, done, n, pct: g.done ? 100 : n ? Math.round(done / n * 100) : 0 }; };

// One line per dated thing between two days. Each line points at the item, so opening it edits the original.
function entries(from, to) {
  const out = [], add = (it, date, o) => { if (date >= from && date <= to) out.push({ it, date, time: it.time || '', title: it.title || TYPES[it.type]?.n, cat: it.cat || TYPES[it.type]?.cat || 'todo', ...o }); };
  for (const it of S.items.values()) {
    switch (it.type) {
      case 'task': for (const d of occ(it, from, to)) add(it, d, { check: 1, done: isDone(it, d) }); break;
      case 'appt': for (const d of occ(it, from, to)) add(it, d, { sub: it.place }); break;
      case 'game': if (isDate(it.date)) add(it, it.date, { title: 'Terminei: ' + it.title }); break;
      case 'reply': if (isDate(it.date)) add(it, it.date, { title: 'Responder: ' + it.title, check: 1, done: it.done }); break;
      case 'bill': {
        const paid = (it.paidLog || []).filter(l => isDate(l.due)); for (const l of paid) add(it, l.due, { title: it.title, sub: cash(l.amount) + ' (pago)', done: true });
        if (!it.done && isDate(it.date)) for (const d of occ({ date: it.date, anchor: it.anchor, repeat: (it.freq || 'monthly') === 'once' ? '' : it.freq || 'monthly' }, from, to)) add(it, d, { sub: 'a pagar: ' + cash(it.amount) });
        break;
      }
      case 'buy': if (isDate(it.date)) for (const d of occ({ date: it.date, repeat: it.period }, from, to)) add(it, d, { title: `${it.title} renova`, sub: has(it.price) ? cash(it.price) : '' }); break;
      case 'person': if (isDate(it.date)) for (const d of occ({ date: it.date, repeat: 'yearly' }, from, to)) { const age = +d.slice(0, 4) - +it.date.slice(0, 4); add(it, d, { title: `Aniversário: ${it.title}`, sub: !it.noYear && age > 0 ? `Faz ${plural(age, 'ano')}` : '' }); } break;
      case 'imp': for (const d of occ({ ...it, repeat: it.yearly ? 'yearly' : '' }, from, to)) add(it, d); break;
      case 'trip': if (isDate(it.date)) { const e = isDate(it.end) && it.end >= it.date ? it.end : it.date; for (let n = Math.max(toN(it.date), toN(from)); n <= Math.min(toN(e), toN(to)); n++) add(it, fromN(n), { sub: it.place }); } break;
      case 'goal': if (isDate(it.date)) add(it, it.date, { title: 'Meta: ' + it.title, done: it.done }); (it.steps || []).forEach(s => isDate(s.date) && add(it, s.date, { title: s.t, sub: it.title, done: s.done })); break;
      case 'txn': if (isDate(it.date)) add(it, it.date, { sub: cash(it.amount) }); break;
      case 'log': if (isDate(it.date)) add(it, it.date, { title: logText(it) }); break;
      case 'meal': if (isDate(it.date)) add(it, it.date, { title: `${it.slot}: ${it.title}` }); break;
      case 'day': case 'habit': break;
      default: if (TYPES[it.type] && isDate(it.date)) add(it, it.date, { done: it.done, check: it.type === 'workout' });
    }
  }
  const last = e => ['log', 'txn', 'meal', 'journal', 'pic'].includes(e.it.type); // quiet records sit under plans
  return out.sort((a, b) => a.date.localeCompare(b.date) || !!a.done - !!b.done || last(a) - last(b) || (a.time || '99:99').localeCompare(b.time || '99:99') || String(a.title).localeCompare(String(b.title)));
}
const logText = l => l.metric === 'steps' ? `${nb(l.value)} passos` : l.metric === 'sleep' ? `Sono: ${nb(l.value)} h` : `Peso: ${nb(l.value)} ${S.set.unit || 'kg'}`;

// Money: everything is added up from what was typed in, wherever it was typed.
function moneyRows(from, to) {
  const r = [], add = (it, date, kind, amount, group) => { if (isDate(date) && date >= from && date <= to) r.push({ it, date, kind, amount: num(amount), group: String(group || 'Outros').trim() || 'Outros', title: it.title }); };
  for (const it of S.items.values()) {
    if (it.type === 'txn') add(it, it.date, it.kind, it.amount, it.kind === 'debt' ? 'Pagamento de dívida' : it.kind === 'giving' ? it.group || 'Doações' : it.group);
    if (it.type === 'bill') for (const l of it.paidLog || []) if (!String(it.semSoma || '').includes(l.due)) add(it, l.on, 'expense', l.amount, it.group || 'Contas');
    if (it.type === 'buy') for (const c of Object.values(it.checks || {})) if (c && has(c.amount)) add(it, c.on, 'expense', c.amount, it.group || (it.sub ? 'Assinaturas' : 'Compras'));
  }
  return r.sort((a, b) => b.date.localeCompare(a.date));
}
function moneySum(rows) {
  const t = { income: 0, expense: 0, giving: 0, debt: 0, saving: 0 }; for (const x of rows) t[x.kind] = (t[x.kind] || 0) + x.amount;
  const spent = t.expense + t.debt; return { ...t, spent, kept: t.income - spent - t.giving };
}
const low = v => String(v ?? "").toLowerCase().trim();
const flat = v => low(v).normalize('NFD').replace(/\p{M}/gu, ''); // para buscar sem depender de acentos
