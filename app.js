const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtH = h => `${h % 12 || 12}${h < 12 ? 'am' : 'pm'}`;
const fmtT = (h, m) => `${h % 12 || 12}:${String(m).padStart(2, '0')}${h < 12 ? 'am' : 'pm'}`;
const DAYN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const dkey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; // local date, not UTC

/* ---------- open-now chip ---------- */
(function openChip() {
  const h = new Date().getHours(), open = h >= OPEN_FROM && h < OPEN_TO, chip = $('#openChip');
  chip.textContent = open ? `Open now · till ${fmtH(OPEN_TO)}` : `Closed · opens ${fmtH(OPEN_FROM)}`;
  chip.classList.toggle('is-open', open);
})();

/* ---------- reviews ---------- */
$('#quotes').innerHTML = REVIEWS.map(r => `
  <blockquote class="quote rv"><span class="stars" aria-label="5 out of 5 stars">★★★★★</span>
  <p>${esc(r.text)}</p><footer>— ${esc(r.who)} · Google review</footer></blockquote>`).join('');

/* ---------- booking ---------- */
const state = { step: 0, svc: null, barber: null, day: null, time: null, cut: null };
const loadBookings = () => { try { return JSON.parse(localStorage.getItem(STORE_KEY)) || []; } catch { return []; } };

function renderSvc() {
  $('#svcOpts').innerHTML = SERVICES.map(s => `
    <button type="button" class="opt" data-svc="${s.id}" aria-pressed="${state.svc === s.id}">
      <span><b>${esc(s.name)}</b><small>${s.mins} min</small></span><span class="p">$${s.price}</span>
    </button>`).join('');
  const pc = $('#pickedCut');
  if (state.cut) {
    pc.hidden = false;
    pc.innerHTML = `<img src="${state.cut.img}" alt=""> Style attached: <b>${esc(state.cut.name)}</b> <button type="button" id="dropCut">Remove</button>`;
    $('#dropCut').onclick = () => { state.cut = null; renderSvc(); };
  } else pc.hidden = true;
  sync();
}
function renderBarbers() {
  const any = `<button type="button" class="opt" data-barber="any" aria-pressed="${state.barber === 'any'}"><span><b>Any stylist</b><small>Fastest available</small></span></button>`;
  $('#barberOpts').innerHTML = any + STYLISTS.map(b => `
    <button type="button" class="opt" data-barber="${b.id}" aria-pressed="${state.barber === b.id}">
      <img src="${b.img}" alt=""><span style="flex:1"><b>${esc(b.name)}</b><small>${esc(b.role)}</small></span>
    </button>`).join('');
  sync();
}
function days() {
  const out = [], d = new Date(); d.setHours(0, 0, 0, 0);
  for (let i = 0; i < 7; i++) { const x = new Date(d); x.setDate(d.getDate() + i); out.push(x); }
  return out;
}
function renderDays() {
  $('#dayOpts').innerHTML = days().map((d, i) => {
    const key = dkey(d);
    return `<button type="button" class="day" data-day="${key}" aria-pressed="${state.day === key}">${i === 0 ? 'Today' : DAYN[d.getDay()]}<b>${d.getDate()}</b></button>`;
  }).join('');
  renderSlots();
}
function taken(day, h, m) {
  // pseudo-random busy slots + real bookings, so the grid looks like a real shop
  const seed = (day.replace(/-/g, '') * 1 + h * 7 + m) % 11;
  const real = loadBookings().some(b => b.day === day && b.time === `${h}:${m}` && (state.barber === 'any' || b.barber === state.barber));
  return real || seed < 3;
}
function renderSlots() {
  const box = $('#slotOpts');
  if (!state.day) { box.innerHTML = '<p class="help">Choose a day to see open slots.</p>'; return; }
  if (new Date(state.day + 'T00:00').getDay() === 1) { box.innerHTML = '<p class="help">Closed on Mondays. Pick another day.</p>'; return; }
  const now = new Date(), isToday = state.day === dkey(now);
  let html = '';
  for (let h = OPEN_FROM; h < OPEN_TO; h++) for (const m of [0, 30]) {
    const past = isToday && (h < now.getHours() || (h === now.getHours() && m <= now.getMinutes()));
    const off = past || taken(state.day, h, m), v = `${h}:${m}`;
    html += `<button type="button" class="slot" data-time="${v}" ${off ? 'disabled aria-label="' + fmtT(h, m) + ' unavailable"' : ''} aria-pressed="${state.time === v}">${fmtT(h, m)}</button>`;
  }
  box.innerHTML = html;
  if (!box.querySelector('.slot:not([disabled])')) box.innerHTML = '<p class="help">Fully booked — try another day.</p>';
}
function summary() {
  const s = SERVICES.find(x => x.id === state.svc), b = STYLISTS.find(x => x.id === state.barber);
  const [h, m] = (state.time || '0:0').split(':').map(Number), d = state.day ? new Date(state.day + 'T00:00') : null;
  return `<b>${esc(s?.name || '')}</b> with <b>${b ? esc(b.name) : 'any stylist'}</b><br>${d ? DAYN[d.getDay()] + ' ' + d.getDate() + ' ' + d.toLocaleString('en', { month: 'short' }) : ''}, ${fmtT(h, m)} · <b>$${s?.price || 0}</b>${state.cut ? `<br>Style: ${esc(state.cut.name)}` : ''}`;
}
function canNext() {
  return [state.svc, state.barber, state.day && state.time, true][state.step];
}
function sync() { $('#nextBtn').disabled = !canNext(); }
function goStep(n) {
  state.step = n;
  $$('.step').forEach((f, i) => f.classList.toggle('on', i === n));
  $$('.steps li').forEach((l, i) => { l.classList.toggle('on', i === n); l.classList.toggle('past', i < n); });
  $('#backBtn').hidden = n === 0;
  $('#nextBtn').textContent = n === 3 ? 'Confirm booking' : 'Next';
  if (n === 2) { if (!state.day) state.day = dkey(days()[0]); renderDays(); }
  if (n === 3) $('#summary').innerHTML = summary();
  sync();
}
$('#booker').addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t || t.disabled) return;
  if (t.dataset.svc) { state.svc = t.dataset.svc; renderSvc(); }
  else if (t.dataset.barber) { state.barber = t.dataset.barber; state.time = null; renderBarbers(); }
  else if (t.dataset.day) { state.day = t.dataset.day; state.time = null; renderDays(); sync(); }
  else if (t.dataset.time) { state.time = t.dataset.time; $$('.slot').forEach(s => s.setAttribute('aria-pressed', s === t)); sync(); }
});
$('#backBtn').onclick = () => goStep(state.step - 1);
$('#nextBtn').onclick = () => {
  if (state.step < 3) return goStep(state.step + 1);
  const name = $('#bName'), phone = $('#bPhone');
  const okN = name.value.trim().length >= 2, okP = /^[689]\d{7}$/.test(phone.value.replace(/\D/g, '').replace(/^65/, ''));
  $('#errName').textContent = okN ? '' : 'Please enter your name.';
  $('#errPhone').textContent = okP ? '' : 'Enter an 8-digit SG mobile number, e.g. 8123 4567.';
  name.setAttribute('aria-invalid', !okN); phone.setAttribute('aria-invalid', !okP);
  if (!okN) return name.focus(); if (!okP) return phone.focus();
  let barber = state.barber;
  if (barber === 'any') barber = STYLISTS[(state.time.length + state.day.slice(-1) * 1) % STYLISTS.length].id;
  const svc = SERVICES.find(s => s.id === state.svc);
  const list = loadBookings();
  list.push({ id: Date.now(), day: state.day, time: state.time, svc: svc.id, price: svc.price, barber, name: name.value.trim(), phone: phone.value.trim(), cut: state.cut?.name || null, src: 'website', status: 'booked' });
  localStorage.setItem(STORE_KEY, JSON.stringify(list));
  const b = STYLISTS.find(x => x.id === barber), [h, m] = state.time.split(':').map(Number), d = new Date(state.day + 'T00:00');
  $('#doneText').innerHTML = `${esc(name.value.trim())}, see you ${DAYN[d.getDay()]} ${d.getDate()} ${d.toLocaleString('en', { month: 'short' })} at <b>${fmtT(h, m)}</b> with <b>${esc(b.name)}</b> for a ${esc(svc.name)}.`;
  $('#booker').hidden = true; const done = $('#done'); done.hidden = false; done.focus();
};
$('#againBtn').onclick = () => {
  Object.assign(state, { step: 0, svc: null, barber: null, day: null, time: null, cut: null });
  $('#bName').value = $('#bPhone').value = '';
  $('#done').hidden = true; $('#booker').hidden = false; renderSvc(); renderBarbers(); goStep(0);
};
renderSvc(); renderBarbers(); goStep(0);

/* ---------- visit tabs ---------- */
let outlet = 0;
function renderVisit() {
  $('#outTabs').innerHTML = OUTLETS.map((o, i) => `<button type="button" role="tab" class="tab" aria-selected="${i === outlet}" tabindex="${i === outlet ? 0 : -1}" data-o="${i}">${o.name}</button>`).join('');
  const o = OUTLETS[outlet];
  $('#visitPanel').innerHTML = `
    <div class="card"><h3>${o.name}</h3><p>${esc(o.addr)}<br><span style="color:var(--muted)">${esc(o.mrt)}</span></p>
      <table>${o.hours.map(([d, t]) => `<tr><td>${d}</td><td>${t}</td></tr>`).join('')}</table>
      <div class="cta"><a class="btn btn-brass" href="#book">Book at ${o.name}</a></div></div>
    <div class="map"><a class="btn btn-ghost btn-sm" style="background:rgba(17,17,16,.8)" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(o.addr)}">Open in Google Maps</a></div>`;
}
$('#outTabs').addEventListener('click', e => { const t = e.target.closest('[data-o]'); if (t) { outlet = +t.dataset.o; renderVisit(); $(`[data-o="${outlet}"]`).focus(); } });
$('#outTabs').addEventListener('keydown', e => {
  if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
  outlet = (outlet + (e.key === 'ArrowRight' ? 1 : -1) + OUTLETS.length) % OUTLETS.length; renderVisit(); $(`[data-o="${outlet}"]`).focus();
});
renderVisit();

/* ---------- jump rail + reveal + floating CTA ---------- */
const secs = $$('main > section');
const io = new IntersectionObserver(es => es.forEach(en => {
  if (en.isIntersecting) $$('.rail a').forEach(a => a.classList.toggle('on', a.dataset.sec === en.target.id));
}), { rootMargin: '-45% 0px -50% 0px' });
secs.forEach(s => io.observe(s));
const rv = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); rv.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
$$('.rv').forEach((el, i) => { el.style.transitionDelay = `${(i % 6) * 40}ms`; rv.observe(el); });
const fb = $('.float-book');
addEventListener('scroll', () => {
  const b = $('#book').getBoundingClientRect();
  fb.classList.toggle('show', scrollY > innerHeight * .8 && (b.top > innerHeight || b.bottom < 0));
}, { passive: true });
