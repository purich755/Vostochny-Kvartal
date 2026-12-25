(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], de = document.documentElement;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches, wide = matchMedia('(min-width: 901px)'), fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ss = t => t * t * (3 - 2 * t), seg = (p, a, b) => clamp((p - a) / (b - a)), mix = (a, b, t) => a + (b - a) * t;
  gsap.registerPlugin(ScrollTrigger, SplitText); ScrollTrigger.config({ ignoreMobileResize: true });
  if (RM) de.classList.add('no-pin');

  /* ---------- плавный скролл ---------- */
  let lenis = null;
  if (!RM && fine) { lenis = window.__lenis = new Lenis({ lerp: .11, wheelMultiplier: 1 }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
  const go = el => { const y = el.id === 'top' ? 0 : el.getBoundingClientRect().top + scrollY + (el.id === 'kazan' ? $('.kz-body', el).getBoundingClientRect().top - el.getBoundingClientRect().top : 0); lenis ? lenis.scrollTo(y, { duration: 1.6 }) : scrollTo({ top: y, behavior: RM ? 'auto' : 'smooth' }); };
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const t = $(a.getAttribute('href')); if (!t) return; e.preventDefault(); menu(false); go(t); t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); });

  /* ---------- шапка ---------- */
  const top = $('[data-top]'), burger = $('.burger'); let ly = 0;
  const menu = v => { de.classList.toggle('menu-on', v); burger.setAttribute('aria-expanded', v); $('span', burger).textContent = v ? 'Закрыть' : 'Меню'; lenis && (v ? lenis.stop() : lenis.start()); document.body.style.overflow = v ? 'hidden' : ''; };
  burger.addEventListener('click', () => menu(!de.classList.contains('menu-on'))); addEventListener('keydown', e => e.key === 'Escape' && menu(false)); wide.addEventListener('change', () => menu(false));
  const hero = $('.enter');
  const bar = () => { const y = scrollY, inHero = y < hero.offsetHeight - innerHeight * 1.5; if (Math.abs(y - ly) > 6) { top.classList.toggle('up', y > ly && y > 120); ly = y; } top.classList.toggle('solid', !inHero); };
  addEventListener('scroll', bar, { passive: true }); bar();

  /* ---------- время казана, по Сочи ---------- */
  const min = () => { const t = new Date(Date.now() + 3 * 36e5); return t.getUTCHours() * 60 + t.getUTCMinutes(); }, nb = '\u00a0';
  const plov = () => {
    const m = min(), o = [780, 1140], now = o.find(x => m >= x && m < x + 45), nx = o.find(x => x > m), e2 = $('.e2'); let l, s;
    if (now) { l = 'Казан только что открыли. <b>Плов горячий, успевайте</b>'; s = 'Казан открыт прямо сейчас'; }
    else if (nx) { const d = nx - m, hh = Math.floor(d / 60), mm = d % 60, w = `через${nb}${hh ? hh + nb + 'ч' : ''}${hh && mm ? nb : ''}${mm ? mm + nb + 'мин' : ''}`; l = `Казан откроем в${nb}${nx / 60}:00, <b>${w}</b>`; s = `Следующий в${nb}${nx / 60}:00, ${w}`; }
    else { l = 'Следующий казан с пловом <b>завтра в' + nb + '13:00</b>'; s = 'Следующий завтра в' + nb + '13:00'; }
    $('[data-plov]').innerHTML = l; $('[data-plov-short]').textContent = s; e2.textContent = m >= 600 ? e2.dataset.open : e2.dataset.shut;
  }; plov(); setInterval(plov, 20000);

  /* ---------- видео: грузим рядом с экраном, играем только на экране ---------- */
  const probe = document.createElement('video'), av1 = probe.canPlayType('video/mp4; codecs="av01.0.08M.08"') === 'probably';
  const src = v => { if (v.src) return; v.src = `assets/video/${v.dataset.lazy}${av1 && !('h264' in v.dataset) ? '.av1' : ''}.mp4`; v.addEventListener('error', () => { if (v.src.includes('.av1')) { v.src = v.src.replace('.av1', ''); v._on && v.play().catch(() => { }); } }); };
  let warmed = false; const ahead = v => { if (!v.closest('.ac') || !wide.matches || v.closest('.ac.on')) { v.preload = 'auto'; src(v); } }; addEventListener('warm', () => $$('video[data-lazy]').forEach(v => v._near && ahead(v)), { once: true });
  const near = new IntersectionObserver(es => es.forEach(e => { const v = e.target; v._near = e.isIntersecting; if (v._near && warmed === 2) ahead(v); }), { rootMargin: '900px 300px' });
  const play = new IntersectionObserver(es => es.forEach(e => { const v = e.target, ac = v.closest('.ac'); v._on = e.isIntersecting; if (v._on && !RM && (!ac || !wide.matches || ac.classList.contains('on'))) { src(v); v.play().catch(() => { }); } else v.pause(); }), { threshold: .05 });
  $$('video[data-lazy]').forEach(v => { near.observe(v); play.observe(v); });
  // соседние окна кухни докачиваем по одному, пока гость смотрит на первое
  let kit = false, asked = false; if (wide.matches && !RM) new IntersectionObserver(e => {
    kit = e[0].isIntersecting; if (!kit || asked) return; asked = true; const q = $$('.ac video');
    const nx = () => { if (!kit) { asked = false; return; } const v = q.shift(); if (!v) return; if (v.readyState > 3) return nx(); let d = 0; const go = () => d++ || nx(); v.addEventListener('canplaythrough', go, { once: true }); setTimeout(go, 9000); v.preload = 'auto'; src(v); };
    warmed === 2 ? nx() : addEventListener('warm', nx, { once: true });
  }, { rootMargin: '30% 0px' }).observe($('.ac-row'));

  /* ---------- предзагрузка: сцена входа первая, дальше казан и фото по порядку ---------- */
  const poster = v => { if (v.dataset.poster) { v.poster = v.dataset.poster; v.removeAttribute('data-poster'); } };
  const posters = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { poster(e.target); posters.unobserve(e.target); } }), { rootMargin: '1800px 1200px' });
  $$('video[data-poster]').forEach(v => posters.observe(v));
  // лента залов едет вбок: её фото нужны заранее все сразу
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); $$('.halls img').forEach(i => { i.fetchPriority = 'high'; i.loading = 'eager'; }); } }, { rootMargin: '250% 0px' }).observe($('.halls'));
  const warm = () => {
    if (warmed || (navigator.connection && navigator.connection.saveData)) return; warmed = true; let left = 4;
    const q = $$('img[loading=lazy],video[data-poster]');
    const nx = () => {
      const n = q.shift(); if (!n) { if (!--left) { warmed = 2; dispatchEvent(new Event('warm')); } return; }
      if (n.tagName === 'VIDEO') { const i = new Image(); i.onload = i.onerror = () => { poster(n); nx(); }; i.src = n.dataset.poster || n.poster; return; }
      if (n.complete && n.naturalWidth) return nx();
      n.addEventListener('load', nx, { once: true }); n.addEventListener('error', nx, { once: true }); n.loading = 'eager';
    };
    for (let i = 0; i < 4; i++) nx();
  };
  const t0 = performance.now(), wait = setInterval(() => { const E = window.__enter; if (document.readyState === 'complete' && ((E && E.ready && E.ready.all) || de.classList.contains('flat') || performance.now() - t0 > 9000)) { clearInterval(wait); warm(); } }, 250);

  /* ---------- арка: контур в пикселях ---------- */
  const arch = (x, y, w, h) => { const p = (a, b) => `${(x + a * w).toFixed(1)} ${(y + b * w).toFixed(1)}`, b = (y + h).toFixed(1); return `path("M${x.toFixed(1)} ${b}V${(y + .56 * w).toFixed(1)}C${p(0, .32)} ${p(.13, .2)} ${p(.3, .125)}C${p(.4, .08)} ${p(.46, .05)} ${p(.5, 0)}C${p(.54, .05)} ${p(.6, .08)} ${p(.7, .125)}C${p(.87, .2)} ${p(1, .32)} ${p(1, .56)}V${b}Z")`; };
  const shape = () => $$('.kz-arch,.ev-main').forEach(e => e.style.setProperty('--arch', arch(0, 0, e.offsetWidth, e.offsetHeight))); shape();
  new ResizeObserver(shape).observe($('.kz-arch')); new ResizeObserver(shape).observe($('.ev-main'));

  /* ---------- казан: съёмка варки под скроллом ---------- */
  (() => {
    const sec = $('[data-kazan]'), body = $('.kz-body', sec), arc = $('.kz-arch', sec), cv = $('canvas', arc), g = cv.getContext('2d', { alpha: false }), st = $$('.kz-steps li', sec), full = $('.kz-full', sec), fin = $('.kz-fin', sec), N = 122, dir = innerWidth < 901 ? 'assets/kazan/m/' : 'assets/kazan/', im = [];
    if (innerWidth < 901) { cv.width = 600; cv.height = 750; }
    if (RM) { const s = [6, 20, 42, 62, 72, 100]; st.forEach(l => l.classList.add('on')); full.style.display = 'none'; const i = new Image(); i.src = dir + String(s[5]).padStart(3, '0') + '.webp'; i.onload = () => { g.drawImage(i, 0, 0, cv.width, cv.height); cv.classList.add('on'); }; return; }
    // сначала каждый восьмой кадр, потом всё остальное: прокрутка работает сразу
    const order = []; for (const k of [8, 4, 2, 1]) for (let i = 0; i < N; i += k) if (!order.includes(i)) order.push(i);
    let started = false; const start = () => { if (started) return; started = true; let k = 0; const next = () => { if (k >= order.length) return; const i = order[k++], o = new Image(); o.src = dir + String(i).padStart(3, '0') + '.webp'; o.decode().then(() => { im[i] = o; last = -1; }).catch(() => { }).finally(next); }; for (let j = 0; j < 6; j++) next(); }; addEventListener('warm', start, { once: true });
    new IntersectionObserver((e, o) => e[0].isIntersecting && (start(), o.disconnect()), { rootMargin: '250% 0px' }).observe(sec);
    const got = (i, d) => { for (; i >= 0 && i < N; i += d) if (im[i]) return i; return -1; };
    // доли скролла на шаг: кадры начала шага
    const F = [0, 13.4, 24.5, 57.5, 65.6, 85.6, 113, 121], P = [0, .13, .27, .47, .58, .74, .92, 1]; let last = -1, cur = -1, p = 0, on = false, raf = 0;
    const draw = f => { const a = got(Math.floor(f), -1), b = got(Math.ceil(f), 1), i = a < 0 ? b : a; if (i < 0) return; g.globalAlpha = 1; g.drawImage(im[i], 0, 0, cv.width, cv.height); if (b > i) { const t = (f - i) / (b - i); if (t > .02) { g.globalAlpha = t; g.drawImage(im[b], 0, 0, cv.width, cv.height); } } cv.classList.add('on'); };
    const tick = () => {
      if (!on) return; raf = requestAnimationFrame(tick); const r = body.getBoundingClientRect(), len = r.height - innerHeight * 2, q = clamp(-r.top / len); p += (q - p) * .16; if (Math.abs(q - p) < 2e-4) p = q;
      const c = clamp(p / .74); let k = 0; while (k < 6 && c > P[k + 1]) k++; const f = mix(F[k], F[k + 1], seg(c, P[k], P[k + 1])); if (Math.abs(f - last) > .015) { draw(f); last = f; }
      const s = Math.min(k, 5); if (s !== cur) { cur = s; st.forEach((l, i) => l.classList.toggle('on', i === s)); }
      const e = ss(seg(p, .75, .9)), ae = arc.getBoundingClientRect(), W = innerWidth, H = innerHeight; full.style.visibility = e > 0 ? 'visible' : 'hidden';
      if (e > 0 && e < 1) { const k2 = Math.pow(e, 1.7), wd = mix(ae.width, W * 2.1, k2), x = mix(ae.left, -W * .55, k2), y = mix(ae.top, -W * 1.2, k2); full.style.clipPath = arch(x, y, wd, mix(ae.bottom, H + 40, Math.min(1, k2 * 2.2)) - y); $('video', full).style.transform = `scale(${mix(1.25, 1, e)})`; full.style.opacity = clamp(e * 9); }
      else if (e >= 1) { full.style.clipPath = 'none'; full.style.opacity = 1; }
      const t = ss(seg(p, .87, .97)); fin.style.opacity = t; fin.style.visibility = t > .01 ? 'visible' : 'hidden'; fin.style.transform = `translateY(${(1 - t) * 60}px)`;
    };
    new IntersectionObserver(e => { const v = e[0].isIntersecting; if (v && !on) { on = true; tick(); } else if (!v) { on = false; cancelAnimationFrame(raf); } }).observe(body);
  })();

  /* ---------- крутящийся стол ---------- */
  (() => {
    const sec = $('[data-table]'), sc = $('.dt-scene', sec), disc = $('.disc', sec), wrap = $('.plates', sec), D = JSON.parse($('[data-dishes]', sec).textContent), tabs = $$('[role=tab]', sec), els = { n: $('[data-n]', sec), p: $('[data-p]', sec), v: $('[data-v]', sec), d: $('[data-d]', sec) };
    let set = 0, list = [], a = 0, target = null, vel = 0, drag = null, front = -1, spin = false, on = false, raf = 0, W = 0, H = 0, R = 0, busy = false, seen = false; const TAU = Math.PI * 2;
    const size = () => { W = sc.clientWidth; H = sc.clientHeight; R = $('.disc3', sec).offsetWidth / 2; }; new ResizeObserver(size).observe(sc); size();
    const lay = () => {
      const n = list.length; disc.style.transform = `rotateZ(${-a * 57.2958}deg)`; const cx = W * .5, cy = H * (wide.matches ? .47 : .5), rx = R * .735, ry = R * .735 * .56; let best = 0, bd = 9;
      list.forEach((o, i) => { const t = i / n * TAU - a, s = Math.sin(t + Math.PI / 2), c = Math.cos(t + Math.PI / 2), depth = (s + 1) / 2; let k = mix(.44, 1, Math.pow(depth, 1.6)); if (n < 6) k *= 1.06; const pw = o.pw, hh = pw * o.r, x = cx + c * rx * mix(.9, 1.02, depth) - pw / 2, y = cy + s * ry * mix(.98, 1.08, depth) - hh * .56 - (1 - o.in) * H * .5; o.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${(k * mix(.86, 1, o.in)).toFixed(4)}) rotate(${((1 - o.in) * o.tilt).toFixed(2)}deg)`; o.el.style.opacity = clamp(o.in * 1.8); o.el.style.zIndex = Math.round(depth * 100); const dd = Math.abs(Math.atan2(Math.sin(t), Math.cos(t))); if (dd < bd) { bd = dd; best = i; } });
      if (best !== front) { front = best; card(list[best].d); }
    };
    let ct = null; const card = d => { const box = [els.n, els.p, els.v, els.d]; const put = () => { els.n.textContent = d[1]; els.p.textContent = d[2]; els.v.textContent = d[3]; els.d.textContent = d[4]; }; if (RM || !seen) return put(); ct && ct.kill(); ct = gsap.timeline().to(box, { y: -14, autoAlpha: 0, duration: .14, stagger: .015, ease: 'power2.in' }).add(put).fromTo(box, { y: 20 }, { y: 0, autoAlpha: 1, duration: .45, stagger: .04, ease: 'power3.out' }); };
    const make = i => { set = i; wrap.replaceChildren(); front = -1; a = 0; target = null; vel = 0; const pw = wide.matches ? Math.min(W * .47, H * .66, 560) : W * .66; list = D[i].map(d => { const el = document.createElement('div'); el.className = 'plate'; el.style.setProperty('--pw', pw + 'px'); el.innerHTML = `<img src="assets/dish/d-${d[0]}.webp" width="${d[5]}" height="${d[6]}" alt="${d[1]}" draggable="false">`; wrap.append(el); return { el, d, pw, r: d[6] / d[5], in: seen ? 0 : 1, tilt: Math.random() * 16 - 8 }; }); lay(); };
    const drop = () => { busy = true; const order = [...list].sort((x, y) => x.el.style.zIndex - y.el.style.zIndex); order.forEach((o, i) => { o.in = 0; gsap.to(o, { in: 1, duration: .75, delay: .05 + i * .06, ease: 'back.out(1.25)', onComplete: i === order.length - 1 ? () => { busy = false; } : null }); }); lay(); };
    const change = i => { if (i === set) return; tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; }); if (RM) return make(i); gsap.killTweensOf(list); gsap.to(list, { in: 0, duration: .36, stagger: .025, ease: 'power2.in' }); const imgs = D[i].map(d => { const m = new Image(); m.src = `assets/dish/d-${d[0]}.webp`; return m.decode().catch(() => { }); }); vel = 0; target = null; const a0 = a; gsap.to({ t: 0 }, { t: 1, duration: .55, ease: 'power2.inOut', onUpdate() { a = a0 + this.targets()[0].t * .9; } }); Promise.all([Promise.all(imgs), new Promise(r => setTimeout(r, 580))]).then(() => { make(i); drop(); }); };
    tabs.forEach((t, i) => { t.addEventListener('click', () => { change(i); t.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); }); t.addEventListener('keydown', e => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { const n = (i + k + tabs.length) % tabs.length; tabs[n].focus(); change(n); } }); });
    const step = () => TAU / list.length, turn = k => { const s = step(); target = (Math.round((target ?? a) / s) + k) * s; vel = 0; };
    $('[data-prev]', sec).addEventListener('click', () => turn(-1)); $('[data-next]', sec).addEventListener('click', () => turn(1)); sc.addEventListener('keydown', e => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); turn(k); } });
    sc.addEventListener('pointerdown', e => { if (e.button) return; drag = { x: e.clientX, x0: e.clientX, y0: e.clientY, a, t: performance.now(), id: e.pointerId, m: 0 }; vel = 0; target = null; });
    addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.x, n = performance.now(); drag.m += Math.abs(dx); const da = -dx / (R * .72); a += da; vel = mix(vel, da / Math.max(8, n - drag.t) * 16.7, .5); drag.x = e.clientX; drag.t = n; });
    const end = e => { if (!drag || (e.pointerId !== undefined && e.pointerId !== drag.id)) return; const d = drag; drag = null; if (e.type === 'pointerup' && d.m < 6) { const r = sc.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let hit = -1, z = -1; list.forEach((o, i) => { const b = o.el.getBoundingClientRect(); if (e.clientX > b.left && e.clientX < b.right && e.clientY > b.top && e.clientY < b.bottom && +o.el.style.zIndex > z) { z = +o.el.style.zIndex; hit = i; } }); if (hit >= 0) { const s = step(); let t = hit * s; t += Math.round((a - t) / TAU) * TAU; target = t; vel = 0; return; } } if (performance.now() - d.t > 90) vel = 0; }; addEventListener('pointerup', end); addEventListener('pointercancel', end);
    const tick = () => { if (!on) return; raf = requestAnimationFrame(tick); if (!drag && !spin) { if (target !== null) { a += (target - a) * .13; if (Math.abs(target - a) < 1e-4) { a = target; } } else { a += vel; vel *= .95; if (Math.abs(vel) < .004) { const s = step(); target = Math.round((a + vel * 12) / s) * s; } } } lay(); };
    make(0);
    new IntersectionObserver(e => { on = e[0].isIntersecting; cancelAnimationFrame(raf); if (on) { size(); tick(); } }, { threshold: 0 }).observe(sc);
    if (!RM) { gsap.set(list, { in: 0 }); lay(); ScrollTrigger.create({ trigger: sc, start: 'top 62%', once: true, onEnter: () => { seen = true; const t = { v: -1.7 }; spin = true; gsap.to(t, { v: 0, duration: 1.8, ease: 'power3.out', onUpdate() { if (drag || target !== null) { spin = false; this.kill(); return; } a = t.v; }, onComplete: () => { spin = false; } }); drop(); } }); } else seen = true;
    let lw = innerWidth; addEventListener('resize', () => { if (innerWidth !== lw) { lw = innerWidth; size(); const s = seen; seen = false; make(set); seen = s; } });
  })();

  /* ---------- меню списком: фото у курсора ---------- */
  if (fine) (() => { const pop = $('.ls-pop'), im = $('img', pop); let x = 0, y = 0, tx = 0, ty = 0, on = false, raf = 0; const loop = () => { x += (tx - x) * .16; y += (ty - y) * .16; pop.style.transform = `translate3d(${x}px,${y}px,0)`; if (on) raf = requestAnimationFrame(loop); }; $$('.ls-c li[data-m]').forEach(l => { l.addEventListener('pointerenter', () => { im.src = `assets/dish/m-${l.dataset.m}.webp`; pop.classList.add('on'); if (!on) { on = true; x = tx; y = ty; cancelAnimationFrame(raf); loop(); } }); }); const g = $('.ls-g'); g.addEventListener('pointermove', e => { tx = clamp(e.clientX + 28, 0, innerWidth - 340); ty = clamp(e.clientY - 120, 10, innerHeight - 260); const l = e.target.closest('li[data-m]'); pop.classList.toggle('on', !!l); }); g.addEventListener('pointerleave', () => { pop.classList.remove('on'); on = false; }); addEventListener('scroll', () => { pop.classList.remove('on'); }, { passive: true }); })();

  /* ---------- окна на кухню ---------- */
  (() => { const a = $$('.ac'); const pick = b => { if (b.classList.contains('on')) return; a.forEach(x => { const v = $('video', x), o = x === b; x.classList.toggle('on', o); x.setAttribute('aria-pressed', o); if (o) { src(v); !RM && v.play().catch(() => { }); } else if (wide.matches) v.pause(); }); }; a.forEach(b => { b.addEventListener('click', () => pick(b)); if (fine) b.addEventListener('pointerenter', () => pick(b)); b.addEventListener('focus', () => pick(b)); }); })();

  /* ---------- вечер: свет сцены красит секцию, скрипка со звуком ---------- */
  (() => {
    const sec = $('[data-eve]'), v = $('.ev-main video', sec), b = $('[data-sound]', sec), c = document.createElement('canvas'); c.width = 12; c.height = 16; const g = c.getContext('2d', { willReadFrequently: true }); let cr = [90, 16, 48], on = false, t = null;
    const sample = () => { if (!on) return; setTimeout(sample, 90); if (v.readyState < 2) return; g.drawImage(v, 0, 0, 12, 16); const d = g.getImageData(0, 0, 12, 16).data; let r = 0, gg = 0, bl = 0, w = 0; for (let i = 0; i < d.length; i += 4) { const s = Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]) + 4; r += d[i] * s; gg += d[i + 1] * s; bl += d[i + 2] * s; w += s; } const m = Math.max(r, gg, bl) / w, k = 128 / Math.max(m, 40); const n = [r / w * k, gg / w * k * .8, bl / w * k]; cr = cr.map((q, i) => q + (n[i] - q) * .22); sec.style.setProperty('--amb', `rgb(${cr.map(q => q | 0)})`); };
    const vol = (to, d) => { t && t.kill(); t = gsap.to(v, { volume: to, duration: d, onComplete() { if (!to) v.muted = true; } }); };
    const set = p => { b.setAttribute('aria-pressed', p); $('span', b).textContent = p ? 'Выключить звук' : 'Включить скрипку'; if (p) { src(v); v.volume = 0; v.muted = false; v.play().catch(() => { }); vol(1, .8); } else vol(0, .5); };
    b.addEventListener('click', () => set(b.getAttribute('aria-pressed') !== 'true'));
    new IntersectionObserver(e => { const i = e[0].isIntersecting; if (i && !on) { on = true; !RM && sample(); } else if (!i) { on = false; if (b.getAttribute('aria-pressed') === 'true') set(false); } }).observe(sec);
  })();

  /* ---------- скролл-хореография ---------- */
  if (!RM) document.fonts.ready.then(() => {
    // заголовки: строки выходят из-под среза
    $$('main h2:not(.kz-l h2):not(.gr-t h2):not(.hl-h h2)').forEach(h => { const s = SplitText.create(h, { type: 'lines', mask: 'lines', linesClass: 'ln', aria: 'none' }); $$('.ln-mask', h).forEach(m => { m.style.paddingBottom = '.14em'; m.style.marginBottom = '-.14em'; }); gsap.from(s.lines, { yPercent: 112, duration: 1.1, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 88%', once: true } }); });
    // шампуры ложатся на решётку
    const gr = $('[data-grill]'), li = $$('.gr-t li', gr);
    gsap.timeline({ scrollTrigger: { trigger: gr, start: 'top 40%', end: () => '+=' + innerHeight * 1.35, scrub: .6 } }).from(li, { x: () => innerWidth * .72, rotation: 5, stagger: .12, ease: 'power2.out', duration: .5 }).from($('h2', gr), { yPercent: 40, opacity: 0, duration: .4, ease: 'power2.out' }, 0);
    gsap.fromTo('.gr-v', { scale: 1.16 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: gr, start: 'top bottom', end: 'bottom bottom', scrub: true } });
    // ферма: слои едут с разной скоростью, ящик выдвигается
    const pr = (s, y, t) => gsap.fromTo(s, { y: y }, { y: -y, ease: 'none', scrollTrigger: { trigger: t || s, start: 'top bottom', end: 'bottom top', scrub: true } });
    if (wide.matches) { pr('.fm-a', 70); pr('.fm-c', 34); pr('.ev-dance', 90); pr('.ev-tango', 50); pr('.mk-b', 50); }
    $$('.fm-v video,.fm-d video,.ev-band video,.mk-a img').forEach(e => gsap.fromTo(e, { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: e.parentNode, start: 'top bottom', end: 'bottom 40%', scrub: true } }));
    $$('.fm-a img,.fm-b video,.fm-c img,.ev-tango img,.ev-hall img,.ev-dance video,.mk-b img,.mk-c img,.wy-gate img').forEach((e, i) => { const p = e.parentNode; gsap.fromTo(p, { clipPath: ['inset(100% 0 0 0)', 'inset(0 100% 0 0)', 'inset(0 0 0 100%)'][i % 3] }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.25, ease: 'expo.inOut', scrollTrigger: { trigger: p.parentNode === p ? p : p, start: 'top 92%', once: true } }); gsap.fromTo(e, { scale: 1.3 }, { scale: 1, duration: 1.7, ease: 'expo.out', scrollTrigger: { trigger: p, start: 'top 92%', once: true } }); });
    // залы: горизонтальный проезд
    const hl = $('[data-halls]'), tr = $('.hl-tr', hl);
    ScrollTrigger.matchMedia({ '(min-width: 901px)': () => { const len = () => tr.scrollWidth - innerWidth; const fit = () => { hl.style.height = innerHeight + len() + 'px'; }; fit(); ScrollTrigger.addEventListener('refreshInit', fit); const tw = gsap.to(tr, { x: () => -len(), ease: 'none', scrollTrigger: { trigger: hl, start: 'top top', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true } }); $$('.hl-p img,.hl-p video', hl).forEach(e => gsap.fromTo(e, { xPercent: -6 }, { xPercent: 6, ease: 'none', scrollTrigger: { trigger: e.parentNode, containerAnimation: tw, start: 'left right', end: 'right left', scrub: true } })); $$('.hl-f img', hl).forEach(e => gsap.fromTo(e, { rotation: -70 }, { rotation: 70, ease: 'none', scrollTrigger: { trigger: e.parentNode, containerAnimation: tw, start: 'left right', end: 'right left', scrub: true } })); $$('.hl-f b', hl).forEach(e => gsap.from(e, { yPercent: 60, scale: .7, transformOrigin: '0 100%', ease: 'back.out(1.6)', duration: .8, scrollTrigger: { trigger: e.parentNode, containerAnimation: tw, start: 'left 82%', toggleActions: 'play none none none' } })); return () => { hl.style.height = ''; ScrollTrigger.removeEventListener('refreshInit', fit); }; } });
    // команда: ряд встаёт волной
    if (wide.matches) gsap.from('.tm-g li', { y: i => 90 + (i % 5) * 26, rotation: i => (i % 2 ? 2 : -2), opacity: 0, duration: 1, stagger: .06, ease: 'power3.out', scrollTrigger: { trigger: '.tm-g', start: 'top 82%', once: true } });
    // отзыв загорается по словам
    const q = SplitText.create('[data-words]', { type: 'words', wordsClass: 'w', aria: 'none' }); gsap.to(q.words, { opacity: 1, stagger: .12, duration: .3, ease: 'none', scrollTrigger: { trigger: '.gq-big', start: 'top 74%', end: 'bottom 52%', scrub: .4 } });
    $$('.gq').forEach((e, i) => gsap.from(e, { x: i % 2 ? 60 : -60, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: e, start: 'top 86%', once: true } }));
    // с высоты к дому
    if (wide.matches) gsap.fromTo('.wy-in', { xPercent: -50, x: 0, scale: 1.02, transformOrigin: '46% 46%' }, { xPercent: -50, scale: 1.22, ease: 'none', scrollTrigger: { trigger: '.wy-air', start: 'top 80%', end: 'bottom top', scrub: true } });
    gsap.from('.pin', { scale: 0, duration: .7, stagger: .25, ease: 'back.out(2)', scrollTrigger: { trigger: '.wy-air', start: 'top 30%', once: true } });
    // мангал уже за аркадой: останавливаем и прячем, чтобы не декодировать два видео сразу
    const gv = $('.grill video'), gs = $('.grill .stage');
    ScrollTrigger.create({ trigger: '.arches', start: 'top 46%', onEnter: () => gv.pause(), onLeaveBack: () => gv.play().catch(() => { }) });
    ScrollTrigger.create({ trigger: '.arches .ac-b', start: 'top top', onEnter: () => { gs.style.visibility = 'hidden'; }, onLeaveBack: () => { gs.style.visibility = ''; } });
    gsap.fromTo('.arches .ac', { yPercent: i => 10 + Math.abs(i - 3) * 5 }, { yPercent: 0, duration: 1.2, stagger: .06, ease: 'expo.out', scrollTrigger: { trigger: '.ac-row', start: 'top 86%', once: true } });
    // подвал: вывеска зажигается
    const fl = $('.ft-logo'); gsap.set(fl, { opacity: .14 }); gsap.timeline({ scrollTrigger: { trigger: fl, start: 'top 62%', once: true } }).to(fl, { opacity: 1, duration: .05 }, .2).to(fl, { opacity: .2, duration: .06 }, .3).to(fl, { opacity: .9, duration: .05 }, .5).to(fl, { opacity: .15, duration: .08 }, .58).to(fl, { opacity: 1, duration: .1 }, .85);
    gsap.fromTo('.ft-v img', { scale: 1.2, yPercent: -6 }, { scale: 1, yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top bottom', end: 'bottom bottom', scrub: true } });
    // фриз и рукоять стола реагируют на прокрутку
    $$('.frieze').forEach(f => gsap.fromTo(f, { backgroundPositionX: '0px' }, { backgroundPositionX: '-260px', ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } }));
    ScrollTrigger.refresh(); addEventListener('load', () => ScrollTrigger.refresh());
  });
})();
