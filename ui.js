// Item types, folder art, dialogs and small shared pieces of markup.
const REPEAT = [['', 'Não se repete'], ['daily', 'Todo dia'], ['weekdays', 'Dias úteis'], ['weekly', 'Toda semana'], ['biweekly', 'A cada 2 semanas'], ['monthly', 'Todo mês'], ['quarterly', 'A cada 3 meses'], ['yearly', 'Todo ano']];
const PERIOD = [['weekly', 'Semanais'], ['monthly', 'Mensais'], ['yearly', 'Anuais']];
const PLATFORMS = ['Instagram', 'TikTok', 'YouTube', 'Facebook', 'Threads', 'Pinterest', 'Blog', 'E-mail', 'Outro'];
const STATUS = ['Ideia', 'Roteiro', 'Gravação', 'Edição', 'Agendado', 'Publicado'];
const SLOTS = ['Café da manhã', 'Almoço', 'Jantar', 'Lanche'];
const opt = a => a.map(x => Array.isArray(x) ? x : [x, x]);
const NOTES = ['note', 'Observações', 'area'];
// Field: [key, label, kind, {req, ph, opts, half, def, hint}]
const TYPES = {
  task: { n: 'Tarefa', g: 'f', cat: 'todo', go: 'today', f: [['title', 'O que precisa ser feito?', 'text', { req: 1 }], ['date', 'Prazo', 'date', { half: 1, def: today }], ['time', 'Horário, se tiver', 'time', { half: 1 }], ['star', 'É uma prioridade', 'check'], ['repeat', 'Repetição', 'select', { opts: REPEAT, half: 1 }], ['until', 'Repetir até', 'date', { half: 1 }], ['goalId', 'Conta para uma meta', 'goal', { half: 1 }], ['cat', 'Categoria de cor', 'cat', { half: 1 }], NOTES] },
  appt: { n: 'Compromisso', cat: 'appt', go: 'calendar', f: [['title', 'O que é?', 'text', { req: 1 }], ['date', 'Data', 'date', { req: 1, half: 1, def: today }], ['time', 'Começa', 'time', { half: 1 }], ['place', 'Onde', 'text', { half: 1 }], ['end', 'Termina', 'time', { half: 1 }], ['repeat', 'Repetição', 'select', { opts: REPEAT, half: 1 }], ['until', 'Repetir até', 'date', { half: 1 }], ['cat', 'Categoria de cor', 'cat'], NOTES] },
  bill: { n: 'Conta', g: 'f', cat: 'bill', go: 'today', f: [['title', 'Para quem você paga?', 'text', { req: 1 }], ['amount', 'Valor a pagar', 'money', { half: 1 }], ['date', 'Próximo vencimento', 'date', { req: 1, half: 1, def: today }], ['autopay', 'No débito automático', 'check'], ['freq', 'Com que frequência', 'select', { opts: [...REPEAT.filter(r => MONTHS[r[0]] || r[0] === 'weekly' || r[0] === 'biweekly'), ['once', 'Só uma vez']], def: () => 'monthly', half: 1 }], ['group', 'Categoria do orçamento', 'group', { half: 1, ph: 'Contas' }], ['link', 'Link para pagar', 'link'], NOTES] },
  reply: { n: 'Resposta pendente', g: 'f', s: 'Respostas pendentes', cat: 'reply', go: 'today', f: [['title', 'Quem você precisa responder?', 'text', { req: 1 }], ['note', 'Sobre o quê?', 'text'], ['date', 'Responder até', 'date', { half: 1, def: today }], ['where', 'Onde', 'text', { half: 1, ph: 'WhatsApp, e-mail, direct' }]] },
  goal: { n: 'Meta', g: 'f', cat: 'goal', go: 'vision', tab: 'goals', f: [['title', 'A meta', 'text', { req: 1 }], ['why', 'Por que isso importa', 'area'], ['date', 'Terminar até', 'date', { half: 1 }], ['year', 'Ano', 'number', { half: 1, def: () => S.year || +today().slice(0, 4) }], ['steps', 'Etapas', 'steps']] },
  mgoal: { n: 'Meta do mês', g: 'f', cat: 'goal', go: 'calendar', f: [['title', 'Este mês eu quero', 'text', { req: 1 }], ['month', 'Mês', 'month', { def: () => ym(today()) }]] },
  bucket: { n: 'Sonho de vida', cat: 'goal', go: 'vision', tab: 'bucket', f: [['title', 'Algo para fazer nesta vida', 'text', { req: 1 }], ['date', 'Data, se já tiver', 'date'], NOTES] },
  book: { n: 'Livro', cat: 'goal', go: 'library', f: [['link', 'Cole um link do livro', 'link', { hint: 'O título e o autor são preenchidos a partir dele.' }], ['title', 'Título', 'text', { req: 1 }], ['author', 'Autor', 'text', { half: 1 }], ['pages', 'Quantas páginas', 'number', { half: 1 }], ['img', 'Imagem da capa', 'image'], ['status', 'Em que pé está?', 'select', { opts: [['Reading', 'Lendo agora'], ['Want to read', 'Próximo'], ['Finished', 'Terminado']], half: 1 }], ['shelf', 'Em qual prateleira', 'select', { opts: () => [['', 'Próximos ou Terminados'], ...Array.from({ length: Math.max(5, S.levels || 0, num(D?.base.shelf)) - 2 }, (_, i) => [String(i + 3), 'Prateleira ' + (i + 3)])], half: 1 }], ['date', 'Terminar até', 'date']] },
  habit: { n: 'Hábito', cat: 'health', go: 'habits', f: [['title', 'Qual é o hábito?', 'text', { req: 1 }], ['note', 'Detalhe pequeno', 'text', { ph: '30 min' }], ['track', 'Como ele é marcado', 'select', { opts: () => TRACK }], ['goal', 'Meta diária, se contar sozinho', 'number', { half: 1 }], ['color', 'Cor', 'select', { opts: () => HCK.map(k => [k, HC[k][0]]), half: 1, def: () => HCK[all('habit').length % 6] }]] },
  day: { n: 'Página do dia', g: 'f', cat: 'journal', go: 'calendar', f: [] },
  pic: { n: 'Imagem do quadro de visão', g: 'f', cat: 'goal', go: 'vision', tab: 'board', f: [['img', 'Imagem', 'image'], ['title', 'Legenda', 'text'], ['year', 'Ano', 'number', { def: () => S.year || +today().slice(0, 4) }]] },
  txn: { n: 'Movimentação', g: 'f', cat: 'money', go: 'money', tab: 'activity', f: [['kind', 'De que tipo?', 'select', { opts: [['expense', 'Gasto'], ['income', 'Entrada'], ['giving', 'Doação'], ['saving', 'Guardado na poupança'], ['debt', 'Pagamento de dívida']] }], ['title', 'O que foi?', 'text', { req: 1 }], ['amount', 'Valor', 'money', { req: 1, half: 1 }], ['date', 'Data', 'date', { req: 1, half: 1, def: today }], ['group', 'Categoria', 'group'], ['potId', 'Meta de poupança ou dívida', 'pot'], NOTES] },
  budget: { n: 'Categoria do orçamento', g: 'f', cat: 'money', go: 'money', tab: 'budget', f: [['title', 'Categoria', 'group', { req: 1, ph: 'Mercado' }], ['amount', 'Orçamento por mês', 'money', { req: 1 }]] },
  pot: { n: 'Meta de poupança', g: 'f', cat: 'money', go: 'money', tab: 'savings', f: [['title', 'Guardando para', 'text', { req: 1 }], ['amount', 'Valor da meta', 'money', { req: 1, half: 1 }], ['start', 'Já guardado', 'money', { half: 1 }], ['date', 'Quero ter até', 'date']] },
  debt: { n: 'Dívida', g: 'f', cat: 'money', go: 'money', tab: 'debt', f: [['title', 'O que você deve?', 'text', { req: 1 }], ['amount', 'Saldo devedor ao cadastrar', 'money', { req: 1, half: 1 }], ['min', 'Pagamento de costume', 'money', { half: 1 }], ['date', 'Quitar até', 'date']] },
  log: { n: 'Registro de saúde', cat: 'health', go: 'health', tab: 'logs', f: [['metric', 'O que você quer registrar?', 'select', { opts: [['weight', 'Peso'], ['steps', 'Passos'], ['sleep', 'Sono, em horas']] }], ['value', 'Número', 'number', { req: 1, half: 1 }], ['date', 'Data', 'date', { req: 1, half: 1, def: today }]] },
  workout: { n: 'Treino', cat: 'health', go: 'health', tab: 'workouts', f: [['title', 'Treino', 'text', { req: 1 }], ['date', 'Data', 'date', { req: 1, half: 1, def: today }], ['time', 'Horário', 'time', { half: 1 }], ['mins', 'Minutos', 'number'], ['done', 'Feito', 'check'], NOTES] },
  meal: { n: 'Refeição', g: 'f', cat: 'health', go: 'health', tab: 'meals', f: [['title', 'O que você vai comer?', 'text', { req: 1 }], ['date', 'Data', 'date', { req: 1, half: 1, def: today }], ['slot', 'Refeição', 'select', { opts: opt(SLOTS), half: 1 }], NOTES] },
  grocery: { n: 'Item de mercado', cat: 'health', go: 'health', tab: 'groceries', f: [['title', 'Item', 'text', { req: 1 }], ['qty', 'Quantidade', 'text']] },
  care: { n: 'Autocuidado', cat: 'health', go: 'health', tab: 'care', f: [['title', 'O que te faz bem?', 'text', { req: 1 }], ['when', 'Quando', 'select', { opts: opt(['Manhã', 'Tarde', 'Noite', 'Qualquer hora']) }]] },
  post: { n: 'Conteúdo', cat: 'content', go: 'content', tab: 'plan', f: [['title', 'Título', 'text', { req: 1 }], ['platform', 'Plataforma', 'select', { opts: opt(PLATFORMS), half: 1 }], ['status', 'Status', 'select', { opts: opt(STATUS), half: 1 }], ['date', 'Data de publicação', 'date', { half: 1 }], ['time', 'Horário', 'time', { half: 1 }], ['link', 'Link', 'link'], ['body', 'Legenda ou roteiro', 'big']] },
  idea: { n: 'Ideia de conteúdo', g: 'f', cat: 'content', go: 'content', tab: 'ideas', f: [['title', 'A ideia', 'text', { req: 1 }], ['platform', 'Plataforma', 'select', { opts: opt(PLATFORMS) }], ['body', 'Detalhes', 'area']] },
  hook: { n: 'Gancho', cat: 'content', go: 'content', tab: 'hooks', f: [['title', 'O gancho', 'area', { req: 1 }], ['tag', 'Etiqueta', 'text', { ph: 'Opcional' }]] },
  caption: { n: 'Legenda', g: 'f', cat: 'content', go: 'content', tab: 'captions', f: [['title', 'Nome', 'text', { req: 1 }], ['body', 'Legenda', 'big', { req: 1 }], ['tag', 'Etiqueta', 'text', { ph: 'Opcional' }]] },
  person: { n: 'Pessoa querida', g: 'f', cat: 'family', go: 'personal', tab: 'people', f: [['title', 'Nome', 'text', { req: 1 }], ['rel', 'Relação', 'text', { half: 1 }], ['date', 'Aniversário', 'date', { half: 1 }], ['noYear', 'Não sei o ano de nascimento', 'check'], ['note', 'Ideias de presente e observações', 'area']] },
  imp: { n: 'Data importante', g: 'f', cat: 'family', go: 'personal', tab: 'dates', f: [['title', 'O que é?', 'text', { req: 1 }], ['date', 'Data', 'date', { req: 1, def: today }], ['yearly', 'Repete todo ano', 'check'], NOTES] },
  trip: { n: 'Viagem', g: 'f', cat: 'travel', go: 'personal', tab: 'travel', f: [['title', 'Nome da viagem', 'text', { req: 1 }], ['place', 'Onde', 'text'], ['date', 'Ida', 'date', { half: 1 }], ['end', 'Volta', 'date', { half: 1 }], ['steps', 'Lista de mala e planejamento', 'steps', { plain: 1 }], NOTES] },
  game: { n: 'Jogo finalizado', cat: 'journal', go: 'games', f: [['title', 'Nome do jogo', 'text', { req: 1 }], ['date', 'Quando você terminou', 'date', { half: 1, def: () => today() }], ['nota', 'Nota', 'stars'], ['img', 'Capa', 'image'], ['body', 'O que você achou', 'big']] },
  wish: { n: 'Item da lista de desejos', cat: 'buy', go: 'personal', tab: 'wishlist', f: [['link', 'Link', 'link', { hint: 'Cole um link e o nome é preenchido.' }], ['title', 'Nome', 'text', { req: 1 }], ['price', 'Preço', 'money'], ['img', 'Imagem', 'image'], NOTES] },
  journal: { n: 'Página do diário', g: 'f', cat: 'journal', go: 'personal', tab: 'journal', f: [['date', 'Data', 'date', { req: 1, def: today }], ['title', 'Título', 'text', { ph: 'Opcional' }], ['body', 'Coloque para fora', 'big', { req: 1 }]] },
  buy: { n: 'Compra', g: 'f', cat: 'buy', go: 'purchases', f: [['link', 'Link', 'link', { hint: 'Cole um link e o nome é preenchido.' }], ['title', 'Nome', 'text', { req: 1 }], ['price', 'Preço', 'money', { half: 1 }], ['period', 'Lista', 'select', { opts: PERIOD, half: 1, def: () => S.sub.purchases || 'monthly' }], ['sub', 'É uma assinatura', 'check'], ['date', 'Próxima renovação', 'date', { half: 1 }], ['group', 'Categoria', 'group', { half: 1 }], ['img', 'Imagem', 'image']] },
  month: { n: 'Reflexão do mês', g: 'f', cat: 'goal', go: 'calendar', f: [['win', 'O que foi bom?', 'area'], ['hard', 'O que foi difícil?', 'area'], ['next', 'O que quero levar adiante?', 'area']] },
  year: { n: 'Visão do ano', g: 'f', cat: 'goal', go: 'vision', tab: 'board', f: [['word', 'Minha palavra do ano', 'text'], ['why', 'Por que esta palavra', 'area'], ['mission', 'Minha missão', 'big']] },
  settings: { n: 'Ajustes', go: 'setup', f: [] }
};

/* ---------- desenho das pastas ---------- */
const TEX = {
  pinkdot: ['#f7b9d6', '<rect width="38" height="42" fill="#fde"/><g fill="#141012"><circle cx="9.500" cy="10.500" r="4.200"/><circle cx="28.500" cy="31.500" r="4.200"/></g>', 38, 42],
  rosedot: ['#b8487a', '<rect width="56" height="56" fill="#d56b93"/><g fill="#f3ced9"><circle cx="14" cy="14" r="8.500"/><circle cx="42" cy="42" r="8.500"/></g>', 56],
  blushdot: ['#f7c3d3', '<rect width="28" height="28" fill="#fff0f3"/><g fill="#f7b8cb"><circle cx="7" cy="7" r="3.200"/><circle cx="21" cy="21" r="3.200"/></g>', 28],
  pindot: ['#963652', '<rect width="52" height="52" fill="#c36478"/><g fill="#5f0c26"><circle cx="13" cy="13" r="2.600"/><circle cx="39" cy="39" r="2.600"/></g>', 52],
  mintstripe: ['#e3bccb', '<rect width="22" height="22" fill="#e8f3e3"/><path d="M0 0h7v22H0z" fill="#efc9d8"/>', 22],
  pinkstripe: ['#f59dc0', '<rect width="22" height="22" fill="#fbdde9"/><path d="M0 0h11v22H0z" fill="#fcb7d3"/>', 22],
  lemonstripe: ['#c9637f', '<rect width="32" height="32" fill="#f1eeb1"/><path d="M0 0h16v32H0z" fill="#de8099"/>', 32],
  candy: ['#7f091b', '<rect width="16" height="16" fill="#fea8b9"/><path d="M0 0h8v16H0z" fill="#7f091b"/>', 16],
  cocoastripe: ['#47040c', '<rect width="36" height="1008" fill="#f0a7c3"/><path d="M-36 0h18L18 1008H0zM0 0h18l36 1008H36z" fill="#47040c"/>', 36, 1008],
  wiggle: ['#c9637f', '<rect width="28" height="90" fill="#f9cee2"/><path d="M14 0q5 22 0 45t0 45" fill="none" stroke="#b8405c" stroke-width="3.500"/>', 28, 90],
  creamcheck: ['#e39a9a', '<rect width="56" height="56" fill="#fff6df"/><path d="M0 0h28v56h28V28H0z" fill="#edabab"/>', 56],
  cocoacheck: ['#42060e', '<rect width="40" height="40" fill="#ef9cbc"/><path d="M0 0h20v40h20V20H0z" fill="#42060e"/>', 40],
  softgingham: ['#f3bccb', '<rect width="28" height="28" fill="#fffcfb"/><path d="M0 0h12v28H0z" fill="#f8cfd6" opacity=".55"/><path d="M0 0h28v12H0z" fill="#f8cfd6" opacity=".55"/>', 28],
  gingham: ['#f3b3c7', '<rect width="20" height="20" fill="#fbe6ea"/><path d="M0 0h10v20H0z" fill="#ef9fb8" opacity=".62"/><path d="M0 0h20v10H0z" fill="#ef9fb8" opacity=".62"/>', 20],
  stripe: ['#7b1717', '<rect width="10" height="20" fill="#d9788f"/><path d="M0 0h5v20H0z" fill="#8b1f1f"/>', 10],
  garden: ['#8d9b66', '<rect width="22" height="40" fill="#f9cfd9"/><path d="M1 0q2 10 0 20t0 20h11q-2-10 0-20t0-20z" fill="#7d9556"/>', 22, 40],
  plain: ['#ee6fa6', '<rect width="20" height="20" fill="#fb9cc4"/>', 20],
  paws: ['#ef9fb3', '<rect width="34" height="34" fill="#fbc3d6"/><g fill="#fff"><ellipse cx="11" cy="13" rx="3.4" ry="2.8"/><circle cx="7" cy="9" r="1.4"/><circle cx="10" cy="7.4" r="1.4"/><circle cx="13.4" cy="7.6" r="1.4"/><circle cx="16" cy="10" r="1.4"/><ellipse cx="27" cy="29" rx="2.8" ry="2.3"/><circle cx="24" cy="26" r="1.1"/><circle cx="26.4" cy="24.6" r="1.1"/><circle cx="29.4" cy="25" r="1.1"/></g>', 34],
  dots: ['#b8487a', '<rect width="16" height="16" fill="#d5708b"/><circle cx="4" cy="4" r="2.6" fill="#fbdfe7"/><circle cx="12" cy="12" r="2.6" fill="#fbdfe7"/>', 16],
  hearts: ['#e58aa6', '<rect width="24" height="24" fill="#fde3ea"/><path d="M12 17.500C5 12.500 7.500 7 12 10c4.500-3 7 2.500 0 7.500z" fill="#e0457f"/>', 24],
  jogos: ['#8a1f4f', '<rect width="48" height="44" fill="#fbd3e1"/><g transform="translate(4 3) scale(.9)"><path fill="#a82a60" d="M5 2h10q5 0 6 5l1 6q0 4-3 4-2 0-4-3H5q-2 3-4 3-3 0-3-4l1-6q1-5 6-5z"/><path stroke="#fbd3e1" stroke-width="1.800" stroke-linecap="round" d="M3 8h5M5.500 5.500v5"/><circle cx="14" cy="6.500" r="1.300" fill="#fbd3e1"/><circle cx="16.500" cy="9.500" r="1.300" fill="#fbd3e1"/></g><g transform="translate(27 25) scale(.9)"><path fill="#a82a60" d="M5 2h10q5 0 6 5l1 6q0 4-3 4-2 0-4-3H5q-2 3-4 3-3 0-3-4l1-6q1-5 6-5z"/><path stroke="#fbd3e1" stroke-width="1.800" stroke-linecap="round" d="M3 8h5M5.500 5.500v5"/><circle cx="14" cy="6.500" r="1.300" fill="#fbd3e1"/><circle cx="16.500" cy="9.500" r="1.300" fill="#fbd3e1"/></g>', 48, 44],
  estrelas: ['#8f83ec', '<rect width="40" height="40" fill="#dcd8ff"/><g fill="#ffd836"><path d="M12 3l2.700 5.800 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3.100 1.200-6.200L3 9.600l6.300-.8z"/><path transform="translate(20 20) rotate(14 10 10) scale(.8)" d="M12 3l2.700 5.800 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3.100 1.200-6.200L3 9.600l6.300-.8z"/></g>', 40],
  brilhos: ['#a077d4', '<rect width="40" height="40" fill="#c8a1f4"/><g fill="#fffaf4"><path transform="translate(11 12)" d="M0-9Q1-1 9 0 1 1 0 9-1 1-9 0-1-1 0-9z"/><path transform="translate(31 31) scale(.75)" d="M0-9Q1-1 9 0 1 1 0 9-1 1-9 0-1-1 0-9z"/><path transform="translate(30 9) scale(.35)" d="M0-9Q1-1 9 0 1 1 0 9-1 1-9 0-1-1 0-9z"/><path transform="translate(10 32) scale(.35)" d="M0-9Q1-1 9 0 1 1 0 9-1 1-9 0-1-1 0-9z"/></g>', 40],
  wave: ['#c97f6c', '<rect width="20" height="12" fill="#f3c9b8"/><path d="M0 6q5-6 10 0t10 0" fill="none" stroke="#d5708b" stroke-width="3"/>', 20, 12],
  butter: ['#d8b765', '<rect width="18" height="18" fill="#f2dcbe"/><path d="M0 0h9v18H0z" fill="#f6b6c9"/>', 18],
  rose: ['#8a1f4f', '<rect width="26" height="26" fill="#a82a60"/><circle cx="13" cy="13" r="7" fill="#f59cb2"/><path d="M13 9a4 4 0 1 1-4 4 2.600 2.600 0 0 1 4-2" fill="none" stroke="#a82a60" stroke-width="1.600"/>', 26]
};
const texDef = (k, id) => `<pattern id="${id}" width="${TEX[k][2]}" height="${TEX[k][3] || TEX[k][2]}" patternUnits="userSpaceOnUse">${TEX[k][1]}</pattern>`;
const GLOSS = id => `<linearGradient id="${id}" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".14" stop-color="#fff" stop-opacity=".12"/><stop offset=".8" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#5b0f2e" stop-opacity=".18"/></linearGradient>`;
const folderShape = (k, pat, gloss) => `<path d="M4 20Q4 8 16 8h27q7 0 11 6l3 4h47q12 0 12 12v44H4z" ${TEX[k] ? `fill="${TEX[k][0]}"` : `style="fill:color-mix(in srgb,${k} 84%,#5b0f2e)"`}/><path d="M4 20Q4 8 16 8h27q7 0 11 6l3 4h47q12 0 12 12" fill="none" stroke="#fff" stroke-opacity=".35"/><rect x="3" y="24" width="114" height="64" rx="11" fill="${TEX[k] ? `url(#${pat})` : k}"/><rect x="3" y="24" width="114" height="64" rx="11" fill="url(#${gloss})"/><rect x="3.500" y="24.500" width="113" height="63" rx="10.500" fill="none" stroke="#fff" stroke-opacity=".4"/>`;
const folder = (k, c = '') => `<svg class="folder ${c}" viewBox="0 0 120 92" aria-hidden="true">${folderShape(k, 'tx-' + k, 'tx-gloss')}</svg>`;
$('#art').innerHTML = `<defs>${Object.keys(TEX).map(k => texDef(k, 'tx-' + k)).join('')}${GLOSS('tx-gloss')}</defs>`;
const EARS = '<g stroke="#e879a6" stroke-width="1.500"><path d="M84 24C76 6 79-8 84-8s8 14 5 32z" fill="#f9a9c8"/><path d="M96 24C93 6 97-8 102-8s5 14-1 32z" fill="#f9a9c8"/></g><path d="M85 18c-4-10-3-19-1-19s4 9 3 19zM97 18c-1-10 2-19 4-19s2 9-1 19z" fill="#fff"/>';
const iconSvg = () => `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 100 100"><rect width="100" height="100" rx="23" fill="#191020"/><g transform="translate(0 0) scale(1)"><rect x="20" y="20" width="27" height="36" rx="8" fill="#d8e2e8"/><rect x="53" y="20" width="27" height="21" rx="8" fill="#a88e9f"/><rect x="20" y="62" width="27" height="18" rx="8" fill="#776582"/><rect x="53" y="47" width="27" height="33" rx="8" fill="#5d4e6a"/><path transform="translate(66.500 63.500)" d="M0-9Q1-1 9 0 1 1 0 9-1 1-9 0-1-1 0-9z" fill="#d8e2e8"/></g></svg>`;

/* ---------- icons ---------- */
const IC = { up: 'M12 16V4M7 9l5-5 5 5M4 15v5h16v-5', minus: 'M5 12h14', star: 'M12 3.500l2.600 5.600 6 .7-4.500 4.100 1.200 6L12 17l-5.300 2.900 1.200-6L3.400 9.800l6-.7z', photo: 'M4 8h4l1.500-2.500h5L16 8h4v11H4zM12 10.500a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', check: 'M5 12.500l4.500 4.500L19 7', plus: 'M12 5v14M5 12h14', x: 'M6 6l12 12M18 6L6 18', left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7', search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l5 5', gear: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.100 2.100M16.300 16.300l2.100 2.100M5.600 18.400l2.100-2.100M16.300 7.700l2.100-2.100', menu: 'M4 7h16M4 12h16M4 17h16', heart: 'M12 20C2 13 5 4 12 8.500 19 4 22 13 12 20z', home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', week: 'M4 5h16v15H4zM4 10h16M9 10v10M15 10v10', cal: 'M4 6h16v14H4zM4 11h16M8 3v5M16 3v5', edit: 'M4 20l1-5L16 4l4 4L9 19z', link: 'M10 14l4-4M8 11l-2 2a3.500 3.500 0 0 0 5 5l2-2M16 13l2-2a3.500 3.500 0 0 0-5-5l-2 2' };
const ic = (k, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[k]}"/></svg>`;

/* ---------- markup helpers ---------- */
const data = o => Object.entries(o).map(([k, v]) => ` data-${k}="${esc(v)}"`).join('');
const btn = (label, a, o = {}, cls = '') => `<button type="button" class="btn ${cls}" data-a="${a}"${data(o)}>${label}</button>`;
const addBtn = (label, type, o = {}) => btn(`+ ${label}`, 'new', { type, ...o }, 'dash');
const xBtn = it => `<button type="button" class="x" data-a="del" data-id="${esc(it.id)}" aria-label="Excluir ${esc(it.title || it.ref || TYPES[it.type].n)}">${ic('x')}</button>`;
const ck = (on, a, o, label) => `<button type="button" class="ck${on ? ' on' : ''}" role="checkbox" aria-checked="${!!on}" aria-label="${esc(label)}" id="ck-${esc(o.id)}-${esc(o.d || o.i || '')}" data-a="${a}"${data(o)}>${ic('check')}</button>`;
const pill = (t, c = '') => `<span class="pill ${c}">${esc(t)}</span>`;
const badge = (d, sub, hot) => hot ? `<span class="date hot">Hoje</span>` : `<span class="date"><b>${esc(isDate(d) ? fmt(d, { month: 'short', day: 'numeric' }) : '')}</b><small>${esc(sub)}</small></span>`;
const row = ({ it, left = '', title, sub = '', pills = '', right = '', done, x = true }) => `<li class="row${done ? ' done' : ''}">${left}<div class="body"><button type="button" class="t" data-a="edit" data-id="${esc(it.id)}">${esc(title ?? it.title ?? '')}</button>${sub ? `<div class="sub">${esc(sub)}</div>` : ''}${pills ? `<div class="pills">${pills}</div>` : ''}</div>${right}${x ? xBtn(it) : ''}</li>`;
const list = (rows, empty) => rows.length ? `<ul class="rows">${rows.join('')}</ul>` : `<p class="empty">${empty}</p>`;
const card = (title, body, { n, side = '', cls = '', id = '' } = {}) => `<section class="card ${cls}"${id ? ` id="${id}"` : ''}><header><h2>${n ? `<span class="n">${n}</span>` : ''}${title}</h2>${side}</header>${body}</section>`;
const bar = (pct, label) => `<div class="bar" role="img" aria-label="${esc(label || pct + ' por cento')}"><i style="width:${Math.max(0, Math.min(100, pct))}%"></i></div>`;
const brand = () => S.set.title || (S.mode === 'loading' && ls.get('pinkdash-title')) || 'Painel do Felipe';
const head = (script, title, { sub = '', side = '', scn = '', cls = '', back = '' } = {}) => `<header class="head ${scn ? 'has-scn ' : ''}${cls}">${scn ? back || scene(scn) : ''}<div><p class="script">${esc(script)}</p><h1 tabindex="-1">${title}</h1>${sub ? `<p class="lead">${sub}</p>` : ''}</div>${side ? `<div class="side">${side}</div>` : ''}</header>`;
const tabs = (page, items) => { const cur = tab(page, items[0][0]); return `<div class="tabs" role="group" aria-label="Seções">${items.map(([k, l]) => `<button type="button" class="tab${k === cur ? ' on' : ''}" aria-pressed="${k === cur}" id="tab-${page}-${k}" data-a="tab" data-p="${page}" data-k="${k}">${l}</button>`).join('')}</div>`; };
const tab = (page, def) => S.sub[page] || def;
const stepper = (label, a, prev = 'Anterior', next = 'Próximo') => `<div class="stepper"><button type="button" class="round" id="${a}-prev" data-a="${a}" data-k="-1" aria-label="${prev}">${ic('left')}</button><strong>${esc(label)}</strong><button type="button" class="round" id="${a}-next" data-a="${a}" data-k="1" aria-label="${next}">${ic('right')}</button></div>`;
const find = (id, ph) => `<label class="find">${ic('search')}<input type="search" id="qa-${id}" value="${esc(S.qa['qa-' + id] || '')}" placeholder="${esc(ph)}" aria-label="${esc(ph)}" autocomplete="off"></label>`;
const q = id => flat(S.qa['qa-' + id]);
const textOf = it => Object.entries(it).filter(([k, v]) => typeof v === 'string' && !['id', 'type', 'img', 'goalId', 'potId', 'imp', 'semSoma'].includes(k)).map(([, v]) => v).join(' ');
const safeLink = u => { try { const x = new URL(u); return x.protocol === 'https:' || x.protocol === 'http:' ? x.href : ''; } catch { return ''; } };
const linkOut = (u, label = 'Abrir link') => safeLink(u) ? `<a class="out" href="${esc(safeLink(u))}" target="_blank" rel="noopener noreferrer">${ic('link')}${esc(label)}</a>` : '';
const imgSrc = id => /^[\w-]{8,80}$/.test(id || '') ? Fora.url(id) : '';
const mono = t => `<span class="mono" aria-hidden="true">${esc((String(t || '').match(/[\p{L}\p{N}]/u) || ['♡'])[0].toUpperCase())}</span>`;
const pic = it => imgSrc(it.img) ? `<img src="${imgSrc(it.img)}" alt="${esc(it.title || 'Imagem')}" loading="lazy" data-mono="${esc(it.title || '')}">` : mono(it.title);
const catOf = id => cats().find(c => c.id === id) || cats()[1];

/* ---------- save status and toasts ---------- */
function saveText() {
  const n = Store.pend.size;
  if (S.mode === 'loading') return ['Abrindo seu painel', ''];
  if (S.mode === 'browser') return S.save === 'none' ? ['Não está salvando. Exporte um backup antes de fechar', 'bad'] : ['Salvo só neste navegador', 'warn'];
  if (S.save === 'saving') return ['Salvando', ''];
  if (S.save === 'failed') return [n ? `Não consegui salvar ${plural(n, 'alteração')}` : 'Não consegui salvar. Recarregue a página', 'bad'];
  if (Nuvem.texto()) return Nuvem.texto();
  if (S.save === 'saved') return ['Salvo', 'ok'];
  return ['Salvo neste aparelho', ''];
}
function showSave() {
  const [t, c] = saveText(); $$('.save').forEach(e => { e.className = 'save ' + c; e.innerHTML = `<span>${esc(t)}</span>${S.save === 'failed' && Store.pend.size ? '<button type="button" data-a="retry">Tentar de novo</button>' : ''}`; });
}
let toastT; function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 3500); }

/* ---------- dialogs ---------- */
function ask(title, text, choices) {
  return new Promise(res => {
    const d = $('#ask'); let r = null;
    d.innerHTML = `<h2>${esc(title)}</h2><p>${esc(text)}</p><div class="acts">${choices.map(([k, l, c]) => `<button type="button" class="btn ${c || ''}" data-k="${k}">${esc(l)}</button>`).join('')}<button type="button" class="btn" data-k="">Cancelar</button></div>`;
    d.onclick = e => { const b = e.target.closest('[data-k]'); if (b) { r = b.dataset.k || null; d.close(); } };
    d.onclose = () => res(r); d.showModal();
  });
}
let D = null; // the open form: {type, item, fresh, uploads, done}
const field = ([k, label, kind, o = {}], v) => {
  const id = 'f-' + k, a = `id="${id}" name="${k}"${o.req ? ' required' : ''}${o.ph ? ` placeholder="${esc(o.ph)}"` : ''}`, val = esc(v ?? '');
  const sel = opts => `<select ${a}>${opts.map(([x, l]) => `<option value="${esc(x)}"${String(v ?? '') === String(x) ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
  if (kind === 'check') return `<div class="fld"><label class="tick"><input type="checkbox" ${a}${v ? ' checked' : ''}><i>${ic('check')}</i>${label}</label></div>`;
  if (kind === 'stars') return campoNota(id, Math.max(0, Math.min(5, Math.round(num(v)))));
  if (kind === 'steps') return `<div class="fld" id="${id}" data-steps data-plain="${o.brand ? 'brand' : o.plain ? 1 : ''}"><span class="lab">${label}</span><div class="steps">${(v || []).map(s => stepRow(s, o.brand ? 'brand' : o.plain)).join('')}</div><button type="button" class="btn dash" data-a="stepAdd">+ Adicionar ${o.brand ? 'passo' : o.plain ? 'item' : 'etapa'}</button></div>`;
  if (kind === 'image') return `<div class="fld"><span class="lab">${label}</span><div class="drop" id="drop" data-img="${val}"><div class="prev">${imgSrc(v) ? `<img src="${imgSrc(v)}" alt="Imagem atual">` : ''}</div><p id="dropmsg">${S.mode === 'account' && S.assets ? 'Cole, arraste ou escolha uma imagem.' : S.mode === 'account' && !S.assetsKnown ? 'Verificando o espaço para imagens.' : 'Este navegador não deixou guardar imagens.'}</p><div class="acts">${D?.type === 'book' && S.ask ? '<label class="btn dash">Preencher com um print<input type="file" accept="image/*" id="f-shot"></label>' : ''}<label class="btn dash${S.assets ? '' : ' off'}">Escolher imagem<input type="file" accept="image/*" id="f-file"${S.assets ? '' : ' disabled'}></label>${v ? btn('Remover imagem', 'imgOff') : ''}</div></div></div>`;
  let c;
  if (kind === 'area') c = `<textarea ${a} rows="2">${val}</textarea>`;
  else if (kind === 'big') c = `<textarea ${a} rows="7">${val}</textarea>`;
  else if (kind === 'select') c = sel(typeof o.opts === 'function' ? o.opts() : o.opts);
  else if (kind === 'cat') c = sel(cats().map(x => [x.id, x.name]));
  else if (kind === 'goal') c = sel([['', 'Nenhuma meta'], ...all('goal').filter(g => !g.done || g.id === v).map(g => [g.id, g.title])]);
  else if (kind === 'pot') c = sel([['', 'Nenhuma'], ...all('pot').map(g => [g.id, 'Poupança: ' + g.title]), ...all('debt').map(g => [g.id, 'Dívida: ' + g.title])]);
  else if (kind === 'group') c = `<input type="text" ${a} value="${val}" list="groups" autocomplete="off"><datalist id="groups">${groups().map(g => `<option value="${esc(g)}">`).join('')}</datalist>`;
  else if (kind === 'money') c = `<span class="cash"><i>${esc(S.set.currency || 'R$')}</i><input type="text" inputmode="decimal" ${a} value="${val.replace('.', ',')}" autocomplete="off" pattern="[0-9.]*[,]?[0-9]*" title="Só números"></span>`;
  else if (kind === 'number') c = `<input type="number" step="any" inputmode="decimal" ${a} value="${val}">`;
  else if (kind === 'link') c = `<input type="url" inputmode="url" ${a} value="${val}" placeholder="https://" autocomplete="off">`;
  else c = `<input type="${kind}" ${a} value="${val}" autocomplete="off">`;
  return `<div class="fld${o.half ? ' half' : ''}"><label class="lab" for="${id}">${label}</label>${c}${o.hint ? `<small>${o.hint}</small>` : ''}${k === 'link' && D?.type === 'book' ? '<p class="sub" id="bookmsg" role="status"></p>' : ''}${k === 'title' && D?.type === 'game' ? buscaJogoCampo() : ''}</div>`;
};
const stepRow = (s = {}, plain) => plain === 'brand' ? `<div class="step br" data-id="${esc(s.id || uid())}"><input type="text" value="${esc(s.t || '')}" aria-label="Passo" placeholder="Passo"><input type="text" value="${esc(s.b || '')}" aria-label="Marca, se quiser" placeholder="Marca, opcional"><button type="button" class="x" data-a="stepOff" aria-label="Remover">${ic('x')}</button></div>` : `<div class="step" data-id="${esc(s.id || uid())}"><input type="checkbox" aria-label="Feito"${s.done ? ' checked' : ''}><input type="text" value="${esc(s.t || '')}" aria-label="${plain ? 'Item' : 'Etapa'}" placeholder="${plain ? 'Item' : 'Etapa'}">${plain ? '' : `<input type="date" value="${esc(s.date || '')}" aria-label="Data da etapa">`}<button type="button" class="x" data-a="stepOff" aria-label="Remover">${ic('x')}</button></div>`;
const groups = () => [...new Set([...all('budget').map(b => b.title), ...[...S.items.values()].map(i => i.group)].filter(Boolean).map(s => String(s).trim()))].sort();

function openForm(type, item, preset = {}, draft) {
  const T = TYPES[type]; if (!T || S.mode === 'loading') return;
  const base = item ? { ...item } : { type, ...Object.fromEntries(T.f.filter(f => f[3]?.def).map(f => [f[0], f[3].def()])), cat: T.cat, ...preset };
  if (!T.f.some(f => f[2] === 'cat')) delete base.cat; else if (item && !item.cat) base.cat = T.cat;
  D = { type, item: item || null, base, uploads: [], saved: false };
  const v = draft ? { ...base, ...draft } : base, d = $('#dlg');
  d.innerHTML = `<form method="dialog" id="form" novalidate><header><h2>${item ? 'Editar' : T.g ? 'Nova' : 'Novo'} <em>${esc(T.n.toLowerCase())}</em></h2><button type="button" class="round" data-a="close" aria-label="Fechar">${ic('x')}</button></header><div class="flds">${T.f.map(f => field(f, v[f[0]])).join('')}</div><p class="err" id="ferr" role="alert"></p><footer>${item && get(item.id) ? btn('Excluir', 'delForm', {}, 'quiet') : '<span></span>'}<button type="submit" class="btn main">Salvar</button></footer></form>`;
  d.onclose = () => { const x = D; D = null; x?.look?.abort(); if (x && !x.saved) x.uploads.forEach(dropAsset); };
  if (!d.open) d.showModal();
  const f = $('input:not([type=file]):not([type=checkbox]),textarea', d); if (type === 'buy' || type === 'wish' || (type === 'book' && !item)) $('#f-link', d)?.focus(); else ($('[required]', d) || f)?.focus();
}
function readForm() {
  const v = { ...D.base };
  for (const [k, , kind] of TYPES[D.type].f) {
    const e = $('#f-' + k);
    if (kind === 'steps') v[k] = $$('.step', e).map(r => { const i = $$('input', r); if (r.classList.contains('br')) return { id: r.dataset.id, t: i[0].value.trim(), b: i[1].value.trim() }; return { id: r.dataset.id, done: i[0].checked, t: i[1].value.trim(), date: i[2]?.value || '' }; }).filter(s => s.t);
    else if (kind === 'image') v[k] = $('#drop').dataset.img || '';
    else if (kind === 'check') v[k] = e.checked;
    else if (kind === 'stars') v[k] = num(e.value) || '';
    else if (kind === 'money' || kind === 'number') v[k] = e.value.trim() === '' ? '' : num(e.value);
    else v[k] = e.value.trim();
  }
  return v;
}
function submitForm() {
  const T = TYPES[D.type], v = readForm(), bad = [];
  for (const [k, label, kind, o = {}] of T.f) { const e = $('#f-' + k); if ((o.req && !has(v[k])) || (e?.checkValidity && !e.checkValidity())) { bad.push([e, o.req && !has(v[k]) && !e?.validity?.badInput ? `Preencha primeiro: ${label}` : `Confira este campo: ${label}`]); } }
  if (D.busy) return $('#ferr').textContent = 'A imagem ainda está subindo. Espere um segundo.';
  if (D.type === 'pic' && !v.img && !v.title) bad.push([$('#f-title'), 'Coloque uma imagem ou algumas palavras.']);
  if (v.type === 'book') v.doneAt = v.status === 'Finished' ? D.item?.doneAt || today() : '';
  if (v.end && v.type === 'trip' && v.date && v.end < v.date) bad.push([$('#f-end'), 'A volta está antes da ida. Confira as datas.']);
  if (bad.length) { $('#ferr').textContent = bad[0][1]; bad[0][0]?.focus?.(); return; }
  if (v.type === 'bill' && D.item?.date !== v.date) v.anchor = +v.date.slice(8);
  if (v.type === 'task' && !v.repeat) { delete v.until; }
  if (v.type === 'reply' && D.item == null) v.done = false;
  if (D.item?.img && D.item.img !== v.img) dropAsset(D.item.img);
  D.uploads.filter(x => x !== v.img).forEach(dropAsset);
  D.saved = true; $('#dlg').close(); put(v);
}
async function delItem(id, d) {
  const it = get(id); if (!it) return; const T = TYPES[it.type], name = it.title || it.ref || T.n;
  const one = d && it.repeat && (it.type === 'appt' || it.type === 'task');
  const r = await ask('Excluir isto?', one ? `"${name}" se repete. Excluir só ${fD(d)} ou todas as vezes?` : `"${name}" vai sumir de todos os lugares onde aparece. Não dá para desfazer.`, one ? [['one', 'Só este dia', 'main'], ['all', 'Todas as vezes']] : [['all', 'Excluir', 'main']]);
  if (!r) return false;
  if (r === 'one') put({ ...it, skip: { ...it.skip, [d]: 1 } });
  else { if (it.img) dropAsset(it.img); drop(id); }
  return true;
}

/* ---------- pictures ---------- */
const dropAsset = id => { if (S.assets && imgSrc(id)) S.assets.delete(id).catch(() => { }); };
async function shrink(file) {
  if (file.type === 'image/gif') return file;
  const url = URL.createObjectURL(file);
  try {
    const im = new Image(); im.src = url; await im.decode();
    const k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
    return await new Promise(r => c.toBlob(b => r(b || file), 'image/jpeg', .88));
  } finally { URL.revokeObjectURL(url); }
}
async function takePicture(file) {
  const box = $('#drop'), msg = $('#dropmsg'), form = D; if (!box || !file || !form) return;
  if (!S.assets) return msg.textContent = 'Este navegador não deixou guardar imagens.';
  if (!/^image\//.test(file.type)) return msg.textContent = 'Esse arquivo não é uma imagem.';
  form.busy = true; msg.textContent = 'Enviando.';
  try {
    const b = await shrink(file), r = await S.assets.upload(b);
    if (D !== form) return dropAsset(r.id);
    form.uploads.push(r.id); box.dataset.img = r.id; $('.prev', box).innerHTML = `<img src="${esc(imgSrc(r.id))}" alt="Nova imagem">`; msg.textContent = 'Imagem pronta. Toque em Salvar para guardar.';
  } catch (e) { if (D === form) msg.textContent = e?.code === 'quota_or_state' ? 'O espaço para imagens acabou. Remova algumas e tente de novo.' : e?.code === 'unsupported_type' ? e.message : 'Essa imagem não subiu. Tente um JPG ou PNG.'; }
  form.busy = false;
}
// The page can't open other websites, so the name comes from the words in the link itself.
function nameFrom(u) {
  try {
    const x = new URL(u), host = x.hostname.replace(/^(www|shop|store|m)\./, '').split('.')[0];
    const tidy = s => decodeURIComponent(s).replace(/\.(html?|php|aspx?)$/i, '').replace(/[-_+]+/g, ' ').replace(/\b[a-z]?\d{5,}\b/gi, '').replace(/\s+/g, ' ').trim();
    const best = x.pathname.split('/').map(tidy).filter(s => /[a-z]{3}/i.test(s) && !/^(dp|gp|product|products|item|items|listing|collections?|shop|store|category|p|ip|en|us|en us|produto|produtos|br|pt br)$/i.test(s) && !/^(?=.*\d)[A-Z0-9]{8,}$/.test(s)).sort((a, b) => b.split(' ').length - a.split(' ').length || b.length - a.length)[0];
    const n = best && best.split(' ').length > 1 ? best : host; return n.replace(/\b[a-z]/g, c => c.toUpperCase()).slice(0, 90);
  } catch { return ''; }
}

/* ---------- search ---------- */
function openSearch() {
  if (S.mode === 'loading') return;
  const d = $('#find'); d.innerHTML = `<header class="dtop"><h2>Buscar <em>em tudo</em></h2><button type="button" class="round" data-a="findClose" aria-label="Fechar busca">${ic('x')}</button></header><label class="find">${ic('search')}<input type="search" id="find-in" placeholder="Digite uma palavra" aria-label="Buscar em tudo" autocomplete="off"></label><div id="find-out" aria-live="polite"></div>`;
  d.showModal(); const go = () => {
    const w = flat($('#find-in').value).split(/\s+/).filter(Boolean), out = $('#find-out'); if (!w.length) return out.innerHTML = '<p class="empty">Tarefas, contas, diário, livros, imagens. Está tudo aqui.</p>';
    const hits = [...S.items.values()].filter(i => i.type !== 'settings' && !i.removed).filter(i => { const t = flat(textOf(i) + ' ' + [...(i.steps || []), ...(i.lines || []), ...(i.wins || [])].map(s => s.t).join(' ') + ' ' + TYPES[i.type]?.n); return w.every(x => t.includes(x)); }).sort((a, b) => (b.updated || 0) - (a.updated || 0));
    out.innerHTML = hits.length ? `<p class="sub">${plural(hits.length, 'resultado')}</p><ul class="rows">${hits.slice(0, 60).map(i => `<li class="row"><button type="button" class="hit" data-a="hit" data-id="${esc(i.id)}"><b>${esc(i.type === 'day' ? fLong(i.date) : i.title || i.ref || i.word || String(i.body || '').slice(0, 60) || TYPES[i.type].n)}</b><span>${esc(TYPES[i.type]?.n || '')}${isDate(i.date) ? ' · ' + fD(i.date) : ''}</span></button></li>`).join('')}</ul>` : '<p class="empty">Ainda não há nada com isso.</p>';
  };
  $('#find-in').oninput = go; go(); $('#find-in').focus();
}
