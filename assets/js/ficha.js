{
const { $, BASE, esc, money, props, card, wa, track, shield, arrow, reveal } = RE;
const id = new URLSearchParams(location.search).get('id') || location.hash.slice(1);
const ALL = window.PROPIEDADES || [];
const p = ALL.find(x => x.id === id);
const root = $('ficha');
if (!p) {
  root.innerHTML = `<div class="wrap" style="padding:80px 0;display:grid;gap:22px;justify-items:start"><h1 style="font-size:clamp(40px,5vw,72px)">No encontramos esta propiedad.</h1><p class="muted">Puede que ya se haya vendido o rentado.</p><div style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn btn--gold" href="${BASE}propiedades/venta/">Ver propiedades en venta</a><a class="btn btn--ghost" href="${BASE}propiedades/renta/">Ver en renta</a></div></div>`;
} else {
  document.title = `${p.titulo} en ${p.zona} | ${money(p.precio)} | Rodríguez Estudio`;
  const md = document.querySelector('meta[name=description]'); if (md) md.content = `${p.tipo} en ${p.operacion} en ${p.zona}, Puebla. ${p.m2} m². ${money(p.precio)} MXN${p.operacion === 'renta' ? ' al mes' : ''}.`;
  const renta = p.operacion === 'renta', fotos = p.fotos || [];
  const fact = (l, v) => v ? `<div><small>${l}</small><b>${v}</b></div>` : '';
  const row = (l, v) => v || v === 0 ? `<li><span class="muted" style="min-width:150px;display:inline-block">${l}</span> ${esc(v)}</li>` : '';
  const mapQ = encodeURIComponent(`${p.zona}, ${p.estadoMx}, México`);
  const sim = ALL.filter(x => x.id !== p.id && x.operacion === p.operacion && (x.tipo === p.tipo || x.zona === p.zona) && x.estado !== 'vendida' && x.estado !== 'rentada').slice(0, 3);
  const hoy = new Date(); const min = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`;
  root.innerHTML = `
  <div class="wrap">
    <nav class="crumbs" aria-label="Ruta"><a href="${BASE}">Inicio</a> / <a href="${BASE}propiedades/${p.operacion}/">Propiedades en ${p.operacion}</a> / <span>${esc(p.id)}</span></nav>
    <div class="gal" id="gal">${fotos.slice(0, 3).map((f, i) => `<button type="button" data-i="${i}" aria-label="Ver foto ${i + 1} de ${fotos.length}"><img src="${BASE}${esc(f)}" alt="${esc(p.titulo)}, foto ${i + 1}" ${i ? 'loading="lazy"' : ''}>${i === 2 && fotos.length > 3 ? `<span class="more">Ver las ${fotos.length} fotos</span>` : ''}</button>`).join('')}</div>
    ${fotos.length > 1 ? `<div class="thumbs2" id="thumbs" aria-label="Todas las fotos">${fotos.map((f, i) => `<button type="button" data-i="${i}" aria-label="Ver foto ${i + 1}"><img src="${BASE}${esc(f)}" alt="" loading="lazy"></button>`).join('')}</div>` : ''}
    <div class="ftop">
      <div>
        <span class="kicker">${renta ? 'En renta' : 'En venta'} · ${esc(p.tipo)}${p.estado === 'apartada' ? ' · Apartada' : ''}</span>
        <h1>${esc(p.titulo)}</h1>
        <p class="loc">${esc(p.zona)}, ${esc(p.estadoMx)} · Clave ${esc(p.id)}${p.demo ? ' · <span class="demo-tag">Demostración</span>' : ''}</p>
        <div class="facts">${fact('Construcción', p.tipo === 'Terreno' ? '' : p.m2 + ' m²')}${fact(p.tipo === 'Terreno' ? 'Superficie' : 'Terreno', p.tipo === 'Terreno' ? p.m2 + ' m²' : (p.terreno ? p.terreno + ' m²' : ''))}${fact('Recámaras', p.recamaras)}${fact('Baños', p.banos)}${fact('Estacionamientos', p.estacionamientos)}</div>
        <section class="fsec"><h2>Descripción</h2><p>${esc(p.descripcion)}</p></section>
        <section class="fsec"><h2>Características</h2><ul style="list-style:none;padding:0;margin:0;display:grid;gap:10px">${row('Tipo', p.tipo)}${row('Operación', renta ? 'Renta' : 'Venta')}${row('Superficie', p.m2 + ' m²')}${row('Terreno', p.terreno ? p.terreno + ' m²' : '')}${row('Antigüedad', p.antiguedad)}${row('Disponibilidad', p.estado === 'apartada' ? 'Apartada' : 'Disponible')}${p.detalles ? Object.entries(p.detalles).map(([k, v]) => row(k, v)).join('') : ''}</ul>
          ${p.amenidades && p.amenidades.length ? `<h3 style="font-size:22px;margin:28px 0 14px">Amenidades</h3><ul class="amen">${p.amenidades.map(a => `<li>${esc(a)}</li>`).join('')}</ul>` : ''}</section>
        <section class="fsec"><h2>Revisión legal y técnica</h2><p style="margin-bottom:20px">Antes de que firmes, nuestro abogado revisa la documentación y la situación legal de la propiedad, y nuestro equipo de ingeniería revisa su estado estructural.</p>
          <div class="review">
            <div class="${p.revisionLegal ? 'ok' : ''}"><span class="st">${p.revisionLegal ? 'Revisada' : 'Disponible a solicitud'}</span><b>Revisión legal</b><span>Escrituras, situación jurídica y documentos para la operación, revisados por nuestro abogado.</span></div>
            <div class="${p.revisionTecnica ? 'ok' : ''}"><span class="st">${p.revisionTecnica ? 'Revisada' : 'Disponible a solicitud'}</span><b>Revisión técnica</b><span>Estructura, instalaciones y estado general, revisados por nuestro equipo de ingeniería.</span></div>
          </div></section>
        ${(p.secciones || []).map(x => `<section class="fsec"><h2>${esc(x.titulo)}</h2>${String(x.texto || '').split(/\n\n+/).map(t => `<p style="margin-bottom:14px">${esc(t)}</p>`).join('')}</section>`).join('')}
        ${p.documentos && p.documentos.length ? `<section class="fsec"><h2>Documentos</h2><ul style="list-style:none;padding:0;margin:0;display:grid;gap:10px">${p.documentos.map(d => `<li><a class="link" href="${BASE}${esc(d.archivo)}" target="_blank" rel="noopener">${esc(d.nombre)} ${arrow}</a></li>`).join('')}</ul></section>` : ''}
        ${p.video || p.recorrido ? `<section class="fsec"><h2>Video y recorrido virtual</h2>${p.video ? `<video controls preload="none" style="width:100%" src="${BASE}${esc(p.video)}"></video>` : ''}${p.recorrido ? `<a class="link" href="${esc(p.recorrido)}" target="_blank" rel="noopener">Abrir recorrido virtual ${arrow}</a>` : ''}</section>` : ''}
        <section class="fsec"><h2>Ubicación</h2><p style="margin-bottom:18px">${esc(p.zona)}, ${esc(p.estadoMx)}. La ubicación exacta se comparte al agendar la visita.</p>
          <div class="map"><iframe title="Mapa de la zona" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=${mapQ}&z=14&output=embed"></iframe><a class="btn btn--ghost" href="https://www.google.com/maps/search/?api=1&query=${mapQ}" target="_blank" rel="noopener">Ver la zona en Google Maps</a></div></section>
        <section class="fsec"><h2>Planos</h2>${p.planos && p.planos.length ? `<div class="gal" style="height:auto;grid-template-columns:1fr 1fr;grid-template-rows:auto">${p.planos.map(f => `<img src="${BASE}${esc(f)}" alt="Plano de ${esc(p.titulo)}">`).join('')}</div>` : `<p>Te enviamos los planos de la propiedad al solicitarlos. <a class="link" href="${wa(`Hola, ¿me pueden enviar los planos de la propiedad ${p.id}?`)}" target="_blank" rel="noopener">Pedir planos ${arrow}</a></p>`}</section>
      </div>
      <aside class="box" id="reserva" aria-label="Contacto sobre esta propiedad">
        <span class="price">${money(p.precio)} <small>${renta ? 'MXN al mes' : 'MXN'}</small></span>
        ${p.revisionLegal ? `<span class="kicker" style="gap:8px">${shield.replace('<svg', '<svg width="16" height="16"')} Revisión legal completa</span>` : ''}
        <div class="tabs2" role="group" aria-label="Qué quieres hacer"><button type="button" data-t="visita" aria-pressed="true">Agendar visita</button><button type="button" data-t="info" aria-pressed="false">Pedir información</button></div>
        <form class="form" id="fv" data-wa-form="Hola, quiero agendar una visita a la propiedad ${esc(p.id)}: ${esc(p.titulo)} (${esc(p.zona)})." data-event="agendar_visita" novalidate>
          <label class="field"><span>Día</span><input type="date" min="${min}" data-label="Día" required></label>
          <label class="field"><span>Horario</span><select data-label="Horario"><option>Mañana (9 a 12)</option><option>Mediodía (12 a 15)</option><option>Tarde (15 a 19)</option></select></label>
          <label class="field full"><span>Nombre</span><input autocomplete="name" data-label="Nombre" required></label>
          <label class="field full"><span>Teléfono</span><input type="tel" autocomplete="tel" data-label="Teléfono"></label>
          <div class="actions"><button class="btn btn--gold" type="submit" style="width:100%">Agendar visita</button><span class="status" role="status"></span></div>
        </form>
        <form class="form" id="fi" hidden data-wa-form="Hola, me interesa la propiedad ${esc(p.id)}: ${esc(p.titulo)} (${esc(p.zona)})." data-event="info_propiedad" novalidate>
          <label class="field full"><span>Nombre</span><input autocomplete="name" data-label="Nombre" required></label>
          <label class="field full"><span>Teléfono</span><input type="tel" autocomplete="tel" data-label="Teléfono"></label>
          <label class="field full"><span>Tu pregunta</span><textarea data-label="Pregunta" placeholder="Por ejemplo: ¿aceptan crédito?"></textarea></label>
          <div class="actions"><button class="btn btn--gold" type="submit" style="width:100%">Enviar</button><span class="status" role="status"></span></div>
        </form>
        <a class="btn btn--wa" href="${wa(`Hola, me interesa la propiedad ${p.id}: ${p.titulo} (${p.zona}).`)}" target="_blank" rel="noopener">Escribir por WhatsApp</a>
        <p class="note">Primera visita sin costo. Te confirmamos en menos de 24 horas.</p>
      </aside>
    </div>
    ${sim.length ? `<section style="padding-top:40px"><div class="sechead"><h2>Propiedades similares</h2><a class="link" href="${BASE}propiedades/${p.operacion}/">Ver todas ${arrow}</a></div><div class="plist">${sim.map(card).join('')}</div></section>` : ''}
  </div>
  <div class="mbar" id="mbar"><div><b>${money(p.precio)}</b><small>${renta ? 'MXN al mes' : 'MXN'}</small></div><a class="btn btn--gold" href="#reserva">Agendar visita</a><a class="btn btn--wa wa-ico" href="${wa(`Hola, me interesa la propiedad ${p.id}: ${p.titulo} (${p.zona}).`)}" target="_blank" rel="noopener" aria-label="Escribir por WhatsApp"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.4-.3Z"/></svg></a></div>
  <div class="lb" id="lb" role="dialog" aria-modal="true" aria-label="Galería"><img id="lbImg" alt=""><button class="x" type="button" aria-label="Cerrar">×</button><button class="pv" type="button" aria-label="Foto anterior">‹</button><button class="nx" type="button" aria-label="Foto siguiente">›</button><span class="cnt" id="lbC"></span></div>`;

  /* JSON-LD de la propiedad */
  const ld = document.createElement('script'); ld.type = 'application/ld+json';
  ld.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'RealEstateListing', name: p.titulo, description: p.descripcion, url: location.href,
    offers: { '@type': 'Offer', price: p.precio, priceCurrency: 'MXN', availability: 'https://schema.org/InStock', businessFunction: renta ? 'http://purl.org/goodrelations/v1#LeaseOut' : 'http://purl.org/goodrelations/v1#Sell' },
    contentLocation: { '@type': 'Place', address: { '@type': 'PostalAddress', addressLocality: p.zona, addressRegion: p.estadoMx, addressCountry: 'MX' } } });
  document.head.append(ld);

  /* Pestañas del formulario */
  root.querySelectorAll('.tabs2 button').forEach(b => b.addEventListener('click', () => { root.querySelectorAll('.tabs2 button').forEach(x => x.setAttribute('aria-pressed', x === b)); $('fv').hidden = b.dataset.t !== 'visita'; $('fi').hidden = b.dataset.t !== 'info' }));
  /* Activa los formularios (common.js ya corrió) */
  root.querySelectorAll('form[data-wa-form]').forEach(form => form.addEventListener('submit', e => {
    e.preventDefault(); const st = form.querySelector('.status'), req = [...form.querySelectorAll('[required]')].find(i => !i.value.trim());
    if (req) { st.textContent = 'Completa: ' + req.dataset.label + '.'; st.classList.add('err'); req.focus(); return }
    st.classList.remove('err');
    const lines = [form.dataset.waForm]; form.querySelectorAll('[data-label]').forEach(i => { const v = (i.value || '').trim(); if (v) lines.push(`${i.dataset.label}: ${v}`) });
    const url = wa(lines.join('\n')); track(form.dataset.event);
    const w = window.open(url, '_blank', 'noopener'); st.textContent = w ? 'Listo. Se abrió WhatsApp con tu mensaje.' : ''; if (!w) { const a = document.createElement('a'); a.href = url; a.target = '_blank'; a.textContent = 'Abrir WhatsApp con tu mensaje'; a.style.color = 'var(--champagne)'; st.append(a) }
  }));
  /* Galería */
  let gi = 0; const lb = $('lb'), show = i => { gi = (i + fotos.length) % fotos.length; $('lbImg').src = BASE + fotos[gi]; $('lbImg').alt = `${p.titulo}, foto ${gi + 1}`; $('lbC').textContent = `${gi + 1} / ${fotos.length}` };
  const open = i => { show(i); lb.classList.add('on'); document.body.style.overflow = 'hidden'; lb.querySelector('.x').focus() }, close = () => { lb.classList.remove('on'); document.body.style.overflow = '' };
  $('gal').addEventListener('click', e => { const b = e.target.closest('button'); if (b) open(+b.dataset.i) });
  $('thumbs') && $('thumbs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) open(+b.dataset.i) });
  lb.querySelector('.x').addEventListener('click', close); lb.querySelector('.pv').addEventListener('click', () => show(gi - 1)); lb.querySelector('.nx').addEventListener('click', () => show(gi + 1));
  lb.addEventListener('click', e => { if (e.target === lb) close() });
  addEventListener('keydown', e => { if (!lb.classList.contains('on')) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') show(gi + 1); if (e.key === 'ArrowLeft') show(gi - 1) });
  document.body.classList.add('has-mbar');
  reveal(root);
}
}
