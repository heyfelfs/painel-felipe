// Lê faturas, contas, extratos e holerites aqui mesmo, no aparelho. Nada é enviado para lugar nenhum e não usa inteligência artificial:
// procura no texto as palavras, datas e valores que esses documentos costumam ter. A pessoa confere tudo antes de adicionar.
const Leitor = (() => {
  const MES = { jan: 1, fev: 2, mar: 3, abr: 4, mai: 5, jun: 6, jul: 7, ago: 8, set: 9, out: 10, nov: 11, dez: 12 }, NM = 'jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez';
  const DIN = '(?:R\\$\\s?)?[-−–+]?\\s?(?:R\\$\\s?)?\\d{1,3}(?:\\.\\d{3})+,\\d{2}|(?:R\\$\\s?)?[-−–+]?\\s?(?:R\\$\\s?)?\\d+,\\d{2}', reDin = new RegExp(`(?<![\\d.,])(?:${DIN})(?![\\d%])`), reDinG = new RegExp(reDin.source, 'g');
  const DATA = `(\\d{1,2})\\s?[/.]\\s?(\\d{1,2})(?:\\s?[/.]\\s?(\\d{4}|\\d{2}))?(?![\\d/,])|(\\d{1,2})\\s?(?:de\\s|/|-)?\\s?(${NM})[a-zç]*\\.?(?:\\s?(?:de\\s|/|-)?\\s?(\\d{4}|\\d{2}(?!\\d|[,.]\\d)))?`, reData = new RegExp(`(?<![\\d/.,])(?:${DATA})`, 'i'), reIni = new RegExp(`^(?:${DATA})(?=\\s|$)`, 'i');
  const valor = s => { const n = num(String(s).replace(/[−–]/g, '-')); return /[-−–]/.test(s) ? -Math.abs(n) : n; };
  const cent = n => Math.round(n * 100) / 100, iso = (a, m, d) => { const s = `${a}-${p2(m)}-${p2(d)}`; return isDate(s) ? s : ''; };
  // Data sem ano: usa o ano que a deixa mais perto da referência, sem passar muito dela.
  function data(m, ref = today(), futuro = 40) {
    if (!m) return ''; const d = +(m[1] || m[4]), mes = m[2] ? +m[2] : MES[low(m[5]).slice(0, 3)], a = m[3] || m[6]; if (!(d >= 1 && d <= 31 && mes >= 1 && mes <= 12)) return '';
    if (a) return iso(a.length === 2 ? 2000 + +a : +a, mes, d);
    const y = +ref.slice(0, 4), lim = addD(ref, futuro); for (const k of [y + 1, y, y - 1]) { const s = iso(k, mes, d); if (s && s <= lim) return s; } return '';
  }
  const acha = (t, ref, f) => data(reData.exec(t), ref, f);

  /* ---------- nomes ---------- */
  const CARTOES = [[/nu pagamentos|nubank/, 'Nubank'], [/ita[uú]card|ita[uú]/, 'Itaú'], [/bradesco|bradescard/, 'Bradesco'], [/santander/, 'Santander'], [/ourocard|banco do brasil/, 'Banco do Brasil'], [/caixa econ[oô]mica|cart[oõ]es caixa/, 'Caixa'], [/banco inter|inter&co|bancointer/, 'Inter'], [/c6 ?bank|banco c6/, 'C6 Bank'], [/xp investimentos|cart[aã]o xp|banco xp/, 'XP'], [/btg/, 'BTG'], [/picpay/, 'PicPay'], [/mercado ?pago/, 'Mercado Pago'], [/banco neon|neon pagamentos/, 'Neon'], [/will ?bank/, 'Will Bank'], [/porto ?(seguro|bank)/, 'Porto Bank'], [/credicard/, 'Credicard'], [/carrefour/, 'Carrefour'], [/renner|realize/, 'Renner'], [/riachuelo|midway/, 'Riachuelo'], [/sicoob/, 'Sicoob'], [/sicredi/, 'Sicredi'], [/banco pan/, 'Banco Pan'], [/digio/, 'Digio'], [/pagbank|pagseguro/, 'PagBank'], [/magalu|luizacred/, 'Magalu']];
  const CONTAS = [[/\benel\b|eletropaulo/, 'Enel', 'Luz'], [/\bcpfl\b/, 'CPFL', 'Luz'], [/light servi[cç]os|light s\.?a/, 'Light', 'Luz'], [/\bcemig\b/, 'Cemig', 'Luz'], [/\bcopel\b/, 'Copel', 'Luz'], [/\bcelesc\b/, 'Celesc', 'Luz'], [/neoenergia|coelba|celpe|cosern|elektro\b/, 'Neoenergia', 'Luz'], [/equatorial/, 'Equatorial', 'Luz'], [/energisa/, 'Energisa', 'Luz'], [/\bedp\b/, 'EDP', 'Luz'], [/\bsabesp\b/, 'Sabesp', 'Água'], [/\bcedae\b|[aá]guas do rio/, 'Águas do Rio', 'Água'], [/\bcopasa\b/, 'Copasa', 'Água'], [/\bsanepar\b/, 'Sanepar', 'Água'], [/\bcasan\b/, 'Casan', 'Água'], [/\bcorsan\b/, 'Corsan', 'Água'], [/\bembasa\b/, 'Embasa', 'Água'], [/\bcaesb\b/, 'Caesb', 'Água'], [/comg[aá]s/, 'Comgás', 'Gás'], [/naturgy/, 'Naturgy', 'Gás'], [/telef[oô]nica brasil|\bvivo\b/, 'Vivo', 'Internet e celular'], [/claro (s\.?a|nxt|brasil)|\bclaro\b.*(fatura|conta)/, 'Claro', 'Internet e celular'], [/\btim (s\.?a|brasil)/, 'TIM', 'Internet e celular'], [/\boi (s\.?a|fibra)/, 'Oi', 'Internet e celular'], [/desktop internet|brisanet|algar telecom/, 'Internet', 'Internet e celular']];
  const ASSINA = /netflix|spotify|disney|\bhbo\b|\bmax\.com|prime ?video|amazon ?prime|youtube|google ?(one|storage|play)|apple\.com|icloud|deezer|globoplay|crunchyroll|paramount|openai|chatgpt|claude\.ai|anthropic|canva|adobe|microsoft ?365|dropbox|notion|playstation ?plus|psn|xbox|nintendo|gympass|wellhub|totalpass|smart ?fit|bluefit|kindle ?unlimited|audible|duolingo|meli\+/;
  const GRUPOS = [[ASSINA, 'Assinaturas'], [/ifood|rappi|restaurante|lanch|pizz|burg|mc ?donald|bk brasil|subway|padaria|panific|cafe|caf[eé]|bar\b|sushi|a[cç]a[ií]|sorvet|outback|starbucks|zé delivery|ze delivery/, 'Restaurantes'], [/supermerc|mercad(o|inho)(?! ?(pago|livre))|atacad|assai|carrefour|pao de acucar|hortifruti|sacol[aã]o|a[cç]ougue|extra hiper|sams ?club|oxxo/, 'Mercado'], [/uber|99 ?(app|pop|tec|\*)|\b99\b|cabify|posto|auto ?posto|shell|ipiranga|petrobras|combust|estaciona|sem parar|veloe|conectcar|metro|bilhete|passagem|onibus/, 'Transporte'], [/drog|farm[aá]|pague menos|raia|panvel|hospital|clinic|laborat|odonto|dentista|psic/, 'Saúde'], [/amazon|mercado ?livre|mercadolivre|shopee|shein|aliexpress|magalu|magazine|americanas|casas bahia|kabum|renner|riachuelo|zara|c&a|centauro|netshoes/, 'Compras'], [/steam|cinema|ingresso|sympla|eventim|nuuvem|epic games/, 'Lazer'], [/iof|juros|multa|encargo|anuidade|tarifa/, 'Taxas'], [/hotel|airbnb|booking|latam|gol linhas|azul linhas|decolar/, 'Viagens'], [/escola|faculdade|curso|udemy|alura|livraria/, 'Educação'], [/petz|cobasi|pet ?shop|veterin/, 'Pets']];
  const grupoDe = nome => { const a = [...S.items.values()].filter(x => x.type === 'txn' && x.kind === 'expense' && x.group && sameName(x.title, nome)).sort((x, y) => (y.updated || 0) - (x.updated || 0))[0]; if (a) return a.group; const n = flat(nome); return GRUPOS.find(g => g[0].test(n) || g[0].test(low(nome)))?.[1] || ''; };
  const bonito = s => { s = s.trim(); return s === s.toUpperCase() || s === s.toLowerCase() ? s.toLowerCase().replace(/(^|[\s/&.(-])(\p{L})/gu, (_, a, b) => a + b.toUpperCase()).replace(/ (De|Da|Do|Das|Dos|E|Em|Para|Pelo|Pela) /g, x => x.toLowerCase()) : s; };
  function nome(s) {
    let t = String(s).replace(/\s+/g, ' ').trim(); t = t.replace(/(^|[-–:]\s)\d{2}\/\d{2}(\/\d{2,4})?(\s\d{2}:\d{2})?\s+(?:\d{11,14}\s+)?(?=\S)/, '$1'); if (/^(pix|ted|doc|transf)/i.test(t)) t = t.replace(/\s?\d{2}\/\d{2}(\/\d{2,4})?$/, ''); const p = /(?:parc(?:ela)?\.?\s*)?\(?\b(\d{1,2})\s?(?:\/|de)\s?(\d{1,2})\b\)?\s*$/i.exec(t); let par = '';
    if (p && +p[1] >= 1 && +p[1] <= +p[2] && +p[2] > 1) { par = ` (${+p[1]}/${+p[2]})`; t = t.slice(0, p.index); }
    const px = /(pix|transfer[eê]ncia|ted|doc)\b.*?(enviad|recebid|efetuad|realizad)?/i.exec(t);
    if (px && /pix|transfer|^ted|^doc/i.test(t)) { const q = t.split(/\s[-–|]\s|:\s/).slice(1).find(x => /\p{L}{3}/u.test(x) && !/^(ag[eê]ncia|conta|cpf|cnpj|(enviad|recebid|efetuad|realizad)[oa]\s*$)/i.test(x)); const de = /recebid|cr[eé]dito/i.test(t); t = q ? `${/pix/i.test(t) ? 'Pix' : 'Transferência'} ${de ? 'de' : 'para'} ${bonito(q)}` : t; }
    t = hideNumbers(t).replace(/\[number\]/g, ' ').replace(/[•*]{2,}[\s\d.•*-]*/g, ' ').trim().replace(/^(compra (no|com|de|em)\s+(cart[aã]o( de)?\s+)?(d[eé]bito|cr[eé]dito|cart[aã]o)|pagto\.? (de )?(boleto|conta)|compra (d[eé]bito|cr[eé]dito|cart[aã]o)|d[eé]bito autom[aá]tico|pagamento (efetuado|de boleto( efetuado)?|de conta))\b\s*[-–:]?\s*/i, '')
      .replace(/^(ifd|pag|mp|mercpago|mercadopago|ec|dl|pg|zp|ebn|dm|htm|asa|sumup|ton|stone|pic|picpay|paypal|pp|ebanx|google|apple)\s?\*\s?(?=\S{3})/i, m => /google|apple/i.test(m) ? m.replace('*', ' ') : '').replace(/\*/g, ' ').replace(/\s+(BRA?|BRASIL)\s*$/, '').replace(/^[\s\-–:|.,]+|[\s\-–:|.,]+$/g, '').replace(/\s+/g, ' ');
    return (bonito(t).slice(0, 70) || 'Sem nome') + par;
  }

  /* ---------- PDF: texto com posição ---------- */
  async function pdf(arq, senha) {
    if (location.protocol === 'file:') throw { say: 'Para ler PDF, o painel precisa estar publicado em um site. Aqui, use um arquivo OFX ou CSV.' };
    const lib = await import('./pdf/pdf.js'); lib.GlobalWorkerOptions.workerSrc = new URL('pdf/worker.js', document.baseURI).href;
    const tarefa = lib.getDocument({ data: new Uint8Array(await arq.arrayBuffer()), isEvalSupported: false }); let erro = null;
    tarefa.onPassword = (cb, motivo) => { senha(motivo === 2).then(cb, e => { erro = e; tarefa.destroy(); }); };
    let doc; try { doc = await tarefa.promise; } catch (e) { throw erro || e; }
    const linhas = [], n = Math.min(doc.numPages, 40);
    try {
      for (let p = 1; p <= n; p++) {
        const c = await (await doc.getPage(p)).getTextContent(), it = c.items.filter(x => x.str?.trim()).map(x => ({ t: x.str, x: x.transform[4], y: x.transform[5], w: x.width, h: Math.hypot(x.transform[2], x.transform[3]) || 8 })).sort((a, b) => b.y - a.y || a.x - b.x);
        const rows = []; for (const i of it) { const r = rows.at(-1); r && Math.abs(r.y - i.y) < Math.min(r.h, i.h) * .45 ? r.i.push(i) : rows.push({ y: i.y, h: i.h, i: [i] }); }
        for (const r of rows) {
          const seg = []; for (const i of r.i.sort((a, b) => a.x - b.x)) { const s = seg.at(-1), vao = s ? i.x - s.f : 0; if (s && vao < i.h * 1.1) { s.t += (vao > i.h * .12 && !/\s$/.test(s.t) && !/^\s/.test(i.t) ? ' ' : '') + i.t; s.f = i.x + i.w; } else seg.push({ t: i.t, x: i.x, f: i.x + i.w }); }
          linhas.push({ p, s: seg.map(s => ({ ...s, t: s.t.replace(/\s+/g, ' ').trim() })) });
        }
      }
    } finally { tarefa.destroy(); }
    return { linhas, corte: doc.numPages > n };
  }
  const doTexto = t => t.split(/\r?\n/).filter(l => l.trim()).map(l => { let x = 0; return { p: 1, s: l.split(/\t|\s{3,}|;/).map(t => { const s = { t: t.trim(), x, f: x + t.length * 5 }; x += t.length * 5 + 20; return s; }).filter(s => s.t) }; });
  const junta = l => l.s.map(s => s.t).join(' ');

  // Valor ou data que pertence a um rótulo: no mesmo trecho, à direita dele, ou logo abaixo, no alinhamento mais próximo.
  function perto(L, i, k, re, depois) {
    const s = L[i].s[k], r = re.exec(s.t.slice(depois)); if (r) return r;
    for (const q of L[i].s.slice(k + 1)) { const m = re.exec(q.t); if (m) return m; if (/\p{L}{4}/u.test(q.t)) break; }
    for (let j = i + 1; j <= i + 3 && j < L.length && L[j].p === L[i].p; j++) { const c = L[j].s.map(q => ({ m: re.exec(q.t), d: Math.min(Math.abs(q.x - s.x), Math.abs(q.f - s.f), Math.abs((q.x + q.f - s.x - s.f) / 2)) })).filter(c => c.m && c.d < 90).sort((a, b) => a.d - b.d)[0]; if (c) return c.m; }
    return null;
  }
  function votos(L, rotulo, re, le, fora) { const v = new Map(); L.forEach((l, i) => l.s.forEach((s, k) => { const m = rotulo.exec(s.t); if (!m || fora?.test(s.t)) return; const r = perto(L, i, k, re, m.index + m[0].length), x = r && le(r); if (x) v.set(x, (v.get(x) || 0) + 1); })); return [...v].sort((a, b) => b[1] - a[1]).map(x => x[0]); }

  /* ---------- linha digitável do boleto: traz valor e vencimento exatos ---------- */
  const mod10 = s => { let t = 0, m = 2; for (const c of [...s].reverse()) { const x = +c * m; t += x > 9 ? x - 9 : x; m = 3 - m; } return (10 - t % 10) % 10; };
  function boletos(texto) {
    const out = []; for (const m of texto.matchAll(/(?<!\d)\d{5}[.\s]?\d{5}\s*\d{5}[.\s]?\d{6}\s*\d{5}[.\s]?\d{6}\s*\d\s*\d{14}(?!\d)/g)) {
      const d = m[0].replace(/\D/g, ''); if (d.length !== 47 || mod10(d.slice(0, 9)) !== +d[9] || mod10(d.slice(10, 20)) !== +d[20] || mod10(d.slice(21, 31)) !== +d[31]) continue;
      const f = +d.slice(33, 37), v = +d.slice(37) / 100; let venc = ''; if (f) venc = [addD('1997-10-07', f), addD('2022-05-29', f)].sort((a, b) => Math.abs(toN(a) - toN(today())) - Math.abs(toN(b) - toN(today())))[0]; // o contador recomeçou em 2025
      out.push({ v, venc });
    }
    for (const m of texto.matchAll(/(?<!\d)8\d{10}[-\s]?\d\s*(?:\d{11}[-\s]?\d\s*){2}\d{11}[-\s]?\d(?!\d)/g)) { const d = m[0].replace(/\D/g, ''); if (d.length !== 48) continue; const b = d.slice(0, 11) + d.slice(12, 23), v = +b.slice(4, 15) / 100; if (/[68]/.test(d[2]) && v > 0) out.push({ v, venc: '' }); }
    return out.sort((a, b) => (b.v > 0) - (a.v > 0))[0];
  }

  /* ---------- compras da fatura ---------- */
  const NAO = /^(saldo|total|sub-?total|limite|valor|vencimento|pagamento(s)?\b(?!.*(boleto|conta))|pagto|pgto|cr[eé]dito (de|rotativo)|estorno|fatura|lan[cç]amento|data\b|desconto|m[ií]nimo)/i, FUTURO = /pr[oó]xim[ao]s? faturas?|lan[cç]amentos? futuros?|compras parceladas\s*[-–]\s*pr[oó]x|simula[cç]|demais faturas/i, VOLTA = /^(lan[cç]amentos|transa[cç][oõ]es|compras|despesas|movimenta)/i;
  function compras(L, venc) {
    const out = []; let pula = null, pulaTudo = false; const ref = venc || today();
    for (const l of L) {
      for (const s of l.s) { if (FUTURO.test(s.t)) pula = { p: l.p, x: s.x }; else if (pula && VOLTA.test(s.t) && Math.abs(s.x - pula.x) < 60) pula = null; }
      // Faturas em duas colunas: cada trecho que começa com data abre um grupo.
      const g = []; for (const s of l.s) reIni.test(s.t) && (!g.length || reDin.test(g.at(-1).t)) ? g.push({ x: s.x, t: s.t }) : g.length && (g.at(-1).t += ' ' + s.t);
      for (const q of g) {
        if (pula && (l.p > pula.p || Math.abs(q.x - pula.x) < 60 || q.x > pula.x)) continue;
        const m = reIni.exec(q.t), resto = q.t.slice(m[0].length).trim(), ds = [...resto.matchAll(reDinG)]; if (!ds.length) continue;
        let u = 0; while (u + 1 < ds.length && !/\p{L}{2}/u.test(resto.slice(ds[u].index + ds[u][0].length, ds[u + 1].index).replace(/US\$|USD|BRL/g, ''))) u++; // dólar e real na mesma linha: vale o último
        const desc = resto.slice(0, ds[0].index).replace(/US\$|R\$/g, '').trim(), v = valor(ds[u][0]), cred = /^\s*(-|cr?\b)/i.test(resto.slice(ds[u].index + ds[u][0].length)); if (!/\p{L}{2}/u.test(desc) || NAO.test(desc) || v <= 0 || cred) continue;
        let d = data(m, ref, 0); if (!d) continue; const nm = nome(desc);
        if (/\(\d+\/\d+\)$/.test(nm) && venc && d < addD(venc, -45)) d = addD(venc, -7); // parcela antiga pesa no mês desta fatura
        out.push({ d, v: cent(v), n: nm, bruto: desc });
      }
    } return out;
  }

  /* ---------- extrato de conta em PDF ---------- */
  function movimentos(L) {
    const out = []; let dia = '', lado = 0;
    for (const l of L) {
      const t = junta(l), m = reIni.exec(t); let resto = t; if (m) { const d = data(m, today(), 1); if (d) { dia = d; resto = t.slice(m[0].length).trim(); } }
      const tot = /total de (entradas|sa[ií]das)/i.exec(resto); if (tot) { lado = /entradas/i.test(tot[1]) ? 1 : -1; continue; } if (m && !lado) lado = 0;
      const ds = [...resto.matchAll(reDinG)]; if (!dia || !ds.length) continue; const desc = resto.slice(0, ds[0].index).replace(/R\$/g, '').trim(); if (!/\p{L}{2}/u.test(desc) || /^(saldo|total|limite)|saldo (do dia|anterior|final|inicial)/i.test(desc)) continue;
      const v = valor(ds[0][0]), suf = /^\s*(-|[CD]\b)/i.exec(resto.slice(ds[0].index + ds[0][0].length))?.[1]?.toUpperCase(), sinal = v < 0 || suf === '-' || suf === 'D' ? -1 : suf === 'C' || /\+/.test(ds[0][0]) ? 1 : lado || (/recebid|cr[eé]dito|sal[aá]rio|dep[oó]sito|rendimento|provento|estorno|devolu/i.test(desc) ? 1 : -1);
      if (v) out.push({ d: dia, v: cent(Math.abs(v)) * sinal, bruto: desc });
    } return out;
  }

  /* ---------- OFX e CSV do banco ---------- */
  const texto = async f => { const b = await f.arrayBuffer(); try { return new TextDecoder('utf-8', { fatal: true }).decode(b); } catch { return new TextDecoder('windows-1252').decode(b); } };
  function ofx(t) {
    const cartao = /<CREDITCARDMSGSRS|<CCSTMTRS/i.test(t), pega = (b, k) => { const m = new RegExp(`<${k}>([^<\\r\\n]*)`, 'i').exec(b); return m ? new DOMParser().parseFromString(m[1], 'text/html').body.textContent.trim() : ''; };
    return { cartao, l: t.split(/<STMTTRN>/i).slice(1).map(b => { b = b.split(/<\/STMTTRN>|<\/BANKTRANLIST>/i)[0]; const d = pega(b, 'DTPOSTED'), bruto = pega(b, 'MEMO') || pega(b, 'NAME'); let v = pega(b, 'TRNAMT'); v = /,\d{1,2}$/.test(v) ? num(v) : parseFloat(v) || 0; return { d: iso(+d.slice(0, 4), +d.slice(4, 6), +d.slice(6, 8)), v: cent(v), bruto, id: pega(b, 'FITID') }; }).filter(x => x.d && x.v && x.bruto) };
  }
  function linhasCsv(t) {
    const cab = t.split(/\r?\n/).slice(0, 25).join('\n'), sep = [';', '\t', ','].sort((a, b) => cab.split(b).length - cab.split(a).length)[0], out = []; let c = '', r = [], asp = false;
    for (let i = 0; i < t.length; i++) { const k = t[i]; if (asp) { if (k === '"') t[i + 1] === '"' ? (c += '"', i++) : asp = false; else c += k; } else if (k === '"') asp = true; else if (k === sep) { r.push(c); c = ''; } else if (k === '\n') { r.push(c); out.push(r); r = []; c = ''; } else if (k !== '\r') c += k; }
    if (c || r.length) { r.push(c); out.push(r); } return out.map(l => l.map(x => x.trim()));
  }
  function csv(t) {
    const L = linhasCsv(t.replace(/^\uFEFF/, '')), i = L.slice(0, 40).findIndex(l => l.length > 1 && l.some(c => /^(data|date|dt)\b/.test(flat(c))) && l.some(c => /valor|amount|entrada|saida|credito|debito/.test(flat(c)))); if (i < 0) return null;
    const h = L[i].map(flat), col = (...rs) => { for (const r of rs) { const k = h.findIndex(x => r.test(x)); if (k >= 0) return k; } return -1; };
    const cd = col(/^(data|date|dt)\b/), cv = col(/valor.*r\$/, /^valor/, /amount/, /valor/), ce = col(/^(entradas?|creditos?)\b/), cs = col(/^(saidas?|debitos?)\b/), cn = col(/^(descricao|title|estabelecimento)/, /descri|lancamento$|historico|memo|detalhe/), ch = col(/^historico/), cx = col(/^detalhes?$/), ct = col(/^(tipo|d\/c|natureza)/), cp = col(/parcela/), cartao = cp >= 0 || h.some(x => /cartao/.test(x)) || (h.includes('title') && h.includes('amount')); if (cn < 0) return null;
    const val = s => /,\d{1,2}\D*$/.test(s) ? valor(s) : /^\D*\d+(\.\d{1,2})?$/.test(s) ? (/[-−]/.test(s) ? -1 : 1) * parseFloat(s.replace(/[^\d.]/g, '')) : valor(s);
    const l = L.slice(i + 1).map(r => {
      const ds = r[cd] || '', a = /^(\d{4})-(\d{2})-(\d{2})/.exec(ds), d = a ? iso(+a[1], +a[2], +a[3]) : acha(ds, today(), 1); let v = cv >= 0 ? val(r[cv] || '') : 0; if (!v && ce >= 0 && r[ce]) v = Math.abs(val(r[ce])); if (!v && cs >= 0 && r[cs]) v = -Math.abs(val(r[cs]));
      if (ct >= 0 && /^d(\b|[eé]b)|sa[ií]da/i.test(r[ct])) v = -Math.abs(v); const p = cp >= 0 && /(\d+)\s*(?:\/|de)\s*(\d+)/i.exec(r[cp] || ''); let bruto = r[cn] || ''; if (ch >= 0 && ch !== cn && r[ch] && !cartao) bruto = /pix|transf/i.test(r[ch]) ? `${r[ch]} - ${bruto}` : bruto || r[ch]; if (cx >= 0 && cx !== cn && /\p{L}{2}/u.test(r[cx] || '') && !/^cobran[cç]a referente/i.test(r[cx]) && flat(bruto).replace(/^bb /, '') !== flat(r[cx])) bruto += ' - ' + r[cx];
      return { d, v: cent(v), bruto: bruto + (p && +p[2] > 1 ? ` ${p[1]}/${p[2]}` : '') };
    }).filter(x => x.d && x.v && /\p{L}/u.test(x.bruto) && !/^(saldo|s ?a ?l ?d ?o)\b/i.test(x.bruto));
    return { cartao, l: cartao ? l.map(x => ({ ...x, v: -x.v })) : l.some(x => x.v < 0) || ct >= 0 || cs >= 0 ? l : l.map(x => ({ ...x, v: -x.v })), semSinal: !cartao && ct < 0 && cs < 0 && !l.some(x => x.v < 0) };
  }

  /* ---------- do que foi lido para a tela de conferir ---------- */
  const conta = (kind, name, amount, date, every, category, isDue = true) => readItems({ items: [{ kind, name, amount, date, every, category, isDue }] })[0];
  function gastos(l) {
    const ja = new Map(); for (const x of all('txn')) if (x.kind === 'expense' || x.kind === 'income') { const k = `${x.kind}|${x.date}|${num(x.amount)}`; ja.set(k, (ja.get(k) || 0) + 1); }
    const ids = new Set(all('txn').map(x => x.imp).filter(Boolean));
    return l.map(x => {
      const entra = x.v > 0 && !x.compra, v = Math.abs(x.v), kind = entra ? 'income' : 'gasto', k = `${entra ? 'income' : 'expense'}|${x.d}|${v}`, n = x.n || nome(x.bruto), imp = x.id ? 'ofx:' + x.id.slice(0, 60) : ''; let note = '', on = true;
      const tem = (imp && ids.has(imp)) || (ja.get(k) || 0) > 0; if (tem) { ja.set(k, (ja.get(k) || 0) - 1); on = false; note = 'Já está no painel.'; }
      else if (!entra && /(pag(amento|to|\.)?|deb(ito)?)\b.*(fatura|cart[aã]o (de )?cr[eé]d)|fatura.*cart/i.test(x.bruto)) { on = false; note = 'Pagamento de fatura. Entra pelo cartão em Contas, então não está marcado.'; }
      else if (/aplica[cç][aã]o|resgate|rende f[aá]cil|\brdb\b|\bcdb\b|poupan[cç]a|cofrinho|caixinha|mesma titularidade/i.test(x.bruto)) { on = false; note = 'Parece dinheiro indo e vindo entre suas contas.'; }
      else if (!entra && all('bill').some(b => sameName(b.title, n) || (b.paidLog || []).some(p => num(p.amount) === v && Math.abs(toN(p.on) - toN(x.d)) < 4))) { on = false; note = 'Parece uma conta que você já marca em Contas.'; }
      return { id: uid(), on, kind, name: n, amount: v, date: x.d, every: 'once', group: entra ? (/sal[aá]rio|provento|folha/i.test(x.bruto) ? 'Salário' : 'Outros') : grupoDe(n), old: '', note, imp };
    });
  }
  const quem = (T, lista) => lista.map(c => [c, (T.match(new RegExp(c[0].source, 'g')) || []).length]).filter(x => x[1]).sort((a, b) => b[1] - a[1])[0]?.[0];

  function documento(L, arquivo) {
    const T = L.map(junta).join('\n'), t = low(T), bol = boletos(T);
    if (/holerite|contracheque|recibo de pagamento de sal|demonstrativo de pagamento|l[ií]quido a receber/.test(t)) {
      const v = votos(L, /(l[ií]quido a receber|valor l[ií]quido|total l[ií]quido|sal[aá]rio l[ií]quido|l[ií]quido)/i, reDin, r => valor(r[0]), /base|bruto/i)[0], d = votos(L, /(data d[eo] (pagamento|cr[eé]dito)|cr[eé]dito em|pagamento em|pago em)/i, reData, r => data(r))[0] || '';
      return { itens: v > 0 ? [conta('income', 'Salário', v, d, 'once', 'Salário')] : [] };
    }
    const venc = bol?.venc || votos(L, /(data de vencimento|vencimento|vence em|vence|com vencimento em|pagar at[eé])/i, reData, r => data(r, today(), 90), /pr[oó]xim/i)[0] || '';
    const eFatura = /fatura/.test(t) && /cart[aã]o|cr[eé]dito rotativo|limite (total|dispon|de cr)|pagamento m[ií]nimo/.test(t) && !(quem(t, CONTAS) && !/pagamento m[ií]nimo|rotativo/.test(t)) && !(/extrato|saldo (anterior|do dia)/.test(t) && !/pagamento m[ií]nimo|total (d\S+ )?(da )?fatura|valor (total )?(d\S+ )?fatura/.test(t));
    if (eFatura) {
      const TOT = [/(total (d[ae]sta |d[ae] |da sua )?fatura( atual)?|valor (total )?(d[ae]sta |d[ae] |da sua )?fatura|total a pagar|valor a pagar|o valor total é|fatura (atual )?no valor de|no valor de)/i, /(pagamento total|valor total|valor do documento|total desta)/i], fora = /m[ií]nim|anterior|limite|parcel|pr[oó]xim|juros|futur/i;
      const tot = votos(L, TOT[0], reDin, r => Math.max(0, valor(r[0])), fora)[0] || votos(L, TOT[1], reDin, r => Math.max(0, valor(r[0])), fora)[0] || bol?.v || 0, banco = quem(t, CARTOES)?.[1], c = compras(L, venc), soma = cent(c.reduce((a, x) => a + x.v, 0));
      const fat = tot > 0 ? conta('bill', 'Cartão ' + (banco || 'de crédito'), tot, venc, 'monthly', 'Cartão') : null; if (fat) fat.venc = venc;
      const vistos = new Set(), subs = c.filter(x => ASSINA.test(low(x.bruto)) && !/\(\d+\/\d+\)$/.test(x.n) && !vistos.has(x.n) && vistos.add(x.n)).map(x => conta('sub', x.n, x.v, x.d, 'monthly', 'Assinaturas', false)).filter(Boolean);
      return { itens: [fat, ...subs].filter(Boolean), detalhe: c.length ? [fat && { ...fat, id: uid(), semSoma: true }, ...gastos(c.map(x => ({ ...x, compra: true })))].filter(Boolean) : null, n: c.length, soma, tot };
    }
    const emp = quem(t, CONTAS), ben = votos(L, /(benefici[aá]rio|cedente|recebedor|favorecido)( final)?\s*:?/i, /^\s*[:\-]?\s*(?!(?:cpf|cnpj|ag[eê]ncia|nosso|data|esp[eé]cie|endere|vencimento|valor|c[oó]digo|uf\b))(\p{L}[\p{L}\d&.,'\- ]{3,})/iu, r => /^(cpf|cnpj|ag[eê]ncia|nosso|data|esp[eé]cie|endere|vencimento|valor)/i.test(r[1].trim()) ? '' : r[1].trim(), /pagador|sacado|c[oó]digo|ag[eê]ncia/i)[0];
    if (bol || emp || (venc && /boleto|conta|fatura|mensalidade|condom[ií]nio|aluguel|cobran[cç]a/.test(t) && !/extrato/.test(t))) {
      const v = bol?.v || votos(L, /(total a pagar|valor a pagar|valor do documento|valor cobrado|valor total|total da (conta|fatura)|valor da (conta|fatura))/i, reDin, r => Math.max(0, valor(r[0])), /anterior|multa|desconto/i)[0] || votos(L, /\b(total|valor)\b/i, reDin, r => Math.max(0, valor(r[0])), /anterior|multa|desconto|base|imposto|tribut/i)[0] || 0;
      const cond = /condom[ií]nio/.test(t), alu = /\baluguel\b/.test(t), n = emp?.[1] || (cond ? 'Condomínio' : alu ? 'Aluguel' : ben ? bonito(hideNumbers(ben).replace(/\[number\]|\s*[-–]?\s*(cnpj|cpf).*/gi, '').trim()).slice(0, 60) : bonito(arquivo.replace(/\.[^.]+$/, '').replace(/[-_\d]+/g, ' ').trim()) || 'Conta');
      if (v > 0) return { itens: [conta('bill', n, v, venc, emp || cond || alu || /mensalidade/.test(t) ? 'monthly' : 'once', emp?.[2] || (cond || alu ? 'Moradia' : 'Contas'))].filter(Boolean) };
    }
    const mv = movimentos(L); return { itens: mv.length > 1 ? gastos(mv) : [], extrato: mv.length > 1 };
  }

  async function ler(arqs, pedeSenha) {
    const out = { itens: [], detalhe: [], avisos: [], escaneado: false, corte: false }; let temDet = false;
    for (const f of arqs) {
      let r; if (f.type === 'application/pdf' || /\.pdf$/i.test(f.name)) { const p = await pdf(f, ruim => pedeSenha(f.name, ruim)); out.corte ||= p.corte; if (p.linhas.map(junta).join('').replace(/\s/g, '').length < 60) { out.escaneado = true; continue; } r = documento(p.linhas, f.name); }
      else if (/^image\//.test(f.type)) { out.escaneado = true; continue; }
      else {
        const t = await texto(f), o = /<STMTTRN>/i.test(t) ? ofx(t) : /\.(csv|tsv)$/i.test(f.name) || /csv/.test(f.type) ? csv(t) : null;
        if (o) { const l = o.cartao ? o.l.filter(x => x.v < 0 && !/^pagamento (recebido|efetuado)|^pgto/i.test(x.bruto)) : o.l; r = { itens: gastos(l), extrato: true }; if (o.cartao && l.length) out.avisos.push('Estas são compras do cartão. Se você também marca essa fatura como paga em Contas, o gasto aparece duas vezes nas Finanças.'); if (o.semSinal) out.avisos.push('Este arquivo não diz o que é entrada e o que é saída. Marquei tudo como gasto, então confira o tipo.'); }
        else r = documento(doTexto(t), f.name);
      }
      out.itens.push(...r.itens); out.detalhe.push(...(r.detalhe || r.itens)); if (r.detalhe) { temDet = true; if (r.tot && Math.abs(r.soma - r.tot) > Math.max(1, r.tot * .01)) out.dif = `As ${r.n} compras que li somam ${cash(r.soma)}, e a fatura é de ${cash(r.tot)}. Pode haver compras que não reconheci, saldo anterior ou créditos.`; }
    }
    if (!temDet) out.detalhe = null; return out;
  }
  return { ler };
})();

/* ---------- a mesma janela de leitura, agora sem sair do aparelho ---------- */
const TIPOS_LOCAL = () => '.pdf,.ofx,.csv,.txt,application/pdf,text/csv,text/plain' + (S.ask ? ',image/*' : '');
const leitorInicio = () => `<p>Envie uma fatura de cartão, um boleto, uma conta, um holerite ou o extrato do banco. Você confere tudo antes de adicionar.</p><label class="btn main big">${ic('photo')}<span>Escolher arquivo</span><input type="file" id="read-file" accept="${TIPOS_LOCAL()}" multiple></label><p class="note"><b>O arquivo é lido aqui, no seu aparelho.</b> Ele não é enviado nem fica guardado. Funciona com PDF baixado do banco, OFX e CSV.${S.ask ? '' : ' Fotos e PDFs escaneados não funcionam.'} Para extratos, prefira o OFX, que é o mais certeiro.</p>${S.ask && R.arqs?.length ? `<div class="acts">${btn('Ler este com o Claude', 'lerClaude', {}, 'dash')}</div><p class="sub">Neste caso o arquivo vai para a API do Claude, com a sua chave.</p>` : ''}`;
const leitorSenha = () => `<form data-f="senhaPdf"><p><b>${esc(R.senha.nome)}</b> tem senha.</p><p class="sub">Nos bancos, costuma ser os primeiros números do CPF ou o CPF inteiro. O e-mail da fatura diz qual é.</p><div class="fld"><label class="lab" for="pdf-senha">Senha do PDF</label><input type="password" id="pdf-senha" autocomplete="off" required></div><p class="err" role="alert">${R.senha.ruim ? 'Essa senha não abriu o arquivo.' : ''}</p><button class="btn main">Abrir</button><p class="sub">A senha é usada só agora e não fica guardada.</p></form>`;
const leitorModos = () => (R.detalhe ? `<div class="tabs in" role="group" aria-label="O que adicionar">${[[0, 'Só o total'], [1, 'Compra por compra']].map(([k, n]) => `<button type="button" class="tab${!!R.modo === !!k ? ' on' : ''}" id="lm-${k}" aria-pressed="${!!R.modo === !!k}" data-a="leitorModo" data-k="${k}">${n}</button>`).join('')}</div><p class="sub">${R.modo ? 'Cada compra marcada entra nos gastos do mês. A fatura fica em Contas só para lembrar do vencimento, sem somar de novo.' : 'A fatura entra em Contas com o valor total. As assinaturas que reconheci vêm junto.'}</p>` : '') + [R.modo ? R.dif : '', ...(R.avisos || [])].filter(Boolean).map(a => `<p class="note">${esc(a)}</p>`).join('') + (R.items.length > 5 ? `<div class="acts">${btn('Marcar tudo', 'leitorTudo', { k: 1 }, 'sm')}${btn('Desmarcar tudo', 'leitorTudo', { k: 0 }, 'sm')}</div>` : '');
async function lerLocal(files) {
  const me = R, l = [...files].slice(0, 6); if (!me || !l.length) return; const passo = (s, msg = '') => { if (R === me) { me.step = s; me.msg = msg; drawReader(); } }; me.arqs = l; passo('busy', 'Lendo seu arquivo');
  try {
    const ruim = l.find(f => !/^image\//.test(f.type) && !/\.(pdf|ofx|csv|tsv|txt)$/i.test(f.name) && !/pdf|csv|text\//.test(f.type)); if (ruim) throw { say: `Não sei ler "${ruim.name}". Consigo ler PDF, OFX e CSV.` };
    const r = await Leitor.ler(l, (nome, errou) => new Promise((ok, no) => { if (R !== me) return no({ code: 'cancelled' }); me.senha = { nome, ruim: errou, ok: v => { passo('busy', 'Lendo seu arquivo'); ok(v); } }; me.largar = () => no({ code: 'cancelled' }); passo('senha'); $('#pdf-senha')?.focus(); }));
    if (R !== me) return; Object.assign(me, { items: r.itens, total: r.itens, detalhe: r.detalhe, avisos: r.avisos, dif: r.dif, cut: r.corte, modo: 0 }); if (!me.items.length && me.detalhe?.length) { me.items = me.detalhe; me.modo = 1; }
    if (me.items.length) return passo('review');
    passo('start', r.escaneado ? `Esse arquivo é uma foto ou um PDF escaneado, sem texto para ler.${S.ask ? '' : ' Baixe o PDF original no app do banco.'}` : 'Não reconheci contas nem movimentações nesse arquivo. Se for um extrato, tente baixar em OFX. Se for uma fatura, adicione à mão por enquanto.');
  } catch (e) { if (R !== me || e?.code === 'cancelled') return; if (!e?.say) console.error('leitura', e); passo('start', e?.say || 'Não consegui abrir esse arquivo. Baixe de novo e tente outra vez.'); }
}
const addGasto = x => { put({ type: 'txn', kind: 'expense', title: x.name.trim(), amount: num(x.amount), date: x.date, group: x.group || 'Outros', ...(x.imp ? { imp: x.imp } : {}) }, 1); };
