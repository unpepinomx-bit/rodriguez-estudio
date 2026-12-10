{
const { $, BASE, esc, props, card, TIPOS, wa, reveal } = RE;
const OP = document.body.dataset.op || 'venta';
const PER = 9;
const PRECIOS = {
  venta: [['', 'Cualquier precio'], ['0-2000000', 'Hasta $2 M'], ['2000000-5000000', '$2 M a $5 M'], ['5000000-10000000', '$5 M a $10 M'], ['10000000-', 'Más de $10 M']],
  renta: [['', 'Cualquier renta'], ['0-15000', 'Hasta $15 mil'], ['15000-30000', '$15 a $30 mil'], ['30000-60000', '$30 a $60 mil'], ['60000-', 'Más de $60 mil']]
};
const ALL = props().filter(p => p.operacion === OP);
const zonas = [...new Set(ALL.map(p => p.zona))].sort();
$('fZona').innerHTML = '<option value="">Todas las zonas</option>' + zonas.map(z => `<option>${esc(z)}</option>`).join('');
$('fTipo').innerHTML = '<option value="">Todos los tipos</option>' + TIPOS.map(t => `<option>${t}</option>`).join('');
$('fPrecio').innerHTML = PRECIOS[OP].map(([v, l]) => `<option value="${v}">${l}</option>`).join('');

const q = new URLSearchParams(location.search);
const st = { q: '', zona: q.get('zona') || '', tipo: q.get('tipo') || '', precio: q.get('precio') || '', rec: +(q.get('rec') || 0), m2: +(q.get('m2') || 0), legal: false, orden: 'reciente', page: 1 };
const sync = () => { $('fQ').value = st.q; $('fZona').value = st.zona; $('fTipo').value = st.tipo; $('fPrecio').value = st.precio; $('fRec').value = String(st.rec); $('fM2').value = String(st.m2); $('fLegal').checked = st.legal; $('fOrden').value = st.orden };
sync();

const render = () => {
  const [lo, hi] = st.precio ? st.precio.split('-').map(x => x === '' ? Infinity : +x) : [0, Infinity];
  const term = st.q.trim().toLowerCase();
  let list = ALL.filter(p => (!st.zona || p.zona === st.zona) && (!st.tipo || p.tipo === st.tipo) && p.precio >= lo && p.precio <= hi
    && (p.recamaras || 0) >= st.rec && (p.m2 || 0) >= st.m2 && (!st.legal || p.revisionLegal)
    && (!term || (p.titulo + ' ' + p.zona + ' ' + p.tipo + ' ' + p.id).toLowerCase().includes(term)));
  const sorters = { reciente: (a, b) => b.publicada.localeCompare(a.publicada), menor: (a, b) => a.precio - b.precio, mayor: (a, b) => b.precio - a.precio, m2: (a, b) => b.m2 - a.m2 };
  list.sort(sorters[st.orden]);
  const pages = Math.max(1, Math.ceil(list.length / PER)); st.page = Math.min(st.page, pages);
  const slice = list.slice((st.page - 1) * PER, st.page * PER);
  $('count').innerHTML = `<b>${list.length}</b> ${list.length === 1 ? 'propiedad' : 'propiedades'} ${OP === 'renta' ? 'en renta' : 'en venta'}`;
  $('plist').innerHTML = slice.map(card).join('');
  $('plist').hidden = !list.length; $('pempty').hidden = !!list.length;
  if (!ALL.length) { $('pempty').querySelector('h3').textContent = 'Estamos preparando el catálogo.'; $('pempty').querySelector('p').textContent = `Dinos qué buscas y te avisamos antes de publicar ${OP === 'renta' ? 'las propiedades en renta' : 'las propiedades en venta'}.`; $('count').textContent = '' }
  $('pWa').href = wa(`Hola, busco ${OP === 'renta' ? 'rentar' : 'comprar'}${st.tipo ? ' ' + st.tipo.toLowerCase() : ''}${st.zona ? ' en ' + st.zona : ''}. ¿Me avisan cuando tengan algo?`);
  $('pager').innerHTML = pages < 2 ? '' : `<button type="button" data-p="${st.page - 1}" ${st.page === 1 ? 'disabled' : ''} aria-label="Página anterior">‹</button>` +
    Array.from({ length: pages }, (_, i) => `<button type="button" data-p="${i + 1}" ${i + 1 === st.page ? 'aria-current="page"' : ''}>${i + 1}</button>`).join('') +
    `<button type="button" data-p="${st.page + 1}" ${st.page === pages ? 'disabled' : ''} aria-label="Página siguiente">›</button>`;
};
const read = () => { st.q = $('fQ').value; st.zona = $('fZona').value; st.tipo = $('fTipo').value; st.precio = $('fPrecio').value; st.rec = +$('fRec').value; st.m2 = +$('fM2').value; st.legal = $('fLegal').checked; st.orden = $('fOrden').value; st.page = 1; render() };
$('fbar').addEventListener('change', read);
$('fQ').addEventListener('input', read);
$('clear').addEventListener('click', () => { Object.assign(st, { q: '', zona: '', tipo: '', precio: '', rec: 0, m2: 0, legal: false, orden: 'reciente', page: 1 }); sync(); render() });
$('pager').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; st.page = +b.dataset.p; render(); $('resultados').scrollIntoView({ behavior: 'smooth' }) });
const fN = () => { const n = [st.zona, st.tipo, st.precio, st.rec, st.m2, st.legal].filter(Boolean).length; $('fN').textContent = n ? ` · ${n}` : '' };
$('ftog').addEventListener('click', () => { const o = $('fbar').classList.toggle('open'); $('ftog').setAttribute('aria-expanded', o) });
$('fbar').addEventListener('change', fN); $('clear').addEventListener('click', fN);
render(); fN();
}
