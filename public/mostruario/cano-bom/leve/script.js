const zap = msg => `https://wa.me/${document.body.dataset.zap}?text=${encodeURIComponent(msg)}`;
const $ = id => document.getElementById(id);

// Menu no celular
const botaoMenu = document.querySelector('.abre-menu');
const menu = aberto => { document.body.classList.toggle('menu-aberto', aberto); botaoMenu.setAttribute('aria-expanded', aberto); };
botaoMenu.onclick = () => menu(botaoMenu.getAttribute('aria-expanded') !== 'true');
addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });

// Texto que surge palavra por palavra
document.querySelectorAll('[data-fala],[data-revela]').forEach(el => {
  const texto = el.textContent, palavras = texto.split(' ');
  const lido = Object.assign(document.createElement('span'), { className: 'oculto', textContent: texto });
  const visual = document.createElement('span'); visual.setAttribute('aria-hidden', 'true');
  palavras.forEach((w, i) => {
    const s = Object.assign(document.createElement('span'), { className: 'p', textContent: w });
    s.style.setProperty('--i', i); visual.append(s, i < palavras.length - 1 ? ' ' : '');
  });
  el.replaceChildren(lido, visual);
});
const olho = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('visto'); olho.unobserve(e.target); }
}), { rootMargin: '0px 0px -12% 0px' });
document.querySelectorAll('[data-revela]').forEach(el => olho.observe(el));

// A água responde à conversa. Em repouso está suja e cheia; só limpa sobre um botão que resolve.
//   Entupiu?      -> Me liga: esvazia por completo, segue pingando
//   Tá vazando?   -> Me liga: fica limpa, segue pingando
//   os dois       -> Me liga: seca e para de pingar
//   nenhum        -> Me liga: fica limpa
// Quem escolhe um ponto da casa vê esse lugar no topo, e lá Me liga resolve tudo.
let mostrarNoTopo = () => {};
const heroi = document.querySelector('.hero');
if (heroi && window.agua) {
  const interna = heroi.dataset.modo; // página interna: um botão só, resolve tudo
  const visto = { entupido: false, goteira: false };
  let volta, local = null;
  if (heroi.dataset.cena) agua.cenario(heroi.dataset.cena); // cada página tem o seu cenário
  const sujar = sobre => agua.mudar({ suja: true, cheia: true, pinga: visto.goteira || interna === 'goteira' || !!local?.pinga, borbulha: sobre === 'entupido' });
  const limpar = () => {
    const tudo = !!interna || !!local || (visto.entupido && visto.goteira);
    agua.mudar({ suja: false, borbulha: false, cheia: !interna && !local && !visto.entupido, pinga: !tudo && (visto.entupido || visto.goteira) });
  };
  const entrar = tipo => {
    clearTimeout(volta);
    if (tipo === 'resolve') return limpar();
    // voltou a um problema logo depois de resolver: começa outra história
    if (!agua.alvo.suja) visto.entupido = visto.goteira = false;
    visto[tipo] = true; sujar(tipo);
  };
  const sair = tipo => {
    clearTimeout(volta);
    if (tipo !== 'resolve') return sujar();
    // pequena folga para passar de um botão que resolve ao outro
    volta = setTimeout(() => { visto.entupido = visto.goteira = false; sujar(); }, 600);
  };
  document.querySelectorAll('[data-agua]').forEach(a => {
    const tipo = a.dataset.agua;
    a.addEventListener('pointerenter', () => entrar(tipo));
    a.addEventListener('pointerleave', () => sair(tipo));
    a.addEventListener('focus', () => { if (a.matches(':focus-visible')) entrar(tipo); });
    a.addEventListener('blur', () => { if (!a.matches(':hover')) sair(tipo); });
  });
  mostrarNoTopo = l => { clearTimeout(volta); local = l; visto.entupido = visto.goteira = false; sujar(); agua.cenario(l.cena); };
  sujar();
}

if ($('lista')) casa();
function casa() {
// Casa
const LOCAIS = [
  { nome: 'Vaso', cena: 'vaso', x: 162, y: 262, d: 'M162 280V296H330V484H740', fala: 'Vaso entupido eu desentupo.',
    texto: 'Se a água sobe quando você dá descarga, tem alguma coisa presa no caminho.',
    dica: 'Não dê outra descarga e não jogue produto químico.', msg: 'Oi! Meu vaso entupiu. Consegue vir?' },
  { nome: 'Ralo do banheiro', cena: 'ralo', x: 445, y: 275, d: 'M445 280V296H330V484H740', fala: 'Água parada no box? É o ralo.',
    texto: 'Quase sempre é cabelo e sabão acumulados. Às vezes é mais para dentro do cano, e eu descubro onde.',
    dica: 'Pare de usar o chuveiro para a água não passar para o corredor.', msg: 'Oi! O ralo do banheiro entupiu. Consegue vir?' },
  { nome: 'Pia da cozinha', cena: 'cozinha', x: 190, y: 392, d: 'M190 382V484H740', fala: 'Pia cheia é gordura no cano.',
    texto: 'A gordura endurece lá dentro e fecha a passagem. Eu limpo o cano, não só o sifão.',
    dica: 'Feche a torneira e não jogue água fervendo: pode deformar o cano de PVC.', msg: 'Oi! A pia da cozinha entupiu. Consegue vir?' },
  { nome: 'Tanque e máquina', cena: 'lavanderia', x: 515, y: 385, d: 'M515 398V484H740', fala: 'A máquina devolveu a água?',
    texto: 'Quando a máquina solta tudo de uma vez e o cano não dá conta, a água volta pelo tanque ou pelo ralo.',
    dica: 'Pause a máquina antes da próxima centrifugação.', msg: 'Oi! O tanque / a máquina de lavar está voltando água. Consegue vir?' },
  { nome: 'Vazamento', cena: 'vazamento', pinga: true, x: 345, y: 350, d: 'M345 120V400H400', fala: 'Tá vazando? Primeiro, o registro.',
    texto: 'Mancha na parede, pingo no teto, conta que subiu do nada. Eu acho o ponto e conserto.',
    dica: 'Feche o registro geral. Se tiver água perto de tomada, desligue o disjuntor só se der para chegar nele sem pisar no molhado.', msg: 'Oi! Estou com um vazamento aqui. Consegue vir?' },
  { nome: 'Esgoto', cena: 'esgoto', x: 615, y: 470, d: 'M590 484H740', fala: 'Voltou por todo lado? É na saída.',
    texto: 'Quando mais de um ralo volta ao mesmo tempo, o entupimento costuma estar na caixa ou no cano principal.',
    dica: 'Pare de usar água na casa toda e mantenha crianças e animais longe.', msg: 'Oi! O esgoto está voltando aqui. Consegue vir?' },
  { nome: 'Outro problema', fala: 'Não achou o seu? Me conta.',
    texto: 'Torneira, chuveiro, caixa d’água, cano quebrado. Atendo qualquer tipo de chamado.',
    dica: 'Manda uma foto ou um áudio. Já me ajuda a entender.', msg: 'Oi! Tenho um problema de encanamento aqui. Vou te mandar uma foto.' },
];
const NS = 'http://www.w3.org/2000/svg';
LOCAIS.forEach((l, i) => {
  const b = Object.assign(document.createElement('button'), { type: 'button', textContent: l.nome });
  b.onclick = () => { escolher(i); mostrarNoTopo(l); }; $('lista').append(b); l.botao = b;
  if (l.x == null) return;
  const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'ponto');
  for (const [c, r] of [['aro', 14], ['bola', 5.5], ['alvo', 34]]) {
    const o = document.createElementNS(NS, 'circle');
    o.setAttribute('class', c); o.setAttribute('cx', l.x); o.setAttribute('cy', l.y); o.setAttribute('r', r); g.append(o);
  }
  g.onclick = b.onclick; $('pontos').append(g); l.ponto = g;
});
function escolher(i) {
  const l = LOCAIS[i];
  LOCAIS.forEach((o, n) => { o.botao.setAttribute('aria-pressed', n === i); o.ponto?.classList.toggle('ativo', n === i); });
  $('fluxo').setAttribute('d', l.d || '');
  $('painel').innerHTML = `<div><h3 class="mal">${l.fala}</h3><p>${l.texto}</p><p class="dica"><strong>Até eu chegar</strong>${l.dica}</p>
    <a class="pilula" href="${zap(l.msg)}" target="_blank" rel="noopener noreferrer"><svg class="zap" aria-hidden="true"><use href="#i-zap"/></svg>Me chama</a></div>`;
  // passar no botão mostra o cano correndo limpo
  const b = $('painel').querySelector('.pilula'), limpo = v => () => $('fluxo').classList.toggle('limpo', v);
  b.onpointerenter = b.onfocus = limpo(true); b.onpointerleave = b.onblur = limpo(false); limpo(false)();
}
escolher(0);
}

// Relógio
function relogio() {
  const d = new Date(), h = d.getHours();
  const hora = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  if ($('hora').textContent === hora) return;
  $('hora').textContent = hora;
  $('recado').textContent = h < 6 ? 'É madrugada e eu tô atendendo.' : h < 12 ? 'Bom dia. Tô atendendo.'
    : h < 18 ? 'Boa tarde. Tô atendendo.' : 'Boa noite. Tô atendendo.';
}
if ($('hora')) { relogio(); setInterval(relogio, 1000); }

// Busca em serviços e problemas
const chave = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
if ($('busca')) $('busca').oninput = e => {
  const termos = chave(e.target.value).split(/\s+/).filter(Boolean); let achou = 0;
  document.querySelectorAll('[data-grupo]').forEach(g => {
    let n = 0;
    g.querySelectorAll('[data-busca]').forEach(i => { const ok = termos.every(t => chave(i.dataset.busca).includes(t)); i.hidden = !ok; n += ok; });
    g.hidden = !n; achou += n;
  });
  document.querySelector('.nada').hidden = achou > 0;
};

// Materiais por uso
document.querySelectorAll('[data-uso]').forEach(b => b.onclick = () => {
  document.querySelectorAll('[data-uso]').forEach(o => o.setAttribute('aria-pressed', o === b));
  document.querySelectorAll('[data-usos]').forEach(l => { l.hidden = !!b.dataset.uso && !l.dataset.usos.split(' ').includes(b.dataset.uso); });
});

// Chamado: monta a mensagem e abre o WhatsApp. Nada é enviado ao site.
if ($('chamado')) {
  const f = $('chamado'); let mapa = '';
  f.noValidate = true;
  $('geo').onclick = () => {
    if (!navigator.geolocation) { $('geo-status').textContent = 'Seu navegador não informa a localização. Digite o CEP ou o bairro.'; return; }
    $('geo-status').textContent = 'Procurando você no mapa…';
    navigator.geolocation.getCurrentPosition(
      p => { mapa = `https://maps.google.com/?q=${p.coords.latitude.toFixed(5)},${p.coords.longitude.toFixed(5)}`; $('geo-status').textContent = 'Localização incluída na mensagem.'; $('erro').textContent = ''; },
      () => { $('geo-status').textContent = 'Não foi possível obter a localização. Digite o CEP ou o bairro.'; }, { enableHighAccuracy: true, timeout: 10000 });
  };
  f.onsubmit = e => {
    e.preventDefault();
    const local = f.local.value.trim(), mais = f.mais.value.trim();
    if (!local && !mapa) { $('erro').textContent = 'Informe o CEP, o bairro ou use sua localização.'; f.local.focus(); return; }
    $('erro').textContent = '';
    location.href = zap(['*Novo chamado pelo site*', `Problema: ${f.problema.value}`, local && `Local: ${local}`, mapa && `Mapa: ${mapa}`, mais && `Detalhes: ${mais}`].filter(Boolean).join('\n'));
  };
}
