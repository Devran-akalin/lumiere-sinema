import { poster, generateTicket } from './art.js?v=2';
import { landscape } from './marquee.js?v=2';
import { sound } from './sound.js?v=11';
import { analyzeSeat } from './sightline.js?v=10';
const $ = (s) => document.querySelector(s);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const { movies, seats, shows, fee } = JSON.parse($('#data').textContent);
const opening = shows.find((s) => s.movie === 0 && s.time === '18:30' && s.day === shows[0].day) || shows[0];
// Shared booking state. Only a confirmed selection contributes to the cart.
const state = {
  show: opening,
  taken: new Set(),
  cart: [],
  view: -1,
  light: true,
  mode: '3d',
  mapPreview: true,
  fromMap: false,
  hover: -1,
  home: true,
  foyer: false,
  walking: false,
  featured: 0,
  sightInfo: false,
  trailerAudio: true,
  volume: 62,
  volOpen: false,
};
let scene,
  building = false,
  noticeTimer,
  busy = false,
  draft,
  activeTicket,
  history = [],
  loaded = false,
  contactDraft = { person: '', email: '', phone: '' },
  lastTotal = 0,
  lastCartCount = 0,
  lastPanel = '',
  lastPoppedSeat = '',
  mapWavePending = false,
  priceAnimFrame = 0;
const movie = () => movies[state.show.movie],
  selected = () => state.cart.map((id) => seats.find((s) => s.id === id));
const subtotal = () => selected().reduce((a, b) => a + b.price, 0);
const total = () => subtotal() + fee * state.cart.length;
const tl = (n) => n.toLocaleString('tr-TR') + ' TL';
const date = (s, format = { day: 'numeric', month: 'long', weekday: 'short' }) =>
  new Date(s.day + 'T12:00').toLocaleDateString('tr-TR', format);
const paths = {
  pause: 'M8 5v14M16 5v14',
  play: 'M7 4l12 8-12 8z',
  door: 'M3 21h18M5 21V4h14v17M5 4l10-2v20l-10-1M12 12h.5',
  home: 'M3 10l9-8 9 8v11h-6v-7H9v7H3z',
  ticket: 'M3 5h18v5a2 2 0 0 0 0 4v5H3v-5a2 2 0 0 0 0-4z M15 5v2m0 4v2m0 4v2',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5M18.5 18.5 20 20M20 4l-1.5 1.5M5.5 18.5 4 20',
  moon: 'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z',
  stairs: 'M2 20h20M2 16h5v-5h5V6h5V2h5',
  reverse: 'M2 12C2 6 22 6 22 12c0 3-5 5-12 5m3-3-3 3 3 3M2 12q0 2 3 3',
  plus: 'M5 12h14M12 5v14',
  minus: 'M5 12h14',
  reset: 'M3 10a9 9 0 1 1 2 8M3 4v6h6',
  close: 'M5 5l14 14M19 5 5 19',
  next: 'M9 5l7 7-7 7',
  prev: 'M15 5l-7 7 7 7',
  down: 'M5 9l7 7 7-7',
  right: 'M3 12h17m-7-7 7 7-7 7',
  eye: 'M2 12q10-15 20 0-10 15-20 0ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  check: 'M4 12l5 5L20 6',
  drag: 'M2 12h20m-4-4 4 4-4 4M6 8l-4 4 4 4M12 2v20m-4-4 4 4 4-4M8 6l4-4 4 4',
  download: 'M12 2v14m-5-5 5 5 5-5M4 16v5h16v-5',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  volumeOn: 'M11 5L6 9H2v6h4l5 4V5zM15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14',
  volumeOff: 'M11 5L6 9H2v6h4l5 4V5zM22 9l-6 6M16 9l6 6',
  info: 'M12 16v-4m0-4h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  expand: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
};
const icon = (k) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
$('#tools button:last-child').insertAdjacentHTML(
  'beforebegin',
  '<button data-do="stairs" aria-label="Merdiven görünümü" title="Merdiven görünümü">' +
    icon('stairs') +
    '</button><button data-do="reverse" aria-label="Perdeden salona bak" title="Perdeden salona bak">' +
    icon('reverse') +
    '</button>',
);
document.querySelectorAll('[data-icon]').forEach((i) => (i.innerHTML = icon(i.dataset.icon)));
const dialog = $('#dialog');
const btn = (op, label, cls = 'secondary', extra = '') =>
  `<button type="button" class="${cls}" data-do="${op}" ${extra}>${label}</button>`;
const pic = (m) => `<img class="poster" alt="" src="${poster(m)}">`;
const detail = (s) => date(s) + ' · ' + s.time;
// Navigation is independent of the seat cart. Returning to a film retains its current show.
document.body.insertAdjacentHTML(
  'afterbegin',
  '<section id="home" aria-label="Vizyondaki filmler" hidden></section>',
);
$('nav').insertAdjacentHTML(
  'afterbegin',
  btn('home', icon('home') + '<span>Ana sayfa</span>', 'quiet', 'aria-label="Ana sayfa"') +
    btn('foyer', icon('door') + '<span>Fuaye</span>', 'quiet', 'aria-label="Fuaye"'),
);
$('.brand').innerHTML =
  '<button data-do="home" aria-label="Lumière ana sayfa">' + $('.brand').innerHTML + '</button>';
function navigation() {
  const { home, foyer, walking, mode } = state;
  document.body.classList.toggle('landing', home);
  document.body.classList.toggle('lobby', foyer);
  document.body.classList.toggle('map-mode', !home && mode === '2d' && state.view < 0);
  $('#home').hidden = !home;
  $('#stage').hidden = home;
  $('#switch').hidden = home || walking;
  $('#soundWrap').hidden = home || walking;
  if (home || walking) state.volOpen = false;
  $('#volPop').hidden = !state.volOpen;
  $('#light').hidden = home || foyer || mode === '2d';
  $('nav [data-do=home]').hidden = home || walking;
  $('nav [data-do=foyer]').hidden = home || foyer || mode === '2d';
  $('.identity .divide').hidden = home;
  $('#room').hidden = home;
  $('#pins').hidden = foyer || home;
  $('#overview').hidden = home || walking || state.view >= 0;
  $('#pov').hidden = state.view < 0 || home || foyer;
  $('#legend').hidden = foyer;
  $('#tools').hidden = foyer || mode === '2d';
  $('#room').innerHTML = state.show.hall + '<small>' + (foyer ? 'Fuaye' : 'Dolby Atmos') + '</small>';
  document.title = 'Lumière — ' + (home ? 'Vizyonda' : foyer ? 'Fuaye' : 'Koltuğunu seç');
}
function feature(id, scroll = false) {
  state.featured = (+id + movies.length) % movies.length;
  const m = movies[state.featured];
  const hero = $('#hero');
  const layer = document.createElement('div');
  layer.className = 'hero-bg';
  layer.style.backgroundImage = 'url("' + landscape(m.id) + '")';
  const previous = [...hero.querySelectorAll('.hero-bg')];
  hero.appendChild(layer);
  if (reducedMotion.matches || !previous.length) {
    layer.classList.add('show');
    previous.forEach((el) => el.remove());
  } else {
    requestAnimationFrame(() => layer.classList.add('show'));
    setTimeout(() => previous.forEach((el) => el.remove()), 860);
  }
  const feat = $('#feature');
  feat.classList.remove('entering');
  feat.innerHTML =
    '<div class="kicker">VİZYONDA</div><h1>' +
    m.title +
    '</h1><div class="facts">' +
    m.genre +
    '<i></i>' +
    m.minutes +
    ' dk<i></i><b>' +
    m.rating +
    '</b></div><p>' +
    m.tagline +
    '</p>' +
    '<div class="value-prop">' +
    icon('eye') +
    '<span>Koltuğunu seç, perdeyi bilet almadan önce o koltuktan 3B gör.</span></div>' +
    '<div class="line feature-actions">' +
    btn('movie:' + m.id, 'Seans seç ' + icon('right'), 'primary') +
    btn('schedule', 'Seans takvimi ' + icon('down'), 'jump') +
    '</div>';
  if (!reducedMotion.matches) {
    void feat.offsetWidth;
    feat.classList.add('entering');
  }
  $('#slide').textContent = '0' + (m.id + 1) + '  /  05';
  for (const b of document.querySelectorAll('.cover')) {
    b.setAttribute('aria-pressed', b.dataset.do === 'feature:' + m.id);
    if (scroll && b.getAttribute('aria-pressed') === 'true') {
      const shelf = $('#covers');
      shelf.scrollLeft = b.offsetLeft - shelf.offsetLeft - (shelf.clientWidth - b.clientWidth) / 2;
    }
  }
}
function jumpToSection(selector) {
  const target = $(selector);
  target.focus({ preventScroll: true });
  target.scrollIntoView({
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  });
}
// Use the same shows as the booking dialog so date and time stay in sync.
function schedule() {
  const days = [...new Set(shows.map((s) => s.day))];
  $('#schedule').innerHTML = `
    <div class="row">
      <h2>Seans takvimi</h2>
      <label class="schedule-date">
        <select aria-label="Seans tarihi">${days
          .map((day) => `<option value="${day}">${date({ day })}</option>`)
          .join('')}</select>
        ${icon('down')}
      </label>
    </div>
    <div id="program"></div>
    <div class="row schedule-end"><small>Saatler Türkiye saatine göredir.</small>
      ${btn('top', 'Başa dön ' + icon('down'), 'jump')}
    </div>`;
  const select = $('#schedule select');
  select.value = state.show.day;
  function renderDay() {
    const daily = shows.filter((s) => s.day === select.value);
    let rowIdx = 0;
    $('#program').innerHTML = movies
      .map((m) => {
        const options = daily.filter((s) => s.movie === m.id);
        if (!options.length) return '';
        return `<article class="show-row" style="--i:${rowIdx++}">
        ${pic(m)}
        <div><h3>${m.title}</h3><small>${options[0].hall} · ${m.minutes} dk · ${m.rating}</small></div>
        <div class="slots">${options
          .map((s) => btn('slot:' + s.id, s.time, 'slot', `aria-label="${m.title}, ${detail(s)}"`))
          .join('')}</div>
      </article>`;
      })
      .join('');
  }
  select.addEventListener('change', renderDay);
  renderDay();
}
function homePage() {
  if (state.walking) return;
  dialog.close();
  $('#tip').hidden = true;
  if (scene) {
    scene.dispose();
    scene = null;
  }
  state.home = true;
  state.fromMap = false;
  state.foyer = false;
  state.view = -1;
  state.hover = -1;
  state.sightInfo = false;
  contactDraft = { person: '', email: '', phone: '' };
  navigation();
  $('#home').innerHTML =
    '<div id="showcase" tabindex="-1"><div id="hero"></div><div id="feature"></div><section id="library"><div class="row"><h2>Vizyondaki filmler</h2><div class="line"><small id="slide"></small>' +
    btn('prevFilm', icon('prev'), 'circle glass', 'aria-label="Önceki film"') +
    btn('nextFilm', icon('next'), 'circle glass', 'aria-label="Sonraki film"') +
    '</div></div><div id="covers">' +
    movies
      .map((m) =>
        btn(
          'feature:' + m.id,
          '<div class="still"></div><strong>' +
            m.title +
            '</strong><small>' +
            m.genre +
            ' · ' +
            m.minutes +
            ' dk</small>',
          'cover',
        ),
      )
      .join('') +
    '</div></section></div><section id="schedule" tabindex="-1" aria-label="Seans takvimi"></section>';
  feature(state.featured);
  schedule();
  window.scrollTo(0, 0);
  const covers = [...document.querySelectorAll('.still')];
  function fill(i) {
    if (i >= movies.length || !state.home || !covers[i].isConnected) return;
    covers[i].style.backgroundImage = 'url("' + landscape(i) + '")';
    requestAnimationFrame(() => fill(i + 1));
  }
  fill(0);
}
function foyer() {
  if (!scene || state.walking) return;
  hover(-1);
  state.view = -1;
  state.fromMap = false;
  state.foyer = true;
  scene.setLobby();
  draw();
}
function walk() {
  if (!scene || state.walking || !state.foyer) return;
  state.walking = true;
  sound.door();
  navigation();
  scene.enterHall();
}
function notify(text) {
  clearTimeout(noticeTimer);
  $('#notice').textContent = text;
  $('#notice').style.opacity = 1;
  noticeTimer = setTimeout(() => ($('#notice').style.opacity = 0), 3200);
}
function modal(title, content, wide = false) {
  dialog.classList.toggle('wide', wide);
  dialog.innerHTML =
    `<div class="row head"><h2 id="heading" tabindex="-1">${title}</h2>${btn('close', icon('close'), 'circle close', 'aria-label="Kapat"')}</div>` +
    content;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  $('#heading').focus({ preventScroll: true });
  hover(-1);
}
dialog.addEventListener('cancel', (e) => {
  if (busy) e.preventDefault();
});
dialog.addEventListener('click', (e) => {
  if (e.target === dialog && !busy) {
    const b = dialog.getBoundingClientRect();
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)
      dialog.close();
  }
});
function light() {
  const label = 'Işıklar ' + (state.light ? 'açık' : 'kapalı');
  $('#light').innerHTML = icon(state.light ? 'sun' : 'moon');
  $('#light').setAttribute('aria-label', label);
  $('#light').title = label;
  $('#light').setAttribute('aria-pressed', state.light);
  scene?.lighting(state.light);
}
function updateSoundButton() {
  const on = state.trailerAudio && state.volume > 0;
  const pct = on ? state.volume : 0;
  const btnEl = $('#sound');
  if (btnEl) {
    const label = 'Fragman sesi ' + (on ? '%' + pct : 'kapalı');
    btnEl.innerHTML = icon(on ? 'volumeOn' : 'volumeOff');
    btnEl.setAttribute('aria-label', label);
    btnEl.title = label;
    btnEl.setAttribute('aria-pressed', on);
  }
  const volMute = $('#volMute');
  if (volMute) {
    volMute.innerHTML = icon(on ? 'volumeOn' : 'volumeOff');
    volMute.setAttribute('aria-label', on ? 'Fragman sesini kapat' : 'Fragman sesini aç');
    volMute.title = on ? 'Fragman sesini kapat' : 'Fragman sesini aç';
  }
  const volRange = $('#volRange');
  if (volRange && Number(volRange.value) !== pct) volRange.value = String(pct);
  const volVal = $('#volVal');
  if (volVal) volVal.textContent = '%' + pct;
  const volPop = $('#volPop');
  if (volPop) volPop.hidden = !state.volOpen;
  const povAudioBtn = $('#pov [data-do="trailerAudio"]');
  if (povAudioBtn) {
    povAudioBtn.title = on ? 'Fragman sesini kapat (%' + pct + ')' : 'Fragman sesini aç';
    povAudioBtn.setAttribute('aria-label', povAudioBtn.title);
    povAudioBtn.setAttribute('aria-pressed', on);
    povAudioBtn.innerHTML = icon(on ? 'volumeOn' : 'volumeOff');
  }
}
function animateTotalText(el, from, to) {
  cancelAnimationFrame(priceAnimFrame);
  if (reducedMotion.matches || from === to || !el) {
    if (el) el.textContent = tl(to) + ' · Ücretler dahil';
    return;
  }
  const start = performance.now();
  const dur = 340;
  function step(now) {
    const t = Math.min(1, (now - start) / dur);
    const eased = 1 - Math.pow(1 - t, 3);
    const val = Math.round(from + (to - from) * eased);
    el.textContent = tl(val) + ' · Ücretler dahil';
    if (t < 1) priceAnimFrame = requestAnimationFrame(step);
  }
  priceAnimFrame = requestAnimationFrame(step);
}
function triggerEnter(el) {
  if (!el || reducedMotion.matches) return;
  el.classList.remove('enter');
  void el.offsetWidth;
  el.classList.add('enter');
}
function playbackControl(paused) {
  const button = $('#pov [data-do="trailer"]');
  if (!button) return;
  button.hidden = paused == null;
  if (button.hidden) return;
  button.title = paused ? 'Fragmanı oynat' : 'Fragmanı duraklat';
  button.setAttribute('aria-label', button.title);
  button.innerHTML = icon(paused ? 'play' : 'pause');
}
function draw() {
  const { show, cart, view, mode } = state,
    s = seats[view],
    count = cart.length,
    newTotal = total();
  const panelNow = state.home ? 'home' : state.foyer ? 'foyer' : s ? 'pov' : 'overview';
  $('#room').innerHTML = show.hall + '<small>Dolby Atmos</small>';
  $('#overview').hidden = !!s;
  $('#pov').hidden = !s;
  $('#tools').hidden = mode === '2d';
  $('#light').hidden = mode === '2d';
  for (let b of document.querySelectorAll('#switch button'))
    b.setAttribute('aria-pressed', b.dataset.do === mode);
  $('#legend').innerHTML =
    ['Standart 180 TL', 'Premium 240 TL', 'VIP 320 TL', 'Dolu', 'Seçili']
      .map((v, i) => `<span><i class="swatch ${['r0', 'r1', 'r2', 'taken', 'chosen'][i]}"></i>${v}</span>`)
      .join('') + `<span class="legend-fee">+${fee} TL hizmet bedeli / bilet</span>`;
  $('#bar').innerHTML =
    btn(
      'movies',
      pic(movie()) +
        `<span><strong>${movie().title}</strong><small>${detail(show)}</small></span>` +
        icon('down'),
      'movieInfo',
      'title="Film veya seansı değiştir" aria-label="Film veya seansı değiştir, ' +
        movie().title +
        ', ' +
        detail(show) +
        '"',
    ) +
    btn(
      'summary',
      `${count ? count + ' koltuk' + icon('down') : 'Koltuk seçimi'}<small>${count ? tl(newTotal) + ' · Ücretler dahil' : mode === '3d' ? 'Bir koltuğa dokun' : 'En fazla 6 koltuk'}</small>`,
      'summary',
    ) +
    (count
      ? btn('summary', 'Devam et ' + icon('right'), 'primary')
      : mode === '3d'
        ? btn('preview', 'Önizle ' + icon('eye'), 'primary')
        : show
          ? btn('pickSeatHint', 'Plandan koltuk seç', 'secondary')
          : btn('sessions', 'Seans seç', 'primary'));
  if (count && (count !== lastCartCount || newTotal !== lastTotal) && panelNow === 'overview') {
    const sumBtn = $('#bar .summary');
    if (sumBtn) {
      sumBtn.classList.add('bump');
      animateTotalText(sumBtn.querySelector('small'), lastTotal, newTotal);
    }
  }
  if (s) {
    const sight = analyzeSeat(s);
    const neckLabel = (sight.neckAngle > 0 ? '+' : '') + sight.neckAngle + '°';
    const wideActive = !!scene?.fitWide;
    const fitBtn =
      s.row <= 2
        ? btn(
            'fitScreen',
            icon('expand') + (wideActive ? 'Gerçek açı' : 'Perdeyi sığdır'),
            'fit-toggle glass',
            `aria-pressed="${wideActive}" title="${wideActive ? 'Gerçek koltuk açısına dön' : 'Perdeyi kadraja sığdır'}"`,
          )
        : '';
    $('#pov').innerHTML =
      `<div class="hint">${icon('drag')} Etrafa bakmak için sürükle ${fitBtn} ${btn('trailerAudio', '', 'circle glass', '')} ${btn('trailer', '', 'circle glass', 'hidden')}</div>` +
      (state.sightInfo
        ? `<div class="glass sight-info" role="region" aria-label="Görüş puanı açıklaması">` +
          `<strong>Tahmini konfor puanı (%48–%99)</strong>` +
          `<p>Seçili koltuğun gerçek 3B göz konumundan hesaplanır: <b>yatay perde görüşü</b> (ideal ~42°), <b>dikey bakış açısı</b> (≤6° rahat) ve <b>merkez eksenden sapma</b> arttıkça puan düşer.</p>` +
          `</div>`
        : '') +
      `<div class="glass sight-card" aria-label="Koltuk görüş analizi">` +
      `<span class="sight-badge tone-${sight.tone}">${sight.label} · %${sight.score}</span>` +
      btn(
        'sightInfo',
        icon('info'),
        'sight-help',
        `aria-label="Bu puan nasıl hesaplanıyor?" aria-expanded="${state.sightInfo}" title="Bu puan nasıl hesaplanıyor?"`,
      ) +
      `<div class="sight-metrics">` +
      `<span>Mesafe <b>${sight.distance} m</b></span><i class="sight-dot"></i>` +
      `<span>Bakış açısı <b>${neckLabel}</b></span><i class="sight-dot"></i>` +
      `<span>Perde görüşü <b>${sight.horizontalFov}°</b></span><i class="sight-dot"></i>` +
      `<span><b>${sight.acoustic}</b></span>` +
      `</div></div>` +
      `<div class="glass povbar">` +
      btn('out', icon('grid') + (state.fromMap ? '2B plana dön' : 'Genel görünüm'), 'secondary') +
      `<div class="line">${btn('left', icon('prev'), 'arrow', 'aria-label="Önceki koltuk"')}<div class="seatText">Sıra ${s.id[0]} · Koltuk ${s.col + 1}<small>${s.category} · ${tl(s.price)} (+${fee} TL)</small></div>${btn('right', icon('next'), 'arrow', 'aria-label="Sonraki koltuk"')}</div>` +
      btn('select', cart.includes(s.id) ? 'Seçimi kaldır' : icon('plus') + ' Seç', 'primary') +
      '</div>';
    playbackControl(scene?.trailer.paused);
  }
  if (mode === '2d') drawMap();
  navigation();
  if (state.foyer) {
    $('#bar .summary')?.remove();
    const primary = $('#bar .primary');
    if (primary) primary.outerHTML = btn('walk', 'Salona gir ' + icon('right'), 'primary');
  }
  if (panelNow !== lastPanel) {
    if (panelNow === 'overview' || panelNow === 'foyer') triggerEnter($('#overview'));
    else if (panelNow === 'pov') triggerEnter($('#pov'));
    lastPanel = panelNow;
  }
  lastTotal = newTotal;
  lastCartCount = count;
  updateSoundButton();
  light();
  paint();
}
const available = (i) => seats[i] && !state.taken.has(seats[i].id);
const suggested = () =>
  ['F6', 'F7', 'E6', 'E7', 'G6', 'G7'].map((id) => seats.findIndex((s) => s.id === id)).find(available) ??
  seats.findIndex((_, i) => available(i));
function paint() {
  // The preview shortcut must never paint a seat while the pointer is away.
  const idx = state.view < 0 && !state.foyer && !state.walking ? state.hover : -1;
  const focus = available(idx) ? seats[idx].id : null;
  if (state.mode === '3d') scene?.recolor(state.taken, state.view >= 0 ? [] : state.cart, focus);
  const markers =
    state.mode === '3d' && state.view < 0 ? [...new Set([...state.cart, focus].filter(Boolean))] : [];
  $('#pins').innerHTML = markers
    .map(
      (id) =>
        `<div class="pin" data-i="${seats.findIndex((s) => s.id === id)}">${icon(state.cart.includes(id) ? 'check' : 'eye')}${id}</div>`,
    )
    .join('');
}
// Keep markers attached to their 3D seats while the camera rotates.
function pinLoop() {
  if (scene && !state.foyer && !dialog.open)
    for (const el of $('#pins').children) {
      const [x, y, visible] = scene.project(+el.dataset.i);
      el.hidden = !visible || scene.moving || y < 110 || y > innerHeight - 100;
      el.style.left = x + 'px';
      el.style.top = y + 'px';
    }
  requestAnimationFrame(pinLoop);
}
function hover(i, e) {
  if (dialog.open || state.view >= 0) i = -1;
  const tip = $('#tip');
  tip.hidden = i < 0;
  if (i >= 0) {
    const s = seats[i];
    tip.innerHTML = `<strong>Sıra ${s.id[0]} · Koltuk ${s.col + 1}</strong><br>${s.category} · ${available(i) ? tl(s.price) : 'Dolu'}`;
    tip.style.left = Math.min(e.clientX + 20, innerWidth - 162) + 'px';
    tip.style.top = Math.min(e.clientY + 20, innerHeight - 90) + 'px';
  }
  scene?.cursor(
    state.foyer
      ? 'pointer'
      : i === -2
        ? 'pointer'
        : i < 0
          ? 'grab'
          : available(i)
            ? 'pointer'
            : 'not-allowed',
  );
  if (i !== state.hover) {
    state.hover = i;
    if (i >= 0 && available(i)) sound.hover();
    paint();
  }
}
function enterSeatView(i) {
  if (!available(i)) return notify('Bu koltuk dolu.');
  if (!scene) return;
  hover(-1);
  sound.swoosh();
  state.view = i;
  state.sightInfo = false;
  scene.enterSeatView(i);
  draw();
}
function exitSeatView() {
  if (state.view < 0) return;
  state.sightInfo = false;
  if (state.fromMap) return changeMode('2d');
  sound.swoosh();
  state.view = -1;
  scene?.exitSeatView();
  draw();
}
function neighbor(delta) {
  const start = state.view;
  for (
    let i = start + delta;
    seats[i] && (Math.abs(delta) > 1 || seats[i].row === seats[start].row);
    i += delta
  ) {
    if (available(i)) {
      enterSeatView(i);
      return;
    }
  }
  notify('Bu yönde boş koltuk yok.');
}
function toggleSeat(id) {
  const { cart, taken } = state;
  if (taken.has(id) || !loaded) return false;
  let added = false;
  if (cart.includes(id)) {
    cart.splice(cart.indexOf(id), 1);
    if (!cart.length) contactDraft = { person: '', email: '', phone: '' };
  } else if (cart.length < 6) {
    cart.push(id);
    added = true;
  } else {
    notify('En fazla 6 koltuk seçebilirsiniz.');
    return false;
  }
  lastPoppedSeat = id;
  sound.select(added);
  if (added) {
    const idx = seats.findIndex((s) => s.id === id);
    if (idx >= 0) scene?.celebrate([idx]);
  }
  draw();
  return true;
}
function drawMap() {
  const mapEl = $('#map');
  mapEl.classList.toggle('wave', mapWavePending && !reducedMotion.matches);
  mapWavePending = false;
  mapEl.innerHTML =
    '<div class="screenLine">PERDE</div>' +
    '<div class="map-actions" role="group" aria-label="Koltuğa dokununca">' +
    btn('previewMode', icon('eye') + '3B’de otur', 'map-option', `aria-pressed="${state.mapPreview}"`) +
    btn('quickMode', icon('check') + 'Hızlı seç', 'map-option', `aria-pressed="${!state.mapPreview}"`) +
    '</div><div class="grid">' +
    Array.from(
      { length: 9 },
      (_, r) =>
        `<div class="line" style="--r:${r}"><b>${'ABCDEFGHI'[r]}</b>` +
        seats
          .filter((s) => s.row === r)
          .map((s) => {
            const isTaken = state.taken.has(s.id),
              active = state.cart.includes(s.id);
            const extra = s.id === lastPoppedSeat ? ' pop' : '';
            return btn(
              'seat:' + s.id,
              s.col + 1,
              (isTaken ? 'taken' : active ? 'chosen' : r === 8 ? 'r2' : r >= 3 ? 'r1' : 'r0') + extra,
              `aria-label="${s.id}, ${s.category}, ${tl(s.price)}${isTaken ? ', dolu' : state.mapPreview ? ', 3B’de otur' : ''}" aria-pressed="${active}" ${isTaken ? 'disabled' : ''}`,
            );
          })
          .join('') +
        '</div>',
    ).join('') +
    '</div>';
  lastPoppedSeat = '';
}
function setMapPreview(enabled) {
  state.mapPreview = enabled;
  drawMap();
  const active = $('.map-option[aria-pressed="true"]');
  active.focus({ preventScroll: true });
}
function focusMapSeat(id) {
  const button = $('[data-do="seat:' + id + '"]');
  button?.focus({ preventScroll: true });
  button?.scrollIntoView({ block: 'nearest' });
}
async function availability(show) {
  const r = await fetch('/Cinema/Availability?id=' + encodeURIComponent(show.id));
  if (!r.ok) throw new Error('Seans bilgileri alınamadı.');
  return new Set(await r.json());
}
const progress = (v) => ($('progress').value = v);
async function changeMode(mode, atEntrance = false, seatIndex = -1) {
  if (building) return;
  const previousSeat = seats[state.view];
  const preview = mode === '3d' && !atEntrance && available(seatIndex);
  building = true;
  state.home = false;
  state.foyer = atEntrance && mode === '3d';
  state.walking = false;
  state.mode = mode;
  state.view = -1;
  state.fromMap = false;
  state.hover = -1;
  $('#tip').hidden = true;
  if (scene && scene.showId !== state.show.id) {
    scene.dispose();
    scene = null;
  }
  if (mode === '2d') {
    scene?.pause();
    mapWavePending = true;
  }
  if (mode === '3d') {
    try {
      if (!scene) {
        if (!atEntrance) {
          $('#intro small').textContent = 'SALON HAZIRLANIYOR';
          progress(28);
          $('#intro').hidden = false;
          $('#intro').style.opacity = 1;
        }
        const mod = await Promise.race([
          import('./hall.js?v=25'),
          new Promise((_, reject) => setTimeout(() => reject(Error('3B zaman aşımı')), 12000)),
        ]);
        progress(51);
        scene = mod.buildHall({
          container: $('#hall'),
          movie: movie(),
          show: state.show,
          onDoor: () => (state.foyer ? walk() : foyer()),
          onEnter: () => {
            state.foyer = false;
            state.walking = false;
            draw();
          },
          onCurtainOpen: () => sound.curtain(),
          seats,
          hover,
          choose: enterSeatView,
          onPause: playbackControl,
          onAudio: (on) => {
            state.trailerAudio = !!on;
            updateSoundButton();
          },
          ready: progress,
        });
        scene.trailer.setVolume(state.volume / 100);
        scene.trailer.setMuted(!state.trailerAudio);
      }
      scene.start(state.foyer, preview ? seatIndex : -1);
      if (preview) {
        state.fromMap = true;
        state.view = seatIndex;
      }
      state.mapPreview = true;
    } catch (error) {
      scene?.dispose();
      scene = null;
      console.warn(error);
      state.mode = '2d';
      state.mapPreview = false;
      state.foyer = false;
      notify('3B salon yüklenemedi. Hızlı seçim açık, koltuğa tekrar dokunabilirsiniz.');
    } finally {
      if (!atEntrance) {
        $('#intro').hidden = true;
        $('#intro').style.opacity = 0;
      }
    }
  }
  $('#hall').hidden = state.mode === '2d';
  $('#map').hidden = state.mode === '3d';
  building = false;
  draw();
  if (state.fromMap) $('#pov [data-do="out"]').focus({ preventScroll: true });
  if (state.mode === '2d') {
    const seat = preview ? seats[seatIndex] : previousSeat;
    if (seat) focusMapSeat(seat.id);
  }
}
function movieList() {
  modal(
    'Vizyondaki filmler',
    '<div class="movies">' +
      movies
        .map((m) =>
          btn(
            'movie:' + m.id,
            pic(m) +
              `<span><strong>${m.title}</strong><small>${m.genre}<br>${m.minutes} dk · ${m.rating}</small></span>`,
            'movie' + (m.id === state.show.movie ? ' active' : ''),
          ),
        )
        .join('') +
      '</div>',
    true,
  );
}
function showtimes() {
  const m = movies[draft.movie],
    options = shows.filter((s) => s.movie === m.id);
  const days = [...new Set(options.map((s) => s.day))];
  const months = [...new Set(days.map((d) => date({ day: d }, { month: 'long', year: 'numeric' })))];
  const multiMonth = months.length > 1;
  const changed = state.cart.length && draft.id !== state.show.id;
  modal(
    'Seans seç',
    btn(
      'movies',
      pic(m) +
        `<span><strong>${m.title}</strong><small>${m.genre} · ${m.minutes} dk · ${m.rating}</small><small>${m.tagline}</small></span>` +
        icon('down'),
      'entry',
    ) +
      `<div class="section">${multiMonth ? months.join(' – ') : months[0]}</div><div class="dates">` +
      days
        .map((day) =>
          btn(
            'day:' + day,
            (multiMonth ? `<em class="day-month">${date({ day }, { month: 'short' })}</em>` : '') +
              `<b>${day.slice(-2)}</b><span>${date({ day }, { weekday: 'short' })}</span>`,
            'choice' + (day === draft.day ? ' active' : '') + (multiMonth ? ' has-month' : ''),
            'aria-label="' + date({ day }) + '"',
          ),
        )
        .join('') +
      `</div><div class="section">${draft.hall} · Dolby Atmos</div><div class="times">` +
      options
        .filter((s) => s.day === draft.day)
        .map((s) => btn('time:' + s.time, s.time, 'choice' + (s.id === draft.id ? ' active' : '')))
        .join('') +
      '</div>' +
      (changed ? '<small>Seansı değiştirirseniz mevcut koltuk seçiminiz temizlenir.</small>' : '') +
      '<p class="error"></p><div class="actions">' +
      btn('movies', 'Filmler') +
      btn('apply', (state.mode === '2d' ? 'Koltukları gör ' : 'Fuayeye geç ') + icon('right'), 'primary') +
      '</div>',
  );
}
async function applyShow() {
  busy = true;
  try {
    const taken = await availability(draft);
    if (state.show.id !== draft.id) {
      state.cart = [];
      contactDraft = { person: '', email: '', phone: '' };
    }
    state.show = draft;
    state.taken = taken;
    state.cart = state.cart.filter((id) => !taken.has(id));
    dialog.close();
    state.featured = state.show.movie;
    $('#intro small').textContent = 'SALON HAZIRLANIYOR';
    $('#intro').hidden = false;
    $('#intro').style.opacity = 1;
    progress(28);
    await changeMode(state.mode, true);
    progress(100);
    $('#intro').style.opacity = 0;
    setTimeout(() => {
      if (!building) $('#intro').hidden = true;
    }, 670);
  } catch {
    $('.error').textContent = 'Seans alınamadı. Bağlantıyı kontrol edip sayfayı yenileyin.';
  } finally {
    busy = false;
  }
}
function receipt(edit) {
  const { show, cart } = state;
  return (
    `<div class="entry">${pic(movie())}<span><strong>${movie().title}</strong><small>${detail(show)}</small><small>${show.hall} · Dolby Atmos</small></span></div>
        <div class="chips">${cart.map((id) => (edit ? btn('remove:' + id, id + icon('close'), '', 'aria-label="' + id + ' seçimini kaldır"') : '<strong>' + id + '</strong>')).join('')}</div>` +
    ['Standart', 'Premium', 'VIP']
      .map((c) => {
        const group = selected().filter((s) => s.category === c);
        return group.length
          ? `<div class="row cost">${group.length} × ${c}<span>${tl(group.length * group[0].price)}</span></div>`
          : '';
      })
      .join('') +
    `<div class="row cost">Ara toplam<span>${tl(subtotal())}</span></div>
        <div class="row cost">Hizmet bedeli (${fee} TL / bilet)<span>${tl(fee * cart.length)}</span></div>
        <div class="row total"><b>Toplam</b><b>${tl(total())}</b></div>`
  );
}
function summary() {
  if (!state.cart.length) {
    dialog.close();
    notify('Önce boş bir koltuk seçin.');
    return;
  }
  modal(
    'Sipariş özeti',
    receipt(true) +
      '<div class="actions">' +
      btn('close', 'Salona dön') +
      btn('checkout', 'Ödemeye geç ' + icon('right'), 'primary') +
      '</div>',
  );
}
// The demo form sends contact fields and seat IDs only.
function checkout() {
  modal(
    'Ödeme',
    `<div class="checkout"><section>${receipt(false)}<br>${btn('summary', 'Seçimi düzenle', 'link')}</section>
    <form autocomplete="off">
    <label>Ad soyad<input required id="person" maxlength="80" placeholder="Adınız ve soyadınız"></label>
    <label>E-posta<input required type="email" id="email" maxlength="150" placeholder="ad@ornek.com"></label>
    <label>Telefon<input required type="tel" id="phone" maxlength="20" placeholder="05xx xxx xx xx"></label>
    <div class="row"><strong>Deneme kartı</strong>${btn('sample', 'Örnek kartı doldur', 'link')}</div>
    <small>Gerçek kart bilgisi girmeyin. Ödeme alınmaz.</small>
    <label>Kart numarası<input required inputmode="numeric" id="number" maxlength="23" placeholder="0000 0000 0000 0000"></label>
    <div class="row"><label>Son kullanma<input required id="expiry" inputmode="numeric" maxlength="5" placeholder="AA/YY"></label>
    <label>CVV<input required id="cvv" type="password" inputmode="numeric" maxlength="4" placeholder="•••"></label></div>
    <p role="alert" class="error"></p><button class="primary">${tl(total())} · Bileti oluştur ${icon('right')}</button>
    </form></div>`,
    true,
  );
  $('#person').value = contactDraft.person;
  $('#email').value = contactDraft.email;
  $('#phone').value = contactDraft.phone;
  for (const field of ['person', 'email', 'phone']) {
    $('#' + field).addEventListener('input', (e) => {
      contactDraft[field] = e.target.value;
    });
  }
  $('#expiry').oninput = (e) => {
    const v = e.target.value.replace(/\D/g, '').slice(0, 4);
    e.target.value = v.length > 2 ? v.slice(0, 2) + '/' + v.slice(2) : v;
  };
  $('form').oninput = () => ($('.error').textContent = '');
  $('form').onsubmit = book;
}
function luhn(number) {
  if (!/^\d{13,19}$/.test(number) || /^(\d)\1+$/.test(number)) return false;
  return (
    [...number].reverse().reduce((sum, d, i) => {
      const v = d * (1 + (i % 2));
      return sum + (v > 9 ? v - 9 : v);
    }, 0) %
      10 ===
    0
  );
}
async function book(e) {
  e.preventDefault();
  if (busy) return;
  const val = (id) => $('#' + id).value.trim();
  const name = val('person').replace(/\s+/g, ' '),
    email = val('email'),
    phone = val('phone')
      .replace(/[ ()-]/g, '')
      .replace(/^(\+90|0)/, '');
  function invalid(id, message) {
    $('#' + id).focus();
    $('.error').textContent = message;
  }
  if (!/^[\p{L}][\p{L} .’'\-]+ [\p{L}][\p{L} .’'\-]*$/u.test(name))
    return invalid('person', 'Adınızı ve soyadınızı girin.');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return invalid('email', 'E-posta adresini kontrol edin.');
  if (!/^5\d{9}$/.test(phone)) return invalid('phone', 'Geçerli bir cep telefonu girin.');
  if (!luhn(val('number').replace(/ /g, ''))) return invalid('number', 'Kart numarası geçersiz.');
  const [m, y] = val('expiry').split('/').map(Number);
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(val('expiry')) || new Date(2000 + y, m, 1) <= new Date())
    return invalid('expiry', 'Kartın son kullanma tarihi geçersiz.');
  if (!/^\d{3,4}$/.test(val('cvv'))) return invalid('cvv', 'CVV 3 veya 4 rakam olmalı.');
  busy = true;
  $('form .primary').disabled = true;
  try {
    // Payment data never leaves this form.
    const response = await fetch('/Cinema/Book', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF': $('input[name=__RequestVerificationToken]').value,
      },
      body: JSON.stringify({ showId: state.show.id, seats: state.cart, name, email, phone }),
    });
    if (response.status === 409) {
      state.taken = await availability(state.show);
      state.cart = state.cart.filter((id) => !state.taken.has(id));
      dialog.close();
      draw();
      notify('Doluluk değişti. Seçiminizi kontrol edin.');
      return;
    }
    if (!response.ok) throw Error();
    const ticket = await response.json();
    ticket.seats.forEach((id) => state.taken.add(id));
    state.cart = [];
    contactDraft = { person: '', email: '', phone: '' };
    draw();
    confirmation(ticket, true);
  } catch {
    if ($('.error'))
      $('.error').textContent = 'İşlem tamamlanamadı. Biletlerim bölümünü kontrol edin ve sayfayı yenileyin.';
  } finally {
    busy = false;
    if ($('form .primary')) $('form .primary').disabled = false;
  }
}
function confirmation(t, fresh = false) {
  activeTicket = t;
  if (fresh) sound.ticket();
  modal(
    fresh ? 'Biletiniz hazır' : 'Bilet detayı',
    `<div class="ticket-stage">
      ${fresh ? '<div class="ticket-slot" aria-hidden="true"></div>' : ''}
      <div class="ticket-mask">
        <div class="ticket-card${fresh ? ' printing' : ''}">
          <canvas id="ticket" role="img" aria-label="${t.title}, ${detail(t.show)}, ${t.show.hall}, ${t.seats.join(', ')}, ${t.code}, ${tl(t.total)}"></canvas>
          <div class="ticket-foil" aria-hidden="true"></div>
        </div>
      </div>
    </div>
    <div class="actions">${btn('tickets', 'Biletlerim')}${btn('download', icon('download') + ' Bileti indir', 'primary')}</div>`,
  );
  generateTicket($('#ticket'), t, detail(t.show), tl(t.total));
  const card = $('.ticket-card');
  if (card && !reducedMotion.matches) {
    card.onpointermove = (e) => {
      const b = card.getBoundingClientRect();
      const px = (e.clientX - b.left) / b.width;
      const py = (e.clientY - b.top) / b.height;
      card.style.setProperty('--rx', ((0.5 - py) * 11).toFixed(2) + 'deg');
      card.style.setProperty('--ry', ((px - 0.5) * 13).toFixed(2) + 'deg');
      card.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
      card.style.setProperty('--my', (py * 100).toFixed(1) + '%');
      card.style.setProperty('--foil', '1');
    };
    card.onpointerleave = () => {
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
      card.style.setProperty('--foil', '0');
    };
  }
}
async function tickets() {
  try {
    history = await (await fetch('/Cinema/Tickets')).json();
    modal(
      'Biletlerim',
      history
        .map((t, i) =>
          btn(
            'ticket:' + i,
            pic(movies[t.show.movie]) +
              `<span><strong>${t.title}</strong><small>${detail(t.show)} · ${t.show.hall}</small><small>${t.seats.join(', ')}</small></span>` +
              icon('next'),
            'entry',
          ),
        )
        .join('') ||
        '<p>Bu tarayıcıda henüz biletiniz yok.</p><div class="actions">' +
          btn('movies', 'Filmleri keşfet', 'primary') +
          '</div>',
    );
  } catch {
    notify('Biletler yüklenemedi.');
  }
}
// Event delegation keeps buttons functional after a panel is redrawn.
const actions = {
  home: homePage,
  schedule: () => jumpToSection('#schedule'),
  top: () => jumpToSection('#showcase'),
  slot: (id) => {
    draft = shows.find((s) => s.id === id);
    showtimes();
  },
  foyer,
  walk,
  feature: (id) => feature(id, true),
  prevFilm: () => feature(state.featured - 1, true),
  nextFilm: () => feature(state.featured + 1, true),
  movies: () => {
    if (state.home) homePage();
    else movieList();
  },
  sessions: () => {
    draft = state.show;
    showtimes();
  },
  movie: (id) => {
    draft = state.show.movie == id ? state.show : shows.find((s) => s.movie == id);
    showtimes();
  },
  day: (day) => {
    draft =
      shows.find((s) => s.movie === draft.movie && s.day === day && s.time === draft.time) ||
      shows.find((s) => s.movie === draft.movie && s.day === day);
    showtimes();
  },
  time: (time) => {
    draft = shows.find((s) => s.movie === draft.movie && s.day === draft.day && s.time === time);
    showtimes();
  },
  apply: applyShow,
  close: () => dialog.close(),
  summary,
  checkout,
  tickets,
  ticket: (i) => confirmation(history[i]),
  sample: () => {
    $('.error').textContent = '';
    $('#number').value = '4242 4242 4242 4242';
    $('#expiry').value = '12/' + String(new Date().getFullYear() + 3).slice(-2);
    $('#cvv').value = '123';
  },
  download: () => {
    const a = document.createElement('a');
    a.href = $('#ticket').toDataURL('image/png');
    a.download = activeTicket.code + '.png';
    a.click();
  },
  '2d': () => state.mode !== '2d' && changeMode('2d'),
  '3d': () => state.mode !== '3d' && changeMode('3d'),
  light: () => {
    state.light = !state.light;
    sound.dim(state.light);
    light();
    notify($('#light').title);
  },
  sound: () => {
    state.volOpen = !state.volOpen;
    updateSoundButton();
  },
  soundMute: () => {
    if (state.trailerAudio && state.volume > 0) {
      state.trailerAudio = false;
      scene?.trailer.setMuted(true);
    } else {
      if (state.volume <= 0) state.volume = 62;
      state.trailerAudio = true;
      scene?.trailer.setVolume(state.volume / 100);
      scene?.trailer.setMuted(false);
    }
    updateSoundButton();
    notify('Fragman sesi ' + (state.trailerAudio ? '%' + state.volume : 'kapalı'));
  },
  trailerAudio: () => {
    if (state.trailerAudio && state.volume > 0) {
      state.trailerAudio = false;
      scene?.trailer.setMuted(true);
    } else {
      if (state.volume <= 0) state.volume = 62;
      state.trailerAudio = true;
      scene?.trailer.setVolume(state.volume / 100);
      scene?.trailer.setMuted(false);
    }
    updateSoundButton();
    notify('Fragman sesi ' + (state.trailerAudio ? '%' + state.volume : 'kapalı'));
  },
  stairs: () => scene?.stairs(),
  reverse: () => scene?.reverse(),
  plus: () => scene?.zoom(1),
  minus: () => scene?.zoom(-1),
  reset: () => scene?.exitSeatView(true),
  preview: () => enterSeatView(suggested()),
  pickSeatHint: () => {
    notify('Plandan boş bir koltuğa dokunun.');
    const first = seats.find((_, i) => available(i));
    if (first) focusMapSeat(first.id);
  },
  sightInfo: () => {
    state.sightInfo = !state.sightInfo;
    draw();
  },
  fitScreen: () => {
    scene?.toggleFitScreen();
    draw();
  },
  trailer: () => scene?.trailer.toggle(),
  out: exitSeatView,
  left: () => neighbor(-1),
  right: () => neighbor(1),
  select: () => {
    if (toggleSeat(seats[state.view].id)) exitSeatView();
  },
  previewMode: () => setMapPreview(true),
  quickMode: () => setMapPreview(false),
  seat: (id) => {
    const i = seats.findIndex((s) => s.id === id);
    if (!available(i)) return;
    if (state.mapPreview) return changeMode('3d', false, i);
    toggleSeat(id);
    focusMapSeat(id);
  },
  remove: (id) => {
    toggleSeat(id);
    summary();
  },
};
document.addEventListener('click', (e) => {
  if (state.volOpen && !e.target.closest('#soundWrap')) {
    state.volOpen = false;
    updateSoundButton();
  }
  const b = e.target.closest('button[data-do]');
  if (!b || busy || !loaded || building) return;
  const [key, ...args] = b.dataset.do.split(':');
  actions[key]?.(args.join(':'));
});
$('#volRange')?.addEventListener('input', (e) => {
  const v = Number(e.target.value);
  state.volume = v;
  state.trailerAudio = v > 0;
  scene?.trailer.setVolume(v / 100);
  updateSoundButton();
});
document.addEventListener('pointerover', (e) => {
  if (state.foyer && e.target.closest('button[data-do="walk"]')) scene?.setDoorPeek(true);
});
document.addEventListener('pointerout', (e) => {
  if (state.foyer && e.target.closest('button[data-do="walk"]')) scene?.setDoorPeek(false);
});
document.addEventListener('keydown', (e) => {
  if (dialog.open || state.walking || building || !loaded) return;
  if (state.home) {
    if (e.target.closest('#schedule')) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight')
      feature(state.featured + (e.key === 'ArrowRight' ? 1 : -1), true);
    return;
  }
  if (state.foyer) {
    if (e.key === 'Escape') homePage();
    return;
  }
  if (e.key === 'Escape') exitSeatView();
  const delta = { ArrowUp: -12, ArrowDown: 12, ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (!delta) return;
  if (state.view >= 0) {
    e.preventDefault();
    neighbor(delta);
  } else if (state.mode === '2d' && e.target.closest('.grid')) {
    e.preventDefault();
    const all = [...document.querySelectorAll('.grid button')];
    let i = all.indexOf(e.target) + delta;
    while (all[i]?.disabled) i += delta;
    all[i]?.focus();
  }
});
async function boot() {
  const start = performance.now();
  try {
    $('#intro small').textContent = 'FİLMLER HAZIRLANIYOR';
    progress(16);
    // Availability is fetched only after the user chooses a specific show.
    loaded = true;
    updateSoundButton();
    progress(34);
    homePage();
    pinLoop();
    progress(100);
    await new Promise((r) => setTimeout(r, Math.max(80, 1000 - (performance.now() - start))));
    $('#intro').style.opacity = 0;
    setTimeout(() => ($('#intro').hidden = true), 700);
  } catch (error) {
    console.error(error);
    $('#intro').innerHTML = '<p>Salon yüklenemedi.</p><br><button class="primary">Yeniden dene</button>';
    $('#intro button').onclick = () => location.reload();
  }
}
boot();
