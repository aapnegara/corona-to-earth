// Dunia 3D: semua benda hidup di satu ruang dan berbagi satu set uniform.
let W_star, discUp; const W = (() => {
  const { D } = F, V3 = THREE.Vector3, U = {};
  const u = (n, v) => (U[n] = { value: v });
  u('uA', .95); u('uB', .05); u('uT', 0); u('uTime', 0); u('uRes', new THREE.Vector2(1, 1)); u('uPx', 1);
  u('uRev', 60); u('uMA', new V3(...F.MA)); u('uTr', 1); u('uTilt', F.TILT); u('uOm', F.OM); u('uAng', 0); u('uAct', 0); u('uCy', 0); u('uSp', Array.from({ length: 24 }, () => new THREE.Vector4(0, 1, 0, 0))); u('uPol', 0); u('uCam', new V3()); u('uHole', 0); u('uBelt', 0);
  const col = h => new THREE.Color(h);
  const C = { fast: col('#62d8ff'), slow: col('#ffa94d'), pos: col('#ff6b8b'), neg: col('#7d8dff'), hcs: col('#58f0a4') };
  u('cF', C.fast); u('cS', C.slow); u('cP', C.pos); u('cN', C.neg); u('cH', C.hcs);
  const disp = r => 1 + U.uA.value * Math.log(Math.max(r, 1)) + U.uB.value * (r - 1);
  const undisp = d => { let r = Math.max(1, Math.exp(Math.min(8, (d - 1) / U.uA.value))); for (let i = 0; i < 40; i++) { const f = disp(r) - d; r = Math.max(1, r - f / (U.uA.value / r + U.uB.value)); } return r; };

  const G = `
uniform float uA,uB,uT,uTime,uRev,uPol,uPx,uHole,uBelt; uniform vec2 uRes; uniform vec3 cF,cS,cP,cN,cH;
float disp(float r){return 1.+uA*log(max(r,1.))+uB*(r-1.);}
uniform vec3 uMA; uniform float uTr,uTilt,uOm,uAng,uAct,uCy;
#define MA uMA
const float DEG=57.29578;
float h1(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}
float mla(vec3 d){return asin(clamp(dot(d,MA),-1.,1.))*DEG;}
float lonD(vec3 d){return atan(-d.z,d.x)*DEG;} float latD(vec3 d){return asin(clamp(d.y,-1.,1.))*DEG;}
float trHole(vec3 d){float la=latD(d);return uTr*smoothstep(14.,9.,abs(lonD(d)-3.*sin(la*.16)))*smoothstep(-11.,-6.,la);}
float trWind(vec3 d){return uTr*smoothstep(36.,22.,abs(lonD(d)))*smoothstep(-17.,-5.,latD(d));}
float hole(vec3 d){vec3 q=d+.05*(vec3(ns(d*9.),ns(d*9.+5.),ns(d*9.+11.))-.5)*2.;float k=52.*uCy*uAct;return max(smoothstep(39.+k,44.+k,abs(mla(q))),trHole(normalize(q)));}
`;
  const FACE = (vs, fs, o = {}) => new THREE.ShaderMaterial(Object.assign({ uniforms: Object.assign({}, U, o.un || {}), vertexShader: G + vs, fragmentShader: G + fs, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }, (delete o.un, o)));

  const cv = document.getElementById('gl');
  const ren = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
  ren.setClearColor(0x03050c, 1);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(38, 1, .02, 4000), rot = new THREE.Group(); scene.add(rot);
  const L = {};                                       // lapisan: nama -> {o, op}
  const layer = (n, o, m, parent = rot) => { o.frustumCulled = false; parent.add(o); L[n] = { o, m, op: m.uniforms.op }; return L[n]; };
  const op = () => ({ op: { value: 0 } });

  // ---------- bintang ----------
  { const g = new THREE.BufferGeometry(), p = [], s = []; for (let i = 0; i < 2600; i++) { let x, y, z, l; do { x = Math.random() * 2 - 1; y = Math.random() * 2 - 1; z = Math.random() * 2 - 1; l = Math.hypot(x, y, z); } while (l > 1 || l < .1); p.push(x / l * 2500, y / l * 2500, z / l * 2500); s.push(Math.pow(Math.random(), 5)); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('s', new THREE.Float32BufferAttribute(s, 1));
    const m = FACE(`attribute float s;varying float b;void main(){b=.25+.75*s;gl_PointSize=(1.1+2.*s)*uPx;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, `varying float b;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.8,.88,1.)*b*smoothstep(.5,.1,d),1.);}`);
    const o = new THREE.Points(g, m); o.frustumCulled = false; scene.add(o); W_star = o; }

  // ---------- permukaan Matahari ----------
  const sun = new THREE.Mesh(new THREE.SphereGeometry(1, 128, 96), FACE(`varying vec3 d,n,v;void main(){d=position;vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}`, `
uniform vec4 uSp[24];varying vec3 d,n,v;void main(){vec3 q=normalize(d);float t=uTime*.035;float mu=max(dot(normalize(n),normalize(v)),0.);
float a=fbm(q*6.+vec3(0,t,0)),b=fbm(q*17.+a*2.4+vec3(t*1.6,0,0)),c=ns(q*70.+b*3.+t*2.);
float m=abs(mla(q)),ar=smoothstep(.56,.8,fbm(q*3.3+3.7))*smoothstep(36.,14.,m)*(1.-trHole(q))*mix(1.,.15,uCy);
float sp=0.,pn=0.;if(uCy>.01)for(int i=0;i<24;i++){float w=uSp[i].w;if(w<=0.)continue;float a1=distance(q,uSp[i].xyz)+(b-.5)*.02;vec3 e=normalize(cross(vec3(0.,1.,0.),uSp[i].xyz));float a2=distance(q,normalize(uSp[i].xyz+e*w*2.6))+(b-.5)*.02;ar+=.75*uCy*smoothstep(w*5.,w*.8,min(a1,a2));sp=max(sp,max(smoothstep(w*.62,w*.48,a1),smoothstep(w*.48,w*.36,a2)));pn=max(pn,max(smoothstep(w*1.1,w*.9,a1),smoothstep(w*.85,w*.7,a2)));}
float x=.2+.62*b*a*1.9+.14*c+ar*.75;float ho=hole(q);
float pl=smoothstep(.62,.8,b);x=mix(x,.055+.05*b+.05*pl,ho*.93);
vec3 k=mix(vec3(.20,.045,.015),vec3(.98,.42,.07),smoothstep(.0,.62,x));k=mix(k,vec3(1.,.86,.52),smoothstep(.55,1.15,x));
k=mix(k,vec3(.035,.05,.085)+k*vec3(.22,.26,.34),ho*.9);
k=mix(k,vec3(.42,.15,.04),pn*.85*uCy);k=mix(k,vec3(.035,.012,.01),sp*uCy);
k*=.62+.5*pow(mu,.5);k+=vec3(1.,.55,.18)*pow(1.-mu,3.)*.75*(1.-ho*.6);
float e=ho*(1.-ho)*4.;float pu=.7+.3*sin(uTime*2.4);k+=cF*(e*.95+ho*.16)*uHole*pu;
float be=smoothstep(17.,7.,m)*(1.-ho);k+=cS*be*uBelt*.24*pu;
gl_FragColor=vec4(k,1.);}`, { transparent: false, depthWrite: true, blending: THREE.NoBlending })); rot.add(sun);

  // ---------- korona volumetrik ----------
  { const R = 6.2, m = FACE(`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, `
uniform vec3 uCam;uniform float op;varying vec3 p;const float R=${R.toFixed(1)};
float dens(vec3 x){float d=length(x);vec3 q=x/d;float r=exp((d-1.)/(uA+uB*2.));
 float m=mla(q);float am=abs(m);float w=mix(mix(26.,5.5,smoothstep(1.,3.4,r)),58.,uCy*uAct*.75);
 float tw=trWind(q)*smoothstep(-26.,-6.,m+20.*0.);float ray=.35+1.3*ns(q*vec3(7.)+2.3)*ns(q*19.+vec3(0,uTime*.01,0))*1.7;
 float st=exp(-m*m/(w*w))*(1.-.85*trHole(q));
 float fal=1./pow(r,1.55);float base=exp(-(r-1.)*5.5)*(1.-.88*max(smoothstep(36.+52.*uCy*uAct,44.+52.*uCy*uAct,am),trHole(q)));
 float pl=max(smoothstep(40.+52.*uCy*uAct,55.+52.*uCy*uAct,am),trHole(q))*(.4+1.2*pow(ns(q*26.),3.));
 return st*ray*ray*fal*1.05+base*.9+pl*fal*.10;}
void main(){vec3 o=uCam,dr=normalize(p-uCam);float b=dot(o,dr),c=dot(o,o)-R*R,h=b*b-c;if(h<0.)discard;h=sqrt(h);float t0=max(-b-h,0.),t1=-b+h;
 float cs=dot(o,o)-1.,hs=b*b-cs;if(hs>0.&&-b-sqrt(hs)>0.)t1=-b-sqrt(hs);
 float N=float(STEPS),dt=(t1-t0)/N;float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);float s=0.;
 for(int i=0;i<STEPS;i++){vec3 x=o+dr*(t0+(float(i)+j)*dt);s+=dens(x)*dt*smoothstep(R,R*.55,length(x));}
 s=1.-exp(-s*1.15);vec3 k=mix(vec3(.62,.44,.30),vec3(1.,.93,.82),s);gl_FragColor=vec4(k*s*op,1.);}`, { un: op(), side: THREE.BackSide, defines: { STEPS: 30 }, depthTest: false });
    layer('corona', new THREE.Mesh(new THREE.SphereGeometry(R, 48, 32), m), m).o.renderOrder = -1; }

  // ---------- pita garis (satu quad per ruas) ----------
  function ribbon(lines, width, frag) {
    const A = [], B = [], K = [], Q = [];
    for (const l of lines) for (let i = 0; i < l.p.length - 1; i++) { const a = l.p[i], b = l.p[i + 1]; A.push(...a.d, a.r); B.push(...b.d, b.r); K.push(l.sp || 0, l.pol || 0, a.g || 0, b.g || 0); Q.push(l.seed || 0, l.a == null ? 1 : l.a); }
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    g.setAttribute('A', new THREE.InstancedBufferAttribute(new Float32Array(A), 4)); g.setAttribute('B', new THREE.InstancedBufferAttribute(new Float32Array(B), 4));
    g.setAttribute('K', new THREE.InstancedBufferAttribute(new Float32Array(K), 4)); g.setAttribute('Q', new THREE.InstancedBufferAttribute(new Float32Array(Q), 2)); g.instanceCount = A.length / 4;
    const m = FACE(`attribute vec4 A,B,K;attribute vec2 Q;uniform float wd;varying float e,r,g,sp,po,sd,al,cd;
void main(){vec4 a=projectionMatrix*modelViewMatrix*vec4(A.xyz*disp(A.w),1.),b=projectionMatrix*modelViewMatrix*vec4(B.xyz*disp(B.w),1.);
 const float n=.03;if(a.w<n&&b.w<n){gl_Position=vec4(2.,2.,2.,1.);return;}if(a.w<n)a=mix(a,b,(n-a.w)/(b.w-a.w));if(b.w<n)b=mix(b,a,(n-b.w)/(a.w-b.w));
 vec2 s=(b.xy/b.w-a.xy/a.w)*uRes;float l=length(s);s=l>1e-4?s/l:vec2(1,0);vec4 p=mix(a,b,position.x);p.xy+=vec2(-s.y,s.x)*position.y*wd*uPx/uRes*2.*p.w;
 gl_Position=p;e=position.y;r=mix(A.w,B.w,position.x);g=mix(K.z,K.w,position.x);sp=K.x;po=K.y;sd=Q.x;al=Q.y;cd=p.w;}`, `uniform float op;varying float e,r,g,sp,po,sd,al,cd;void main(){float a=exp(-e*e*5.)*al*smoothstep(uRev,uRev*.8,r)*smoothstep(.05,.5,cd);vec3 k=mix(mix(cS,cF,sp),po>0.?cP:cN,uPol);${frag}gl_FragColor=vec4(k*a*op,1.);}`, { un: Object.assign(op(), { wd: { value: width } }) });
    return [new THREE.Mesh(g, m), m];
  }
  const flow = `float f=fract((g-uT)/PER+sd);float pu=smoothstep(.82,1.,1.-f)+smoothstep(.12,0.,f)*0.;k=mix(k,vec3(1.),pu*.45);a*=.45+1.1*pu;`;

  // loop tertutup (dipol dengan source surface)
  { const lines = []; const F1 = F.Fr(1), e2 = [0, 0, 1], e1 = [F.MA[1], -F.MA[0], 0];
    const rOfF = f => { let lo = 1, hi = F.RSS; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; F.Fr(m) > f ? lo = m : hi = m; } return lo; };
    for (let j = 0; j < 40; j++) for (const psi of [.625, .69, .78, .88]) { const ph = (j + (psi * 37 % 1)) / 40 * 2 * Math.PI, t1 = Math.asin(Math.sqrt(psi / F1)), p = []; let bad = 0;
      for (let i = 0; i <= 44; i++) { const t = t1 + (Math.PI - 2 * t1) * i / 44, r = Math.min(F.RSS, rOfF(psi / Math.sin(t) ** 2)), d = [0, 1, 2].map(x => F.MA[x] * Math.cos(t) + Math.sin(t) * (e1[x] * Math.cos(ph) + e2[x] * Math.sin(ph))); if (F.trunkWind(d) > .4 && F.latOf(d) > -14 * D) bad = 1; p.push({ d, r: Math.max(1, r), g: i / 44 }); }
      if (!bad) lines.push({ p, sp: 0, seed: Math.random(), a: .5 + .5 * Math.random() }); }
    // arcade kecil di selatan belalai coronal hole, dan tiga active region
    const arc = (A, B, h, a) => { const p = []; for (let i = 0; i <= 26; i++) { const t = i / 26, d = F.norm(A.map((x, n) => F.mix(x, B[n], t))); p.push({ d, r: 1 + h * Math.sin(Math.PI * t), g: t }); } lines.push({ p, sp: 0, seed: Math.random(), a }); };
    for (let k = -7; k <= 7; k++) for (const s of [1, .6]) arc(F.dir(k * 3.6 * D, (-22 + 12 * s) * D), F.dir(k * 3.6 * D, (-22 - 26 * s) * D), .55 * s, .7);
    for (const [lo, la] of [[52, 12], [118, 21], [-70, -26], [-140, 24], [170, 6]]) for (let k = 0; k < 9; k++) { const q = (Math.random() - .5) * 9, w = 2 + Math.random() * 7; arc(F.dir((lo - w) * D, (la + q) * D), F.dir((lo + w) * D, (la + q * .6 + 2) * D), .02 + w * .017, .9); }
    const [o, m] = ribbon(lines, 1.5, `k=mix(vec3(1.,.62,.26),vec3(1.,.9,.7),.35+.35*sin(g*9.-uTime*1.4+sd*30.));a*=.75;`); layer('loops', o, m); }

  // garis terbuka: titik asal -> keluar
  const lineFrom = (lon, lat, n, rmax, pw = 2.2) => { const am = F.ageOf(lon, lat, rmax), p = []; for (let i = 0; i <= n; i++) { const a = am * Math.pow(i / n, pw), q = F.at(lon, lat, a); p.push({ d: q.d, r: q.r, g: a }); if (q.r >= rmax * .999) break; } const d0 = F.dir(lon, lat); return { p, sp: F.fast(d0), pol: Math.sign(F.mlat(d0)), seed: Math.random() }; };
  { const near = []; for (let i = 0; i < 190; i++) { const y = 1 - 2 * (i + .5) / 190, lon = i * 2.39996, d = F.dir(lon, Math.asin(y)); if (Math.abs(F.mlat(d)) < 2 * D) continue; near.push(lineFrom(lon % (2 * Math.PI), Math.asin(y), 70, 60, 1.25)); }
    let [o, m] = ribbon(near, 1.25, flow.replace('PER', '.55') + `a*=.8*smoothstep(60.,14.,r);`); layer('open', o, m);
    const eq = []; for (let j = 0; j < 18; j++) eq.push(lineFrom(j * 20 * D, 0, 520, F.RMAX * .98, 1.5)); [o, m] = ribbon(eq, 1.7, flow.replace('PER', '3.2')); layer('eq', o, m);
    const co = []; for (const la of [-60, -32, 32, 60]) for (let j = 0; j < 10; j++) co.push(lineFrom((j * 36 + (la > 0 ? 18 : 0)) * D, la * D, 420, F.RMAX * .8, 1.5)); [o, m] = ribbon(co, 1.35, flow.replace('PER', '3.2')); layer('cone', o, m);
    [o, m] = ribbon([lineFrom(0, 0, 520, 1000, 1.4)], 3.6, `a*=.95;`); layer('hero', o, m); }

  // ---------- partikel wind ----------
  const tex = (a, w, h) => { const t = new THREE.DataTexture(a, w, h, THREE.RedFormat, THREE.FloatType); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; };
  const RN = 2048, rArr = new Float32Array(RN); for (let i = 0; i < RN; i++) rArr[i] = F.rOf(i / (RN - 1) * F.SMAX);
  const tTr = { value: tex(F.traj, F.NA, F.NF * F.LATS.length) }, tR = { value: tex(rArr, RN, 1) };
  function wind(n, smax, size) {
    const a = new Float32Array(n * 4), b = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const la = Math.asin((Math.random() * 2 - 1) * .985), lo = Math.random() * 2 * Math.PI, d = F.dir(lo, la); a.set([lo, la, F.speed(d), Math.random()], i * 4); b.set([F.fast(d), Math.sign(F.mlat(d)), Math.random()], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('a', new THREE.BufferAttribute(a, 4)); g.setAttribute('b', new THREE.BufferAttribute(b, 3));
    const m = FACE(`uniform sampler2D tTr,tR;uniform float smax,sz,uEq;attribute vec4 a;attribute vec3 b;varying vec3 k;varying float al;
vec3 lp(vec3 d,float r){if(r>=2.5)return d;float c=dot(d,MA),s=sqrt(max(1e-6,1.-c*c));vec3 p=(d-c*MA)/s;float s2=min(1.,s*sqrt(.6/(1./r+r*r/31.25)));vec3 D1=MA*((c<0.?-1.:1.)*sqrt(1.-s2*s2))+p*s2;
 float lo=lonD(d)*mix(.36,1.,smoothstep(1.,2.5,r))/DEG,la=latD(d)*.92/DEG;vec3 D2=vec3(cos(la)*cos(lo),sin(la),-cos(la)*sin(lo));return normalize(mix(D1,D2,trWind(d)*smoothstep(46.,32.,mla(d))));}
float tr(int row,float ag){float x=clamp(ag/${F.DA},0.,${(F.NA - 1.01).toFixed(2)});int i=int(x);return mix(texelFetch(tTr,ivec2(i,row),0).r,texelFetch(tTr,ivec2(i+1,row),0).r,x-float(i));}
void main(){float life=smax/a.z,ag=mod(uT+a.w*life,life);float x=a.x/${F.dF.toFixed(7)};int j=int(floor(x))%${F.NF};int kk=int(clamp(floor((a.y*DEG+75.)/5.+.5),0.,30.));
 float s=mix(tr(kk*${F.NF}+j,ag),tr(kk*${F.NF}+(j+1)%${F.NF},ag),fract(x));float q=clamp(s/${F.SMAX.toFixed(3)},0.,1.)*${(RN - 1).toFixed(1)};int i=int(min(q,${(RN - 2).toFixed(1)}));
 float r=mix(texelFetch(tR,ivec2(i,0),0).r,texelFetch(tR,ivec2(i+1,0),0).r,q-float(i));
 float lo=a.x-${F.OM.toFixed(7)}*max(0.,ag-${F.SCO.toFixed(4)}/a.z);vec3 d=r<2.5?lp(vec3(cos(a.y)*cos(a.x),sin(a.y),-cos(a.y)*sin(a.x)),r):vec3(cos(a.y)*cos(lo),sin(a.y),-cos(a.y)*sin(lo));
 vec4 p=modelViewMatrix*vec4(d*disp(r),1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(sz*uPx*(.6+.8*b.z)*(.6+16./(4.+length(p.xyz))),1.*uPx,7.*uPx);
 vec3 sc=(modelViewMatrix*vec4(0.,0.,0.,1.)).xyz;float bb=dot(sc,normalize(p.xyz));float fr=smoothstep(.9,1.25,dot(sc,sc)-bb*bb);
 al=mix(.28,1.,fr)*smoothstep(0.,.04,ag/life)*smoothstep(1.,.75,ag/life)*smoothstep(uRev,uRev*.8,r)*smoothstep(.15,.8,-p.z)*mix(1.,exp(-a.y*a.y*30.),uEq);k=mix(mix(cS,cF,b.x),b.y>0.?cP:cN,uPol*.8);}`, `uniform float op,uEq;varying vec3 k;varying float al;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(mix(k,vec3(1.),.25*smoothstep(.5,0.,d))*exp(-d*d*3.5)*al*op*(1.+1.6*uEq),1.);}`, { un: Object.assign(op(), { tTr, tR, smax: { value: smax }, sz: { value: size }, uEq: { value: 0 } }) });
    return [new THREE.Points(g, m), m];
  }
  { let [o, m] = wind(15000, 128, 2.1); layer('near', o, m); [o, m] = wind(52000, 2500, 1.7); layer('far', o, m); }

  // ---------- heliospheric current sheet ----------
  const HF = `
uniform float op;varying float vr,vg,vl,y;varying vec3 vp;float gl(float x,float w){float f=abs(fract(x-.5)-.5),d=fwidth(x);return (1.-smoothstep(d*w*.5,d*(w*.5+1.),f))*smoothstep(.55,.12,d);}void main(){vec3 n=normalize(cross(dFdx(vp),dFdy(vp)));float f=abs(dot(n,normalize(vp)));float rim=pow(1.-f,2.);
 float l=.5+.5*dot(n,normalize(vec3(.2,.9,.4)));
 vec3 k=mix(cH*.55,cH,l);k=mix(k,vec3(.9,1.,.95),rim*.35);float li=max(gl(vl/3.,1.6),gl(vl,1.5)*(1.-clamp(uOm/${F.OM.toFixed(6)},0.,1.)))*.9;k=mix(k,vec3(.78,1.,.88),li*.6);float a=(.09+.42*rim+.09*l+li*.24)*smoothstep(uRev,uRev*.86,vr)*smoothstep(.2,2.,length(vp));
 a+=smoothstep(uRev*.94,uRev*.985,vr)*smoothstep(uRev*1.03,uRev*.985,vr)*.25*step(uRev,2400.);
 gl_FragColor=vec4(k,clamp(a,0.,.82)*op);}`;
  { const NU = 240, NV = 260, dA = [], rA = [], gA = [], lA = [], ix = []; const cols = [];
    for (let j = 0; j <= NU; j++) { const lo = j / NU * 2 * Math.PI, la = F.hcsLat(lo), a0 = F.ageOf(lo, la, F.RSS), a1 = F.ageOf(lo, la, F.RMAX * .97); cols.push(1); for (let i = 0; i <= NV; i++) { const a = a0 + (a1 - a0) * Math.pow(i / NV, 1.5), q = F.at(lo, la, a); dA.push(...q.d); rA.push(q.r); gA.push(a); lA.push(j / NU * 12); } }
    for (let j = 0; j < NU; j++) for (let i = 0; i < NV; i++) { const p = j * (NV + 1) + i, q = p + NV + 1; ix.push(p, q, p + 1, q, q + 1, p + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(dA, 3)); g.setAttribute('r', new THREE.Float32BufferAttribute(rA, 1)); g.setAttribute('g', new THREE.Float32BufferAttribute(gA, 1)); g.setAttribute('l', new THREE.Float32BufferAttribute(lA, 1)); g.setIndex(ix);
    const m = FACE(`attribute float r,g,l;varying float vr,vg,vl;varying vec3 vp;varying float y;void main(){vr=r;vg=g;vl=l;y=position.y;vec4 p=modelViewMatrix*vec4(position*disp(r),1.);vp=p.xyz;gl_Position=projectionMatrix*p;}`, HF, { un: op(), side: THREE.DoubleSide, blending: THREE.NormalBlending });
    layer('hcs', new THREE.Mesh(g, m), m).o.renderOrder = 2; }

  // ---------- lembaran "lab": dihitung langsung di GPU, jadi kemiringan & rotasi bisa digeser hidup-hidup ----------
  const AG = `uniform sampler2D tR;
float rS(float s){float q=clamp(s/${F.SMAX.toFixed(3)},0.,1.)*${(RN - 1).toFixed(1)};int i=int(min(q,${(RN - 2).toFixed(1)}));return mix(texelFetch(tR,ivec2(i,0),0).r,texelFetch(tR,ivec2(i+1,0),0).r,q-float(i));}
float hl(float lo){return atan(-tan(uTilt)*cos(lo));}
vec3 dl(float lo,float la){return vec3(cos(la)*cos(lo),sin(la),-cos(la)*sin(lo));}
const float WS=${(F.VS * F.KMS).toFixed(4)},WF=${(F.VF * F.KMS).toFixed(4)},SC=${F.SCO.toFixed(4)};`;
  const agMax = F.sOf(F.RMAX * .97) / (F.VS * F.KMS), ag0 = F.SRSS / (F.VS * F.KMS);
  { const NU = 240, NV = 300, q = [], ix = []; for (let j = 0; j <= NU; j++) for (let i = 0; i <= NV; i++) q.push(j / NU * 2 * Math.PI, ag0 + (agMax - ag0) * Math.pow(i / NV, 1.4), 0);
    for (let j = 0; j < NU; j++) for (let i = 0; i < NV; i++) { const p = j * (NV + 1) + i, z = p + NV + 1; ix.push(p, z, p + 1, z, z + 1, p + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(q, 3)); g.setIndex(ix);
    const m = FACE(AG + `varying float vr,vg,vl,y;varying vec3 vp;void main(){float u=position.x,a=position.y;vr=rS(WS*a);vg=a;vl=u*1.9098593;vec3 c0=vec3(cos(uTilt),-sin(uTilt),0.)*cos(u)+vec3(0.,0.,-1.)*sin(u);float bk=uOm*max(0.,a-SC/WS);vec3 d=vec3(c0.x*cos(bk)-c0.z*sin(bk),c0.y,c0.x*sin(bk)+c0.z*cos(bk));y=d.y;vec4 p=modelViewMatrix*vec4(d*disp(vr),1.);vp=p.xyz;gl_Position=projectionMatrix*p;}`, HF, { un: Object.assign(op(), { tR }), side: THREE.DoubleSide, blending: THREE.NormalBlending });
    layer('labS', new THREE.Mesh(g, m), m).o.renderOrder = 2; }
  // garis yang juga dihitung di GPU. q = (bujur, lintang, umur awal, umur akhir); mode 0 garis medan, mode 1 irisan HCS di satu arah tetap
  function live(name, list, width, mode, frag) { const q = []; for (const [lo, la, amax, n] of list) for (let i = 0; i < n; i++) q.push(lo, la, amax * Math.pow(i / n, 1.4), amax * Math.pow((i + 1) / n, 1.4));
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('q', new THREE.InstancedBufferAttribute(new Float32Array(q), 4)); g.instanceCount = q.length / 4;
    const m = FACE(AG + `attribute vec4 q;uniform float wd;varying float e,r,po,ag,cd;
vec4 at(float a){float W=${mode ? 'WS' : 'abs(q.y)>.4?WF:WS'};r=rS(W*a);float b=uOm*max(0.,a-SC/W);vec3 d=${mode ? 'dl(q.x-uAng,hl(q.x-uAng+b))' : 'dl(q.x-b,q.y)'};return projectionMatrix*modelViewMatrix*vec4(d*disp(r),1.);}
void main(){vec4 b=at(q.w);float r1=r;vec4 a=at(q.z);r=mix(r,r1,position.x);const float n=.03;if(a.w<n||b.w<n){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec2 s=(b.xy/b.w-a.xy/a.w)*uRes;float l=length(s);s=l>1e-4?s/l:vec2(1,0);vec4 p=mix(a,b,position.x);p.xy+=vec2(-s.y,s.x)*position.y*wd*uPx/uRes*2.*p.w;gl_Position=p;e=position.y;cd=p.w;ag=mix(q.z,q.w,position.x);po=dot(dl(q.x,q.y),MA);}`, `uniform float op;varying float e,r,po,ag,cd;void main(){float a=exp(-e*e*5.)*smoothstep(uRev,uRev*.8,r)*smoothstep(2.4,3.,r);vec3 k=vec3(1.);${frag}gl_FragColor=vec4(k*a*op,1.);}`, { un: Object.assign(op(), { tR, wd: { value: width } }) });
    layer(name, new THREE.Mesh(g, m), m).o.renderOrder = 4; }
  { const l = [], amF = F.sOf(F.RMAX * .97) / (F.VF * F.KMS); for (const la of [-55, -32, 32, 55]) for (let j = 0; j < 8; j++) l.push([(j * 45 + (la > 0 ? 22 : 0)) * D, la * D, amF, 200]); live('labL', l, 1.4, 0, 'k=po>0.?cP:cN;a*=.75;');
    live('cut', [[0, 0, agMax, 700]], 3.4, 1, 'k=mix(cH,vec3(1.),.25);'); }
  // cincin batas di source surface: tempat arah medan berbalik, sebelum dibawa wind
  { const p = []; for (let i = 0; i <= 160; i++) p.push({ d: F.dir(i / 160 * 2 * Math.PI, 0), r: 1 }); const [o, m] = ribbon([{ p }], 3.2, 'k=mix(cH,vec3(1.),.3);'); layer('ringB', o, m); }

  // ---------- cakram ekuator: kecepatan & kerapatan ----------
  const pk = [];
  { const NR = 200, pos = [], rA = [], vA = [], nA = [], ix = [], R = i => F.RCO * Math.pow(1500 / F.RCO, i / NR);
    for (let i = 0; i <= NR; i++) { const r = R(i), s = F.sOf(r); for (let j = 0; j <= F.NP; j++) { const ph = j * F.dP; pos.push(...F.dir(ph, 0)); rA.push(r); vA.push((F.samp(F.VE, ph, s) / F.KMS - F.VS) / (F.VF - F.VS)); nA.push(F.samp(F.N, ph, s)); } }
    for (let i = 0; i < NR; i++) for (let j = 0; j < F.NP; j++) { const p = i * (F.NP + 1) + j, q = p + F.NP + 1; ix.push(p, q, p + 1, q, q + 1, p + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); for (const [n, a] of [['r', rA], ['v', vA], ['n', nA]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, 1)); g.setIndex(ix);
    const m = FACE(`attribute float r,v,n;varying float vr,vv,vn,cd;void main(){vr=r;vv=v;vn=n;vec4 p=modelViewMatrix*vec4(position*disp(r),1.);cd=-p.z;gl_Position=projectionMatrix*p;}`, `uniform float op;varying float vr,vv,vn,cd;void main(){float hi=mix(27.,52.,smoothstep(215.,700.,vr));float c=smoothstep(13.,hi,vn);vec3 k=mix(cS*vec3(.95,.78,.7),cF*vec3(.55,.85,1.),smoothstep(.05,.75,vv));k=mix(k,vec3(1.,.80,.52),smoothstep(0.,.35,c));k=mix(k,vec3(1.,.98,.94),smoothstep(.3,.95,c));float a=mix(mix(.30,.42,smoothstep(.05,.75,vv)),.9,c)*smoothstep(1500.,1000.,vr)*smoothstep(12.,60.,vr)*smoothstep(uRev,uRev*.8,vr);gl_FragColor=vec4(k,a*op);}`, { un: op(), side: THREE.DoubleSide, blending: THREE.NormalBlending });
    layer('disc', new THREE.Mesh(g, m), m).o.renderOrder = 1; discUp = E => { const V = g.attributes.v, N = g.attributes.n; let k = 0; for (let i = 0; i <= NR; i++) { const s = F.sOf(R(i)); for (let j = 0; j <= F.NP; j++, k++) { V.array[k] = (F.samp(E.VE, j * F.dP, s) / F.KMS - F.VS) / (F.VF - F.VS); N.array[k] = F.samp(E.N, j * F.dP, s); } } V.needsUpdate = N.needsUpdate = true; };
    // punggung kompresi yang ditinggalkan stream utama, diikuti dari 1 AU keluar
    let prev = 338 * D; for (let r = 215; r <= 1300; r += 12) { const s = F.sOf(r); let best = -1, bp = prev; for (let k = -14; k <= 6; k++) { const ph = prev + k * D, n = F.samp(F.N, ph, s); if (n > best) { best = n; bp = ph; } } prev = bp; pk.push([r, bp, best]); }
    for (let q = 0; q < 6; q++) for (let i = 1; i < pk.length - 1; i++) pk[i][1] = (pk[i - 1][1] + pk[i][1] + pk[i + 1][1]) / 3;
  }
  // forward & reverse shock sebagai tirai di kedua tepi daerah kompresi
  const hw = r => (4.5 + 3.1 * Math.max(0, r / 215 - 1)) * D;
  for (const [nm, sg, c] of [['fs', 1, '#ffe27a'], ['rs', -1, '#ff8bf0']]) { const pos = [], rA = [], hA = [], ix = [], NH = 10; pk.forEach(([r, p], i) => { for (let h = 0; h <= NH; h++) { const q = h / NH * 2 - 1; pos.push(...F.dir(p + sg * hw(r), q * 13 * D)); rA.push(r); hA.push(q); if (i && h) { const n = i * (NH + 1) + h; ix.push(n, n - 1, n - NH - 1, n - 1, n - NH - 2, n - NH - 1); } } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('r', new THREE.Float32BufferAttribute(rA, 1)); g.setAttribute('h', new THREE.Float32BufferAttribute(hA, 1)); g.setIndex(ix);
    const m = FACE(`attribute float r,h;varying float vr,vh;void main(){vr=r;vh=h;gl_Position=projectionMatrix*modelViewMatrix*vec4(position*disp(r),1.);}`, `uniform float op;uniform vec3 kc;varying float vr,vh;void main(){float a=smoothstep(260.,470.,vr)*smoothstep(1300.,900.,vr);float m=exp(-vh*vh*260.);a*=.34*(1.-vh*vh)+m*.95;gl_FragColor=vec4(kc*a*op,1.);}`, { un: Object.assign(op(), { kc: { value: col(c) } }), side: THREE.DoubleSide });
    layer(nm, new THREE.Mesh(g, m), m).o.renderOrder = 3; }

  // ---------- kulit titik sonik ----------
  { const m = FACE(`varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position*disp(${F.RC}),1.);n=normalMatrix*position;v=-p.xyz;gl_Position=projectionMatrix*p;}`, `uniform float op;varying vec3 n,v;void main(){float f=1.-abs(dot(normalize(n),normalize(v)));gl_FragColor=vec4(vec3(.75,.85,1.)*(pow(f,5.)*.75+.025)*op,1.);}`, { un: op(), side: THREE.DoubleSide }); layer('sonic', new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), m), m); }

  // ---------- sumbu ----------
  { const mk = (d, n, c, par) => { const p = [], N = 40; for (let i = 0; i <= N; i++) p.push({ d, r: 1 + i / N * 120 }); const q = []; for (let i = 0; i <= N; i++) q.push({ d: d.map(x => -x), r: 1 + i / N * 120 }); const [o, m] = ribbon([{ p }, { p: q }], 2.2, `k=vec3(${c});a*=smoothstep(121.,40.,r)*step(.35,fract(log(r)*5.))/smoothstep(uRev,uRev*.8,r)*.9;if(uRev<r)discard;`); layer(n, o, m, par); };
    mk([0, 1, 0], 'axR', '1.,1.,1.', scene); mk(F.MA, 'axM', '.35,.94,.64', rot); }

  // ---------- Bumi, orbit, Jupiter ----------
  const earth = new THREE.Group(); scene.add(earth);
  { const m = FACE(`varying vec3 n,q;varying vec3 v;void main(){q=position;n=normalize(position);vec4 p=modelViewMatrix*vec4(position,1.);v=(viewMatrix*vec4(-1.,0.,0.,0.)).xyz;vN=normalMatrix*position;vV=-p.xyz;gl_Position=projectionMatrix*p;}`.replace('varying vec3 v;', 'varying vec3 v,vN,vV;'), `uniform float op;varying vec3 n,q,v,vN,vV;void main(){vec3 d=normalize(q);float s=uTime*.25;d.xz=mat2(cos(s),-sin(s),sin(s),cos(s))*d.xz;float l=smoothstep(.5,.56,fbm(d*2.4+4.));float c=smoothstep(.52,.72,fbm(d*vec3(3.,6.,3.)+9.));
 vec3 k=mix(vec3(.03,.16,.42),vec3(.16,.34,.13),l);k=mix(k,vec3(.92),c*.8);k=mix(k,vec3(.9),smoothstep(.86,.93,abs(d.y)));float L=dot(normalize(vN),normalize(v));k*=.30+1.15*smoothstep(-.2,.5,L);
 float f=pow(1.-max(dot(normalize(vN),normalize(vV)),0.),2.6);k+=vec3(.25,.55,1.)*f*(.25+.9*smoothstep(-.4,.4,L));gl_FragColor=vec4(k,op);}`, { un: op(), blending: THREE.NormalBlending, depthWrite: true });
    layer('earth', new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), m), m, earth);
    const ring = (r, n, c) => { const p = []; for (let i = 0; i <= 200; i++) p.push({ d: F.dir(i / 200 * 2 * Math.PI, 0), r }); const [o, mm] = ribbon([{ p }], 1.2, `k=${c};a*=.55/max(smoothstep(uRev,uRev*.8,r),.001);if(uRev<r)discard;`); layer(n, o, mm, scene); }; ring(F.AU, 'orbE', 'vec3(.55,.75,1.)'); ring(F.AU * 5.2, 'orbJ', 'vec3(.8,.7,.55)'); }

  // ---------- dua gumpal: Si Lambat & Si Cepat ----------
  const spr = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.16, 'rgba(255,255,255,.95)'); g.addColorStop(.24, 'rgba(255,255,255,.35)'); g.addColorStop(.55, 'rgba(255,255,255,.09)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const P = {}; for (const [n, c] of [['f', C.fast], ['s', C.slow]]) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: spr, color: c, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 })); scene.add(s); s.renderOrder = 5;
    const NT = 60, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NT * 3), 3)); const cc = new Float32Array(NT * 3); for (let i = 0; i < NT; i++) { const k = Math.pow(1 - i / NT, 1.6); cc.set([c.r * k, c.g * k, c.b * k], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(cc, 3));
    const l = new THREE.Line(g, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); l.frustumCulled = false; scene.add(l); P[n] = { s, l, NT, lon: n === 'f' ? 0 : 60 * D, age: 0, vis: 0, r: 1, v: 0, pos: new V3() }; }
  const LAG = 60 * D / F.OM + F.SCO / F.KMS * (1 / F.VS - 1 / F.VF); // supaya keduanya di jalur radial yang sama
  // manik: gumpal yang lepas tiap hari dari titik asal yang sama
  const BN = 22, beads = []; const bseg = new THREE.BufferGeometry(); bseg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(BN * 6), 3)); bseg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(BN * 6), 3));
  const bl = new THREE.LineSegments(bseg, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); bl.frustumCulled = false; scene.add(bl);
  for (let i = 0; i < BN; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: spr, color: '#ffffff', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 })); scene.add(s); beads.push(s); }
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: spr, color: '#ffb866', blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: .8 })); scene.add(glow);

  const Y = new V3(0, 1, 0);
  const place = (d, r, a, out = new V3()) => out.set(...d).multiplyScalar(disp(r)).applyAxisAngle(Y, a);        // kerangka Matahari -> ruang
  return { discUp, U, C, L, P, LAG, scene, cam, rot, ren, sun, earth, glow, beads, bl, BN, disp, undisp, place, spr, star: W_star, hw, ridge: r => { const i = Math.max(0, Math.min(pk.length - 1, Math.round((r - 215) / 12))); return pk[i][1]; } };
})();
