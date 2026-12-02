(async () => {
  const $ = (s, r = document) => r.querySelector(s);
  const cfg = await fetch('site-config.json').then((r) => r.json()).catch(() => null);
  if (!cfg) { $('#service-grid').innerHTML = '<p class="note">Preview note: services and booking load when the site is opened through a web server or after publishing. Colors and pictures show either way.</p>'; $('#yr').textContent = new Date().getFullYear(); return; }
  $('#yr').textContent = new Date().getFullYear();
  $('#service-area').textContent = cfg.serviceArea;

  // Mobile menu
  const btn = $('.menu-btn'), nav = $('#nav');
  btn.addEventListener('click', () => { const o = nav.classList.toggle('open'); btn.setAttribute('aria-expanded', o); });
  nav.addEventListener('click', (e) => { if (e.target.tagName === 'A') { nav.classList.remove('open'); btn.setAttribute('aria-expanded', false); } });

  // Services + form options
  $('#service-grid').innerHTML = cfg.services.map((s) =>
    `<article class="card"><svg aria-hidden="true"><use href="#i-${s.icon}"/></svg><h3>${s.title}</h3><p>${s.desc}</p></article>`).join('');
  const f = $('#book-form');
  f.model.innerHTML = '<option value="">Choose your iPhone</option>' + cfg.models.map((m) => `<option>${m}</option>`).join('');
  f.repair.innerHTML = '<option value="">Choose a repair</option>' + cfg.services.map((s) => `<option>${s.title}</option>`).join('');

  // Date limits
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const today = new Date(), last = new Date(Date.now() + cfg.booking.maxDaysAhead * 864e5);
  f.date.min = iso(today); f.date.max = iso(last);

  const msg = $('#book-msg'), slotsEl = $('#slots');
  let chosen = '';
  const showMsg = (el, text, type) => { el.innerHTML = text ? `<div class="msg ${type}">${text}</div>` : ''; };
  const fmtTime = (t) => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };

  async function loadSlots() {
    chosen = ''; const date = f.date.value;
    if (!date) return;
    slotsEl.innerHTML = '<p class="hint">Checking times…</p>';
    try {
      const d = await fetch('/api/availability?date=' + date).then((r) => r.json());
      if (!d.open) { slotsEl.innerHTML = '<p class="hint">We are closed that day. Please choose another date.</p>'; return; }
      slotsEl.innerHTML = d.slots.map((s) => `<button type="button" class="slot" data-t="${s.time}" aria-pressed="false" ${s.available ? '' : 'disabled'}>${fmtTime(s.time)}</button>`).join('');
      if (!d.slots.some((s) => s.available)) slotsEl.insertAdjacentHTML('beforeend', '<p class="hint">No times left that day. Try another date.</p>');
    } catch { slotsEl.innerHTML = '<p class="hint">Could not load times. Please try again.</p>'; }
  }
  f.date.addEventListener('change', loadSlots);
  slotsEl.addEventListener('click', (e) => {
    const b = e.target.closest('.slot'); if (!b || b.disabled) return;
    slotsEl.querySelectorAll('.slot').forEach((x) => x.setAttribute('aria-pressed', x === b));
    chosen = b.dataset.t;
  });

  f.addEventListener('submit', async (e) => {
    e.preventDefault(); showMsg(msg, '');
    const v = Object.fromEntries(new FormData(f));
    if (!v.model || !v.repair || !v.date || !chosen || !v.address.trim() || !v.name.trim() || !v.phone.trim() || !v.email.trim()) {
      return showMsg(msg, 'Please complete every field and choose a time.', 'err');
    }
    const sb = f.querySelector('button[type=submit]'); sb.disabled = true; sb.textContent = 'Booking…';
    try {
      const r = await fetch('/api/book', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...v, time: chosen }) });
      const d = await r.json();
      if (!r.ok) { showMsg(msg, d.error || 'Something went wrong.', 'err'); if (r.status === 409 || r.status === 400) loadSlots(); }
      else {
        const a = d.appointment;
        const day = new Date(a.date + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
        f.hidden = true;
        f.insertAdjacentHTML('afterend', `<div class="msg ok" tabindex="-1" id="done"><h3 style="margin-top:0">You're booked!</h3><p>${day} at ${fmtTime(a.time)}<br>${a.model}: ${a.repair}<br>${a.address.replace(/</g, '&lt;')}</p><p>A confirmation is on its way to your email. Nothing is due now. You pay after your repair is completed.</p></div>`);
        $('#done').focus();
      }
    } catch { showMsg(msg, 'Network problem. Please try again or call ' + cfg.phoneDisplay + '.', 'err'); }
    sb.disabled = false; sb.textContent = 'Confirm appointment';
  });

  // Contact form
  const c = $('#contact-form'), cm = $('#contact-msg');
  c.addEventListener('submit', async (e) => {
    e.preventDefault(); showMsg(cm, '');
    try {
      const r = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(c))) });
      const d = await r.json();
      if (r.ok) { c.reset(); showMsg(cm, 'Message sent. We will get back to you soon.', 'ok'); } else showMsg(cm, d.error, 'err');
    } catch { showMsg(cm, 'Network problem. Please call or text ' + cfg.phoneDisplay + '.', 'err'); }
  });
})();
