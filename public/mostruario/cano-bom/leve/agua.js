// Cenários vistos de cima, cobertos de água: ralo, vaso, cozinha, lavanderia, vazamento e esgoto.
// window.agua.cenario(nome) troca o cenário; a água segue as mesmas regras em todos.
// window.agua.mudar({ suja, cheia, pinga, borbulha }): cada campo é true ou false. Quem decide é a conversa, em script.js.
(() => {
  const cv = document.getElementById('agua');
  const api = (window.agua = { alvo: { suja: true, cheia: true, pinga: false, borbulha: false }, mudar(a) { Object.assign(api.alvo, a); }, cenario() {} });
  const gl = cv.getContext('webgl2', { antialias: false });
  if (!gl) return; // sem WebGL2 fica o fundo escuro do CSS
  const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const VS = `#version 300 es
  in vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }`;
  const FS = `#version 300 es
  precision highp float;
  uniform vec3 V; uniform float O, B, Z, E; uniform int S; /* S cenário, Z escala, E escurecimento na troca */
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
  float caixa(vec2 p, vec2 b, float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
  float ovo(vec2 p, vec2 b){ p.x*=1.+p.y*.35/b.y*.3; return (length(p/b)-1.)*min(b.x,b.y); }
  // privada vista de cima. V: centro e escala, O: quanto transborda, B: nível de água suja no vaso
  vec4 privada(vec2 p){
    vec2 q=(p-V.xy)/V.z; float px=1.5/(R.y*V.z);
    float corpo=ovo(q-vec2(0,-.06),vec2(.165,.235));
    float base=min(corpo,caixa(q-vec2(0,.14),vec2(.105,.09),.03));
    float tanque=caixa(q-vec2(0,.255),vec2(.20,.078),.028);
    float fora=min(base,tanque);
    if(fora>px*2.) return vec4(0);
    float boca=ovo(q-vec2(0,-.07),vec2(.105,.160));
    vec3 lou=vec3(.60,.70,.78);
    // volume da louça: luz vem do alto à esquerda
    float luz=dot(normalize(q-vec2(0,-.06)+1e-4),normalize(vec2(-.5,.8)));
    vec3 c=lou*(.80+.22*luz*smoothstep(-.05,0.,corpo));
    float assento=smoothstep(px,-px,corpo+.012)*smoothstep(-px,px,boca);
    float mid=(corpo+.012+boca*-1.)*.5;
    c=mix(c,lou*(1.06+.16*luz*sign(abs(corpo)-abs(boca))*smoothstep(.0,.03,abs(abs(corpo+.012)-abs(boca)))),assento);
    c*=1.-.35*smoothstep(.006,0.,abs(corpo+.012));
    // tampa do tanque e botão de descarga
    float t=smoothstep(px,-px,tanque);
    vec3 ct=lou*(1.02+.25*(q.y-.255)/.078*.5); ct*=1.-.30*smoothstep(.005,0.,abs(tanque+.010));
    float bt=length(q-vec2(0,.255)); ct=mix(ct,vec3(.42,.47,.51)*(1.+.5*smoothstep(.0,.03,q.y-.245)),smoothstep(px,-px,bt-.024)); ct*=1.-.5*smoothstep(.003,0.,abs(bt-.024));
    // interior: louça funda, água no fundo ou até a borda
    float dentro=smoothstep(px,-px,boca);
    vec3 ci=lou*(.42+.50*smoothstep(-.105,0.,boca))*(1.-.25*luz);
    vec2 a=q-vec2(0,-.085); float ra=length(a), an=atan(a.y,a.x);
    float beira=mix(-.052,.012,max(B,O)), agua=smoothstep(px*2.,-px*2.,boca-beira);
    float onda=sin(ra*95.-T*7.+fbm(a*14.+T)*3.)*(.25+O)+D*sin(an*2.+ra*60.+T*9.)*1.2;
    float n1=fbm(a*16.+vec2(T*.5,-T*.35)+D*vec2(cos(an+T*3.),sin(an+T*3.))*.6);
    vec3 limpa=vec3(.10,.40,.60)*(.8+.5*n1), suja=vec3(.30,.155,.055)*(.55+.95*n1);
    vec3 cw=mix(limpa,suja,B); cw+=mix(vec3(.5,.75,.9),vec3(.75,.52,.32),B)*pow(max(onda*.5+n1*.6,0.),5.)*.35;
    cw*=1.-.55*D*smoothstep(.06,0.,ra)-.35*(1.-B)*smoothstep(.03,0.,ra);
    ci=mix(ci,cw,agua); c=mix(c,ci,dentro);
    // o que transborda escorre sobre o assento em línguas
    float lin=fbm(a/ra*2.6+vec2(3.,9.)-a*4.+a/ra*(ra*7.-T*.9)*.35), larg=fbm(a/ra*1.9+vec2(5.,T*.18));
    float filme=smoothstep(.0,.10,O*1.25-larg*.95-boca*2.2)*smoothstep(-px,px,boca)*smoothstep(px,-px,base)*step(.02,O);
    vec3 cf=vec3(.29,.15,.055)*(.55+1.0*lin)+vec3(.7,.5,.32)*pow(lin,5.)*1.6;
    float fio=filme*(1.-filme)*4.;
    c=mix(c,cf,filme*.94)+vec3(.30,.20,.12)*fio*.35;
    c=mix(c,ct,t*(1.-filme*(1.-t)));
    return vec4(c*.80,smoothstep(px,-px,fora));
  }
  float sombra(vec2 p){ vec2 q=(p-V.xy)/V.z-vec2(.022,-.03);
    return smoothstep(.07,-.03,min(ovo(q-vec2(0,-.06),vec2(.165,.235)),caixa(q-vec2(0,.255),vec2(.20,.078),.028))); }
  float borda(float d, float l){ return smoothstep(l,0.,abs(d)); }
  float seg(vec2 p, vec2 a, vec2 b){ vec2 d=b-a; return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.)); }
  vec3 grade(vec3 col, vec2 d, float px){ // ralo de aço
    float r=length(d), a=atan(d.y,d.x), disco=1.-smoothstep(.098,.098+px,r);
    vec3 aco=vec3(.20,.225,.235)*(.62+.38*sin(a*2.+.8))+.03*sin(r*900.);
    aco*=1.-.7*(smoothstep(.080,.080+px,r)-smoothstep(.084,.084+px,r));
    float seg=6.2832/12., af=(fract(a/seg)-.5)*seg*r;
    float furo=(1.-smoothstep(.0058,.0058+px,abs(af)))*smoothstep(.032,.032+px,r)*(1.-smoothstep(.071,.071+px,r));
    aco=mix(aco,vec3(.0),max(furo,1.-smoothstep(.013,.013+px,r)));
    col*=1.-.65*(1.-smoothstep(.09,.15,r))*(1.-disco);
    return mix(col,aco,disco);
  }
  vec3 azulejo(vec2 d, float tam){
    vec2 q=d/tam+.5, id=floor(q), f=abs(fract(q)-.5); float m=max(f.x,f.y);
    vec3 col=mix(vec3(.020,.115,.200),vec3(.035,.175,.290),hash(id))+.018*(1.-smoothstep(.40,.465,m))*fract(q.y);
    return mix(col,vec3(.004,.035,.070),smoothstep(.465,.488,m));
  }
  // cuba vista por dentro: paredes sombreadas em cima e à esquerda, claras embaixo
  vec3 cuba(vec3 cor, vec2 q, vec2 b, float r, float par){
    float d=-caixa(q,b,r), k=smoothstep(par,0.,d); vec2 n=normalize(q/b*abs(q/b)*abs(q/b)+1e-5);
    return cor*(1.-.62*k*(.55+.55*dot(n,vec2(-.45,.89))))+cor*.25*borda(d-par,.006);
  }
  const vec2 PIA=vec2(.265,.185), TQ=vec2(.125,.165);
  float vala(vec2 q){ return caixa(q,vec2(.31,.125),.03)+(ruido(q*21.)-.5)*.045+(ruido(q*55.)-.5)*.018; }
  // o que fica debaixo da água. fundo: 1 onde a água é funda, menos onde é só uma lâmina
  vec3 piso(vec2 s, out float fundo){
    vec2 d=s-C, q=d/Z; float px=1.5/(R.y*Z); fundo=1.;
    if(S==2){ // tampo de pedra com cuba de aço
      float vb=fbm(q*4.+fbm(q*3.+4.)*2.2), v=abs(vb-.5);
      vec3 col=mix(vec3(.022,.095,.155),vec3(.040,.165,.255),fbm(q*9.))+vec3(.11,.19,.24)*smoothstep(.022,0.,v);
      float c=caixa(q,PIA,.045), in_=smoothstep(px,-px,c); fundo=mix(.42,1.,in_);
      vec3 aco=vec3(.150,.190,.215)*(.86+.20*ruido(vec2(q.x*7.,q.y*420.))+.35*(q.y+.1));
      aco=cuba(aco,q,PIA,.045,.040); aco=grade(aco,q/.62,px/.62);
      vec2 e=q-vec2(.165,-.080); float r=length(e); // prato esquecido no fundo
      aco*=1.-.45*smoothstep(.100,.070,length(e-vec2(.012,-.014)))*step(.078,r);
      vec3 pr=vec3(.42,.53,.61)*(.92+.20*dot(e/max(r,.001),vec2(-.5,.8))*sign(r-.052)); pr*=1.-.22*borda(r-.052,.004); aco=mix(aco,pr,smoothstep(.078+px,.078,r));
      return mix(col,aco,in_);
    }
    if(S==3){ // lavanderia: tanque de louça com esfregador
      float c=caixa(q,TQ,.03), in_=smoothstep(px,-px,c); fundo=mix(.62,1.,in_);
      vec3 lou=vec3(.37,.46,.53);
      float ond=smoothstep(-.045,-.055,q.y)*smoothstep(.105,.098,abs(q.x)); lou*=1.+ond*.24*sin(q.y*330.);
      lou=cuba(lou,q,TQ,.03,.030); lou=grade(lou,(q-vec2(0,.035))/.42,px/.42);
      return mix(azulejo(d,.125),lou,in_);
    }
    if(S==4){ // piso quebrado até o cano
      float c=vala(q), in_=smoothstep(px,-px,c); fundo=mix(.45,.80,in_); vec3 col=azulejo(d,.125);
      vec3 t=vec3(.105,.080,.060)*(.45+1.1*fbm(q*24.)); t=mix(t,vec3(.20,.21,.21),step(.80,hash(floor(q*48.)))*.45*smoothstep(.45,.2,length(fract(q*48.)-.5)));
      t*=1.-.65*smoothstep(-.035,0.,c)*smoothstep(-.10,.10,q.y-q.x*.3);
      col=mix(col,vec3(.17,.23,.26)*(.7+.6*ruido(q*90.)),smoothstep(.013,.009,c)); // contrapiso na borda
      vec2 k=q+.02*(vec2(ruido(q*17.),ruido(q*17.+9.))-.5); float r1=min(min(seg(k,vec2(-.30,.12),vec2(-.41,.25)),seg(k,vec2(.28,-.11),vec2(.37,-.27))),seg(k,vec2(.05,.12),vec2(.11,.28)));
      col*=1.-.8*smoothstep(.0028,.0010,r1);
      return mix(col,t,in_);
    }
    if(S==5){ // quintal de placas de concreto com a caixa de esgoto aberta
      vec2 u=d/.27+vec2(.5,.5), id=floor(u), f=abs(fract(u)-.5); float m=max(f.x,f.y);
      vec3 col=mix(vec3(.075,.125,.155),vec3(.105,.165,.200),hash(id))*(.72+.50*fbm(s*30.)); col*=1.-.30*smoothstep(.72,.80,ruido(s*150.));
      float gr=smoothstep(.478,.490,m); col=mix(col,vec3(.018,.075,.055)*(.5+1.3*ruido(s*110.)),gr);
      vec2 b=vec2(.170); float c=caixa(q,b,.012), in_=smoothstep(px,-px,c); fundo=mix(.50,1.,in_);
      col=mix(col,vec3(.155,.205,.230)*(.75+.45*fbm(q*40.)),smoothstep(px,-px,caixa(q,b+.034,.014)));
      vec3 t=vec3(.070,.085,.090)*(.7+.6*fbm(q*22.)); float cn=abs(q.y+.018*sin(q.x*9.)); t=mix(t,vec3(.020,.022,.024)+.05*smoothstep(.02,.05,cn),smoothstep(.058,.050,cn));
      t=cuba(t,q,b,.012,.045); return mix(col,t,in_);
    }
    return S==1?grade(azulejo(d,.125),d/.62,1.5/R.y/.62):grade(azulejo(d,.125),d,1.5/R.y);
  }
  vec3 cano(float x, float r, vec3 c){ float k=x/r; return c*(.30+.75*sqrt(max(0.,1.-k*k))+.55*smoothstep(.32,.0,abs(k-.38))); }
  // torneira: base em cima, bico para baixo
  void torneira(inout vec3 col, vec2 q, float px, float t){
    col*=1.-.55*smoothstep(.035,-.006,seg(q-vec2(.020,-.026),vec2(0),vec2(0,-t))-.012);
    vec3 m=vec3(.40,.50,.56); float bs=length(q), h=seg(q,vec2(.0,.0),vec2(.062,.016))-.008;
    col=mix(col,m*(.75+.5*dot(q/max(bs,.001),vec2(-.5,.8))),smoothstep(px,-px,bs-.030));
    float c=seg(q,vec2(0),vec2(0,-t)); col=mix(col,cano(-q.x,.0145,m),smoothstep(px,-px,c-.0145));
    col=mix(col,m*(1.05+q.y*6.),smoothstep(px,-px,h)); col*=1.-.7*borda(length(q-vec2(0,-t))-.0085,.0025);
  }
  // o que fica acima da água, com a própria sombra
  void sobre(inout vec3 col, vec2 p){
    vec2 q=(p-C)/Z; float px=1.5/(R.y*Z);
    if(S==1){ col*=1.-.55*sombra(p); vec4 v=privada(p); col=mix(col,v.rgb,v.a); }
    else if(S==2){
      float c=caixa(q,PIA,.045); col+=vec3(.30,.40,.46)*borda(c-.004,.0045)*(.55+.6*dot(normalize(q),vec2(-.5,.8)));
      torneira(col,q-vec2(0,.232),px,.150);
      vec2 e=q-vec2(.185,.238); col*=1.-.5*smoothstep(.02,-.01,caixa(e-vec2(.010,-.012),vec2(.048,.026),.012)); // esponja
      float es=caixa(e,vec2(.046,.024),.010); vec3 ce=mix(vec3(.10,.42,.62),vec3(.05,.24,.40),smoothstep(-.004,.002,-e.y-.010))*(.75+.45*ruido(e*260.)); col=mix(col,ce,smoothstep(px,-px,es));
    }
    else if(S==3){
      vec3 lou=vec3(.50,.60,.68); float c=caixa(q,TQ,.03), f=caixa(q-vec2(0,.018),TQ+vec2(.026,.044),.04);
      col*=1.-.5*smoothstep(.05,-.01,caixa(q-vec2(.018,-.010),TQ+vec2(.026,.044),.04))*step(0.,f);
      vec3 a=lou*(.88+.18*dot(normalize(q),vec2(-.5,.8))); a*=1.-.30*borda(f+.006,.005); a+=.10*borda(c-.004,.004);
      float tras=mix(.0,.55,B)*smoothstep(.42,.62,fbm(q*11.+vec2(0,T*.12))+O*.10); a=mix(a,vec3(.26,.135,.050)*(.7+.6*fbm(q*30.)),tras); // escorrendo pela borda
      col=mix(col,a,smoothstep(px,-px,f)*smoothstep(-px,px,c));
      torneira(col,q-vec2(0,.196),px,.105);
      // máquina de lavar
      vec2 e=q-vec2(.355,.0), b=vec2(.168,.205); col*=1.-.6*smoothstep(.06,-.02,caixa(e-vec2(.020,-.026),b,.028)); float g=caixa(e,b,.028);
      vec3 m=vec3(.50,.60,.68)*(1.+.22*e.y/.2-.12*e.x/.16); m*=1.-.28*borda(g+.008,.005);
      float pn=caixa(e-vec2(0,.158),vec2(.148,.030),.012); m=mix(m,vec3(.022,.085,.135),smoothstep(px,-px,pn));
      for(int i=0;i<3;i++){ vec2 k=e-vec2(-.105+.062*float(i),.158); float r=length(k); m=mix(m,vec3(.42,.52,.58)*(.8+.5*dot(k/max(r,.001),vec2(-.5,.8))),smoothstep(px,-px,r-.017)); m*=1.-.7*smoothstep(.0028,.0012,seg(k,vec2(0),vec2(.007,.011))); }
      m=mix(m,mix(vec3(.10,.50,.75),vec3(.85,.42,.12),B)*(.8+.2*sin(T*3.)),smoothstep(px,-px,caixa(e-vec2(.105,.158),vec2(.026,.012),.003)));
      vec2 v=e-vec2(0,-.040); float r=length(v), an=atan(v.y,v.x); vec3 ar=vec3(.30,.38,.43)*(.75+.5*dot(v/max(r,.001),vec2(-.5,.8))*sign(r-.128)); m=mix(m,ar,smoothstep(px,-px,r-.140));
      vec2 w=rot(r*9.+.35*sin(T*.9))*v; float n1=fbm(w*17.); vec3 ag=mix(vec3(.05,.24,.38),vec3(.25,.130,.048),B)*(.55+.95*n1);
      ag=mix(ag,vec3(.24,.42,.55),smoothstep(.56,.70,fbm(w*8.+3.))*mix(.75,.30,B)); ag*=1.-.55*smoothstep(.07,.118,r); ag+=vec3(.45,.60,.70)*smoothstep(.012,0.,abs(r-.092))*smoothstep(.55,.15,abs(an-2.2))*.55;
      m=mix(m,ag,smoothstep(px,-px,r-.118)); col=mix(col,m,smoothstep(px,-px,g));
    }
    else if(S==4){
      vec2 u=rot(.10)*q; float dentro=smoothstep(.004,-.004,vala(q)), r=.036; float y=u.y;
      col*=1.-.55*dentro*smoothstep(.030,-.010,abs(y+.022)-r);
      vec3 pv=vec3(.36,.47,.55); vec3 c=cano(y,r,pv); float lu=abs(abs(u.x)-.185); // luvas
      float ra=mix(r,r*1.20,smoothstep(.034+px,.034,lu)); c=mix(c,cano(y,r*1.20,pv*1.06),smoothstep(.034+px,.034,lu)); c*=1.-.45*borda(lu-.034,.003);
      float z=y+.0; float fx=.006*sin(z*230.)+.004*sin(z*97.+1.); c*=1.-.93*smoothstep(.0052,.0020,abs(u.x-fx)-.0025*(1.-abs(z)/r))*(1.-smoothstep(.75,.95,abs(z)/r)); // trinca
      float cons=(1.-smoothstep(0.,.5,K))*(1.-B); // consertado: abraçadeira de aço
      vec3 ab=cano(y,r*1.28,vec3(.34,.40,.44)); ab*=1.-.5*borda(abs(u.x)-.026,.003); float pa=length(vec2(abs(u.x)-.0,y)); ab=mix(ab,vec3(.55,.63,.68)*(.8+6.*y),smoothstep(.011+px,.011,pa)); ab*=1.-.6*borda(pa-.011,.002);
      float ma=smoothstep(.044+px,.044,abs(u.x))*cons; c=mix(c,ab,ma); ra=mix(ra,r*1.28,ma);
      col=mix(col,c,smoothstep(px,-px,abs(y)-ra)*dentro);
      // jatos saindo da trinca
      float rr=length(q), a=atan(q.y,q.x), n=24., id=floor((a/6.2832+.5)*n), fa=(fract((a/6.2832+.5)*n)-.5), h=hash(vec2(id,3.)), dir=pow(abs(sin(a-.1)),2.);
      float al=(.08+.17*h)*(.25+.95*dir), corr=fract(rr*13.-T*(2.6+h)+h*7.);
      float jt=smoothstep(.34,.05,abs(fa+.16*sin(h*40.)))*smoothstep(al,al*.35,rr)*smoothstep(.006,.022,rr)*(.40+.60*smoothstep(.55,.0,abs(corr-.5)))*K;
      col=mix(col,vec3(.48,.72,.88)*(.75+.4*corr),jt*.72); col+=vec3(.55,.78,.92)*exp(-rr*rr/.0011)*.55*K*(.8+.2*sin(T*23.));
    }
    else if(S==5){
      vec2 e=rot(.30)*(q-vec2(.300,.175)); vec2 b=vec2(.158); vec2 so=rot(.30)*(q-vec2(.324,.143)); // tampa fora do lugar
      col*=1.-.62*smoothstep(.045,-.015,caixa(so,b,.014)); float g=caixa(e,b,.014);
      vec3 t=vec3(.165,.220,.250)*(.72+.50*fbm(e*34.))*(1.+.5*e.y); t*=1.-.30*smoothstep(.70,.80,ruido(e*120.)); t+=.09*borda(g+.007,.005)*(1.+dot(normalize(e),vec2(-.5,.8)));
      t*=1.-.35*borda(g+.026,.0035);
      vec2 k=vec2(abs(e.x)-.090,e.y); float al=abs(caixa(k,vec2(.012,.036),.011))-.0048; t*=1.-.45*smoothstep(.012,0.,abs(caixa(k-vec2(.006,-.008),vec2(.012,.036),.011))-.004); t=mix(t,vec3(.30,.36,.39)*(1.+7.*e.y),smoothstep(px,-px,al));
      col=mix(col,t,smoothstep(px,-px,g));
    }
  }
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
    float fundo; vec3 col=piso(s,fundo); vec2 d=s-C; float disco=S==0?1.-smoothstep(.098,.098+1.5/R.y,length(d)):0.;
    // luz
    col*=mix(1.3,1.,molhado);
    col*=1.+clamp(-lap*.05,-.55,1.6);
    col+=vec3(.10,.38,.58)*caustica(s)*(.55+.45*disco)*max(w,poca*.5);
    // água turva: nasce no ralo e volta para ele
    vec2 dc=p-C, tq=rot(D*4.*exp(-length(dc)*3.))*dc;
    float nv=fbm(tq*3.2+vec2(T*.10,-T*.07)+fbm(tq*2.+T*.06));
    float mk=smoothstep(0.,.45,M*2.6-length(dc)-nv*.7)*min(M*1.6,1.)*w;
    col=mix(col,vec3(.235,.120,.045)*(.45+1.15*nv)*(1.+clamp(-lap*.03,-.3,.7)),mk*mix(.30,.93,fundo));
    vec3 n=normalize(vec3(-g*1.7,1.));
    vec3 rf=reflect(vec3(0,0,-1),n);
    float faixa=smoothstep(.10,.0,abs(dot(rf.xy,vec2(.6,.8))-.34));
    float faixa2=smoothstep(.05,.0,abs(dot(rf.xy,vec2(-.8,.6))-.42));
    float bri=pow(max(dot(n,normalize(vec3(.25,.35,1.))),0.),420.);
    col+=mix(vec3(.58,.84,1.),vec3(.85,.66,.45),mk)*(faixa*.34+faixa2*.24+bri*.42)*molhado*(S==0?1.:.30+.35*fundo);
    col+=mix(vec3(.45,.75,.95),vec3(.6,.4,.22),M)*(w*(1.-w)+poca*(1.-poca)*(1.-w))*.45; // borda da água
    if(S>0) sobre(col,p);
    col=mix(col,vec3(.010,.075,.130),E); // troca de cenário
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
  const U = Object.fromEntries(['R', 'G', 'C', 'P', 'T', 'D', 'M', 'N', 'K', 'V', 'O', 'B', 'Z', 'E', 'S'].map(k => [k, gl.getUniformLocation(pr, k)]));
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);

  // simulação de ondas em grade
  let W, H, a, b, centro = [0, 0], privada = [0, 0, 1], escala = 1, cena = 0, larg = 0, altu = 0;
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
    // m: metade da largura, em alturas de tela. No computador a cena fica à direita; no celular, no alto
    const m = w / h / 2, largo = w > 820;
    centro = largo ? [m * .54, -.02] : [m * .24, .27]; escala = 1;
    if (cena === 1) { // com a privada, o ralo dá lugar a ela
      centro = largo ? [m * .38, -.17] : [-m * .42, .22];
      privada = largo ? [m * .74, .07, Math.min(1.05, m * 1.1)] : [m * .42, .235, Math.min(.56, m * 1.9)];
    } else if (cena === 3) { centro = largo ? [m * .42, .01] : [-m * .42, .25]; escala = Math.min(largo ? .84 : .55, m * (largo ? 1.05 : 2.1)); }
    else if (cena) { centro = largo ? [m * .56, .01] : [m * .10, .25]; escala = Math.min(largo ? 1 : .68, m * (largo ? 1.25 : 2.6)); }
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
  const CENAS = ['ralo', 'vaso', 'cozinha', 'lavanderia', 'vazamento', 'esgoto'];
  // onde a goteira cai, em relação ao ralo
  const pingo = () => cena === 2 ? [0, .082 * escala] : cena === 3 ? [0, .091 * escala] : cena === 4 ? [0, -.10 * escala] : cena === 1 ? [-.10, .13] : [-.17, .13];
  const noCentro = (dx, dy) => [(centro[0] + dx) * altu / larg + .5, centro[1] + dy + .5];

  let transborda = .42, vaso = 1, escuro = 0, seguinte = 0, jorro = 0, turva = 1, nivel = 1, goteira = 0, ralo = 0, t = 0, ult = 0, acc = 0, prox = 0, bolha = 0, visivel = true, rodando = false;
  function desenhar() {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, W, H, 0, gl.RED, gl.FLOAT, a);
    gl.uniform2f(U.R, cv.width, cv.height); gl.uniform2f(U.G, W, H); gl.uniform2f(U.C, ...centro);
    gl.uniform1f(U.T, t); gl.uniform1f(U.D, ralo); gl.uniform1f(U.M, turva); gl.uniform1f(U.N, nivel); gl.uniform1f(U.K, goteira);
    gl.uniform3f(U.V, ...privada); gl.uniform1f(U.O, transborda); gl.uniform1f(U.B, vaso); gl.uniform1f(U.Z, escala); gl.uniform1f(U.E, escuro); gl.uniform1i(U.S, cena);
    gl.uniform2f(U.P, centro[0] + pingo()[0], centro[1] + pingo()[1]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function quadro(ms) {
    if (!visivel || document.hidden) { rodando = false; return; }
    const dt = Math.max(0, Math.min((ms - ult) / 1000, .05)); ult = ms; t += dt; acc += dt;
    const { suja, cheia, pinga, borbulha } = api.alvo, ir = (v, a, k) => v + (a - v) * (1 - Math.exp(-dt * k));
    if (seguinte !== cena) { escuro = Math.min(1, escuro + dt * 4); if (escuro === 1) montar(); } else escuro = Math.max(0, escuro - dt * 2.5);
    nivel = cheia ? Math.min(1, nivel + dt * .8) : Math.max(0, nivel - dt * .42);
    // ao esvaziar, a água desce suja e só então o piso aparece limpo
    turva = ir(turva, suja || (!cheia && nivel > .12 && turva > .3) ? 1 : 0, suja ? 2.2 : 1.3);
    goteira = ir(goteira, pinga ? 1 : 0, 2);
    // peças: em repouso cheias e escorrendo; "Entupiu?" transborda de vez; resolvidas, esvaziam
    transborda = ir(transborda, !suja ? 0 : borbulha ? 1 : .42, suja ? 1.6 : 2.6);
    vaso = ir(vaso, suja ? 1 : 0, suja ? 2 : 1.1);
    if (cena === 1 && borbulha && t > jorro) { // o que cai do vaso agita o piso
      const g = Math.random() * 6.28, e = privada[2];
      gota(...noCentro(privada[0] - centro[0] + Math.cos(g) * .19 * e, privada[1] - centro[1] - .06 * e + Math.sin(g) * .25 * e), 1, 2.4); jorro = t + .22;
    }
    ralo = ir(ralo, cena !== 4 && !suja && (cheia ? turva > .1 : nivel > .1) ? 1 : 0, 2.4);
    if (pinga && t > prox) { gota(...noCentro(...pingo()), 1.5, 2.6); prox = t + .85; }
    if (suja && !borbulha && !pinga && t > bolha) { gota(...noCentro(0, 0), -.9, 3); bolha = t + 2.2; } // ralo entupido devolvendo
    if (borbulha && bolha - t > .5) bolha = t;
    if (borbulha && t > bolha) { gota(...noCentro((Math.random() - .5) * .16, (Math.random() - .5) * .16), -.7, 2); bolha = t + .16 + Math.random() * .25; }
    while (acc > 1 / 60) { passo(); acc -= 1 / 60; }
    desenhar(); requestAnimationFrame(quadro);
  }
  function ligar() { if (rodando || parado || !visivel) return; rodando = true; ult = performance.now(); requestAnimationFrame(quadro); }
  function montar() { cena = seguinte; larg = 0; medir(); }
  function assentar() { const o = api.alvo; turva = vaso = +o.suja; nivel = +o.cheia; goteira = +o.pinga; ralo = 0; transborda = !o.suja ? 0 : o.borbulha ? 1 : .42; }
  api.cenario = nome => {
    seguinte = Math.max(0, CENAS.indexOf(nome));
    if (rodando && visivel) return; // na tela, escurece e clareia
    if (seguinte !== cena) montar(); // fora da tela, já fica pronto
    escuro = 0; assentar(); desenhar();
  };
  api.mudar = a => {
    if (a.pinga && !api.alvo.pinga) prox = t + .1;
    Object.assign(api.alvo, a);
    if (parado) { // movimento reduzido: vai direto ao resultado
      assentar(); desenhar();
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
