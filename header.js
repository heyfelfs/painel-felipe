// The header on Today: its words, and what sits behind them (the drawn sky, a photo, a pattern or a color).
// Settings keep hdUse ('' for the sky, 'img', a pattern name or a color), hdImg (the photo) and hdY (which part of it shows).

const hdNow = () => { const u = S.set.hdUse; return u === 'img' ? imgSrc(S.set.hdImg) ? 'img' : '' : okLook(u) ? u : ''; };
const hdY = () => has(S.set.hdY) ? Math.max(0, Math.min(100, num(S.set.hdY))) : 50;
const hdBack = () => { const u = hdNow(); return u === 'img' ? `<img class="scn hdpic" src="${imgSrc(S.set.hdImg)}" alt="" style="object-position:50% ${hdY()}%">` : u ? `<div class="scn" style='background:${lookCss(u)}'></div>` : ''; };
const hdClass = night => { const u = hdNow(); return !u ? night ? ' dark' : '' : u === 'img' ? ' own pic' : !isHex(u) ? ' own' : 1.05 / (lum(u) + .05) >= 4.5 ? ' own flat dark' : ' own flat'; };
const hello = h => h >= 5 && h < 12 ? 'Bom dia' : h >= 12 && h < 18 ? 'Boa tarde' : 'Boa noite', myName = () => S.set.name ?? 'Felipe';
const hdWords = () => { const h = new Date().getHours(); return S.set.greet ? esc(S.set.greet) : `${hello(h)}${myName() ? `, <em>${esc(myName())}</em>` : '<em> para você</em>'}`; };
const hdEdit = () => `<button type="button" class="btn hdbtn" id="hd-edit" data-a="hdOpen">${ic('edit')}Mudar cabeçalho</button>`;

let hdSay = '';
function drawHd() {
  const d = $('#ask'), u = hdNow(), h = new Date().getHours(), night = h >= 18 || h < 5, on = document.activeElement?.id, top = d.scrollTop, pic = imgSrc(S.set.hdImg);
  const text = (k, l, ph, n) => `<div class="fld"><label class="lab" for="h-${k}">${l}</label><input type="text" id="h-${k}" data-c="set" data-k="${k}" value="${esc(S.set[k] || '')}" placeholder="${esc(ph)}" maxlength="${n}" autocomplete="off"></div>`;
  const own = isHex(u) && !SOLIDS.some(s => s[0] === low(u));
  d.innerHTML = `<header class="dtop"><h2>Meu <em>cabeçalho</em></h2><button type="button" class="round" data-a="hdClose" aria-label="Fechar">${ic('x')}</button></header>
  <div class="head has-scn hero mini-hd${hdClass(night)}">${hdBack() || scene(night ? 'night' : 'day')}<div><p class="script">${esc(S.set.greetTop || 'por aqui')}</p><p class="h1">${hdWords()}</p></div></div>
  ${text('greet', 'O que está escrito', hello(h) + (myName() ? ', ' + myName() : ' para você'), 60)}${text('greetTop', 'Linha pequena em letra cursiva', 'por aqui', 40)}
  <h3>Foto</h3><div class="hdrow"><label class="btn main${S.assets ? '' : ' off'}">${ic('up')}${pic ? 'Enviar outra foto' : 'Enviar uma foto'}<input type="file" accept="image/*" id="hd-file" class="sr"${S.assets ? '' : ' disabled'}></label>${pic && u !== 'img' ? btn('Usar minha foto', 'hdSet', { k: 'img' }) : ''}${pic ? btn('Remover foto', 'hdDrop', {}, 'quiet') : ''}</div><p class="sub" id="hd-say" role="status">${esc(hdSay || (S.assets ? 'Fotos na horizontal ficam melhores.' : S.mode === 'account' && !S.assetsKnown ? 'Verificando o espaço para imagens.' : 'Este navegador não deixou guardar imagens.'))}</p>
  ${u === 'img' ? `<div class="fld"><label class="lab" for="hd-y">Mover a foto para cima ou para baixo</label><input type="range" class="slide" id="hd-y" min="0" max="100" value="${hdY()}" style="--p:${hdY()}%"></div>` : ''}
  <h3>Cores</h3><div class="sws"><button type="button" class="sw${u ? '' : ' on'}" id="sw-hdSet-sky" data-a="hdSet" data-k="" aria-pressed="${!u}"><i style="background:linear-gradient(${tema() ? tema().ceu[0] + ',' + tema().ceu[1] + ' 60%,' + tema().ceu[3] : '#cfd9f3,#f9dbe6 60%,#ee9dbd'})"></i><span>${tema() ? 'Céu do tema' : 'Céu rosa'}</span></button>${SOLIDS.map(([k, n]) => swatch(k, n, low(u) === k, 'hdSet')).join('')}<label class="sw${own ? ' on' : ''}"><input type="color" id="hd-own" value="${isHex(u) ? u : '#f59cb2'}" aria-label="Escolher minha própria cor"><span>A minha</span></label></div>
  <h3>Estampas</h3><div class="sws">${PATTERNS.map(([k, n]) => swatch(k, n, u === k, 'hdSet')).join('')}</div><div class="acts"><button type="button" class="btn main" data-a="hdClose">Pronto</button></div>`;
  d.scrollTop = top; if (on && d.open) document.getElementById(on)?.focus({ preventScroll: true });
}
const hdOpen = () => $('#ask').open && !!$('#ask .mini-hd');
async function hdUpload(f) {
  const say = t => { hdSay = t; if (hdOpen()) $('#hd-say').textContent = t; };
  if (!/^image\//.test(f.type)) return say('Esse arquivo não é uma imagem.');
  say('Enviando.');
  try {
    const r = await S.assets.upload(await shrink(f)), old = S.set.hdImg; setting({ hdImg: r.id, hdUse: 'img', hdY: 50 }); if (old && old !== r.id) dropAsset(old);
    say('Sua foto está no ar.'); if (hdOpen()) drawHd();
  } catch (e) { say(e?.code === 'quota_or_state' ? 'O espaço para imagens acabou. Remova algumas e tente de novo.' : 'Essa imagem não subiu. Tente um JPG ou PNG.'); }
}
Object.assign(MORE, {
  hdOpen: () => { const d = $('#ask'); d.onclose = d.onclick = null; hdSay = ''; drawHd(); d.showModal(); d.scrollTop = 0; $('.dtop .round', d).focus({ preventScroll: true }); },
  hdClose: () => $('#ask').close(),
  hdSet: d => { setting({ hdUse: d.k }); drawHd(); },
  hdDrop: async () => { if (!await ask('Remover esta foto?', 'Ela sai do cabeçalho e não dá para desfazer.', [['y', 'Remover', 'main']])) return MORE.hdOpen(); const old = S.set.hdImg; setting({ hdImg: '', hdUse: S.set.hdUse === 'img' ? '' : S.set.hdUse }); dropAsset(old); MORE.hdOpen(); }
});
document.addEventListener('input', e => { if (e.target.id === 'hd-y') $$('.hdpic').forEach(i => i.style.objectPosition = `50% ${e.target.value}%`); });
document.addEventListener('change', e => {
  const t = e.target; if (t.id === 'hd-y') setting({ hdY: +t.value });
  if (t.id === 'hd-own') { setting({ hdUse: t.value }); drawHd(); }
  if (t.id === 'hd-file' && t.files[0]) { const f = t.files[0]; t.value = ''; hdUpload(f); }
  if (/^h-greet/.test(t.id)) setTimeout(() => { if (hdOpen()) { $('.mini-hd .script').textContent = S.set.greetTop || 'por aqui'; $('.mini-hd .h1').innerHTML = hdWords(); } });
});
