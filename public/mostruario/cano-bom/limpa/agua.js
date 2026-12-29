// Piso com ralo coberto de água.
// window.agua.mudar({ suja, cheia, pinga, borbulha }): cada campo é true ou false. Quem decide é a conversa, em script.js.
(() => {
  const cv = document.getElementById('agua');
  const api = (window.agua = { alvo: { suja: true, cheia: true, pinga: false, borbulha: false }, mudar(a) { Object.assign(api.alvo, a); } });
  const gl = cv.getContext('webgl2', { antialias: false });
  if (!gl) return; // sem WebGL2 fica o fundo escuro do CSS
  const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const VS = `#version 300 es
  in vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }`;
  const FS = `#version 300 es
  precision highp float;
  uniform vec2 R, G, C, P; uniform float T, D, M, N, K; /* N nível da água, K goteira caindo em P */ uniform sampler2D H; out vec4 o;
  float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
  mat2 rot(float a){ float c=cos(a), s=sin(a); return mat2(c,-s,s,c); }
  float alt(vec2 p){
    vec2 uv = p*vec2(R.y/R.x,1.)+.5, d = p-C; float r = length(d);
    float h = texture(H,uv).r*mix(.012,.02,N);
    vec2 q = C + rot(D*3.*exp(-r*4.))*d;
    h += .0026*N*(1.+M*1.5)*(sin(q.x*9.+T*.7+sin(q.y*6.-T*.4)*1.6)+sin(q.y*11.-T*.6+sin(q.x*7.+T*.5)*1.4));
    h -= D*.075/(1.+r*r/.012);
    h += D*.0022*sin(atan(d.y,d.x)*3.+r*46.+T*5.)*exp(-r*4.5)*smoothstep(.02,.12,r);
    return h;
  }
  float ruido(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y); }
  float fbm(vec2 p){ return ruido(p)*.55+ruido(p*2.1+7.)*.3+ruido(p*4.3+3.)*.15; }
  float caustica(vec2 p){
    vec2 q=p*7., i=q; float c=0.;
    for(int n=1;n<5;n++){ float t=T*.35*(1.-.5/float(n));
      i=q+vec2(cos(t-i.x)+sin(t+i.y),sin(t-i.y)+cos(t+i.x));
      c+=1./length(vec2(q.x/(sin(i.x+t)+1e-3),q.y/(cos(i.y+t)+1e-3))+1e-3); }
    return clamp(pow(c*.25,1.4),0.,1.);
  }
  void main(){
    vec2 p=(gl_FragCoord.xy-.5*R)/R.y; float e=1./G.y;
    float h=alt(p), hx=alt(p+vec2(e,0)), hy=alt(p+vec2(0,e)), lx=alt(p-vec2(e,0)), ly=alt(p-vec2(0,e));
    vec2 g=vec2(hx-lx,hy-ly)/(2.*e); float lap=(hx+hy+lx+ly-4.*h)/(e*e);
    // a água recua para o ralo quando o nível baixa; a goteira mantém uma poça
    float nz=fbm(p*5.), w=smoothstep(0.,.10,N*2.3-length(p-C)*1.15-nz*.35);
    float poca=K*smoothstep(.15,.11,length(p-P)+nz*.05), molhado=max(w,poca);
    g*=molhado; lap*=molhado;
    vec2 s=p-g*.075; // refração
    float tam=.125; vec2 q=(s-C)/tam+.5, id=floor(q), f=abs(fract(q)-.5);
    float rejunte=smoothstep(.465,.488,max(f.x,f.y));
    vec3 col=mix(vec3(.020,.115,.200),vec3(.035,.175,.290),hash(id));
    col+=.018*(1.-smoothstep(.40,.465,max(f.x,f.y)))*(fract(q.y));
    col=mix(col,vec3(.004,.035,.070),rejunte);
    // ralo
    vec2 d=s-C; float r=length(d), a=atan(d.y,d.x), px=1.5/R.y;
    float disco=1.-smoothstep(.098,.098+px,r);
    vec3 aco=vec3(.20,.225,.235)*(.62+.38*sin(a*2.+.8))+.03*sin(r*900.);
    float aro=smoothstep(.080,.080+px,r)-smoothstep(.084,.084+px,r);
    aco*=1.-.7*aro;
    float seg=6.2832/12., af=(fract(a/seg)-.5)*seg*r;
    float furo=(1.-smoothstep(.0058,.0058+px,abs(af)))*smoothstep(.032,.032+px,r)*(1.-smoothstep(.071,.071+px,r));
    furo=max(furo,1.-smoothstep(.013,.013+px,r));
    aco=mix(aco,vec3(.0),furo);
    col*=1.-.65*(1.-smoothstep(.09,.15,r))*(1.-disco);
    col=mix(col,aco,disco);
    // luz
    col*=mix(1.3,1.,molhado);
    col*=1.+clamp(-lap*.05,-.55,1.6);
    col+=vec3(.10,.38,.58)*caustica(s)*(.55+.45*disco)*max(w,poca*.5);
    // água turva: nasce no ralo e volta para ele
    vec2 dc=p-C, tq=rot(D*4.*exp(-length(dc)*3.))*dc;
    float nv=fbm(tq*3.2+vec2(T*.10,-T*.07)+fbm(tq*2.+T*.06));
    float mk=smoothstep(0.,.45,M*2.6-length(dc)-nv*.7)*min(M*1.6,1.)*w;
    col=mix(col,vec3(.235,.120,.045)*(.45+1.15*nv)*(1.+clamp(-lap*.03,-.3,.7)),mk*.93);
    vec3 n=normalize(vec3(-g*1.7,1.));
    vec3 rf=reflect(vec3(0,0,-1),n);
    float faixa=smoothstep(.10,.0,abs(dot(rf.xy,vec2(.6,.8))-.34));
    float faixa2=smoothstep(.05,.0,abs(dot(rf.xy,vec2(-.8,.6))-.42));
    float bri=pow(max(dot(n,normalize(vec3(.25,.35,1.))),0.),420.);
    col+=mix(vec3(.58,.84,1.),vec3(.85,.66,.45),mk)*(faixa*.34+faixa2*.24+bri*.42)*molhado;
    col+=mix(vec3(.45,.75,.95),vec3(.6,.4,.22),M)*(w*(1.-w)+poca*(1.-poca)*(1.-w))*.45; // borda da água
    col*=1.12-.5*dot(p,p)*.6;
    col=col/(1.+col*.35);
    o=vec4(pow(col,vec3(.86)),1.);
  }`;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x);
    if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); return x; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'a');
  gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = Object.fromEntries(['R', 'G', 'C', 'P', 'T', 'D', 'M', 'N', 'K'].map(k => [k, gl.getUniformLocation(pr, k)]));
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);

  // simulação de ondas em grade
  let W, H, a, b, centro = [0, 0], larg = 0, altu = 0;
  function medir() {
    const w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h || (w === larg && h === altu)) return;
    larg = w; altu = h;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    cv.width = w * dpr; cv.height = h * dpr;
    gl.viewport(0, 0, cv.width, cv.height);
    const k = Math.sqrt(36000 / (w * h));
    W = Math.max(8, Math.round(w * k)); H = Math.max(8, Math.round(h * k));
    a = new Float32Array(W * H); b = new Float32Array(W * H);
    centro = w > 820 ? [w / h * 0.27, -0.02] : [w / h * 0.12, 0.27];
  }
  function gota(x, y, forca, raio) { // x,y em 0..1, y para cima
    const cx = x * W, cy = y * H;
    for (let j = Math.max(1, cy - raio * 2 | 0); j < Math.min(H - 1, cy + raio * 2); j++)
      for (let i = Math.max(1, cx - raio * 2 | 0); i < Math.min(W - 1, cx + raio * 2); i++) {
        const d = ((i - cx) ** 2 + (j - cy) ** 2) / (raio * raio);
        a[j * W + i] -= forca * Math.exp(-d);
      }
  }
  function passo() {
    for (let j = 1; j < H - 1; j++) for (let i = 1, k = j * W + 1; i < W - 1; i++, k++)
      b[k] = ((a[k - 1] + a[k + 1] + a[k - W] + a[k + W]) * .5 - b[k]) * .982;
    [a, b] = [b, a];
  }
  const PINGO = [-.17, .13]; // onde a goteira cai, em relação ao ralo
  const noCentro = (dx, dy) => [(centro[0] + dx) * altu / larg + .5, centro[1] + dy + .5];

  let turva = 1, nivel = 1, goteira = 0, ralo = 0, t = 0, ult = 0, acc = 0, prox = 0, bolha = 0, visivel = true, rodando = false;
  function desenhar() {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, W, H, 0, gl.RED, gl.FLOAT, a);
    gl.uniform2f(U.R, cv.width, cv.height); gl.uniform2f(U.G, W, H); gl.uniform2f(U.C, ...centro);
    gl.uniform1f(U.T, t); gl.uniform1f(U.D, ralo); gl.uniform1f(U.M, turva); gl.uniform1f(U.N, nivel); gl.uniform1f(U.K, goteira);
    gl.uniform2f(U.P, centro[0] + PINGO[0], centro[1] + PINGO[1]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function quadro(ms) {
    if (!visivel || document.hidden) { rodando = false; return; }
    const dt = Math.min((ms - ult) / 1000, .05); ult = ms; t += dt; acc += dt;
    const { suja, cheia, pinga, borbulha } = api.alvo, ir = (v, a, k) => v + (a - v) * (1 - Math.exp(-dt * k));
    nivel = cheia ? Math.min(1, nivel + dt * .8) : Math.max(0, nivel - dt * .42);
    // ao esvaziar, a água desce suja e só então o piso aparece limpo
    turva = ir(turva, suja || (!cheia && nivel > .12 && turva > .3) ? 1 : 0, suja ? 2.2 : 1.3);
    goteira = ir(goteira, pinga ? 1 : 0, 2);
    ralo = ir(ralo, !suja && (cheia ? turva > .1 : nivel > .1) ? 1 : 0, 2.4);
    if (pinga && t > prox) { gota(...noCentro(...PINGO), 1.5, 2.6); prox = t + .85; }
    if (suja && !borbulha && !pinga && t > bolha) { gota(...noCentro(0, 0), -.9, 3); bolha = t + 2.2; } // ralo entupido devolvendo
    if (borbulha && bolha - t > .5) bolha = t;
    if (borbulha && t > bolha) { gota(...noCentro((Math.random() - .5) * .16, (Math.random() - .5) * .16), -.7, 2); bolha = t + .16 + Math.random() * .25; }
    while (acc > 1 / 60) { passo(); acc -= 1 / 60; }
    desenhar(); requestAnimationFrame(quadro);
  }
  function ligar() { if (rodando || parado || !visivel) return; rodando = true; ult = performance.now(); requestAnimationFrame(quadro); }
  api.mudar = a => {
    if (a.pinga && !api.alvo.pinga) prox = t + .1;
    Object.assign(api.alvo, a);
    if (parado) { // movimento reduzido: vai direto ao resultado
      const o = api.alvo; turva = +o.suja; nivel = +o.cheia; goteira = +o.pinga; desenhar();
    }
  };

  medir(); desenhar();
  new ResizeObserver(() => { medir(); desenhar(); }).observe(cv);
  if (parado) return;
  const hero = cv.parentElement; let lx = 0, ly = 0;
  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height]; };
  hero.addEventListener('pointermove', e => {
    const v = Math.hypot(e.clientX - lx, e.clientY - ly); lx = e.clientX; ly = e.clientY;
    if (v > 2) gota(...pos(e), Math.min(v * .012, .35), 2.2);
  });
  hero.addEventListener('pointerdown', e => gota(...pos(e), 2, 3));
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; ligar(); }).observe(cv);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) ligar(); });
  ligar();
})();
