// Сборка index.html: node tools/build.mjs
import fs from 'node:fs'; import crypto from 'node:crypto'; import * as D from '../src/data.mjs';
const rd = f => fs.readFileSync(f, 'utf8'), S = JSON.parse(rd('src/sizes.json')), Q = JSON.parse(rd('src/lqip.json')), N = '\u00a0';
const h = f => f + '?v=' + crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex').slice(0, 8);
const rub = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, N) + N + '₽';
const ty = s => s.replace(/(^|[\s(«])(а|в|во|и|к|ко|на|не|но|о|об|от|по|с|со|у|за|из|до|для|без|как|или|мы|вы|он|ни)\s+/gi, (m, a, b) => a + b + N).replace(/(^|[\s(«\u00a0])(а|в|и|к|на|не|о|от|по|с|у|за|из|до)\s+/gi, (m, a, b) => a + b + N).replace(/(\d) (₽|г|мин|гост|сантим)/g, `$1${N}$2`);
const img = (n, alt, o = {}) => { const [w, hh] = S[n] || (() => { throw new Error('нет размера ' + n); })(); const dir = o.dir || 'img'; return `<img src="assets/${dir}/${n}.webp" width="${w}" height="${hh}" alt="${alt}"${o.eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"${Q[n] ? ` style="background:url(data:image/webp;base64,${Q[n]}) 50%/cover"` : ''}${o.x ? ' ' + o.x : ''}>`; };
const vid = (n, o = {}) => `<video ${o.live ? 'data-live' : 'data-lazy'}="${n}" data-poster="assets/video/${n}.jpg" muted loop playsinline preload="none"${o.w ? ` width="${o.w}" height="${o.h}"` : ''} aria-label="${o.alt || ''}"${o.x ? ' ' + o.x : ''}></video>`;
const logo = rd('src/logo.svg').replace('<svg', '<svg class="word" aria-hidden="true"'), logo2 = rd('src/logo2.svg').replace('<svg', '<svg class="word2" aria-hidden="true"'), ros = '<img src="assets/img/rosette.svg" width="690" height="690" alt="" loading="lazy">';
const url = 'https://purich755.github.io/Vostochny-Kvartal/', title = 'Восточный квартал: узбекская и кавказская кухня у моря в Сочи', desc = 'Ресторан на Приморской, 7, напротив Зимнего театра. Плов из казана каждый день в 13:00 и 19:00, мангал, хачапури, живая музыка. Ежедневно с 10:00 до 00:00.';
const TEL = '+79882391099', tel = '+7' + N + '988' + N + '239-10-99', ROUTE = 'https://yandex.ru/maps/?rtext=~43.571359,39.728892&rtt=auto';

// форма окна их фасада: стрельчатая арка в единицах ширины
const A = (x, y, w, hh) => { const p = (a, b) => `${(x + a * w).toFixed(1)} ${(y + b * w).toFixed(1)}`, b = (y + hh).toFixed(1); return `M${x} ${b}V${(y + .56 * w).toFixed(1)}C${p(0, .32)} ${p(.13, .2)} ${p(.3, .125)}C${p(.4, .08)} ${p(.46, .05)} ${p(.5, 0)}C${p(.54, .05)} ${p(.6, .08)} ${p(.7, .125)}C${p(.87, .2)} ${p(1, .32)} ${p(1, .56)}V${b}Z`; };
const arcade = (n, cls) => { const W = 200, H = 380; let d = `M0 0H${n * W}V${H}H0Z`, r = ''; for (let i = 0; i < n; i++) { d += A(i * W + 26, 60, 148, 280); r += `<path d="${A(i * W + 17, 47, 166, 293)}"/>`; } return `<svg class="arcade ${cls}" viewBox="0 0 ${n * W} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path class="ar-w" fill-rule="evenodd" d="${d}"/><g class="ar-r">${r}</g></svg>`; };
const ph = {
  phone: 'M222.37,158.46l-47.11-21.11-.13-.06a16,16,0,0,0-15.17,1.4,8.12,8.12,0,0,0-.75.56L134.87,160c-15.42-7.49-31.34-23.29-38.83-38.51l20.78-24.71c.2-.25.39-.5.57-.77a16,16,0,0,0,1.32-15.06l0-.12L97.54,33.64a16,16,0,0,0-16.62-9.52A56.26,56.26,0,0,0,32,80c0,79.4,64.6,144,144,144a56.26,56.26,0,0,0,55.88-48.92A16,16,0,0,0,222.37,158.46ZM176,208A128.14,128.14,0,0,1,48,80,40.2,40.2,0,0,1,82.87,40a.61.61,0,0,0,0,.12l21,47L83.2,111.86a6.13,6.13,0,0,0-.57.77,16,16,0,0,0-1,15.7c9.06,18.53,27.73,37.06,46.46,46.11a16,16,0,0,0,15.75-1.14,8.44,8.44,0,0,0,.74-.56L168.89,152l47,21.05h0s.08,0,.11,0A40.21,40.21,0,0,1,176,208Z',
  on: 'M155.51,24.81a8,8,0,0,0-8.42.88L77.25,80H32A16,16,0,0,0,16,96v64a16,16,0,0,0,16,16H77.25l69.84,54.31A8,8,0,0,0,160,224V32A8,8,0,0,0,155.51,24.81ZM32,96H72v64H32ZM144,207.64,88,164.09V91.91l56-43.55Zm54-106.08a40,40,0,0,1,0,52.88,8,8,0,0,1-12-10.58,24,24,0,0,0,0-31.72,8,8,0,0,1,12-10.58ZM248,128a79.9,79.9,0,0,1-20.37,53.34,8,8,0,0,1-11.92-10.67,64,64,0,0,0,0-85.33,8,8,0,1,1,11.92-10.67A79.83,79.83,0,0,1,248,128Z',
  off: 'M155.51,24.81a8,8,0,0,0-8.42.88L77.25,80H32A16,16,0,0,0,16,96v64a16,16,0,0,0,16,16H77.25l69.84,54.31A8,8,0,0,0,160,224V32A8,8,0,0,0,155.51,24.81ZM32,96H72v64H32ZM144,207.64,88,164.09V91.91l56-43.55Zm101.66-61.3a8,8,0,0,1-11.32,11.32L216,139.31l-18.34,18.35a8,8,0,0,1-11.32-11.32L204.69,128l-18.35-18.34a8,8,0,0,1,11.32-11.32L216,116.69l18.34-18.35a8,8,0,0,1,11.32,11.32L227.31,128Z',
  left: 'M165.66,202.34a8,8,0,0,1-11.32,11.32l-80-80a8,8,0,0,1,0-11.32l80-80a8,8,0,0,1,11.32,11.32L91.31,128Z', right: 'M181.66,133.66l-80,80a8,8,0,0,1-11.32-11.32L164.69,128,90.34,53.66a8,8,0,0,1,11.32-11.32l80,80A8,8,0,0,1,181.66,133.66Z',
};
const ic = n => `<svg class="ic" viewBox="0 0 256 256" aria-hidden="true"><path fill="currentColor" d="${ph[n]}"/></svg>`;
const frieze = '<div class="frieze" aria-hidden="true"></div>';

const body = `
<a class="skip" href="#menu">К меню</a>
<header class="top" data-top>
  <a class="logo" href="#top" aria-label="Восточный квартал, в начало">${logo}</a>
  <nav id="nav" aria-label="Разделы"><a href="#menu">Меню</a><a href="#kazan">Плов</a><a href="#evening">Вечера</a><a href="#halls">Банкеты</a><a href="#masterclass">Мастер-классы</a><a href="#way">Как дойти</a></nav>
  <a class="top-tel" href="tel:${TEL}">${ic('phone')}<span>${tel}</span></a>
  <button class="burger" type="button" aria-expanded="false" aria-controls="nav"><span>Меню</span></button>
</header>
<main>

<section class="enter" id="top" data-enter data-tail="1">
  <div class="stage">
    <picture><source media="(max-aspect-ratio: 18/25)" srcset="assets/scene/facade-m.webp"><img class="e-pic" src="assets/scene/facade.webp" width="${S.facade[0]}" height="${S.facade[1]}" alt="Дом ресторана «Восточный квартал» в сумерках: жёлтый кирпич, стрельчатые окна, гирлянды" fetchpriority="high" style="background-image:url(data:image/webp;base64,${Q.facade})"></picture>
    <canvas aria-hidden="true"></canvas>
    <video class="tex" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video>
    <div class="e-shade" aria-hidden="true"></div>
    <div class="e-t e1" data-at="-1,0,.035,.12">
      <h1>Заходите</h1>
      <p class="e-lead">${ty('Узбекская и кавказская кухня на набережной Сочи, напротив Зимнего театра. С 2000 года.')}</p>
      <div class="acts"><a class="btn" href="tel:${TEL}">Позвонить</a><a class="btn ghost" href="#menu">Смотреть меню</a></div>
      <p class="live" data-plov>${ty('Казан с пловом открываем каждый день в 13:00 и 19:00')}</p>
    </div>
    <p class="e-t e2" data-at=".33,.4,.47,.52" data-open="Проходите, открыто" data-shut="Открываем в десять утра">Проходите, открыто</p>
    <p class="e-t e3" data-at=".6,.67,.79,.84">Столик у${N}окна</p>
    <p class="e-t e4" data-at=".925,.97,2,2">${ty('Солнце садится прямо в море')}</p>
  </div>
  <div class="e-flat" aria-hidden="true"><img src="assets/img/door.webp" width="1188" height="1562" alt="" loading="lazy"><img src="assets/img/hall-dusk.webp" width="1800" height="1200" alt="" loading="lazy"></div>
</section>

<section class="kazan" id="kazan" data-kazan data-tail="1">
  ${frieze}${arcade(7, 'to-garnet')}
  <div class="kz-body">
  <div class="stage">
    <div class="kz-l"><h2>${ty('Плов в час дня и в семь вечера')}</h2>
      <p>${ty('Казан стоит во дворе. Приходите чуть раньше и посмотрите, как всё происходит.')}</p>
      <p class="kz-time" data-plov-short>${ty('Каждый день в 13:00 и 19:00')}</p></div>
    <div class="kz-arch"><canvas width="900" height="1125" role="img" aria-label="Плов готовят в казане во дворе, от мяса до готового блюда"></canvas><img src="assets/kazan/000.webp" width="900" height="1125" alt="" loading="lazy"></div>
    <ol class="kz-steps">${D.steps.map(([a, b], i) => `<li${i ? '' : ' class="on"'}><h3>${a}</h3><p>${ty(b)}</p></li>`).join('')}</ol>
    <div class="kz-full" aria-hidden="true">${vid('steam', { w: 1920, h: 1080 })}</div>
    <div class="kz-fin"><p class="kz-name">Плов Чайханский</p><p class="kz-pr"><b>${rub(1100)}</b> <span>320${N}г</span></p></div>
  </div></div>
</section>

<section class="dast" id="menu" data-table>
  <div class="dt-head"><h2>${ty('Стол уже накрыт')}</h2><p>${ty('Покрутите его: тарелка, которая ближе к вам, расскажет о себе сама.')}</p></div>
  <div class="dt-tabs" role="tablist" aria-label="Что на столе">${D.table.map(([n], i) => `<button type="button" role="tab" aria-selected="${!i}"${i ? ' tabindex="-1"' : ''}>${n}</button>`).join('')}</div>
  <div class="dt-card" aria-live="polite"><h3 data-n>${D.table[0][1][0][1]}</h3><p class="dt-pr"><b data-p>${rub(1100)}</b><span data-v>320${N}г</span></p><p data-d>${ty(D.table[0][1][0][4])}</p>
    <div class="dt-nav"><button type="button" data-prev aria-label="Предыдущее блюдо">${ic('left')}</button><button type="button" data-next aria-label="Следующее блюдо">${ic('right')}</button></div></div>
  <div class="dt-scene" tabindex="0" role="group" aria-label="Стол с блюдами, стрелки поворачивают">
    <div class="disc3"><div class="rim"></div><div class="disc"><div class="inlay">${ros}</div></div></div>
    <div class="plates"></div>
  </div>
  <script type="application/json" data-dishes>${JSON.stringify(D.table.map(([, l]) => l.map(([k, n, p, v, d]) => [k, n, rub(p), v + N + 'г', ty(d), ...S['d-' + k]])))}</script>
</section>

<section class="list" aria-label="Всё меню">
  ${frieze}
  <div class="wrap"><h2>${ty('Всё меню')}</h2>
  <div class="ls-g">${D.menu.map(([c, l]) => `<div class="ls-c"><h3>${c}</h3><ul>${l.map(([n, p, v, i]) => `<li${i === null ? '' : ` data-m="${String(i).padStart(2, '0')}"`}>${i === null ? '' : `<img src="assets/dish/m-${String(i).padStart(2, '0')}.webp" width="520" height="390" alt="" loading="lazy" decoding="async">`}<span class="ls-n">${ty(n)}</span><span class="ls-v">${v}${N}г</span><b>${rub(p)}</b></li>`).join('')}</ul></div>`).join('')}</div>
  <p class="ls-f"><a class="btn dark" href="https://eda.yandex.ru/restaurant/vostochnyj_kvartal_primorskaya_7" target="_blank" rel="noopener">Заказать домой в${N}Яндекс Еде</a><span>${ty('Кухня халяль. Цены из меню на декабрь 2026 года.')}</span></p></div>
  <div class="ls-pop" aria-hidden="true"><img alt="" width="520" height="390"></div>
</section>

<section class="grill" id="grill" data-grill data-tail="1">
  <div class="stage">
    <div class="gr-v">${vid('grill', { w: 1920, h: 1080, alt: 'Баранья корейка на углях' })}</div>
    <div class="gr-t"><h2>${ty('Угли не остывают')}</h2>
    <ul>${D.grill.map(([n, p, v]) => `<li><span>${ty(n)}</span><i>${v}${N}г</i><b>${rub(p)}</b></li>`).join('')}</ul></div>
  </div>
</section>

<section class="arches" id="kitchen" data-arches>
  ${frieze}${arcade(9, 'to-may')}
  <div class="ac-b"><h2>${ty('Окна на кухню')}</h2>
  <div class="ac-row">${D.arches.map(([v, n, p], i) => `<button type="button" class="ac${i ? '' : ' on'}" aria-pressed="${!i}"><span class="ac-m">${vid(v, { w: 900, h: 1600 })}</span><span class="ac-c"><b>${ty(n)}</b>${p ? `<i>${rub(p)}</i>` : ''}</span></button>`).join('')}</div></div>
</section>

<section class="farm" id="farm">
  <div class="fm-v">${vid('farm', { w: 1920, h: 1080, alt: 'Овощи с фермы выгружают из машины' })}</div>
  <div class="fm-t"><h2>${ty('Со своей фермы')}</h2><p>${ty('У ресторана есть собственное хозяйство, «Ферма Экзархо». Продукты едут оттуда прямо на кухню.')}</p></div>
  <div class="fm-a">${img('baskets', 'Корзины с овощами и зеленью')}</div>
  <div class="fm-b">${vid('tomato', { w: 1920, h: 1080, alt: 'Повар нарезает помидор' })}</div>
  <div class="fm-c">${img('bread', 'Горячие лепёшки')}</div>
  <div class="fm-d">${vid('table', { w: 1920, h: 1080, alt: 'Стол накрывают блюдами' })}</div>
</section>

<section class="eve" id="evening" data-eve>
  <div class="ev-amb" aria-hidden="true"></div>
  <div class="ev-g">
    <div class="ev-t"><h2>${ty('Вечером играет музыка из Бухары')}</h2><p>${ty('Скрипка, живой вокал, а по выходным восточные танцы прямо между столиками.')}</p>
      <button class="btn snd" type="button" data-sound aria-pressed="false">${ic('off')}${ic('on')}<span>Включить скрипку</span></button></div>
    <div class="ev-main">${`<video data-lazy="violin" data-poster="assets/video/violin.jpg" muted loop playsinline preload="none" width="810" height="1440" aria-label="Скрипач играет в зале ресторана"></video>`}</div>
    <div class="ev-dance">${vid('dance', { w: 900, h: 1600, alt: 'Восточный танец в зале' })}</div>
    <div class="ev-tango">${img('dancer', 'Танцовщица с синим платком в свете прожекторов')}</div>
    <div class="ev-hall">${img('tango', 'Пара танцует в синем свете сцены')}</div>
    <div class="ev-band">${vid('band', { w: 1920, h: 1080, alt: 'Музыканты на сцене ресторана' })}</div>
  </div>
</section>

<section class="halls" id="halls" data-halls>
  <div class="stage"><div class="hl-tr">
    <div class="hl-h"><h2>${ty('Соберите всех за одним столом')}</h2><p>${ty('Свадьбы, юбилеи, корпоративы и просто большой ужин с друзьями.')}</p><a class="btn dark" href="tel:${TEL}">Обсудить праздник</a></div>
    <figure class="hl-p w16">${img('hall-wood', 'Большой зал с деревянным потолком и шторами')}</figure>
    <div class="hl-f f1">${ros}<b>150</b><span>${ty('гостей помещается в основном зале')}</span></div>
    <figure class="hl-p v">${img('banquet', 'Накрытый банкетный стол')}</figure>
    <figure class="hl-p w16">${img('fete', 'Гости за праздничным столом у окна')}</figure>
    <div class="hl-f f2">${ros}<b>50</b><span>${ty('на летней террасе с видом на море')}</span></div>
    <figure class="hl-p w16">${img('terrace', 'Терраса со светлыми драпировками над морем')}</figure>
    <figure class="hl-p v">${img('yard', 'Двор под гирляндами вечером')}</figure>
    <div class="hl-f f3">${ros}<b>2${N}800${N}₽</b><span>${ty('на гостя, средний счёт банкета. Свой алкоголь можно')}</span></div>
    <figure class="hl-p w16">${img('hall-corner', 'Угловой столик с диванами у панорамного окна')}</figure>
    <figure class="hl-p w16">${vid('kids', { w: 1920, h: 1080, alt: 'Детская площадка ресторана' })}<figcaption>${ty('Дети играют на своей площадке, взрослые спокойно доедают')}</figcaption></figure>
  </div></div>
</section>

<section class="mk" id="masterclass">
  <div class="mk-a">${img('mk-lid', 'Гости вместе с поваром накрывают казан')}</div>
  <div class="mk-t"><h2>${ty('Научим варить плов')}</h2><p>${ty('По выходным повара ставят гостей к казану. Можно освоить плов «Бехили-ош», манты или казан-кабоб, а потом съесть всё, что получилось.')}</p><a class="btn dark" href="tel:+79047537570">Записаться: +7${N}904${N}753-75-70</a></div>
  <div class="mk-b">${img('mk-chef', 'Повар показывает, как нарезать зелень')}</div>
  <div class="mk-c">${img('mk-joy', 'Довольная компания после мастер-класса')}</div>
</section>

<section class="team" id="team">
  ${frieze}
  <div class="wrap"><h2>${ty('Кто вас встретит и накормит')}</h2></div>
  <ul class="tm-g">${D.team.map(([k, n, r]) => `<li>${img(k, n + ', ' + r.toLowerCase())}<b>${n}</b><span>${r}</span></li>`).join('')}</ul>
</section>

<section class="guests" id="guests">
  <blockquote class="gq-big"><p data-words>${ty('Папа, когда бывает в Сочи, обязательно приезжает сюда. Вот уже 26 лет!')}</p><footer>Лизавета</footer></blockquote>
  <div class="gq-g">${D.quotes.map(([q, a], i) => `<blockquote class="gq g${i}"><p>${ty(q)}</p><footer>${a}</footer></blockquote>`).join('')}</div>
</section>

<section class="way" id="way" data-way>
  <div class="wy-air"><div class="wy-in"><img src="assets/video/aerial.jpg" width="1920" height="1080" alt="Набережная Сочи с высоты: Зимний театр на холме, ниже у моря «Восточный квартал»" loading="lazy" decoding="async">
    <span class="pin p1"><b>Зимний театр</b></span><span class="pin p2"><b>Восточный квартал</b></span></div>
    <h2>${ty('Спуститесь от Зимнего театра к морю')}</h2></div>
  <div class="wy-g">
    <div class="wy-t"><address>${ty('Сочи, Приморская улица, 7')}</address><p class="wy-h">${ty('Каждый день с 10:00 до полуночи')}</p>
      <p class="wy-tel"><a href="tel:${TEL}">${tel}</a><a href="tel:+78622391099">+7${N}862${N}239-10-99</a></p>
      <div class="acts"><a class="btn dark" href="${ROUTE}" target="_blank" rel="noopener">Построить маршрут</a><a class="btn line" href="https://wa.me/79882391099" target="_blank" rel="noopener">Написать в WhatsApp</a></div>
      <p class="wy-s">${ty('Своя парковка у ресторана. Ориентир на улице: белые ворота с колоннами.')}</p></div>
    <div class="wy-gate">${img('gate2', 'Ворота «Восточного квартала» с белыми колоннами')}</div>
    <a class="wy-map" href="${ROUTE}" target="_blank" rel="noopener" aria-label="Открыть маршрут в Яндекс Картах"><img src="assets/img/map.webp" width="1800" height="1200" alt="Карта: Приморская улица, 7, рядом с Зимним театром" loading="lazy" decoding="async"><span class="mp">${ros}</span><small>© OpenStreetMap</small></a>
  </div>
</section>
</main>

<footer class="foot" data-foot>
  <div class="ft-v"><img src="assets/video/night.jpg" width="1920" height="1080" alt="Дом ресторана ночью в гирляндах" loading="lazy" decoding="async"></div>
  <div class="ft-logo">${logo2}</div>
  <div class="ft-b"><p>${ty('Сочи, Приморская, 7. Ежедневно с 10:00 до 00:00')}</p><p><a href="tel:${TEL}">${tel}</a></p><p><a href="https://vk.ru/vostochniy_kvartal.sochi" target="_blank" rel="noopener">ВКонтакте</a> <a href="mailto:vkvartal-sochi@mail.ru">vkvartal-sochi@mail.ru</a></p></div>
</footer>`;

const css = rd('css/style.css').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\n\s*/g, '');
const html = `<!DOCTYPE html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${desc}">
<link rel="canonical" href="${url}"><meta property="og:type" content="website"><meta property="og:locale" content="ru_RU"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${url}"><meta property="og:image" content="${url}assets/img/og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#2A140D"><link rel="icon" href="assets/img/icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="assets/img/icon-180.png">
<link rel="preload" href="assets/fonts/alegreya-900.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="assets/fonts/asans-400.woff2" as="font" type="font/woff2" crossorigin>
<style>${css}</style><script>document.documentElement.classList.add('js')</script><noscript><style>.enter{height:auto}.enter .stage,.kazan .stage,.grill .stage,.halls .stage{position:relative}.enter canvas,.e2,.e3,.e4,.kz-full,.kz-fin{display:none}.kazan,.dast,.arches{margin-top:0}.kz-body,.grill{height:auto}.kz-arch{border-radius:50% 50% 0 0/24% 24% 0 0;overflow:hidden}.kz-steps p{max-height:none;opacity:1}.hl-tr{overflow-x:auto;width:100%}.dt-scene,.dt-tabs,.dt-nav{display:none}</style></noscript>
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Restaurant', name: 'Восточный квартал', url, telephone: TEL, servesCuisine: ['Узбекская', 'Кавказская'], address: { '@type': 'PostalAddress', addressLocality: 'Сочи', streetAddress: 'Приморская ул., 7', addressCountry: 'RU' }, geo: { '@type': 'GeoCoordinates', latitude: 43.571359, longitude: 39.728892 }, openingHours: 'Mo-Su 10:00-24:00', image: url + 'assets/img/og.jpg' })}</script>
</head><body>${body}
${['js/vendor/gsap.min.js', 'js/vendor/ScrollTrigger.min.js', 'js/vendor/SplitText.min.js', 'js/vendor/lenis.min.js', 'js/hero.js', 'js/main.js'].map(f => `<script defer src="${h(f)}"></script>`).join('\n')}
</body></html>`;
const vis = html.replace(/<(style|script)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, ' '); if (/[—–]/.test(vis)) console.log('ТИРЕ:', vis.match(/.{30}[—–].{30}/g));
fs.writeFileSync('index.html', html.replace(/<video data-lazy="([\w-]+)"/g, (m, n) => `${m} style="background:url(data:image/webp;base64,${Q['v-' + n]}) 50%/cover"`)); console.log('index.html', (html.length / 1024).toFixed(0), 'КБ');
