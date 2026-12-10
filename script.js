/* =========================================================
   Ótica De Conto — comportamento da página
   ========================================================= */

/* ---------- DADOS DA LOJA: edite aqui ---------- */
const LOJA = {
  // WhatsApp com DDI + DDD, só dígitos (ex.: '5551999998888').
  // Vazio = os botões de contato ligam para o telefone abaixo.
  whatsapp: '',
  telefone: '+555133343750',
  // Endereço usado no link "Como chegar" (Google Maps)
  mapa: 'Ótica De Conto, Shopping Iguatemi, Av. João Wallig, 1800 - Passo d\'Areia, Porto Alegre - RS, 91340-010',
  // Horário por dia da semana (0 = domingo). [abre, fecha] em horas decimais (10.25 = 10h15)
  horario: [[14.25, 19.75], [10.25, 21.75], [10.25, 21.75], [10.25, 21.75], [10.25, 21.75], [10.25, 21.75], [10.25, 21.75]],
};

/* ---------- PRODUTOS da coleção ----------
   tipo: 'grau' ou 'sol'. destaque: aparece na faixa escura do topo.
   Preços são exemplos: ajuste à vontade. */
const PRODUTOS = [
  { id: 'aurora',  nome: 'Aurora',  tipo: 'grau', material: 'Metal dourado', preco: 1890, destaque: true,
    img: 'photo-1646084081219-1090f72a531c', alt: 'Óculos de grau gatinho com aro de metal dourado' },
  { id: 'riviera', nome: 'Riviera', tipo: 'sol',  material: 'Metal · lente verde', preco: 2190, destaque: true,
    img: 'photo-1511499767150-a48a237f0083', alt: 'Óculos de sol redondo com aro dourado e lente verde' },
  { id: 'siena',   nome: 'Siena',   tipo: 'grau', material: 'Acetato tartaruga', preco: 1590, destaque: true,
    img: 'photo-1760446031441-65f456460d59', alt: 'Óculos de grau de acetato tartaruga' },
  { id: 'noir',    nome: 'Noir',    tipo: 'grau', material: 'Acetato preto', preco: 1690,
    img: 'photo-1769414123505-d53607809609', alt: 'Óculos de grau gatinho de acetato preto' },
  { id: 'capri',   nome: 'Capri',   tipo: 'sol',  material: 'Acetato · degradê', preco: 2390,
    img: 'photo-1508296695146-257a814070b4', alt: 'Óculos de sol de acetato rosé com lente degradê' },
  { id: 'verona',  nome: 'Verona',  tipo: 'grau', material: 'Acetato estampado', preco: 1790,
    img: 'photo-1766998224439-9f048ed4d687', alt: 'Óculos de grau preto com hastes estampadas' },
  { id: 'lido',    nome: 'Lido',    tipo: 'sol',  material: 'Metal · lente marrom', preco: 1990,
    img: 'photo-1649119161997-00ffc8c24e11', alt: 'Óculos de sol redondo de metal com lente marrom' },
  { id: 'amalfi',  nome: 'Amalfi',  tipo: 'sol',  material: 'Titânio · lente G15', preco: 2890,
    img: 'photo-1615853956523-0ca478c416cb', alt: 'Óculos de sol de metal com lente verde' },
  { id: 'milano',  nome: 'Milano',  tipo: 'sol',  material: 'Acetato e metal', preco: 2490,
    img: 'photo-1599838082471-71ca4aa8e0c8', alt: 'Óculos de sol com sobrancelha preta e aro metálico' },
];

const fmtPreco = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const temWhats = Boolean(LOJA.whatsapp);
const linkContato = (msg) => temWhats
  ? `https://wa.me/${LOJA.whatsapp}?text=${encodeURIComponent(msg)}`
  : `tel:${LOJA.telefone}`;
const iconeCoracao = '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-9.2-8.6C1.3 8.4 3 5 6.4 5c2 0 3.4 1.1 4.1 2.4h3C14.2 6.1 15.6 5 17.6 5 21 5 22.7 8.4 21.2 11.4 19 15.6 12 20 12 20z"/></svg>';

/* ---------- Favoritos (guardados no navegador) ---------- */
const CHAVE_FAVS = 'deconto-favoritos';
let favoritos = new Set(JSON.parse(localStorage.getItem(CHAVE_FAVS) || '[]'));

function salvarFavoritos() {
  localStorage.setItem(CHAVE_FAVS, JSON.stringify([...favoritos]));
  const n = favoritos.size;
  document.querySelectorAll('[data-favs-count]').forEach((el) => {
    el.textContent = n;
    el.classList.toggle('on', n > 0);
  });
}

function sincronizarCoracoes() {
  document.querySelectorAll('.card-prod[data-id]').forEach((card) => {
    const btn = card.querySelector('.fav');
    if (btn) btn.setAttribute('aria-pressed', favoritos.has(card.dataset.id));
  });
}

document.addEventListener('click', (e) => {
  const btn = e.target.closest('.fav');
  if (!btn) return;
  const id = btn.closest('.card-prod').dataset.id;
  favoritos.has(id) ? favoritos.delete(id) : favoritos.add(id);
  salvarFavoritos();
  sincronizarCoracoes();
  if (filtroAtual === 'favs') renderGrade();
});

/* ---------- Cards ---------- */
const urlFoto = (p, w) => `https://images.unsplash.com/${p.img}?w=${w}&q=80&auto=format&fit=crop`;
const tipoNome = (p) => (p.tipo === 'sol' ? 'Solar' : 'Grau');

function cardDestaque(p) {
  return `
    <article class="card-prod" data-id="${p.id}">
      <header><span class="tag">${p.nome}</span>
        <button class="fav" aria-pressed="false" aria-label="Favoritar ${p.nome}">${iconeCoracao}</button>
      </header>
      <img src="${urlFoto(p, 600)}" alt="${p.alt}" loading="lazy">
      <footer><span class="ref">${tipoNome(p)}</span><strong>${fmtPreco(p.preco)}</strong></footer>
    </article>`;
}

function cardGrade(p) {
  const acao = temWhats ? 'Consultar no WhatsApp' : 'Ligar e consultar disponibilidade';
  const msg = `Olá! Tenho interesse no modelo ${p.nome} (${tipoNome(p)}). Ele está disponível na loja do Iguatemi?`;
  return `
    <article class="card-prod" data-id="${p.id}">
      <header>
        <span class="tag">${p.nome}</span>
        <button class="fav" aria-pressed="false" aria-label="Favoritar ${p.nome}">${iconeCoracao}</button>
      </header>
      <img src="${urlFoto(p, 800)}" alt="${p.alt}" loading="lazy">
      <footer><span class="ref">${tipoNome(p)} · ${p.material}</span><strong>${fmtPreco(p.preco)}</strong></footer>
      <a class="zap" href="${linkContato(msg)}"${temWhats ? ' target="_blank" rel="noopener"' : ''}>
        ${acao} <span aria-hidden="true">↗</span>
      </a>
    </article>`;
}

document.getElementById('destaques')
  .insertAdjacentHTML('afterbegin', PRODUTOS.filter((p) => p.destaque).slice(0, 3).map(cardDestaque).join(''));

/* ---------- Grade da coleção ---------- */
const grade = document.getElementById('grade');
const vazio = document.getElementById('vazio');
let filtroAtual = 'todos';

function renderGrade() {
  const lista = PRODUTOS.filter((p) =>
    filtroAtual === 'todos' ? true :
    filtroAtual === 'favs' ? favoritos.has(p.id) :
    p.tipo === filtroAtual);
  grade.innerHTML = lista.map(cardGrade).join('');
  vazio.hidden = !(filtroAtual === 'favs' && lista.length === 0);
  sincronizarCoracoes();
}

function aplicarFiltro(f) {
  filtroAtual = f;
  document.querySelectorAll('[data-filtro]').forEach((b) =>
    b.setAttribute('aria-selected', b.dataset.filtro === f));
  renderGrade();
}

document.querySelectorAll('[data-filtro]').forEach((b) =>
  b.addEventListener('click', () => aplicarFiltro(b.dataset.filtro)));
document.querySelectorAll('[data-filtro-link]').forEach((a) =>
  a.addEventListener('click', () => aplicarFiltro(a.dataset.filtroLink)));
document.querySelector('.favs').addEventListener('click', () => { if (favoritos.size) aplicarFiltro('favs'); });

/* ---------- Links de contato e mapa ---------- */
document.querySelectorAll('[data-contato]').forEach((a) => {
  a.href = linkContato(a.dataset.contato);
  if (temWhats) { a.target = '_blank'; a.rel = 'noopener'; }
});
if (temWhats) {
  document.querySelectorAll('[data-contato-rotulo]').forEach((el) => { el.textContent = 'Fale no WhatsApp'; });
  document.querySelectorAll('[data-contato-rotulo-cta]').forEach((el) => { el.textContent = 'Falar no WhatsApp'; });
}
document.getElementById('como-chegar').href =
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(LOJA.mapa)}`;

/* ---------- Aberto agora? (no horário de Porto Alegre) ---------- */
const fmtHora = (h) => {
  const hh = Math.floor(h);
  const mm = Math.round((h - hh) * 60);
  return mm ? `${hh}h${String(mm).padStart(2, '0')}` : `${hh}h`;
};

function statusLoja() {
  const el = document.querySelector('[data-aberto]');
  if (!el) return;
  const partes = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Sao_Paulo', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23',
  }).formatToParts(new Date());
  const pega = (t) => partes.find((p) => p.type === t).value;
  const dia = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(pega('weekday'));
  const agora = Number(pega('hour')) + Number(pega('minute')) / 60;
  const hoje = LOJA.horario[dia];
  const aberta = hoje && agora >= hoje[0] && agora < hoje[1];
  el.classList.toggle('aberta', !!aberta);
  if (aberta) { el.textContent = `Aberta agora · até as ${fmtHora(hoje[1])}`; return; }
  for (let i = 0; i < 7; i++) {
    const d = (dia + i) % 7;
    const h = LOJA.horario[d];
    if (!h || (i === 0 && agora >= h[0])) continue;
    const quando = i === 0 ? 'hoje' : i === 1 ? 'amanhã' : ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'][d];
    el.textContent = `Fechada · abre ${quando} às ${fmtHora(h[0])}`;
    return;
  }
}
statusLoja();
setInterval(statusLoja, 60000);

/* ---------- Cabeçalho: fundo ao rolar + item ativo ---------- */
const topo = document.getElementById('topo');
const onScroll = () => topo.classList.toggle('rolado', window.scrollY > 40);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

const linksMenu = [...document.querySelectorAll('.menu a')];
const secoes = linksMenu.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
const obsMenu = new IntersectionObserver((entradas) => {
  entradas.forEach((en) => {
    if (!en.isIntersecting) return;
    linksMenu.forEach((a) => a.classList.toggle('ativo', a.getAttribute('href') === `#${en.target.id}`));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
secoes.forEach((s) => obsMenu.observe(s));

/* ---------- Menu no celular ---------- */
const toggle = document.querySelector('.menu-toggle');
const menu = document.getElementById('menu');
toggle.addEventListener('click', () => {
  const aberto = toggle.getAttribute('aria-expanded') === 'true';
  toggle.setAttribute('aria-expanded', !aberto);
  toggle.setAttribute('aria-label', aberto ? 'Abrir menu' : 'Fechar menu');
  menu.classList.toggle('aberto', !aberto);
});
menu.addEventListener('click', (e) => {
  if (e.target.matches('a')) {
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Abrir menu');
    menu.classList.remove('aberto');
  }
});

/* ---------- Parallax leve na foto do topo ---------- */
const fotoHero = document.querySelector('.hero-foto');
const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)');
let agendado = false;
function parallax() {
  agendado = false;
  if (semMovimento.matches) return;
  const y = Math.min(window.scrollY, 900);
  fotoHero.style.setProperty('--parallax', `${(y * 0.12).toFixed(1)}px`);
}
window.addEventListener('scroll', () => {
  if (!agendado) { agendado = true; requestAnimationFrame(parallax); }
}, { passive: true });

/* ---------- Revelar ao rolar ---------- */
const obsReveal = new IntersectionObserver((entradas) => {
  entradas.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add('visto'); obsReveal.unobserve(en.target); }
  });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach((el) => obsReveal.observe(el));

/* ---------- Início ---------- */
document.getElementById('ano').textContent = new Date().getFullYear();
renderGrade();
salvarFavoritos();
