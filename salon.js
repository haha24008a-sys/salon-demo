// Salon-only sections: service tabs, quiz, before/after slider, stylists. Uses $, esc, state, goStep etc. from app.js.

/* ---------- service tabs ---------- */
let cat = 0;
function renderSvcTabs() {
  $('#svcTabs').innerHTML = CATS.map((c, i) => `<button type="button" role="tab" class="tab" aria-selected="${i === cat}" tabindex="${i === cat ? 0 : -1}" data-c="${i}">${c}</button>`).join('');
  $('#svcList').innerHTML = SERVICES.filter(s => s.cat === CATS[cat]).map(s => `
    <article class="svc">
      <div><h3>${esc(s.name)}</h3><p>${esc(s.desc)}</p><span class="dur">${s.mins >= 60 ? (s.mins / 60).toFixed(s.mins % 60 ? 1 : 0) + ' hr' : s.mins + ' min'}</span></div>
      <div class="svc-r"><span class="from">from</span><span class="amt">$${s.price}</span>
      <a href="#book" class="link" data-book="${s.id}">Book</a></div>
    </article>`).join('');
}
$('#svcTabs').addEventListener('click', e => { const t = e.target.closest('[data-c]'); if (t) { cat = +t.dataset.c; renderSvcTabs(); $(`#svcTabs [data-c="${cat}"]`).focus(); } });
$('#svcTabs').addEventListener('keydown', e => {
  if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
  cat = (cat + (e.key === 'ArrowRight' ? 1 : -1) + CATS.length) % CATS.length; renderSvcTabs(); $(`#svcTabs [data-c="${cat}"]`).focus();
});
document.addEventListener('click', e => {
  const a = e.target.closest('[data-book]'); if (!a) return;
  state.svc = a.dataset.book; renderSvc(); goStep(0);
});
renderSvcTabs();

/* ---------- quiz ---------- */
const QUIZ = [
  { q: 'What do you want most?', a: [['A fresh shape', 'cut'], ['A new colour', 'colour'], ['Brighter, sun-kissed', 'light'], ['Less frizz', 'smooth']] },
  { q: 'How long is your hair now?', a: [['Above the shoulders', 'short'], ['Shoulder to chest', 'mid'], ['Past the chest', 'long']] },
  { q: 'How often do you want to come back?', a: [['Every 4–6 weeks is fine', 'often'], ['Every 3–4 months', 'rare']] },
];
let qi = 0, qa = [];
function pickService([goal, len, freq]) {
  if (goal === 'cut') return 'wcut';
  if (goal === 'smooth') return freq === 'often' ? 'scalp' : 'kera';
  if (goal === 'light') return len === 'short' ? 'babylt' : 'balay';
  return freq === 'rare' ? 'balay' : 'colour';
}
function renderQuiz() {
  const box = $('#quizBox');
  if (qi < QUIZ.length) {
    const q = QUIZ[qi];
    box.innerHTML = `<p class="qstep">Question ${qi + 1} of ${QUIZ.length}</p><h3>${q.q}</h3>
      <div class="qopts">${q.a.map(([l, v]) => `<button type="button" class="qopt" data-v="${v}">${l}</button>`).join('')}</div>
      ${qi ? '<button type="button" class="link" id="qBack">Back</button>' : ''}`;
    return;
  }
  const s = SERVICES.find(x => x.id === pickService(qa));
  box.innerHTML = `<p class="qstep">We'd suggest</p><h3>${esc(s.name)}</h3><p>${esc(s.desc)}</p>
    <p class="qprice">from <b>$${s.price}</b> · about ${s.mins >= 60 ? Math.round(s.mins / 6) / 10 + ' hr' : s.mins + ' min'}</p>
    <div class="cta"><a href="#book" class="btn btn-rose" data-book="${s.id}">Book ${esc(s.name)}</a><button type="button" class="btn btn-line" id="qAgain">Start over</button></div>`;
}
$('#quizBox').addEventListener('click', e => {
  const o = e.target.closest('.qopt');
  if (o) { qa[qi++] = o.dataset.v; renderQuiz(); $('#quizBox h3').focus?.(); return; }
  if (e.target.id === 'qBack') { qi--; renderQuiz(); }
  if (e.target.id === 'qAgain') { qi = 0; qa = []; renderQuiz(); }
});
renderQuiz();

/* ---------- before / after ---------- */
let look = 0;
const range = $('#baRange');
function setBA(v) {
  $('#baBefore').style.clipPath = `inset(0 ${100 - v}% 0 0)`;
  $('#baHandle').style.left = v + '%';
}
function renderLook() {
  const L = LOOKS[look];
  $('#lookTabs').innerHTML = LOOKS.map((l, i) => `<button type="button" class="chip" aria-pressed="${i === look}" data-l="${i}">${esc(l.name)}</button>`).join('');
  $('#baImg').src = $('#baImg2').src = L.img;
  $('#baImg').alt = `${L.name}, after`;
  $('#lookName').innerHTML = `<b>${esc(L.name)}</b> · ${esc(SERVICES.find(s => s.id === L.svc).name)}`;
}
range.addEventListener('input', () => setBA(+range.value));
$('#lookTabs').addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (b) { look = +b.dataset.l; renderLook(); } });
$('#lookBook').addEventListener('click', () => {
  const L = LOOKS[look];
  state.cut = { name: L.name, img: L.img }; state.svc = L.svc; renderSvc(); goStep(0); location.hash = '#book';
});
renderLook(); setBA(50);

/* ---------- stylists ---------- */
$('#teamGrid').innerHTML = STYLISTS.map(s => `
  <article class="stylist">
    <img src="${s.img}" alt="${esc(s.name)}, stylist" loading="lazy" width="600" height="700">
    <div class="bd"><h3>${esc(s.name)}</h3><p class="role">${esc(s.role)} · ${s.years} yrs</p><q>${esc(s.quote)}</q>
    <a href="#book" class="btn btn-line btn-sm" data-stylist="${s.id}">Book with ${esc(s.name)}</a></div>
  </article>`).join('');
$('#teamGrid').addEventListener('click', e => {
  const a = e.target.closest('[data-stylist]'); if (!a) return;
  state.barber = a.dataset.stylist; renderBarbers(); goStep(state.svc ? 2 : 0);
});
