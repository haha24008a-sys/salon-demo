// Owner dashboard demo: seeded sample bookings + real ones made on the demo site (localStorage).
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const STAFF = typeof BARBERS !== 'undefined' ? BARBERS : STYLISTS;
const STAFF_LABEL = typeof BARBERS !== 'undefined' ? 'Barber' : 'Stylist';
const dkey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const fmtT = (h, m) => `${h % 12 || 12}:${String(m).padStart(2, '0')}${h < 12 ? 'am' : 'pm'}`;
const fmtH = h => `${h % 12 || 12}${h < 12 ? 'a' : 'p'}`;
const money = n => '$' + Math.round(n).toLocaleString('en-SG');
const DAYN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const FIRST = ['Shermaine', 'Priya', 'Jasmine', 'Nurul', 'Hui Min', 'Rachel', 'Aisyah', 'Celine', 'Divya', 'Michelle', 'Farah', 'Grace', 'Wen Xin', 'Natalie', 'Siti', 'Joanne', 'Kavya', 'Amanda'];

/* seeded PRNG so the demo numbers are stable between reloads */
function rng(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }

function seedBookings() {
  const r = rng(42), out = [], today = new Date(); today.setHours(0, 0, 0, 0);
  const weights = SERVICES.map((s, i) => (s.id === 'massage' ? 0 : [9, 3, 4, 6, 4, 3, 4, 2, 3, 2, 3][i] || 3));
  const pick = () => { let t = r() * weights.reduce((a, b) => a + b, 0); for (let i = 0; i < weights.length; i++) if ((t -= weights[i]) < 0) return SERVICES[i]; return SERVICES[0]; };
  for (let back = 60; back >= 0; back--) {
    const d = new Date(today); d.setDate(today.getDate() - back);
    const dow = d.getDay(), n = Math.round((dow === 0 || dow === 6 ? 11 : dow === 5 ? 9 : dow === 1 ? 0 : 6) * (0.8 + r() * 0.4) * (1 + (60 - back) / 300));
    for (let i = 0; i < n; i++) {
      // evening-heavy distribution
      const h = Math.min(OPEN_TO - 1, OPEN_FROM + Math.floor(Math.pow(r(), 0.6) * (OPEN_TO - OPEN_FROM)));
      const s = pick(), st = STAFF[Math.floor(r() * STAFF.length)];
      const cust = FIRST[Math.floor(r() * FIRST.length)] + ' ' + String.fromCharCode(65 + Math.floor(r() * 26)) + '.';
      const addon = r() < 0.25 ? 20 : 0;
      out.push({ id: `s${back}-${i}`, day: dkey(d), time: `${h}:${r() < 0.5 ? 0 : 30}`, svc: s.id, price: s.price + addon, barber: st.id, name: cust, returning: r() < 0.62, src: 'walk-in/app', status: back > 0 ? (r() < 0.05 ? 'noshow' : 'done') : 'booked' });
    }
  }
  return out;
}
const SEED = seedBookings();
const STATUS_KEY = STORE_KEY + '-status';
const statusMap = () => { try { return JSON.parse(localStorage.getItem(STATUS_KEY)) || {}; } catch { return {}; } };
function all() {
  let real = []; try { real = JSON.parse(localStorage.getItem(STORE_KEY)) || []; } catch {}
  real = real.map(b => ({ ...b, returning: false }));
  const sm = statusMap();
  return [...SEED, ...real].map(b => ({ ...b, status: sm[b.id] || b.status }));
}

let range = 7;
function inRange(list, from, to) { return list.filter(b => b.day >= from && b.day <= to); }
function bounds(offset = 0) {
  const end = new Date(); end.setHours(0, 0, 0, 0); end.setDate(end.getDate() - offset * range);
  const start = new Date(end); start.setDate(end.getDate() - range + 1);
  return [dkey(start), dkey(end), start];
}

/* ---------- tooltip ---------- */
const tip = $('#tip');
function bindTip(el, html) {
  const show = e => {
    tip.innerHTML = html; tip.hidden = false;
    const r = el.getBoundingClientRect(), x = e && e.clientX ? e.clientX : r.left + r.width / 2, y = e && e.clientY ? e.clientY : r.top;
    tip.style.left = Math.min(innerWidth - tip.offsetWidth - 8, x + 12) + 'px';
    tip.style.top = Math.max(8, y - tip.offsetHeight - 12) + 'px';
  };
  el.tabIndex = 0;
  el.addEventListener('mousemove', show); el.addEventListener('focus', () => show());
  el.addEventListener('mouseleave', () => (tip.hidden = true)); el.addEventListener('blur', () => (tip.hidden = true));
}

/* ---------- charts (single series each: one hue, no legend; the title names it) ---------- */
const tables = {};
function vbars(el, rows, fmt, todayIdx = -1, labelEvery = 1) {
  const max = Math.max(...rows.map(r => r.v), 1), raw = max / 4, mag = 10 ** Math.floor(Math.log10(raw)), nice = [1, 2, 2.5, 5, 10].map(x => x * mag).find(x => x >= raw) * 4;
  el.innerHTML = `<div class="vbars" role="img" aria-label="${esc(el.dataset.label || '')}">
    <div class="grid">${[4, 3, 2, 1].map(i => `<i>${fmt(nice * i / 4)}</i>`).join('')}<i></i></div>
    ${rows.map((r, i) => `<div class="vcol${i === todayIdx ? ' today' : ''}"><div class="bar" style="height:${(r.v / nice) * 100}%"></div></div>`).join('')}
  </div><div class="xlab">${rows.map((r, i) => `<span>${i % labelEvery === 0 ? r.k : ''}</span>`).join('')}</div>`;
  $$('.vcol', el).forEach((c, i) => bindTip(c, `<b>${fmt(rows[i].v)}</b>${esc(rows[i].full || rows[i].k)}`));
}
function hbars(el, rows, fmt) {
  const max = Math.max(...rows.map(r => r.v), 1);
  el.innerHTML = rows.map(r => `<div class="hrow"><span class="lab">${esc(r.k)}</span><div class="track"><div class="fill" style="width:${(r.v / max) * 100}%"></div></div><span class="val">${fmt(r.v)}</span></div>`).join('');
  $$('.hrow', el).forEach((c, i) => bindTip(c, `<b>${fmt(rows[i].v)}</b>${esc(rows[i].k)}${rows[i].extra ? '<br>' + rows[i].extra : ''}`));
}
function tableOf(rows, fmt, head) {
  return `<table class="dtable"><thead><tr><th>${head[0]}</th><th>${head[1]}</th></tr></thead><tbody>${rows.map(r => `<tr><td>${esc(r.full || r.k)}</td><td>${fmt(r.v)}</td></tr>`).join('')}</tbody></table>`;
}

function render() {
  const list = all(), [from, to, start] = bounds(0), [pf, pt] = bounds(1);
  const cur = inRange(list, from, to).filter(b => b.status !== 'noshow'), prev = inRange(list, pf, pt).filter(b => b.status !== 'noshow');
  const rev = a => a.reduce((s, b) => s + b.price, 0);
  const delta = (a, b) => { if (!b) return ''; const p = Math.round(((a - b) / b) * 100); return `<b class="${p >= 0 ? 'up' : 'down'}">${p >= 0 ? '▲' : '▼'} ${Math.abs(p)}%</b> vs previous ${range} days`; };
  const ret = a => a.length ? Math.round(a.filter(b => b.returning).length / a.length * 100) : 0;
  const noshows = inRange(list, from, to).filter(b => b.status === 'noshow').length;
  $('#tiles').innerHTML = [
    ['Bookings', cur.length, delta(cur.length, prev.length)],
    ['Revenue', money(rev(cur)), delta(rev(cur), rev(prev))],
    ['Average spend', money(rev(cur) / (cur.length || 1)), delta(rev(cur) / (cur.length || 1), rev(prev) / (prev.length || 1))],
    ['Rebook rate', ret(cur) + '%', `${noshows} no-show${noshows === 1 ? '' : 's'} this period`],
  ].map(([k, v, d]) => `<div class="tile"><div class="k">${k}</div><div class="v">${v}</div><div class="d">${d}</div></div>`).join('');

  // revenue by day
  const days = [];
  for (let i = 0; i < range; i++) { const d = new Date(start); d.setDate(start.getDate() + i); const k = dkey(d); days.push({ k: range === 7 ? DAYN[d.getDay()] : String(d.getDate()), full: `${DAYN[d.getDay()]} ${d.getDate()} ${d.toLocaleString('en', { month: 'short' })}`, v: rev(cur.filter(b => b.day === k)) }); }
  tables.rev = [days, money, ['Day', 'Revenue']];
  $('#revChart').dataset.label = `Revenue per day for the last ${range} days`;
  vbars($('#revChart'), days, money, days.length - 1, range === 7 ? 1 : 5);

  // per staff
  const per = STAFF.map(s => { const a = cur.filter(b => b.barber === s.id); return { k: s.name, v: a.length, extra: money(rev(a)) + ' revenue' }; }).sort((a, b) => b.v - a.v);
  tables.barb = [per, v => v, [STAFF_LABEL, 'Bookings']];
  hbars($('#barbChart'), per, v => v);

  // busiest hours
  const hours = []; for (let h = OPEN_FROM; h < OPEN_TO; h++) hours.push({ k: fmtH(h), full: `${fmtT(h, 0)} – ${fmtT(h + 1, 0)}`, v: cur.filter(b => +b.time.split(':')[0] === h).length });
  const top = [...hours].sort((a, b) => b.v - a.v)[0];
  $('#hourInsight').innerHTML = `Peak: <b>${top.full}</b>. Put your strongest team on then.`;
  tables.hour = [hours, v => v, ['Hour', 'Bookings']];
  $('#hourChart').dataset.label = 'Bookings by hour of day';
  vbars($('#hourChart'), hours, v => Math.round(v));

  // services
  const svc = SERVICES.map(s => { const a = cur.filter(b => b.svc === s.id); return { k: s.name, v: rev(a), extra: a.length + ' bookings' }; }).sort((a, b) => b.v - a.v);
  tables.svc = [svc, money, ['Service', 'Revenue']];
  hbars($('#svcChart'), svc, money);

  $$('.tbl-btn').forEach(b => b.setAttribute('aria-pressed', 'false'));
  renderQueue(list);
}

function renderQueue(list) {
  const today = dkey(new Date());
  const q = list.filter(b => b.day === today).sort((a, b) => { const [h1, m1] = a.time.split(':').map(Number), [h2, m2] = b.time.split(':').map(Number); return h1 * 60 + m1 - (h2 * 60 + m2); });
  $('#todayLabel').textContent = `${q.length} bookings · ${new Date().toLocaleDateString('en-SG', { weekday: 'long', day: 'numeric', month: 'short' })}`;
  if (!q.length) { $('#queue').innerHTML = '<tr><td class="empty">No bookings today yet.</td></tr>'; return; }
  const S = [['booked', 'Booked'], ['arrived', 'Arrived'], ['done', 'Done'], ['noshow', 'No-show']];
  $('#queue').innerHTML = `<thead><tr><th>Time</th><th>Customer</th><th>Service</th><th>${STAFF_LABEL}</th><th>Status</th></tr></thead><tbody>` +
    q.map(b => {
      const [h, m] = b.time.split(':').map(Number), s = SERVICES.find(x => x.id === b.svc), st = STAFF.find(x => x.id === b.barber);
      return `<tr><td class="time">${fmtT(h, m)}</td><td>${esc(b.name)}${b.src === 'website' ? '<span class="src">Website</span>' : ''}${b.cut ? `<br><small class="muted">Style: ${esc(b.cut)}</small>` : ''}</td><td>${esc(s ? s.name : b.svc)}</td><td>${esc(st ? st.name : '')}</td>
      <td><div class="status" role="group" aria-label="Status for ${esc(b.name)}">${S.map(([k, l]) => `<button type="button" data-id="${b.id}" data-s="${k}" aria-pressed="${b.status === k}">${l}</button>`).join('')}</div></td></tr>`;
    }).join('') + '</tbody>';
}
$('#queue').addEventListener('click', e => {
  const b = e.target.closest('[data-s]'); if (!b) return;
  const sm = statusMap(); sm[b.dataset.id] = b.dataset.s; localStorage.setItem(STATUS_KEY, JSON.stringify(sm)); render();
});

$$('.filters .chip').forEach(c => c.addEventListener('click', () => {
  range = +c.dataset.range; $$('.filters .chip').forEach(x => x.setAttribute('aria-pressed', x === c)); render();
}));
document.addEventListener('click', e => {
  const b = e.target.closest('.tbl-btn'); if (!b) return;
  const on = b.getAttribute('aria-pressed') !== 'true', key = b.dataset.tbl, chart = b.closest('.panel').querySelector('.chart');
  if (on) { const [rows, fmt, head] = tables[key]; chart.innerHTML = tableOf(rows, fmt, head); b.setAttribute('aria-pressed', 'true'); }
  else render();
});
addEventListener('storage', e => { if (e.key === STORE_KEY || e.key === STATUS_KEY) render(); });
render();
