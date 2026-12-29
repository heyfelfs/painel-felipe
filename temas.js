// Temas: cada um traz as cores de base; o style.css calcula o resto a partir delas.
// Sem tema escolhido, o painel usa o visual rosa original.
// nav: barra lateral | side: botões | deep: marcações | em: palavra em destaque | t1/t2: bloco escuro e seu brilho
// q1/q2: bloco vivo | ring: faixa da semana | cor: as cores da paleta, mostradas na escolha
// f: pastas, na ordem da barra lateral, como [estampa, fundo, desenho] | ceu: [alto, meio, montanha, copa, copa clara, lago, grama]
const TEMAS = {
  cerejeira: { n: 'Cerejeira', cor: ['#16131f', '#4a3f4b', '#806c79', '#c1a0ac', '#f0d9e4'],
    v: { bg: '#f5e6ed', card: '#ffffff', ink: '#16131f', mut: '#685662', side: '#4a3f4b', deep: '#4a3f4b', em: '#75616e', pink: '#c1a0ac', soft: '#f0d9e4', soft2: '#fcf5f8', line: '#eddde4', butter: '#dcc4ce', mint: '#dbe5d3', t1: '#16131f', t2: '#806c79', q1: '#d5b9c4', q2: '#c1a0ac', ring: '#4a3f4b' }, nav: '#16131f',
    ser: ['#4a3f4b', '#c1a0ac', '#806c79', '#a88e6f', '#16131f', '#dcc4ce'], ceu: ['#e3d3de', '#f0d9e4', '#a994a3', '#c1a0ac', '#e6c8d4', '#d9cfda', '#b7a5ab'],
    f: [['hearts', '#f0d9e4', '#806c79'], ['wave', '#c1a0ac', '#4a3f4b'], ['jogos', '#4a3f4b', '#f0d9e4'], ['blushdot', '#fcf5f8', '#c1a0ac'], ['softgingham', '#fcf5f8', '#c1a0ac'], ['stripe', '#4a3f4b', '#806c79'], ['garden', '#f0d9e4', '#806c79'], ['dots', '#806c79', '#f0d9e4'], ['paws', '#c1a0ac', '#ffffff'], ['cocoacheck', '#c1a0ac', '#16131f']] },
  lavanda: { n: 'Lavanda', cor: ['#191020', '#33263c', '#493a54', '#5d4e6a', '#776582', '#a88e9f', '#d8e2e8'],
    v: { bg: '#e4ebef', card: '#ffffff', ink: '#191020', mut: '#62546c', side: '#5d4e6a', deep: '#493a54', em: '#6d5b78', pink: '#a88e9f', soft: '#e2d8e3', soft2: '#f4f7f9', line: '#dde4e9', butter: '#cdbccb', mint: '#cfe3d8', t1: '#191020', t2: '#776582', q1: '#c2adbb', q2: '#a88e9f', ring: '#493a54' }, nav: '#33263c',
    ser: ['#493a54', '#a88e9f', '#776582', '#6d95a8', '#191020', '#c2adbb'], ceu: ['#c3d3dd', '#d8e2e8', '#8f86a3', '#776582', '#a88e9f', '#c9d8e2', '#776582'],
    f: [['brilhos', '#776582', '#d8e2e8'], ['wave', '#a88e9f', '#493a54'], ['jogos', '#a88e9f', '#33263c'], ['blushdot', '#f4f7f9', '#a88e9f'], ['softgingham', '#f4f7f9', '#776582'], ['stripe', '#33263c', '#776582'], ['garden', '#d8e2e8', '#776582'], ['dots', '#5d4e6a', '#d8e2e8'], ['paws', '#a88e9f', '#ffffff'], ['butter', '#d8e2e8', '#a88e9f']] },
  lua: { n: 'Lua e estrelas', cor: ['#262626', '#c3bcfe', '#ffd836', '#ffffff'],
    v: { bg: '#e6e3ff', card: '#ffffff', ink: '#262626', mut: '#5c5870', side: '#262626', deep: '#262626', em: '#5f50c6', pink: '#c3bcfe', soft: '#dcd8ff', soft2: '#f7f6ff', line: '#e6e3fa', butter: '#ffd836', mint: '#d5ecc2', t1: '#262626', t2: '#c3bcfe', q1: '#ffe169', q2: '#ffd836', ring: '#262626' }, nav: '#c3bcfe',
    ser: ['#8f83ec', '#ffd836', '#262626', '#c3bcfe', '#5c5870', '#e0a800'], ceu: ['#c3bcfe', '#dcd8ff', '#9a90e8', '#ffd836', '#ffe783', '#d6d1ff', '#a79df5'],
    f: [['estrelas', '#ffffff', '#ffd836'], ['wave', '#ffd836', '#262626'], ['jogos', '#c3bcfe', '#262626'], ['blushdot', '#ffffff', '#c3bcfe'], ['softgingham', '#ffffff', '#8f83ec'], ['stripe', '#262626', '#ffd836'], ['garden', '#c3bcfe', '#ffffff'], ['estrelas', '#262626', '#ffd836'], ['paws', '#8f83ec', '#ffffff'], ['butter', '#ffd836', '#ffffff']] },
  sonho: { n: 'Sonho lilás', cor: ['#c8a1f4', '#e9f8ca', '#a394c4', '#fffaf4', '#2c0b68'],
    v: { bg: '#f4ebfb', card: '#fffdf9', ink: '#2c0b68', mut: '#66548e', side: '#2c0b68', deep: '#2c0b68', em: '#7d4fc0', pink: '#c8a1f4', soft: '#e8d7fb', soft2: '#fbf6ff', line: '#ebdff6', butter: '#dcf5ac', mint: '#dcf5ac', t1: '#2c0b68', t2: '#c8a1f4', q1: '#e9f8ca', q2: '#d2f09a', ring: '#2c0b68' }, nav: '#c8a1f4',
    ser: ['#2c0b68', '#c8a1f4', '#9ccb4e', '#a394c4', '#7d4fc0', '#d2f09a'], ceu: ['#c8a1f4', '#e8d7fb', '#a394c4', '#b98cf0', '#dcc2f9', '#e4dcf5', '#d2f09a'],
    f: [['brilhos', '#c8a1f4', '#fffaf4'], ['wave', '#e9f8ca', '#a394c4'], ['jogos', '#c8a1f4', '#2c0b68'], ['blushdot', '#fffaf4', '#c8a1f4'], ['softgingham', '#fffaf4', '#a394c4'], ['stripe', '#2c0b68', '#c8a1f4'], ['garden', '#e9f8ca', '#c8a1f4'], ['brilhos', '#2c0b68', '#e9f8ca'], ['paws', '#a394c4', '#fffaf4'], ['butter', '#d2f09a', '#fffaf4']] },
  neon: { n: 'Neon', escuro: 1, cor: ['#000000', '#7f3aed', '#c6ff34'],
    v: { bg: '#0b0911', card: '#181424', ink: '#f5f2fc', mut: '#b5abca', side: '#7f3aed', deep: '#c6ff34', em: '#c6ff34', pink: '#7f3aed', soft: '#352358', soft2: '#211b31', line: '#30283f', butter: '#c6ff34', mint: '#3c5c16', t1: '#000000', t2: '#7f3aed', q1: '#d6ff6e', q2: '#c6ff34', ring: '#2c1753' }, nav: '#000000',
    ser: ['#8f52f0', '#c6ff34', '#d3b9ff', '#5ec7b8', '#5b2bb0', '#8dbb1c'], ceu: ['#000000', '#2c1753', '#5b2bb0', '#c6ff34', '#dcff86', '#3d2470', '#7f3aed'],
    f: [['brilhos', '#7f3aed', '#c6ff34'], ['wave', '#c6ff34', '#000000'], ['jogos', '#000000', '#c6ff34'], ['blushdot', '#2c1753', '#c6ff34'], ['softgingham', '#2c1753', '#a779f7'], ['stripe', '#7f3aed', '#000000'], ['garden', '#7f3aed', '#c6ff34'], ['dots', '#5b2bb0', '#d3b9ff'], ['paws', '#c6ff34', '#5b2bb0'], ['cocoacheck', '#7f3aed', '#000000']] },
  copas: { n: 'Copas', cor: ['#241929', '#5a4864', '#e5e6e1', '#f696b3', '#dd1440', '#840b2a'],
    v: { bg: '#ecede9', card: '#ffffff', ink: '#241929', mut: '#5a4864', side: '#dd1440', deep: '#840b2a', em: '#c0103a', pink: '#f696b3', soft: '#fcd5df', soft2: '#f7f7f4', line: '#e3e4de', butter: '#f9b7ca', mint: '#d3e6cf', t1: '#840b2a', t2: '#dd1440', q1: '#fab3c8', q2: '#f696b3', ring: '#5a4864' }, nav: '#241929',
    ser: ['#dd1440', '#f696b3', '#5a4864', '#840b2a', '#241929', '#b7a7bd'], ceu: ['#d9d5dc', '#fcd5df', '#8b7a96', '#dd1440', '#f696b3', '#e5e6e1', '#5a4864'],
    f: [['hearts', '#e5e6e1', '#dd1440'], ['wave', '#f696b3', '#840b2a'], ['jogos', '#dd1440', '#ffffff'], ['blushdot', '#ffffff', '#f696b3'], ['softgingham', '#ffffff', '#dd1440'], ['stripe', '#840b2a', '#dd1440'], ['cocoacheck', '#ffffff', '#241929'], ['dots', '#dd1440', '#ffffff'], ['paws', '#f696b3', '#ffffff'], ['butter', '#5a4864', '#e5e6e1']] },
  astral: { n: 'Astral', cor: ['#e9d9f4', '#9d6abf', '#633484', '#3d1d49', '#1a052d', '#0c0902'],
    v: { bg: '#f0e5f8', card: '#ffffff', ink: '#1a052d', mut: '#634a72', side: '#633484', deep: '#3d1d49', em: '#8450a8', pink: '#9d6abf', soft: '#e6d3f3', soft2: '#faf5fd', line: '#eadef3', butter: '#d8bdea', mint: '#d3e6d2', t1: '#1a052d', t2: '#9d6abf', q1: '#cda6e6', q2: '#b98ad6', ring: '#633484' }, nav: '#3d1d49',
    ser: ['#633484', '#c9a3e0', '#9d6abf', '#1a052d', '#6d95a8', '#3d1d49'], ceu: ['#d3b8e8', '#e9d9f4', '#8f6bb0', '#9d6abf', '#c9a3e0', '#dccbec', '#633484'],
    f: [['brilhos', '#1a052d', '#9d6abf'], ['wave', '#9d6abf', '#3d1d49'], ['jogos', '#c9a3e0', '#1a052d'], ['blushdot', '#faf5fd', '#9d6abf'], ['softgingham', '#faf5fd', '#9d6abf'], ['stripe', '#3d1d49', '#633484'], ['garden', '#e9d9f4', '#633484'], ['estrelas', '#9d6abf', '#ffffff'], ['paws', '#633484', '#e9d9f4'], ['butter', '#e9d9f4', '#c9a3e0']] }
};
const temaK = () => { const k = S.mode === 'loading' ? ls.get('pinkdash-tema') : S.set.tema; return typeof k === 'string' && Object.hasOwn(TEMAS, k) ? k : ''; };
const tema = () => TEMAS[temaK()];
const SER0 = [...SER];

// As pastas do tema usam as mesmas estampas, redesenhadas em duas cores da paleta. Pasta que a pessoa trocou à mão fica como ela escolheu.
function pastasDoTema(T) {
  let d = $('#tm-defs'); if (!d) { d = document.createElementNS('http://www.w3.org/2000/svg', 'defs'); d.id = 'tm-defs'; $('#art').append(d); }
  d.innerHTML = T ? T.f.map(([k, fundo, desenho], i) => { const [, art, w, h] = TEX[k], base = art.match(/#[0-9a-f]{3,6}/i)[0]; return `<pattern id="tm-${i}" width="${w}" height="${h || w}" patternUnits="userSpaceOnUse">${art.replace(/#[0-9a-f]{3,6}/gi, c => c === base ? fundo : desenho)}</pattern>`; }).join('') : '';
}
const folderFor = (k, c = '') => {
  const T = tema(), i = FOLDERS.findIndex(f => f[0] === k); if (!T || okLook(S.set.folders?.[k])) return folder(folderOf(k), c);
  const [p, , desenho] = T.f[i], base = T.f[i][1]; return `<svg class="folder ${c}" viewBox="0 0 120 92" aria-hidden="true">${folderShape(p, 'tm-' + i, 'tx-gloss').replace(`fill="${TEX[p][0]}"`, `style="fill:color-mix(in srgb,${base} 62%,${desenho})"`)}</svg>`;
};

// O desenho do cabeçalho (céu, montanha, árvore, lago) e o fundo das páginas acompanham o tema.
function ceuDoTema(svg, k) {
  const T = tema(); if (!T) return svg; const [alto, meio, monte, copa, clara, lago, grama] = T.ceu, bg = T.v.bg, troca = k === 'day'
    ? { '#cfd9f3': alto, '#f9dbe6': meio, '#fdeaf0': bg, '#a9b4d6': monte, '#f7b3cc': clara, '#c9dcef': lago, '#7a3a52': T.escuro ? '#160b2b' : T.v.deep, '#f59cbf': copa, '#f9b8d0': clara, '#fbc9db': clara, '#b9d6a4': grama, '#f27fb0': copa }
    : k === 'night' ? { '#2b1c55': T.escuro ? '#000000' : T.v.t1, '#6f3b78': T.v.ring === T.v.t1 ? T.v.em : T.v.ring, '#a84f7e': T.v.t2, '#3a2360': T.v.t1, '#4b2f70': T.v.ring }
      : { '#8cc3d3': clara, '#bfe0e6': meio, '#a58bc4': clara, '#f3bfc4': meio, '#7fbccb': clara, '#c3e2e6': meio, '#f3c178': T.v.q2, '#c79ad6': copa, '#9d6db3': T.v.t1 };
  return svg.replace(/#[0-9a-f]{6}/gi, c => troca[c] || c);
}

let temaNow = null;
function applyTema() {
  const k = temaK(); if (S.mode !== 'loading') ls.set('pinkdash-tema', k || null); if (k === temaNow) return; temaNow = k; lookNow = '';
  const T = TEMAS[k], r = document.documentElement;
  k ? r.dataset.tema = k : delete r.dataset.tema; r.classList.toggle('escuro', !!T?.escuro);
  for (const n of Object.keys(TEMAS.lua.v)) T ? r.style.setProperty('--' + n, T.v[n]) : r.style.removeProperty('--' + n);
  SER.splice(0, SER.length, ...(T?.ser || SER0)); pastasDoTema(T);
  const m = $('meta[name=theme-color]'); if (m) m.content = T?.nav || '#a82a60';
}
function temaCard() {
  const now = temaK(), um = (k, n, cor) => `<button type="button" class="tema${now === k ? ' on' : ''}" id="tema-${k || 'original'}" data-a="tema" data-k="${k}" aria-pressed="${now === k}"><i aria-hidden="true">${cor.map(c => `<b style="background:${c}"></b>`).join('')}</i><span>${n}</span></button>`;
  return card('Tema do <em>painel</em>', `<p>Um toque muda as cores do painel inteiro: fundo, botões, barra lateral, pastas, gráficos e o desenho do cabeçalho.</p><div class="temas">${um('', 'Rosa original', ['#a82a60', '#8a1f4f', '#f27fb0', '#fbd3e1', '#f3dc93'])}${Object.entries(TEMAS).map(([k, t]) => um(k, t.n, t.cor)).join('')}</div>`, { id: 'c-tema' });
}
MORE.tema = async d => {
  const s = S.set; if (d.k === temaK()) return;
  if ((s.side || Object.keys(s.folders || {}).length) && !await ask('Trocar o tema?', 'A cor da barra lateral e das pastas que você escolheu à mão volta para a do tema.', [['y', 'Trocar', 'main']])) return;
  setting({ tema: d.k, side: '', folders: {} });
};
