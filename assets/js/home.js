{
const { $, BASE, reduce, props, card, track } = RE;

/* Carrusel del hero */
const LINES = ['Construcción', 'Arquitectura', 'Desarrollo e inversión', 'Renta', 'Venta'];
const slides = [...document.querySelectorAll('.slide')], bar = $('slidebar'), hero = $('inicio');
LINES.length = slides.length;
const DUR = 7000; let cur = 0, timer = null;
bar.style.setProperty('--dur', DUR / 1000 + 's');
bar.innerHTML = LINES.map((l, i) => `<button type="button" role="tab" aria-selected="${i ? 'false' : 'true'}" class="${i ? '' : 'on'}"><i></i><b>${String(i + 1).padStart(2, '0')}</b><span>${l}</span></button>`).join('');
const btns = [...bar.children];
const schedule = () => { clearTimeout(timer); if (!reduce && !hero.classList.contains('paused')) timer = setTimeout(() => go(cur + 1), DUR) };
const go = i => {
  slides[cur].classList.remove('on'); btns[cur].classList.remove('on'); btns[cur].setAttribute('aria-selected', 'false');
  cur = (i + slides.length) % slides.length;
  const img = slides[cur].querySelector('img'); if (img.loading === 'lazy') img.loading = 'eager';
  slides[cur].classList.add('on'); btns[cur].classList.add('on'); btns[cur].setAttribute('aria-selected', 'true');
  const ib = btns[cur].querySelector('i'); ib.style.animation = 'none'; ib.offsetWidth; ib.style.animation = '';
  schedule();
};
btns.forEach((b, i) => b.addEventListener('click', () => go(i)));
hero.addEventListener('mouseenter', () => { if (matchMedia('(hover:hover)').matches) { hero.classList.add('paused'); clearTimeout(timer) } });
hero.addEventListener('mouseleave', () => { hero.classList.remove('paused'); schedule() });
document.addEventListener('visibilitychange', () => document.hidden ? clearTimeout(timer) : schedule());
schedule();

if ($('search')) {
/* Buscador: lleva al catálogo con los filtros */
const PRECIOS = {
  venta: [['', 'Cualquiera'], ['0-2000000', 'Hasta $2 M'], ['2000000-5000000', '$2 M a $5 M'], ['5000000-10000000', '$5 M a $10 M'], ['10000000-', 'Más de $10 M']],
  renta: [['', 'Cualquiera'], ['0-15000', 'Hasta $15 mil'], ['15000-30000', '$15 a $30 mil'], ['30000-60000', '$30 a $60 mil'], ['60000-', 'Más de $60 mil']]
};
let op = 'venta';
const setOp = o => { op = o; document.querySelectorAll('.search .op button').forEach(b => b.setAttribute('aria-pressed', b.dataset.op === o)); $('sPrecio').innerHTML = PRECIOS[o].map(([v, l]) => `<option value="${v}">${l}</option>`).join('') };
document.querySelectorAll('.search .op button').forEach(b => b.addEventListener('click', () => setOp(b.dataset.op)));
setOp('venta');
$('search').addEventListener('submit', e => {
  e.preventDefault(); track('buscar_propiedades');
  const q = new URLSearchParams();
  [['zona', 'sZona'], ['tipo', 'sTipo'], ['precio', 'sPrecio'], ['rec', 'sRec'], ['m2', 'sM2']].forEach(([k, id]) => { const v = $(id).value; if (v && v !== '0') q.set(k, v) });
  location.href = `${BASE}propiedades/${op}/${q.toString() ? '?' + q : ''}`;
});

/* Destacadas: las más recientes, venta y renta */
const P = props().sort((a, b) => b.publicada.localeCompare(a.publicada));
const pick = [...P.filter(p => p.operacion === 'venta').slice(0, 2), ...P.filter(p => p.operacion === 'renta').slice(0, 1)];
if (!P.length) { const sec = $('propiedades'); sec.querySelector('.sechead h2').textContent = 'Muy pronto, nuestras propiedades.'; $('plist').outerHTML = `<div class="pempty"><div><h3>Estamos preparando el catálogo.</h3><p class="muted" style="margin-top:10px">Dinos qué buscas y te avisamos antes de publicarlo.</p></div><a class="btn btn--wa" href="${RE.wa('Hola, busco una propiedad. ¿Me avisan cuando tengan algo?')}" target="_blank" rel="noopener">Avísenme por WhatsApp</a></div>`; sec.querySelectorAll('.sechead .btn').forEach(b => b.remove()) }
else $('plist').innerHTML = pick.map(card).join('');
if ($('nVenta')) { $('nVenta').textContent = P.filter(p => p.operacion === 'venta').length; $('nRenta').textContent = P.filter(p => p.operacion === 'renta').length; }

}
/* Ciclo de vida */
const vis = $('cvis'), vimgs = [...vis.querySelectorAll('img')], obra = vis.querySelector('.obra'), stages = [...document.querySelectorAll('#stages li')];
let stageOn = 0, mr = 0, mx = .55, my = .45;
const setStage = s => { stageOn = s; stages.forEach(li => li.classList.toggle('on', +li.dataset.s === s)); vimgs.forEach(im => im.classList.toggle('on', +im.dataset.s === s)); $('ccap').textContent = stages[s].dataset.cap };
const sio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setStage(+e.target.dataset.s) }), { rootMargin: '-45% 0px -45% 0px' });
stages.forEach(li => sio.observe(li)); setStage(0);
vis.addEventListener('pointermove', e => { if (stageOn !== 1) return; const b = vis.getBoundingClientRect(); mx = (e.clientX - b.left) / b.width; my = (e.clientY - b.top) / b.height });
const frame = () => {
  const r = stages[1].getBoundingClientRect(), p = Math.min(1, Math.max(0, (innerHeight * .75 - r.top) / (r.height * .9)));
  const diag = Math.hypot(vis.clientWidth, vis.clientHeight), goal = reduce ? diag : (stageOn === 1 ? p * diag * 1.05 : stageOn > 1 ? diag : 0);
  mr += (goal - mr) * .12;
  const m = `radial-gradient(circle at ${mx * 100}% ${my * 100}%,#000 calc(${mr}px - 70px),transparent ${mr}px)`;
  obra.style.webkitMaskImage = m; obra.style.maskImage = m; requestAnimationFrame(frame);
};
requestAnimationFrame(frame);
}
