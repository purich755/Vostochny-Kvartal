// Проход в ресторан: дом в сумерках → резная дверь → зал → закат. Настоящие фото и видео, чистый WebGL
(() => {
  const root = document.querySelector('[data-enter]'); if (!root) return;
  const cv = root.querySelector('canvas'), RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (RM) { document.documentElement.classList.add('flat'); return; }
  const gl = cv.getContext('webgl', { alpha: false, antialias: true, powerPreference: 'high-performance' });
  if (!gl) { document.documentElement.classList.add('flat'); return; }
  const narrow = () => innerWidth / innerHeight < .72, M = narrow();
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), seg = (p, a, b) => clamp((p - a) / (b - a)), ss = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;

  /* ---------- шейдеры ---------- */
  const full = 'attribute vec2 a;varying vec2 p;void main(){p=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
  const lib = 'precision highp float;varying vec2 p;uniform float T,A;float h1(vec2 q){return fract(sin(dot(q,vec2(41.3,289.1)))*43758.5453);}\n';

  const FACADE = lib + `
uniform sampler2D tex,msk;uniform vec4 crop;uniform vec2 cov,foc,tgt,mouse;uniform float zoom,alpha,blur,neon;
vec4 I(vec2 u){return texture2D(tex,clamp((u-crop.xy)/crop.zw,vec2(.001),vec2(.999)));}
vec2 look(vec2 s,float z){vec2 u0=foc+(s-.5)*cov,u=tgt+(u0-tgt)/z;
  for(int i=0;i<3;i++){float d=texture2D(msk,u).r;float k=1.+(z-1.)*(.93+d*.2);u=tgt+(u0-tgt)/k-mouse*(d-.12)*.02;}return u;}
vec3 shade(vec2 u){vec3 m=texture2D(msk,u).rgb;vec3 c=I(u).rgb;
  float sky=m.g;if(sky>.01){float a=fract(T*.022),b=fract(T*.022+.5);vec2 v=vec2(.05,-.004)*(1.-u.y);
    vec2 ua=u-v*(a-.5),ub=u-v*(b-.5);vec3 sa=mix(c,I(ua).rgb,smoothstep(.5,1.,texture2D(msk,ua).g)),sb=mix(c,I(ub).rgb,smoothstep(.5,1.,texture2D(msk,ub).g));c=mix(c,mix(sa,sb,abs(a*2.-1.)),smoothstep(.3,1.,sky));}
  float l=max(c.r,c.g);float warm=step(c.b+.12,c.r);float r=.0042;vec3 n=(I(u+vec2(r,0.)).rgb+I(u-vec2(r,0.)).rgb+I(u+vec2(0.,r*1.5)).rgb+I(u-vec2(0.,r*1.5)).rgb)*.25;
  float tw=smoothstep(.12,.34,l-max(n.r,n.g))*warm;float ph=sin(u.x*211.)*3.1+sin(u.y*167.)*2.7;c*=1.+tw*.42*sin(T*2.1+ph);
  vec2 q=(u-vec2(.383,.262))/vec2(.212,.112);float slope=q.y-q.x*.36;float in1=smoothstep(-.03,.03,q.x)*smoothstep(1.03,.97,q.x)*smoothstep(-.02,.05,slope)*smoothstep(.72,.62,slope);
  float red=smoothstep(.16,.42,c.r-c.g*.92)*in1;vec3 off=vec3(dot(c,vec3(.12,.2,.2)))*vec3(1.1,.8,.75);c=mix(c,mix(off,c*1.12,neon),red);
  c+=vec3(.16,.02,.03)*in1*(neon-1.)*.5*(1.-red);
  return c;}
void main(){vec3 c;if(blur<.004)c=shade(look(p,zoom));else{c=vec3(0.);float w=0.;float j=h1(p*917.+T);for(int i=0;i<10;i++){float k=(float(i)+j)/10.;float z=zoom*(1.-blur*k);c+=shade(look(p,z));w+=1.;}c/=w;}
  vec2 e=p-.5;c*=1.-dot(e,e)*.34;gl_FragColor=vec4(c*alpha,alpha);}`;

  const ROOM = lib + `
uniform sampler2D tex,win,msk,vid;uniform vec4 crop;uniform vec2 cov,foc,tgt,mouse,vcov;uniform float zoom,vz,vdy,late,gone,blur,lum;
vec3 V(vec2 s){vec2 u=vec2(.5)+(s-.5)*vcov/vz;u.y+=vdy;return texture2D(vid,clamp(u,vec2(.002),vec2(.998))).rgb;}
vec4 hall(vec2 s,float z){vec2 u0=foc+(s-.5)*cov,u=tgt+(u0-tgt)/z;
  for(int i=0;i<3;i++){float d=texture2D(msk,u).r;float k=1.+(z-1.)*(.8+d*.55);u=tgt+(u0-tgt)/k-mouse*(d+.06)*.02;}
  float f=texture2D(msk,u).g,am=sin(clamp(u.y/.76,0.,1.)*3.1416);
  u.x+=f*am*(sin(T*.62+u.y*5.2+u.x*7.)*.0036+sin(T*1.1+u.y*11.-u.x*19.)*.0012);
  vec2 c=(u-crop.xy)/crop.zw;vec3 t=texture2D(tex,clamp(c,vec2(.001),vec2(.999))).rgb;float a=texture2D(win,clamp(u,vec2(.001),vec2(.999))).r;
  float g=dot(t,vec3(.3,.59,.11));vec3 e=mix(t*vec3(1.02,.82,.62),t*vec3(.84,.57,.44),late);e=mix(e,e*e*1.25,late*.45);
  e+=f*vec3(.15,.07,.02)*g*(1.1-late*.3);float hz=smoothstep(.5,.0,abs(u.x-.5))*smoothstep(1.,.45,u.y);e+=vec3(.10,.042,.012)*hz*g*(1.-late*.2);
  return vec4(e,1.-a);}
void main(){vec4 h;if(blur<.004)h=hall(p,zoom);else{h=vec4(0.);float j=h1(p*731.+T);for(int i=0;i<8;i++){vec4 q=hall(p,zoom*(1.-blur*(float(i)+j)/8.));h+=vec4(q.rgb*q.a,q.a);}h/=8.;h.rgb/=max(h.a,.001);}
  vec3 v=V(p);vec3 c=mix(v,h.rgb,h.a*(1.-gone));vec2 e=p-.5;c*=1.-dot(e,e)*.3*(1.-gone);gl_FragColor=vec4(c*lum,1.);}`;

  const SOLIDV = 'attribute vec3 v;attribute vec2 uv;uniform mat4 mvp;varying vec2 p;varying vec3 w;void main(){p=uv;w=v;gl_Position=mvp*vec4(v,1.);}';
  const WALL = lib + `varying vec3 w;uniform sampler2D tex;
void main(){float x=abs(w.x)/1.485,y=1.-w.y/3.906;float u=1.-x,sh=1.;
  if(u<0.){float row=floor((y*3906.+4.)/76.5);float k=mod(-u+(h1(vec2(row,sign(w.x)))*.26)*smoothstep(0.,.02,-u),.25);u=k<.125?k:.25-k;u+=.003;}u=clamp(u,.002,.998);
  if(y<.002){sh=1.-clamp(-y*3.,0.,.82);y=.1+mod(-y,.05);u=min(u,.12);}
  vec4 c=texture2D(tex,vec2(u,clamp(y,.001,.999)));if(c.a<.02)discard;
  float l=max(c.r,c.g);float ph=w.x*8.+w.y*11.;float tw=smoothstep(.86,1.,l)*step(c.b+.16,c.r);
  vec3 o=c.rgb*(1.+tw*(.3*sin(T*2.2+ph)));o*=mix(vec3(1.),vec3(.8,.86,1.04),clamp((abs(w.x)-1.2)*.8,0.,.7));o*=1.-.8*smoothstep(1.15,3.6,abs(w.x));
  gl_FragColor=vec4(o*sh*A*c.a,A*c.a);}`;
  const LEAF = lib + `varying vec3 w;uniform sampler2D tex;uniform float lit,edge;
void main(){vec4 c=texture2D(tex,p);vec3 o=c.rgb/max(c.a,.02);if(edge>.5){float g=h1(vec2(floor(p.y*420.),1.))*.06+sin(p.y*230.)*.02;gl_FragColor=vec4((vec3(.33,.17,.08)+g)*lit*A,A);return;}
  float a=smoothstep(.32,.95,c.a);float glass=1.-a;vec3 g=c.rgb*1.5*.38+vec3(.07,.05,.04);float al=mix(.42,1.,a);
  vec3 k=mix(g,c.rgb*lit,a);gl_FragColor=vec4(k*al*A,al*A);}`;

  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const prog = (v, f) => { const o = gl.createProgram(); gl.attachShader(o, sh(gl.VERTEX_SHADER, v)); gl.attachShader(o, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(o); if (!gl.getProgramParameter(o, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(o)); const u = {}; for (let i = 0, n = gl.getProgramParameter(o, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(o, i); u[a.name] = gl.getUniformLocation(o, a.name); } return { o, u }; };
  let F, R, W, L; try { F = prog(full, FACADE); R = prog(full, ROOM); W = prog(SOLIDV, WALL); L = prog(SOLIDV, LEAF); } catch (e) { console.error('hero', e.message); document.documentElement.classList.add('flat'); return; }
  const buf = d => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); return b; };
  const quad = buf([-1, -1, 1, -1, -1, 1, 1, 1]);
  const box = (x0, x1, y0, y1, z) => buf([x0, y0, z, 0, 1, x1, y0, z, 1, 1, x0, y1, z, 0, 0, x1, y1, z, 1, 0]);
  const DW = .646, DH = 1.973, TH = .055;
  const wallB = box(-7, 7, 0, 6.4, 0), leafB = box(0, DW, 0, DH, -.02), edgeB = buf([DW, 0, -.02, 0, 1, DW, 0, -.02 - TH, 1, 1, DW, DH, -.02, 0, 0, DW, DH, -.02 - TH, 1, 0]), backB = buf([DW, 0, -.02 - TH, 1, 1, 0, 0, -.02 - TH, 0, 1, DW, DH, -.02 - TH, 1, 0, 0, DH, -.02 - TH, 0, 0]);

  /* ---------- текстуры ---------- */
  const ready = {}; const texs = {};
  const mk = n => { const t = texs[n] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([20, 8, 6, 255])); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
  const up = (n, src, pre) => { gl.bindTexture(gl.TEXTURE_2D, texs[n]); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!pre); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); };
  const load = async (n, url, pre) => { mk(n); const im = new Image(); im.decoding = 'async'; im.src = url; await im.decode(); up(n, im, pre); ready[n] = 1; };
  const S = 'assets/scene/', V = root.dataset;
  mk('vid');
  let vid = null, vidOn = false;
  const startVid = () => { if (vid) return; vid = root.querySelector('video'); const s = M ? 'sunset-m' : 'sunset', av1 = vid.canPlayType('video/mp4; codecs="av01.0.08M.08"') === 'probably'; vid.src = `assets/video/${s}${av1 ? '.av1' : ''}.mp4`; vid.muted = true; vid.play().catch(() => { }); };
  const later = async () => { const im = new Image(); im.src = 'assets/video/' + (M ? 'sunset-m.jpg' : 'sunset.jpg'); im.decode().then(() => { if (!vidOn) up('vid', im); ready.vid = 1; }); await load('leaf', S + 'leaf.webp'); await load('wall', S + 'wall.webp', true); await Promise.all([load('hall', S + (M ? 'hall-m.webp' : 'hall.webp')), load('win', S + 'hall-win.webp'), load('hm', S + 'hall-mask.webp')]); ready.all = 1; };

  /* ---------- кадр ---------- */
  let w = 0, h = 0, asp = 1, top = 0, len = 1;
  const size = () => { const r = cv.getBoundingClientRect(); w = r.width; h = r.height; asp = w / h; let d = Math.min(devicePixelRatio || 1, M ? 2 : 1.6); d = Math.min(d, Math.sqrt(3.4e6 / (w * h))); cv.width = Math.round(w * d); cv.height = Math.round(h * d); gl.viewport(0, 0, cv.width, cv.height); const b = root.getBoundingClientRect(); top = b.top + scrollY; len = root.offsetHeight - innerHeight * (1 + (+V.tail || 0)); };
  const cover = (ia, z = 1) => asp > ia ? [1 / z, ia / asp / z] : [asp / ia / z, 1 / z];
  const mul = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++)for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++)s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; };
  const FOV = Math.tan(20 * Math.PI / 180);
  const persp = () => { const f = 1 / FOV, n = .02, r = 60; return new Float32Array([f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (r + n) / (n - r), -1, 0, 0, 2 * r * n / (n - r), 0]); };
  const tr = (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
  const ry = a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); }, sx = k => new Float32Array([k, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  const bind = (n, u, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, texs[n]); gl.uniform1i(u, i); };
  const flat2 = P => { gl.useProgram(P.o); gl.bindBuffer(gl.ARRAY_BUFFER, quad); const a = gl.getAttribLocation(P.o, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0); };
  const solid = (P, b, m) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); const a = gl.getAttribLocation(P.o, 'v'), c = gl.getAttribLocation(P.o, 'uv'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 3, gl.FLOAT, false, 20, 0); if (c >= 0) { gl.enableVertexAttribArray(c); gl.vertexAttribPointer(c, 2, gl.FLOAT, false, 20, 12); } gl.uniformMatrix4fv(P.u.mvp, false, m); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };

  let p = 0, mx = 0, my = 0, tx = 0, ty = 0, on = false, t0 = 0, shown = false, last = 0;
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
  let lastLv = 0; const e4 = root.querySelector('.e4');
  const txt = [...root.querySelectorAll('[data-at]')].map(el => ({ el, r: el.dataset.at.split(',').map(Number) }));
  // вывеска зажигается, как настоящий неон: пара вспышек, потом ровный свет
  const neon = t => t < .5 ? 0 : t < .58 ? .9 : t < .72 ? .1 : t < .8 ? .75 : t < 1.05 ? .06 : t < 1.12 ? 1 : t < 1.2 ? .35 : .94 + .06 * Math.sin(t * 9) * Math.sin(t * 2.3);

  function frame(now) {
    if (!on) return; requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; const T = now / 1000;
    let q = clamp((scrollY - top) / len); if (!ready.all) q = Math.min(q, .2); p += (q - p) * (1 - Math.exp(-dt * 11)); if (Math.abs(q - p) < 1e-5) p = q;
    mx += (tx - mx) * dt * 3; my += (ty - my) * dt * 3;
    if (p > .16) startVid();
    if (vid && vid.readyState >= 2 && p > .28) { if (vid.paused) vid.play().catch(() => { }); up('vid', vid); vidOn = true; }
    const z = Math.exp(ss(seg(p, .03, .34)) * Math.log(5.4)), fa = 1 - ss(seg(p, .245, .325)), zb = Math.sin(seg(p, .1, .36) * Math.PI) * .16;
    gl.disable(gl.BLEND); gl.clearColor(.1, .04, .03, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    if (fa < .999) {
      const go = ss(seg(p, .47, .665)), stand = seg(p, .56, .8), out = seg(p, .8, .945), oe = out * out * out, hz = 1.02 + .1 * stand + .05 * go, zoom = hz * Math.exp(oe * 2.3), gone = ss(seg(p, .885, .94));
      flat2(R); const u = R.u, c = cover(1.5);
      gl.uniform2f(u.cov, ...c); gl.uniform2f(u.foc, .5, asp > 1.5 ? .47 : .5); gl.uniform2f(u.tgt, .512, .4); gl.uniform4f(u.crop, ...(M ? [.285, 0, .43, 1] : [0, 0, 1, 1])); gl.uniform2f(u.mouse, M ? 0 : mx, M ? 0 : my);
      const vc = cover(M ? 778 / 1080 : 16 / 9), vz = mix(1.13, 1.0, oe); gl.uniform2f(u.vcov, ...vc); gl.uniform1f(u.vz, vz);
      // горизонт видео совмещается с горизонтом в зале, на выходе встаёт на своё место
      const hy = .5 + (.4 + (.465 - .4) * 1 - (asp > 1.5 ? .47 : .5)) / c[1], sy = .5 + (.4 - (asp > 1.5 ? .47 : .5)) / c[1]; const horizon = sy + (hy - sy) * hz; const want = .525 - (.5 + (horizon - .5) * vc[1] / vz);
      gl.uniform1f(u.vdy, clamp(want, -.06, .06) * (1 - ss(out))); gl.uniform1f(u.zoom, zoom); gl.uniform1f(u.late, ss(seg(p, .5, .8))); gl.uniform1f(u.gone, gone); gl.uniform1f(u.blur, oe * .3 * (1 - gone)); gl.uniform1f(u.lum, mix(.8, 1, go)); gl.uniform1f(u.T, T);
      bind('hall', u.tex, 0); bind('win', u.win, 1); bind('hm', u.msk, 2); bind('vid', u.vid, 3); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (p < .7) {
        const st = Math.max(4.9, 2.36 / (2 * FOV * asp)), a = seg(p, .24, .42), d = mix(Math.min(st * 1.18, asp < 1 ? 5.3 : 99), Math.min(st * .86, 4.7), 1 - (1 - a) * (1 - a)) * (1 - ss(seg(p, .43, .67))) + mix(0, -.2, ss(seg(p, .43, .67)));
        const hh = Math.max(d, .02) * FOV, cy = Math.max(hh * .999, mix(1.62, 1.06, ss(seg(p, .4, .6)))), P = mul(persp(), tr(-mx * .05 * Math.min(d, 1), -cy, -d));
        const open = ss(seg(p, .4, .6)) * 1.92;
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        if (d > -.1) {
          gl.useProgram(L.o); gl.uniform1f(L.u.A, 1); bind('leaf', L.u.tex, 0); if (L.u.T) gl.uniform1f(L.u.T, T);
          for (const s of [-1, 1]) {
            const m = mul(P, mul(tr(s * DW, 0, 0), mul(sx(-s), ry(open)))), lit = mix(1, .55, Math.sin(open * .82)) + open * .06;
            const side = Math.cos(open) * d - Math.sin(open) * -DW; // какая сторона створки видна
            gl.uniform1f(L.u.edge, 1); gl.uniform1f(L.u.lit, 1.1); solid(L, edgeB, m);
            gl.uniform1f(L.u.edge, 0); gl.uniform1f(L.u.lit, lit); solid(L, side > 0 ? leafB : backB, m);
          }
          gl.useProgram(W.o); gl.uniform1f(W.u.A, 1); gl.uniform1f(W.u.T, T); bind('wall', W.u.tex, 0); solid(W, wallB, P);
        }
      }
    }
    if (fa > .001) {
      flat2(F); const u = F.u, ia = 3600 / 2395, c = cover(ia); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const near = asp < 1 ? .478 : .5, fx = clamp(near, c[0] / 2, 1 - c[0] / 2), k = ss(seg(p, .03, .34));
      gl.uniform2f(u.cov, ...c); gl.uniform2f(u.foc, mix(fx, .431, k), mix(asp > ia ? .47 : .5, .46, k)); gl.uniform2f(u.tgt, .431, .46); gl.uniform4f(u.crop, ...(M ? [.24, 0, .5544, 1] : [0, 0, 1, 1]));
      gl.uniform2f(u.mouse, mx, my * .6); gl.uniform1f(u.zoom, z * 1.015); gl.uniform1f(u.alpha, fa); gl.uniform1f(u.blur, zb); gl.uniform1f(u.T, T); gl.uniform1f(u.neon, neon(T - t0));
      bind('fac', u.tex, 0); bind('fm', u.msk, 1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    for (const { el, r } of txt) { const i = r[0] < 0 ? 1 : ss(seg(p, r[0], r[1])), o = r[2] > 1 ? 0 : ss(seg(p, r[2], r[3])), v = i * (1 - o); if (el._v !== v) { el._v = v; el.style.opacity = v; el.style.visibility = v < .01 ? 'hidden' : 'visible'; el.style.transform = `translate3d(0,${(1 - i) * 46 - o * 30}px,0) scale(${1 + o * .12})`; } }
    root.classList.toggle('deep', p > .06); const lv = clamp((scrollY - top - len) / (h * .62)); if (lv !== lastLv) { lastLv = lv; e4.style.translate = `0 ${-lv * 90}px`; e4.style.filter = lv > 0 ? `opacity(${1 - lv})` : ''; }
    if (!shown) { shown = true; cv.classList.add('on'); }
  }
  const run = v => { if (v === on) return; on = v; if (on) { last = performance.now(); requestAnimationFrame(frame); } else if (vid) vid.pause(); };
  addEventListener('resize', () => { size(); });
  window.__enter = { get p() { return p; }, ready, size };
  (async () => {
    size(); await Promise.all([load('fac', S + (M ? 'facade-m.webp' : 'facade.webp')), load('fm', S + 'facade-mask.webp')]); t0 = performance.now() / 1000;
    new IntersectionObserver(e => run(e[0].isIntersecting)).observe(root.querySelector('.stage')); later();
  })().catch(e => { console.error('hero', e); document.documentElement.classList.add('flat'); });
})();
