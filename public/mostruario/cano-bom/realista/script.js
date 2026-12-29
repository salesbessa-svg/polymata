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

// Na página inicial a água é a cena 3D (cena.js), carregada depois da página. Sem ela, fica a foto.
const tela = document.querySelector('[data-cena]');
if (tela) {
  window.agua = { alvo: { cena: 'banheiro', peca: false, sujeira: false, ralo: false, pinga: false, borbulha: false }, mudar(a) { Object.assign(this.alvo, a); this.aoMudar?.(); } };
  const abrir = () => import(tela.dataset.cena).then(m => { window.cena = m.iniciar(tela, window.agua, '/mostruario/cano-bom/realista/cenas/', tela.dataset.versao); return window.cena.comeco; }).then(() => { if (!navigator.connection?.saveData) setTimeout(() => window.cena.adiante().catch(() => {}), 1200); }).catch(e => console.warn('Cena 3D indisponível:', e.message));
  if (document.readyState === 'complete') abrir(); else addEventListener('load', abrir);
}
// Páginas internas: a água começa suja e o botão do topo resolve tudo
const heroi = document.querySelector('.hero');
if (heroi && window.agua && !tela) {
  const interna = heroi.dataset.modo; // página interna: um botão só, resolve tudo
  const visto = { entupido: false, goteira: false };
  let volta;
  const sujar = sobre => agua.mudar({ suja: true, cheia: true, pinga: visto.goteira || interna === 'goteira', borbulha: sobre === 'entupido' });
  const limpar = () => {
    const tudo = !!interna || (visto.entupido && visto.goteira);
    agua.mudar({ suja: false, borbulha: false, cheia: !interna && !visto.entupido, pinga: !tudo && (visto.entupido || visto.goteira) });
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
  sujar();
}

// Chat do José: usado na página inicial (depois das frases) e na newsletter (abre sozinho).
// roteiro(): falas em ordem. opcoes: respostas prontas, que abrem o WhatsApp. abre: começo da mensagem enviada.
function chat(roteiro, opcoes = [], abre = 'Oi, José!') {
  const papo = $('papo'), falas = $('papo-falas'), quem = $('papo-estado'); let fila = 0, falou = false;
  const fimDaLista = () => falas.scrollTo({ top: 1e6, behavior: 'smooth' });
  function balao(txt, meu) { const d = document.createElement('div'), h = document.createElement('time'); d.className = meu ? 'fala minha' : 'fala'; d.textContent = txt; h.textContent = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); d.append(h); falas.append(d); fimDaLista(); }
  function respostas() {
    if (!opcoes.length) return; const d = Object.assign(document.createElement('div'), { className: 'respostas' });
    for (const o of opcoes) { const a = Object.assign(document.createElement('a'), { href: zap(`${abre} ${o}.`), target: '_blank', rel: 'noopener noreferrer', textContent: o }); a.addEventListener('click', () => setTimeout(() => { d.remove(); balao(o, true); balao('Te respondo no WhatsApp. Se puder, manda uma foto.'); })); d.append(a); }
    falas.append(d); // a pergunta continua à vista mesmo quando as respostas não cabem
    const p = d.previousElementSibling; falas.scrollTo({ top: Math.min(falas.scrollHeight, p.offsetTop - falas.offsetTop - 10), behavior: 'smooth' });
  }
  function chamar() {
    if (papo.hidden) { papo.hidden = false; void papo.offsetWidth; papo.classList.add('aberto'); document.body.classList.add('com-papo'); }
    if (falou) return; falou = true; const r = roteiro(); let i = 0;
    const proxima = () => { if (i >= r.length) { quem.textContent = 'Encanador do Cano Bom'; respostas(); return; } quem.textContent = 'digitando…'; papo.classList.add('digitando'); falas.scrollTo({ top: 1e6 });
      fila = setTimeout(() => { papo.classList.remove('digitando'); quem.textContent = 'Encanador do Cano Bom'; balao(r[i++]); fila = setTimeout(proxima, 700); }, 750 + r[i].length * 22); };
    fila = setTimeout(proxima, 500);
  }
  function fechar() { if (papo.hidden) return; clearTimeout(fila); papo.classList.remove('aberto', 'digitando'); document.body.classList.remove('com-papo'); falou = false; setTimeout(() => { papo.hidden = true; falas.querySelectorAll('.fala,.respostas').forEach(f => f.remove()); }, 400); }
  papo.querySelector('.fecha').addEventListener('click', fechar);
  $('papo-form').addEventListener('submit', e => { e.preventDefault(); const c = $('papo-texto'), t = c.value.trim(); if (t) balao(t, true); c.value = ''; open(zap(t ? `${abre} ${t}` : `${abre} Preciso de ajuda.`), '_blank', 'noopener'); });
  return { chamar, fechar };
}
// Newsletter: a cada página aberta, o José pergunta sobre o tema que a pessoa está lendo
if ($('papo')?.dataset.pergunta) {
  const { pergunta, opcoes, abre } = $('papo').dataset, { chamar, fechar } = chat(() => ['Oi! Aqui é o José, encanador do Cano Bom. Pode me chamar de Zé.', pergunta], opcoes.split('|'), abre);
  setTimeout(chamar, 1200);
  addEventListener('keydown', e => { if (e.key === 'Escape') fechar(); });
}

// Página inicial: tudo começa seco. Cada problema fica até a pessoa passar sobre um botão de chamado.
// A solução é um movimento só: desentope, lava, escoa e seca, uma coisa puxando a outra.
// Ao sair do botão, os problemas voltam um a um, as frases passam pela tela e o José chama no chat.
let cenario; // usado pela casa interativa
if (tela) conversa();
function conversa() {
  const SOLUCAO = [['peca', 0], ['sujeira', 450], ['ralo', 950], ['pinga', 1500]], VOLTA = ['pinga', 'peca', 'ralo'], TEM_PECA = ['banheiro', 'cozinha', 'lavanderia'];
  let tinha = {}, relogios = [], folga = 0, resolvendo = false;
  const parar = () => { relogios.forEach(clearTimeout); relogios = []; };
  const depois = (ms, f) => relogios.push(setTimeout(f, ms));
  const poe = o => agua.mudar(o);
  const LIMPO = { peca: false, sujeira: false, ralo: false, pinga: false, borbulha: false };
  const largar = () => { clearTimeout(folga); folga = 0; resolvendo = false; parar(); };
  cenario = o => { largar(); tinha = {}; poe({ cena: 'banheiro', ...LIMPO, ...o, ...(o.peca && { sujeira: true }) }); };

  function problema(tipo) {
    largar(); let antes = tinha; tinha = {}; const cena = agua.alvo.cena;
    // o ambiente tem de combinar com o problema: parede não entope, jardim não pinga
    if (tipo === 'entupido' ? cena === 'parede' : cena === 'externo') { poe({ cena: 'banheiro', ...LIMPO }); antes = {}; }
    const peca = TEM_PECA.includes(agua.alvo.cena);
    poe({ ...antes, ...(tipo === 'entupido' ? { peca, sujeira: peca, ralo: true, borbulha: true } : { pinga: true, borbulha: false }) });
  }
  function resolver() {
    clearTimeout(folga); folga = 0; if (resolvendo) return;
    parar(); resolvendo = true; poe({ borbulha: false });
    const tem = SOLUCAO.filter(([k]) => agua.alvo[k]), t0 = tem[0]?.[1] || 0;
    for (const [k, t] of tem) { tinha[k] = true; depois(t - t0, () => poe({ [k]: false })); }
  }
  function soltar(espera) {
    clearTimeout(folga); folga = setTimeout(() => { // folga para passar de um botão de chamado a outro
      folga = 0; resolvendo = false; parar(); if (!window.cena?.parado) window.cena?.preparar?.().catch(() => {}); // já vai deixando as frases prontas
      const lista = VOLTA.filter(k => tinha[k] && !agua.alvo[k]); if (!lista.length) { tinha = {}; return; }
      lista.forEach((k, i) => depois(3000 + i * 2400, () => { poe(k === 'peca' ? { peca: true, sujeira: true } : { [k]: true }); delete tinha[k]; }));
      depois(3000 + lista.length * 2400 + 600, () => { tinha = {}; gritar(); });
    }, espera);
  }

  // ---- o texto da página some, a água do cenário cobre tudo e vai se tingindo. Quando fica turva, as placas emergem uma a uma e se juntam boiando. Depois, o chat.
  const PLACAS = [['Não se', 'afogue nisso.'], ['Nós garantimos', 'a solução!'], ['Cano Bom', 'Desentupidora']], NA_PAREDE = ['Não se', 'desgaste com isso.'], TURVA = .72;
  const grito = $('grito'), corpo = document.body.classList; let cortina = [], gritando = false; const folhas = {};
  function desenhar(tipo) { // as três frases numa imagem só, uma embaixo da outra. O formato (tapete, prato, chinelo, camiseta ou parede) quem faz é a cena.
    const c = document.createElement('canvas'), x = c.getContext('2d'), L = c.width = 1536, A = 624, F = '300 100px Geist, system-ui, sans-serif'; c.height = A * 3;
    PLACAS.forEach((linhas, i) => {
      if (tipo === 'parede' && !i) linhas = NA_PAREDE;
      if (tipo === 'camiseta' && i < 2) linhas = [['Não se', 'afogue', 'nisso.'], ['Nós', 'garantimos', 'a solução!']][i];
      const azul = i === 2, y = A * i, [cabe, meio, maior] = { prato: [.55, .5, 190], chinelo: [.53, .355, 170], tapete: [.72, .5, 200], parede: [.84, .5, 226], camiseta: [.60, .5, 150] }[tipo] || [.84, .5, 226]; x.font = F; const t = Math.min(maior, 100 * L * cabe / Math.max(...linhas.map(l => x.measureText(l).width)));
      x.fillStyle = azul ? '#0a5f96' : tipo === 'parede' ? i ? '#3f6b63' : '#f1e9d6' : tipo === 'tapete' && i ? '#9fd3e6' : tipo === 'camiseta' && i ? '#b9def2' : tipo === 'chinelo' && i ? '#f4c63d' : '#f6fafc'; x.fillRect(0, y, L, A); x.strokeStyle = x.fillStyle = azul || (tipo === 'parede' && i) ? '#fdf9ee' : '#062a45'; if (tipo === 'tapete') for (const [m, e] of [[104, 20], [140, 7]]) { x.lineWidth = e; x.globalAlpha = .55; x.strokeRect(m + 30, y + m * .62, L - 2 * m - 60, A - m * 1.24); x.globalAlpha = 1; }
      x.font = F.replace('100px', t + 'px'); x.textAlign = 'center'; x.textBaseline = 'middle'; linhas.forEach((l, n) => x.fillText(l, L * meio, y + A / 2 + (n - (linhas.length - 1) / 2) * t * 1.12 + t * .04));
    }); return c;
  }
  // Celular não tem mouse para passar sobre os botões: com 40 s de página aberta, tudo acontece sozinho, uma vez. Se ainda estiver seco, o problema aparece um pouco antes.
  const SOZINHO = 40, ANTES = 8; let jaGritou = false;
  if (matchMedia('(hover: none)').matches) {
    let s = 0; const relogio = setInterval(() => {
      if (jaGritou) return clearInterval(relogio); if (document.hidden) return; s++;
      if (s >= SOZINHO - ANTES && !window.cena?.parado) window.cena?.preparar?.().catch(() => {}); // deixa as frases prontas antes da hora
      if (s < SOZINHO - ANTES || resolvendo || folga || relogios.length || !$('papo').hidden || scrollY > innerHeight * .3) return; // espera a pessoa terminar o que está fazendo e voltar ao topo
      const a = agua.alvo; if (!a.peca && !a.ralo && !a.pinga) { problema(a.cena === 'parede' ? 'goteira' : 'entupido'); s = Math.min(s, SOZINHO - ANTES); return; }
      if (s >= SOZINHO) gritar();
    }, 1000);
  }
  async function gritar() {
    if (gritando) return; gritando = jaGritou = true; await document.fonts?.load('300 100px Geist').catch(() => {});
    let cena = window.cena?.nome && !window.cena.parado ? window.cena : null; if (cena) await cena.preparar().catch(() => { cena = null; }); const largo = innerWidth > 820, em = (ms, f) => cortina.push(setTimeout(f, ms)); cortina = [];
    corpo.add('gritando'); const t = 100; if (!cena || scrollY > 8) corpo.add('sobre');
    if (cena) { const tipo = cena.tipo(); cena.placas(folhas[tipo] ||= desenhar(tipo)); } else grito.classList.add('simples');
    const parede = !!cena?.frente(), passo = parede ? 3700 : 2600, fim = 2 * passo; // na parede, a camada seguinte só solta depois de dar tempo de ler
    const placas = () => { PLACAS.forEach((l, i) => em(i * passo, () => { grito.textContent = (parede && !i ? NA_PAREDE : l).join(' '); cena?.sobe(i); })); if (largo) { em(fim + 1000, () => cena?.abreLado()); em(fim + 2400, chamar); em(fim + 9800, acabar); } else em(fim + 3800, acabar); };
    if (!cena) return placas();
    em(t, () => cena.mare(true)); // na parede não há maré: a câmera vai até a parte livre, onde o papel descasca
    const limite = performance.now() + t + 8000, espera = () => cena.turva() >= TURVA || performance.now() > limite ? placas() : em(100, espera); em(t + 1800, espera);
  }
  // na parede, antes de acabar, um jato lava tudo: some o mofo, a parede fica nova e a última mensagem se destaca
  function lavar(x, y) {
    if (!window.cena?.lavar?.(x, y)) return false;
    cortina.forEach(clearTimeout); grito.textContent = PLACAS[2].join(' '); poe({ pinga: false }); tinha = {};
    cortina = [setTimeout(() => innerWidth > 820 && chamar(), 3300), setTimeout(descer, 8200)]; return true;
  }
  const acabar = () => { lavar() || descer(); };
  function descer() {
    cortina.forEach(clearTimeout); const cena = window.cena; cena?.afunda?.(); chamar();
    cortina = [setTimeout(() => cena?.mare?.(false), 500), setTimeout(() => { corpo.add('apaga'); corpo.remove('gritando'); }, 2300), setTimeout(() => { corpo.remove('sobre', 'apaga'); grito.classList.remove('simples'); grito.textContent = ''; gritando = false; }, 3000)];
  }
  document.addEventListener('pointerdown', e => { if (corpo.contains('gritando') && !e.target.closest?.('#papo')) lavar(e.clientX, e.clientY) || descer(); });

  // ---- chat do José
  const ASSUNTO = { banheiro: 'Problema no banheiro? Deixa comigo.', box: 'Água parada no box? É o ralo. Deixa comigo.', cozinha: 'Pia da cozinha voltando? É gordura no cano. Deixa comigo.', lavanderia: 'Tanque e máquina voltando água? Deixa comigo.', externo: 'Esgoto voltando é urgente. Pare de usar água na casa toda até eu chegar.', parede: 'Parede úmida com mofo é vazamento por dentro. Eu acho o ponto e conserto.' };
  const { chamar, fechar } = chat(() => ['Oi! Aqui é o José, encanador do Cano Bom.', ASSUNTO[agua.alvo.cena], 'Estou disponível pra você agora!', 'Te mostro o problema, faço o orçamento e resolvo. Antes de eu sair, testamos juntos.', 'E emitimos nota.', 'Me conta: o que aconteceu aí?']);
  addEventListener('keydown', e => { if (e.key === 'Escape') corpo.contains('gritando') ? descer() : fechar(); });

  // qualquer botão que chama no WhatsApp resolve, menos as perguntas
  const alvoDe = e => e.target instanceof Element && e.target.closest('a[href*="wa.me"],#papo-enviar');
  const pergunta = a => a.dataset.agua && a.dataset.agua !== 'resolve';
  const entrar = a => pergunta(a) ? problema(a.dataset.agua) : resolver();
  const sair = (a, dedo) => pergunta(a) ? poe({ borbulha: false }) : soltar(dedo ? 7000 : 500);
  document.addEventListener('pointerover', e => { const a = alvoDe(e); if (a && !a.contains(e.relatedTarget)) entrar(a); });
  document.addEventListener('pointerout', e => { const a = alvoDe(e); if (a && !a.contains(e.relatedTarget)) sair(a, e.pointerType === 'touch'); });
  document.addEventListener('focusin', e => { const a = alvoDe(e); if (a?.matches(':focus-visible')) entrar(a); });
  document.addEventListener('focusout', e => { const a = alvoDe(e); if (a && !a.matches(':hover')) sair(a); });
}

if ($('lista')) document.addEventListener('DOMContentLoaded', () => { hidraulica(); casa(); });
function casa() {
// Casa
const LOCAIS = [
  { nome: 'Vaso', x: 181, y: 218, rolha: ['vasoH', .52], enche: ['vaso'], topo: { peca: true, ralo: true }, fala: 'Vaso entupido eu desentupo.',
    texto: 'Se a água sobe quando você dá descarga, tem alguma coisa presa no caminho.',
    dica: 'Não dê outra descarga e não jogue produto químico.', msg: 'Oi! Meu vaso entupiu. Consegue vir?' },
  { nome: 'Ralo do banheiro', x: 453, y: 252, rolha: ['boxH', .30], enche: ['box'], topo: { cena: 'box', ralo: true }, fala: 'Água parada no box? É o ralo.',
    texto: 'Quase sempre é cabelo e sabão acumulados. Às vezes é mais para dentro do cano, e eu descubro onde.',
    dica: 'Pare de usar o chuveiro para a água não passar para o corredor.', msg: 'Oi! O ralo do banheiro entupiu. Consegue vir?' },
  { nome: 'Pia da cozinha', x: 190, y: 344, rolha: ['piaH', .25], enche: ['pia'], topo: { cena: 'cozinha', peca: true, ralo: true }, fala: 'Pia cheia é gordura no cano.',
    texto: 'A gordura endurece lá dentro e fecha a passagem. Eu limpo o cano, não só o sifão.',
    dica: 'Feche a torneira e não jogue água fervendo: pode deformar o cano de PVC.', msg: 'Oi! A pia da cozinha entupiu. Consegue vir?' },
  { nome: 'Tanque e máquina', x: 515, y: 422, rolha: ['tanqueB', .55], enche: ['tanque', 'maquina'], topo: { cena: 'lavanderia', peca: true, ralo: true }, fala: 'A máquina devolveu a água?',
    texto: 'Quando a máquina solta tudo de uma vez e o cano não dá conta, a água volta pelo tanque ou pelo ralo.',
    dica: 'Pause a máquina antes da próxima centrifugação.', msg: 'Oi! O tanque / a máquina de lavar está voltando água. Consegue vir?' },
  { nome: 'Vazamento', x: 345, y: 350, vaza: true, topo: { cena: 'parede', pinga: true }, fala: 'Tá vazando? Primeiro, o registro.',
    texto: 'Mancha na parede, pingo no teto, conta que subiu do nada. Eu acho o ponto e conserto.',
    dica: 'Feche o registro geral. Se tiver água perto de tomada, desligue o disjuntor só se der para chegar nele sem pisar no molhado.', msg: 'Oi! Estou com um vazamento aqui. Consegue vir?' },
  { nome: 'Esgoto', x: 615, y: 418, rolha: ['rua', .16], enche: ['caixa', 'tanque', 'maquina', 'pia', 'box', 'vaso', 'lavatorio'], topo: { cena: 'externo', ralo: true }, fala: 'Voltou por todo lado? É na saída.',
    texto: 'Quando mais de um ralo volta ao mesmo tempo, o entupimento costuma estar na caixa ou no cano principal.',
    dica: 'Pare de usar água na casa toda e mantenha crianças e animais longe.', msg: 'Oi! O esgoto está voltando aqui. Consegue vir?' },
  { nome: 'Outro problema', topo: { pinga: true }, fala: 'Não achou o seu? Me conta.',
    texto: 'Torneira, chuveiro, caixa d’água, cano quebrado. Atendo qualquer tipo de chamado.',
    dica: 'Manda uma foto ou um áudio. Já me ajuda a entender.', msg: 'Oi! Tenho um problema de encanamento aqui. Vou te mandar uma foto.' },
];
const NS = 'http://www.w3.org/2000/svg';
LOCAIS.forEach((l, i) => {
  const b = Object.assign(document.createElement('button'), { type: 'button', textContent: l.nome });
  b.onclick = () => { escolher(i); cenario(l.topo); }; $('lista').append(b); l.botao = b;
  if (l.x == null) return;
  const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'ponto');
  for (const [c, r] of [['aro', 14], ['bola', 5.5], ['alvo', 34]]) {
    const o = document.createElementNS(NS, 'circle');
    o.setAttribute('class', c); o.setAttribute('cx', l.x); o.setAttribute('cy', l.y); o.setAttribute('r', r); g.append(o);
  }
  g.onclick = b.onclick; $('pontos').append(g); l.ponto = g;
});
let demora = 0;
function escolher(i) {
  const l = LOCAIS[i];
  LOCAIS.forEach((o, n) => { o.botao.setAttribute('aria-pressed', n === i); o.ponto?.classList.toggle('ativo', n === i); });
  trocar(l);
  $('painel').innerHTML = `<div><h3 class="mal">${l.fala}</h3><p>${l.texto}</p><p class="dica"><strong>Até eu chegar</strong>${l.dica}</p>
    <a class="pilula" href="${zap(l.msg)}" target="_blank" rel="noopener noreferrer"><svg class="zap" aria-hidden="true"><use href="#i-zap"/></svg>Me chama</a></div>`;
  // passar no botão mostra o cano correndo limpo
  const b = $('painel').querySelector('.pilula'), limpo = v => () => resolver(v);
  b.onpointerenter = b.onfocus = () => { clearTimeout(demora); resolver(true); }; b.onpointerleave = b.onblur = () => { clearTimeout(demora); demora = setTimeout(limpo(false), 2600); }; clearTimeout(demora); limpo(false)();
}
$('painel').innerHTML = '<div><h3>Escolha onde é o problema.</h3><p>A casa mostra o que acontece dentro do cano e eu digo o que fazer.</p></div>';
trocar({});
}

// Hidráulica da casa: uma rede de canos com uma saída só, a caixa de esgoto. 57 unidades = 1 metro.
// Entupiu: a sujeira sobe a partir da rolha, enche os trechos deitados e depois sobe por igual em todos os ramais (vasos comunicantes).
// Resolveu ou mudou de lugar: o que ficou desce de verdade, trecho por trecho, até a caixa e a rua.
var trocar, resolver;
function hidraulica() {
  const BACIAS = { // esquerda, direita, fundo, borda; trecho que a esvazia; de onde derrama e onde cai
    vaso: { x: [158, 203], y: [263, 237], cano: 'vasoV', cai: [[152, 236, 280], [206, 236, 280]], poca: [182, 281, 62] },
    box: { x: [396, 510], y: [280, 266.5], cano: 'boxV', cai: [[393, 268, 280]], poca: [398, 281, 42] },
    pia: { x: [159, 221], y: [383, 358], cano: 'piaV', cai: [[268, 360, 440], [109, 360, 440]], poca: [200, 441, 95] },
    tanque: { x: [492, 540], y: [400, 372], cano: 'tanqueV', cai: [[489, 372, 440], [543, 372, 440]], poca: [505, 441, 52] },
    maquina: { x: [414, 456], y: [424, 392], cano: 'maqV', cai: [[418, 426, 440], [452, 426, 440]], poca: [435, 441, 46] },
    lavatorio: { x: [240, 284], y: [235, 231], cano: 'lavV', cai: [[238, 234, 280], [286, 234, 280]], poca: [262, 281, 44] },
    caixa: { x: [594, 636], y: [498, 446], cai: [], poca: [640, 440, 60] },
  };
  // cada trecho corre do começo para o fim; o último campo é o trecho seguinte
  const CANOS = Object.entries({
    vasoV: [180, 262, 180, 296, 'vasoH'], vasoH: [180, 296, 262, 296, 'cimaE'], lavV: [262, 235, 262, 296, 'cimaE'], cimaE: [262, 296, 330, 296, 'prumada'],
    boxV: [453, 280, 453, 296, 'boxH'], boxH: [453, 296, 330, 296, 'prumada'], prumada: [330, 296, 330, 484, 'chaoA'],
    piaV: [190, 383, 190, 484, 'piaH'], piaH: [190, 484, 330, 484, 'chaoA'], chaoA: [330, 484, 515, 484, 'chaoB'],
    maqV: [435, 424, 435, 462, 'maqH'], maqH: [435, 462, 515, 462, 'tanqueB'], tanqueV: [515, 400, 515, 462, 'tanqueB'], tanqueB: [515, 462, 515, 484, 'chaoB'],
    chaoB: [515, 484, 595, 484, 'caixa'], rua: [635, 484, 740, 484, null],
  }).map(([nome, [x0, y0, x1, y1, vai]]) => { const L = Math.hypot(x1 - x0, y1 - y0), n = Math.round(L / 4); return { nome, x0, y0, x1, y1, vai, L, n, dx: (x1 - x0) / n, dy: (y1 - y0) / n, deitado: y0 === y1, c: new Uint8Array(n), cheio: 0, aberto: false }; });
  const CANO = Object.fromEntries(CANOS.map(o => [o.nome, o])), VEM = n => CANOS.filter(o => o.vai === n), VAZIO = 0, LIMPA_ = 1, BRILHO = 2, LAMA = 3, GRUMO = 4;
  const ORDEM = []; { const v = n => { for (const o of VEM(n)) { ORDEM.push(o); v(o.nome); } }; ORDEM.push(CANO.rua); v('caixa'); } // da saída para as peças
  const NS = 'http://www.w3.org/2000/svg', el = (t, pai, at) => { const o = document.createElementNS(NS, t); for (const k in at) o.setAttribute(k, at[k]); pai.append(o); return o; };
  for (const [n, b] of Object.entries(BACIAS)) { b.nome = n; b.el = document.querySelector(`[data-b=${n}]`); b.nivel = b.derrama = b.onda = 0; b.limpa = false; b.conta = 0; b.p = el('ellipse', $('pocas'), { cx: b.poca[0], cy: b.poca[1], rx: 0, ry: 0, fill: 'url(#g-suja)' }); }
  const lista = Object.values(BACIAS), caixa = BACIAS.caixa, chuvaP = el('ellipse', $('pocas'), { cx: 392, cy: 441, rx: 0, ry: 0, fill: 'url(#g-suja)' });
  const gotas = Array.from({ length: 110 }, () => ({ el: el('ellipse', $('gotas'), { rx: 0, ry: 0 }), vivo: false }));
  const G = 560, rnd = (a, b) => a + Math.random() * (b - a), traco = { [LAMA]: $('sujo'), [LIMPA_]: $('limpo'), [BRILHO]: $('brilho'), [GRUMO]: $('grumos') }, rolha = $('rolha'), LIMPA = '#8fdcff', SUJA = '#8a5626', DEITADO = 105, EM_PE = 34, PASSO = 1 / 42, RAPIDO = 1 / 72;
  let gi = 0, l = null, ok = false, tampa = null, tampaI = 0, nivelY = 0, solta = 0, pos = [0, 0], relogio = 0, vez = 0, t = 0, jato = 0, mancha = 0, poca = 0, giro = 0, vg = 0, emite = 0;
  const gota = (x, y, vx, vy, r, cor, chao, cb) => { const g = gotas[gi = (gi + 1) % gotas.length]; Object.assign(g, { vivo: true, x, y, vx, vy, r, chao, cb }); g.el.setAttribute('fill', cor); };
  const lama = i => i % 6 ? LAMA : GRUMO;

  function entupir() { // a rolha se forma e a sujeira começa a subir dela
    for (const o of CANOS) { o.cheio = 0; o.aberto = false; } for (const b of lista) b.sobe = false;
    if (!l.rolha) { tampa = null; return; }
    tampa = CANO[l.rolha[0]]; tampaI = Math.max(1, Math.round(tampa.n * l.rolha[1])); pos = [tampa.x0 + tampa.dx * (tampaI + .5), tampa.y0 + tampa.dy * (tampaI + .5)];
    if (tampa.nome === 'rua') { nivelY = caixa.y[0] - (caixa.y[0] - caixa.y[1]) * caixa.nivel; caixa.sobe = true; } else { nivelY = pos[1]; tampa.aberto = true; }
  }
  trocar = n => { l = n; ok = false; entupir(); if (parado) assentar(); };
  resolver = x => { if (x === ok) return; ok = x; if (x) { tampa = null; for (const b of lista) b.sobe = false; for (const o of CANOS) o.aberto = false; } else entupir(); if (parado) assentar(); };

  function subir(dt) {
    // deitados enchem primeiro, todos ao mesmo tempo; só com eles cheios o nível sobe
    let espera = false, enchendo = 0;
    if (tampa.nome === 'rua') { for (let i = 0; i < tampaI && nivelY <= 486; i++) tampa.c[i] ||= lama(i); if (nivelY <= 486) for (const o of VEM('caixa')) o.aberto = true; }
    for (const o of CANOS) if (o.aberto) {
      const alvo = o === tampa ? tampaI * 4 : o.L; if (o.cheio < alvo) {
        if (o.deitado) { espera = true; o.cheio = Math.min(alvo, o.cheio + dt * DEITADO); } else o.cheio = Math.max(o.cheio, Math.min(alvo, (o === tampa ? pos[1] : o.y1) - nivelY)); }
      const fim = o === tampa ? tampaI : o.n; for (let i = 0, q = Math.floor(o.cheio / 4); i < q; i++) { const c = fim - 1 - i; if (c >= 0 && o.c[c] < LAMA) o.c[c] = lama(c); }
      if (o.cheio >= alvo - .5) { for (const p of VEM(o.nome)) p.aberto = true; for (const b of lista) if (b.cano === o.nome) b.sobe = true; }
    }
    for (const b of lista) if (b.sobe) { const [f, a] = b.y, v = Math.max(0, Math.min(1, (f - nivelY) / (f - a))); if (v > b.nivel) { b.nivel = v; b.onda = Math.max(b.onda, .8); b.limpa = false; } if (v > 0 && v < 1) enchendo++; if (v >= 1) b.derrama = Math.min(1, b.derrama + dt * .16 * (1.3 - b.derrama)); }
    if (!espera) nivelY = Math.max(215, nivelY - dt * EM_PE / (1 + 1.1 * enchendo));
  }
  function descer() { // um passo da correnteza: cada pedaço anda se o da frente estiver livre
    vez++;
    for (const o of ORDEM) {
      const fim = o.n - 1, v = o.c[fim]; if (v) {
        if (o.vai === null) o.c[fim] = VAZIO; // saiu para a rua
        else if (o.vai === 'caixa') { if (!caixa.sobe) { if (v >= LAMA) { caixa.chega = 10; caixa.limpa = false; } else if (caixa.nivel < .04 || !caixa.chega) { caixa.chegaL = 10; } o.c[fim] = VAZIO; } }
        else { const p = CANO[o.vai], irmaos = VEM(o.vai); if (!p.c[0] && irmaos.every(i => i === o || !i.c[i.n - 1] || (i.passou || 0) >= (o.passou || 0))) { p.c[0] = v; o.c[fim] = VAZIO; o.passou = vez; } }
      }
      for (let i = fim - 1; i >= 0; i--) if (o.c[i] && !o.c[i + 1] && !(o === tampa && i + 1 === tampaI)) { o.c[i + 1] = o.c[i]; o.c[i] = VAZIO; }
    }
    if (!CANO.rua.c[0] && !caixa.sobe && caixa.nivel > .20) { CANO.rua.c[0] = caixa.limpa ? (vez % 9 ? LIMPA_ : BRILHO) : lama(vez); }
    // cada peça solta o que tem; resolvida, manda água limpa atrás
    const livre = lista.every(b => b === caixa || b.nivel <= .01); // a limpa só vem depois que toda a suja desceu
    for (const b of lista) if (b.cano) { const c = CANO[b.cano].c; b.solta = false; if (c[0]) continue; if (b.nivel > .01 && !b.sobe) { c[0] = lama(b.conta++); b.solta = true; } else if (ok && livre && l.enche?.includes(b.nome)) c[0] = b.conta++ % 9 ? LIMPA_ : BRILHO; }
  }
  function passo(dt) {
    t += dt; const usa = l.enche || [], entope = !!tampa; solta += ((entope ? 1 : 0) - solta) * (1 - Math.exp(-dt * (entope ? 6 : 9)));
    if (entope) subir(dt); const p = ok ? RAPIDO : PASSO; for (relogio += dt; relogio > p; relogio -= p) descer();
    for (const b of lista) {
      if (b === caixa) { if (!b.sobe) { b.chega = Math.max(0, (b.chega || 0) - dt * 42); b.chegaL = Math.max(0, (b.chegaL || 0) - dt * 42); if (!b.chega && b.chegaL && b.nivel < .30) b.limpa = true; const alvo = b.chega ? .42 : b.chegaL ? .27 : 0; b.nivel += Math.max(-dt * .30, Math.min(dt * .9, alvo - b.nivel)); if (b.nivel < .002) b.limpa = false; if (b.chega || b.chegaL) b.onda = Math.max(b.onda, .7); } }
      else if (!b.sobe && b.nivel > 0 && b.solta) { b.nivel = Math.max(0, b.nivel - dt * 1.5 * Math.sqrt(b.nivel + .004)); b.onda = 1.6; } // Torricelli: rápido cheio, lento no fim
      if (!b.sobe || b.nivel < 1) b.derrama = Math.max(0, b.derrama - dt * .30); b.onda *= Math.exp(-dt * 1.1);
      if (b.sobe && b.nivel >= 1) { b.onda = Math.max(b.onda, .8); for (const [x, y, chao] of b.cai) if (Math.random() < dt * 10) gota(x + rnd(-1, 1), y, rnd(-6, 6), rnd(0, 12), rnd(1.1, 2.2), SUJA, chao); }
    }
    // chuveiro aberto e máquina girando enquanto são o assunto
    if (usa[0] === 'box') { emite += dt * 46; while (emite > 1) { emite--; const p = BACIAS.box; gota(rnd(452, 472), 173, rnd(-14, 14), rnd(70, 110), rnd(.7, 1.2), LIMPA, 280 - 13 * p.nivel, () => { p.onda = Math.min(1.2, p.onda + .12); }); } }
    vg += ((usa[0] === 'tanque' ? (ok ? 420 : 120 * (1 - BACIAS.maquina.nivel * .7)) : 0) - vg) * (1 - Math.exp(-dt * 1.2)); giro += vg * dt;
    // cano de água furado: jato com pressão, mancha que cresce rápido e seca devagar
    const furo = l.vaza && !ok; jato += ((furo ? 1 : 0) - jato) * (1 - Math.exp(-dt * (furo ? 2 : 3.2)));
    mancha += ((furo ? 1 : 0) - mancha) * (1 - Math.exp(-dt * (furo ? .45 : l.vaza ? .28 : 2))); poca += ((furo ? 1 : 0) - poca) * (1 - Math.exp(-dt * (furo ? .22 : l.vaza ? .4 : 2)));
    if (jato > .05 && Math.random() < dt * 60 * jato) gota(354, 350 + rnd(-1, 1), rnd(60, 95) * jato, rnd(-60, -15) * jato, rnd(1, 1.9), LIMPA, 440);
    for (const g of gotas) if (g.vivo) {
      g.vy += G * dt; g.x += g.vx * dt; g.y += g.vy * dt;
      if (g.y >= g.chao) { g.vivo = false; g.cb?.(); if (g.r > .9 && Math.random() < .5) { const cor = g.el.getAttribute('fill'); for (const s of [-1, 1]) gota(g.x, g.chao - 1, s * rnd(12, 40), -rnd(35, 80), g.r * .5, cor, g.chao); } }
    }
  }
  function pintar() {
    const d = { [LAMA]: '', [LIMPA_]: '', [GRUMO]: '', [BRILHO]: '' }, ate = (o, i) => `${(o.x0 + o.dx * i).toFixed(1)} ${(o.y0 + o.dy * i).toFixed(1)}`;
    for (const o of CANOS) for (let i = 0; i < o.n;) { const v = o.c[i], cor = v >= LAMA ? LAMA : v ? LIMPA_ : 0; let j = i; for (; j < o.n; j++) { const q = o.c[j]; if ((q >= LAMA ? LAMA : q ? LIMPA_ : 0) !== cor) break; if (q === GRUMO || q === BRILHO) d[q] += `M${ate(o, j)}L${ate(o, j + 1)}`; } if (cor) d[cor] += `M${ate(o, i)}L${ate(o, j)}`; i = j; }
    for (const k in d) traco[k].setAttribute('d', d[k]);
    for (const o of lista) {
      const [x0, x1] = o.x, y = o.y[0] + (o.y[1] - o.y[0]) * o.nivel;
      if (o.nivel < .01) o.el.setAttribute('d', '');
      else { let q = `M${x0} ${o.y[0] + 4}`; for (let x = x0; x <= x1; x += 3) q += `L${x} ${(y + o.onda * (Math.sin(x * .32 - t * 7) + .6 * Math.sin(x * .55 + t * 9.5)) * .7).toFixed(2)}`; o.el.setAttribute('d', q + `L${x1} ${o.y[0] + 4}Z`); o.el.setAttribute('fill', o.limpa ? 'url(#g-limpa)' : 'url(#g-suja)'); }
      const k = Math.sqrt(o.derrama); o.p.setAttribute('rx', (o.poca[2] * k).toFixed(1)); o.p.setAttribute('ry', (3.4 * Math.min(1, k * 1.6)).toFixed(2));
    }
    rolha.style.display = solta > .02 ? '' : 'none'; rolha.setAttribute('transform', `translate(${pos[0]} ${pos[1]}) scale(${solta.toFixed(3)})`);
    $('mancha').setAttribute('rx', (46 * mancha).toFixed(1)); $('mancha').setAttribute('ry', (58 * mancha).toFixed(1));
    const k = Math.sqrt(poca); chuvaP.setAttribute('rx', (38 * k).toFixed(1)); chuvaP.setAttribute('ry', (3.2 * k).toFixed(2));
    $('tambor').setAttribute('transform', `rotate(${(giro % 360).toFixed(1)} 435 404)`);
    for (const g of gotas) { if (g.vivo) { const e = Math.min(1.9, 1 + Math.abs(g.vy) / 260); g.el.setAttribute('cx', g.x.toFixed(1)); g.el.setAttribute('cy', g.y.toFixed(1)); g.el.setAttribute('rx', (g.r / Math.sqrt(e)).toFixed(2)); g.el.setAttribute('ry', (g.r * e).toFixed(2)); } else if (g.el.getAttribute('rx') !== '0') { g.el.setAttribute('rx', 0); g.el.setAttribute('ry', 0); } }
  }
  const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function assentar() { for (let i = 0; i < 1800; i++) passo(1 / 60); for (const g of gotas) g.vivo = false; pintar(); }
  let vis = false, ult = 0, roda = false;
  const quadro = ms => { if (!vis || document.hidden) { roda = false; return; } let d = Math.min(.05, (ms - ult) / 1000); ult = ms; for (; d > 0; d -= 1 / 60) passo(Math.min(d, 1 / 60)); pintar(); requestAnimationFrame(quadro); };
  const ligar = () => { if (roda || !vis || parado) return; roda = true; ult = performance.now(); requestAnimationFrame(quadro); };
  new IntersectionObserver(([x]) => { vis = x.isIntersecting; ligar(); }, { threshold: .15 }).observe(document.querySelector('.casa'));
  document.addEventListener('visibilitychange', ligar);
  window.rede = { canos: CANO, bacias: BACIAS, passar: s => { for (let i = 0; i < s * 60; i++) passo(1 / 60); pintar(); } };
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
