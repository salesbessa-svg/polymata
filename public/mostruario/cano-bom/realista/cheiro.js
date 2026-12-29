// Página Mau cheiro: gás do esgoto saindo de um ralo seco. Nada de água: o gás sobe, se espalha e foge do mouse.
// window.agua.mudar({ suja }): true solta o gás; false veda o ralo e limpa o ar. Quem decide é script.js.
(() => {
  const cv = document.getElementById('agua'), api = (window.agua = { alvo: { suja: true }, mudar(a) { Object.assign(api.alvo, a); api.aoMudar?.(); } });
  const parado = matchMedia('(prefers-reduced-motion: reduce)').matches, RALO = [.57812, .3125];
  const VS = `#version 300 es
in vec2 a; out vec2 v; void main(){ v=vec2(a.x*.5+.5,.5-a.y*.5); gl_Position=vec4(a,0.,1.); }`;
  const COMUM = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform vec4 uRec; uniform vec2 uRalo; uniform float uT, uS;
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
vec2 gr(vec2 i){ float a=6.2832*h21(i); return vec2(cos(a),sin(a)); }
/* ruído de gradiente, sem quadriculado; 0 a 1 */
float rd(vec2 p){ vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.); return .5+.7*mix(mix(dot(gr(i),f),dot(gr(i+vec2(1,0)),f-vec2(1,0)),u.x),mix(dot(gr(i+vec2(0,1)),f-vec2(0,1)),dot(gr(i+1.),f-1.),u.x),u.y); }
float fumo(vec2 p){ float s=0.,a=.5; for(int i=0;i<4;i++){ s+=a*rd(p); p=mat2(1.6,1.2,-1.2,1.6)*p+3.7; a*=.5; } return s/.9375; }
`;
  // o gás é carregado por redemoinhos, pelo empurrão do ralo e pela mão
  const GAS = COMUM + `uniform sampler2D D; uniform vec4 uMao; uniform float uDt;
float pot(vec2 p){ return rd(p*13.+vec2(uT*.08,uT*.22))*.0046+rd(mat2(.8,.6,-.6,.8)*p*31.+vec2(-uT*.2,uT*.4))*.0024+rd(mat2(.6,-.8,.8,.6)*p*72.+vec2(uT*.3,uT*.7))*.0008; }
void main(){ vec2 p=uRec.xy+v*uRec.zw,d=p-uRalo; float r=length(d),e=.002;
  vec2 vel=vec2(pot(p+vec2(0,e))-pot(p-vec2(0,e)),pot(p-vec2(e,0))-pot(p+vec2(e,0)))/(2.*e);
  vel=vel*mix(.4,1.,uS)+uS*(d/(r+.012)*.034*exp(-r*6.)+vec2(-.010,-.014))-(1.-uS)*d/(r+.02)*.16;
  vec2 m=p-uMao.xy; vel+=uMao.zw*exp(-dot(m,m)/.0011);
  float g=texture(D,(p-vel*uDt-uRec.xy)/uRec.zw).r*exp(-uDt*mix(1.7,.20,uS));
  vec2 q=abs(d); float grade=smoothstep(.019,.013,max(q.x,q.y)),sopro=.35+.65*smoothstep(.3,.75,rd(d*70.+vec2(0,uT*1.4)));
  o=vec4(min(g+uDt*1.5*uS*grade*sopro,1.4),0.,0.,1.); }`;
  const TELA = COMUM + `uniform sampler2D D,F; uniform vec4 uMosca[5];
float gas(vec2 u){ return texture(D,u).r; }
vec3 foto(vec2 p){ return texture(F,vec2(p.x,p.y/.75)).rgb; }
void main(){ vec2 p=uRec.xy+v*uRec.zw,e=vec2(.006,.006*uRec.z/uRec.w); float g=gas(v);
  vec2 n=vec2(gas(v+vec2(e.x,0))-gas(v-vec2(e.x,0)),gas(v+vec2(0,e.y))-gas(v-vec2(0,e.y)));
  vec3 c=foto(p+n*.0025); vec2 d=p-uRalo; float r=length(d);
  c*=1.-.22*smoothstep(0.,.8,gas(v+vec2(-.010,-.018)));                     // sombra do gás no piso
  c=mix(c,vec3(dot(c,vec3(.3,.6,.1)))*vec3(.92,.90,.62),.42*uS);            // ar doente
  for(int i=0;i<5;i++){ vec4 m=uMosca[i]; if(m.w<=0.) continue; float s=sin(m.z),k=cos(m.z);
    vec2 so=(p-m.xy-vec2(.004,.006))/.0023; c*=1.-.35*m.w*smoothstep(1.4,.2,length(so));
    vec2 q=mat2(k,-s,s,k)*(p-m.xy)/.0023; float asa=min(length((q-vec2(-.35,.62))/vec2(.85,.42)),length((q-vec2(-.35,-.62))/vec2(.85,.42)));
    c=mix(c,vec3(.72,.76,.74),.42*m.w*smoothstep(1.,.75,asa)); c=mix(c,vec3(.025,.022,.018),m.w*smoothstep(1.,.75,length(q/vec2(1.,.46)))); }
  vec2 w=p*22.+vec2(uT*.10,uT*.17); w+=1.6*vec2(fumo(w*.7+uT*.06),fumo(w*.7+9.-uT*.05)); float fio=smoothstep(.30,.72,fumo(w)), a=1.-exp(-g*(.35+2.3*fio)); a=max(a,.20*uS*fio*exp(-r*4.));
  float luz=clamp(.74+dot(n,vec2(.5,.7))+.32*fio,.5,1.2);
  c=mix(c,vec3(.76,.77,.46)*luz,a*.82);
  float agua=(1.-uS)*smoothstep(.0165,.0150,max(abs(d.x),abs(d.y)));        // ralo vedado: a água volta ao fecho
  c+=agua*vec3(.05,.24,.36)*(.55+.6*rd(d*150.+vec2(uT*.5,-uT*.4)));
  o=vec4(c,1.); }`;

  const img = new Image(); img.src = cv.dataset.foto; img.decode().then(iniciar).catch(e => console.warn('Animação do cheiro indisponível:', e.message));
  function iniciar() {
    const gl = cv.getContext('webgl2', { antialias: false, alpha: false, depth: false, stencil: false });
    if (!gl || !(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))) return; // fica a foto do CSS
    const programa = (fs, vs = VS) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); }
      gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
      const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n.replace('[0]', '')] = gl.getUniformLocation(p, n); } return { p, u }; };
    const gas = programa(GAS, VS.replace('.5-a.y*.5', '.5+a.y*.5')), tela = programa(TELA);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const textura = min => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, q] of [[gl.TEXTURE_MIN_FILTER, min], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, q); return t; };
    const foto = textura(gl.LINEAR_MIPMAP_LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D);
    let lados = [0, 1].map(() => ({ t: textura(gl.LINEAR), f: gl.createFramebuffer() }));
    const moscas = Array.from({ length: 5 }, (_, i) => ({ f: i * 2.4, v: .7 + i * .13, x: RALO[0], y: RALO[1], g: 0 })), um = new Float32Array(20), mao = [0, 0, 0, 0];
    let W = 0, H = 0, GW, GH, rec, t = 0, s = 1, longe = 0, ult = 0, sobra = 0, visivel = true, rodando = false;

    function medir() {
      W = cv.clientWidth; H = cv.clientHeight; if (!W || !H) return; const dpr = Math.min(devicePixelRatio || 1, 1.5), a = W / H, w = W > 820 ? .60 : Math.min(.42, .44 * a), k = w / a;
      cv.width = W * dpr; cv.height = H * dpr; const preso = (x, m) => Math.max(0, Math.min(m, x));
      rec = [preso(RALO[0] - (W > 820 ? .68 : .52) * w, 1 - w), preso(RALO[1] - (W > 820 ? .60 : .32) * k, .75 - k), w, k];
      GW = a > 1 ? 360 : Math.round(300 * a); GH = Math.round(GW / a); // o gás recomeça quando a tela muda de tamanho
      for (const l of lados) { gl.bindTexture(gl.TEXTURE_2D, l.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, GW, GH, 0, gl.RGBA, gl.HALF_FLOAT, null); gl.bindFramebuffer(gl.FRAMEBUFFER, l.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, l.t, 0); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); }
    }
    function comuns({ p, u }) { gl.useProgram(p); gl.uniform4f(u.uRec, ...rec); gl.uniform2f(u.uRalo, ...RALO); gl.uniform1f(u.uT, t); gl.uniform1f(u.uS, s); gl.uniform1i(u.D, 0); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, lados[0].t); return u; }
    function passo(dt) {
      t += dt; s += ((api.alvo.suja ? 1 : 0) - s) * (1 - Math.exp(-dt * 3)); longe += ((api.alvo.suja ? 0 : 1) - longe) * (1 - Math.exp(-dt * (api.alvo.suja ? .8 : 1.6)));
      const u = comuns(gas); gl.uniform4f(u.uMao, ...mao); gl.uniform1f(u.uDt, dt); mao[2] *= .9; mao[3] *= .9;
      gl.bindFramebuffer(gl.FRAMEBUFFER, lados[1].f); gl.viewport(0, 0, GW, GH); gl.drawArrays(gl.TRIANGLES, 0, 3); lados.reverse();
      for (const m of moscas) { const q = t * m.v + m.f, x = RALO[0] + Math.sin(q * 1.7) * .045 + Math.sin(q * 4.3 + m.f) * .014 + longe * Math.cos(m.f) * .9, y = RALO[1] + Math.cos(q * 1.3 + m.f) * .035 + Math.sin(q * 5.1) * .010 + longe * Math.sin(m.f) * .9; if (x !== m.x || y !== m.y) m.g = Math.atan2(y - m.y, x - m.x); m.x = x; m.y = y; }
    }
    function pintar() {
      const u = comuns(tela); gl.uniform1i(u.F, 1); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, foto); gl.activeTexture(gl.TEXTURE0);
      moscas.forEach((m, i) => um.set([m.x, m.y, m.g, Math.max(0, 1 - longe * 1.05)], i * 4)); gl.uniform4fv(u.uMosca, um);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    const adiantar = seg => { for (let i = 0; i < seg * 30; i++) passo(1 / 30); pintar(); };
    function quadro(ms) { if (!visivel || document.hidden) { rodando = false; return; } sobra = Math.min(sobra + (ms - ult) / 1000, .05); ult = ms; while (sobra >= 1 / 60) { passo(1 / 60); sobra -= 1 / 60; } pintar(); requestAnimationFrame(quadro); }
    function ligar() { if (rodando || parado || !visivel || document.hidden) return; rodando = true; ult = performance.now(); requestAnimationFrame(quadro); }

    medir(); adiantar(parado ? 9 : 4); cv.classList.add('pronta');
    new ResizeObserver(() => { if (cv.clientWidth !== W || cv.clientHeight !== H) { medir(); adiantar(4); } }).observe(cv);
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); visivel = false; cv.classList.remove('pronta'); });
    if (parado) { api.aoMudar = () => adiantar(9); return; }
    let ax = 0, ay = 0, at = 0;
    cv.parentElement.addEventListener('pointermove', e => { const b = cv.getBoundingClientRect(), x = rec[0] + (e.clientX - b.left) / b.width * rec[2], y = rec[1] + (e.clientY - b.top) / b.height * rec[3], d = (e.timeStamp - at) / 1000;
      if (d > 0 && d < .2) { const vx = (x - ax) / d, vy = (y - ay) / d, k = Math.min(1, .35 / (Math.hypot(vx, vy) || 1)); mao.splice(0, 4, x, y, vx * k, vy * k); } ax = x; ay = y; at = e.timeStamp; }, { passive: true });
    new IntersectionObserver(([x]) => { visivel = x.isIntersecting; ligar(); }).observe(cv); document.addEventListener('visibilitychange', ligar); ligar();
  }
})();
