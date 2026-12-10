/* Utilidades y componentes compartidos por todas las páginas */
window.RE = (() => {
  const $ = id => document.getElementById(id);
  const BASE = document.documentElement.dataset.base || '';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PHONE = '522221987512';
  const wa = text => `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`;
  const track = e => { try { window.dataLayer && dataLayer.push({ event: e }) } catch (_) {} };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = n => '$' + Number(n).toLocaleString('es-MX', { maximumFractionDigits: 0 });
  const arrow = '<svg class="arrow" viewBox="0 0 18 10" aria-hidden="true"><path d="M0 5h16M12 1l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>';
  const shield = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M8 1.5 2.5 3.5v4c0 3.3 2.3 5.7 5.5 7 3.2-1.3 5.5-3.7 5.5-7v-4Z"/><path d="m5.5 8 1.8 1.8L10.8 6"/></svg>';
  const props = () => (window.PROPIEDADES || []).filter(p => p && p.estado !== 'vendida' && p.estado !== 'rentada');
  const TIPOS = ['Casa', 'Departamento', 'Terreno', 'Oficina', 'Local comercial', 'Consultorio', 'Bodega'];
  const fichaUrl = p => `${BASE}propiedades/ficha/?id=${encodeURIComponent(p.id)}`;
  const card = p => `<a class="pcard rv in" href="${fichaUrl(p)}">
    <div class="ph"><img loading="lazy" src="${BASE}${esc(p.fotos[0])}" alt="${esc(p.titulo)}"><div class="badges"><span>${p.operacion === 'renta' ? 'Renta' : 'Venta'}</span><span>${esc(p.tipo)}</span>${p.estado === 'apartada' ? '<span class="ap">Apartada</span>' : ''}${p.demo ? '<span>Demo</span>' : ''}</div>${p.revisionLegal ? `<span class="legal">${shield}Revisión legal</span>` : ''}</div>
    <span class="price">${money(p.precio)}${p.operacion === 'renta' ? ' <small>/ mes</small>' : ' <small>MXN</small>'}</span>
    <span class="t">${esc(p.titulo)}</span>
    <span class="meta"><span>${esc(p.zona)}</span><span>${esc(p.m2)} m²</span>${p.recamaras ? `<span>${esc(p.recamaras)} rec.</span>` : ''}${p.banos ? `<span>${esc(p.banos)} baños</span>` : ''}${p.estacionamientos ? `<span>${esc(p.estacionamientos)} est.</span>` : ''}</span></a>`;

  /* Header y menú flotante */
  const hdr = $('hdr'), fab = $('fab'), pill = $('pill'), ovl = $('ovl');
  const solidAlways = document.body.dataset.solid === '1';
  const onScroll = () => { hdr.classList.toggle('solid', solidAlways || scrollY > 40); fab && fab.classList.toggle('on', scrollY > innerHeight * .6) };
  onScroll(); addEventListener('scroll', onScroll, { passive: true });
  let lastFocus = null;
  const setMenu = o => {
    if (o) { lastFocus = document.activeElement; ovl.hidden = false; requestAnimationFrame(() => document.body.classList.add('menu-open')); }
    else { document.body.classList.remove('menu-open'); setTimeout(() => { if (!document.body.classList.contains('menu-open')) ovl.hidden = true }, reduce ? 0 : 450); lastFocus && lastFocus.focus && lastFocus.focus(); }
    pill.setAttribute('aria-expanded', o); $('pillTxt').textContent = o ? 'Cerrar' : 'Menú'; document.documentElement.style.overflow = o ? 'hidden' : '';
    if (o) setTimeout(() => { const a = ovl.querySelector('.ovl-nav a[aria-current]') || ovl.querySelector('.ovl-nav li a'); a && a.focus({ preventScroll: true }) }, 60);
  };
  pill.addEventListener('click', () => setMenu(pill.getAttribute('aria-expanded') !== 'true'));
  ovl.addEventListener('click', e => { if (e.target.closest('a') || e.target === ovl || e.target.classList.contains('ovl-in')) setMenu(false) });
  addEventListener('keydown', e => {
    if (pill.getAttribute('aria-expanded') !== 'true') return;
    if (e.key === 'Escape') setMenu(false);
    if (e.key === 'Tab') { const f = [...ovl.querySelectorAll('a'), pill]; const i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus() } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus() } }
  });
  document.querySelectorAll('a[href^="https://wa.me"]').forEach(a => a.addEventListener('click', () => track('whatsapp_click')));

  /* Revelado */
  const rio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target) } }), { threshold: .1 });
  const reveal = root => (root || document).querySelectorAll('.rv:not(.in)').forEach(el => reduce ? el.classList.add('in') : rio.observe(el));
  reveal();

  /* Parallax */
  const px = [...document.querySelectorAll('[data-px]')];
  if (px.length && !reduce) {
    const f = () => { px.forEach(el => { const r = el.parentElement.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; const k = parseFloat(el.dataset.px) || .08; el.style.transform = `translate3d(0,${((r.top + r.height / 2) - innerHeight / 2) * -k}px,0)` }); requestAnimationFrame(f) };
    requestAnimationFrame(f);
  }

  /* Formularios que salen por WhatsApp: data-wa-form, campos con data-label */
  document.querySelectorAll('form[data-wa-form]').forEach(form => form.addEventListener('submit', e => {
    e.preventDefault();
    const st = form.querySelector('.status'), req = [...form.querySelectorAll('[required]')].find(i => !i.value.trim());
    if (req) { st.textContent = 'Completa: ' + (req.dataset.label || 'los campos marcados') + '.'; st.classList.add('err'); req.focus(); return }
    st.classList.remove('err');
    const lines = [form.dataset.waForm];
    form.querySelectorAll('[data-label]').forEach(i => { if (i.type === 'radio' && !i.checked) return; const v = (i.value || '').trim(); if (v) lines.push(`${i.dataset.label}: ${v}`) });
    const url = wa(lines.join('\n'));
    /* Punto de conexión al backend: enviar aquí los mismos datos a la API de solicitudes. */
    track(form.dataset.event || 'formulario_enviado');
    const w = window.open(url, '_blank', 'noopener');
    st.textContent = ''; if (!w) { const a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Abrir WhatsApp con tu mensaje'; a.style.color = 'var(--champagne)'; st.append(a) } else st.textContent = 'Listo. Se abrió WhatsApp con tu mensaje.';
  }));

  return { $, BASE, reduce, wa, track, esc, money, arrow, shield, props, TIPOS, card, fichaUrl, reveal };
})();

/* Obra construida: alternar en obra / terminada */
document.querySelectorAll('[data-ob]').forEach(ob => {
  const set = v => { ob.classList.toggle('is-p', v === 'p'); ob.querySelectorAll('.ob-seg button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === v))); };
  ob.querySelectorAll('.ob-seg button').forEach(b => b.addEventListener('click', () => set(b.dataset.v)));
  ob.querySelector('.ob-img').addEventListener('click', () => set(ob.classList.contains('is-p') ? 'f' : 'p'));
});
/* Galería con visor */
document.querySelectorAll('[data-lb]').forEach(btn => btn.addEventListener('click', () => {
  const lb = document.createElement('div'); lb.className = 'lbx'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true');
  lb.innerHTML = '<img alt=""><button type="button" aria-label="Cerrar">×</button>';
  const im = lb.querySelector('img'); im.src = btn.dataset.lb; im.alt = btn.querySelector('img').alt;
  const close = () => { lb.remove(); document.body.classList.remove('lb-open'); document.removeEventListener('keydown', onKey); btn.focus(); };
  const onKey = e => { if (e.key === 'Escape') close(); };
  lb.addEventListener('click', e => { if (e.target !== im) close(); });
  document.addEventListener('keydown', onKey); document.body.appendChild(lb); document.body.classList.add('lb-open'); lb.querySelector('button').focus();
}));
/* Móvil: esconder la píldora del menú al bajar, mostrarla al subir */
(() => {
  let last = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY, d = y - last;
    if (Math.abs(d) < 8) return;
    document.body.classList.toggle('pill-hide', d > 0 && y > 200 && !document.body.classList.contains('menu-open'));
    last = y;
  }, { passive: true });
})();
