/*
  Trazo · lógica del prototipo v0.1
  Cuenta (registro e inicio de sesión), autodiagnóstico (sección 1), catálogo (sección 2),
  bitácora (sección 3), toolkit y formulario de participación.
  Prototipo sin servidor: cuentas, perfiles y bitácoras se guardan en localStorage.
*/
(() => {
  const D = window.IACH;
  const M = D.marca;
  const P = 'trazo:';
  const KEYS = { usuarios: P + 'usuarios', sesion: P + 'sesion', diag: P + 'diagnosticos', bit: id => `${P}bitacora:${id || 'invitado'}` };
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const store = {
    get(key, fallback) { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; } },
    set(key, value) { localStorage.setItem(key, JSON.stringify(value)); },
    del(key) { localStorage.removeItem(key); }
  };
  /* Crea elementos sin innerHTML para no interpretar texto del usuario como marcado */
  const h = (tag, props = {}, ...children) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    children.flat().forEach(c => c != null && el.append(c));
    return el;
  };
  const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fecha = iso => new Date(iso + (iso.length === 10 ? 'T12:00:00' : '')).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' });
  const hoy = () => new Date().toLocaleDateString('sv-SE');
  const uid = () => Math.random().toString(36).slice(2, 8);
  const dimById = Object.fromEntries(D.dimensiones.map(d => [d.id, d]));
  const smooth = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  const slug = t => String(t).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'archivo';

  /* Descarga un documento HTML autónomo con las tintas de la plataforma */
  const descargarHTML = (nombre, titulo, cuerpo) => {
    const doc = `<!doctype html><html lang="es-MX"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(titulo)}</title>
<style>
body{margin:0;background:#f3f3fa;color:#11138d;font:16px/1.55 "Rethink Sans",Arial,sans-serif}
main{max-width:820px;margin:0 auto;padding:48px 28px 72px}
h1,h2,h3{font-family:Gabarito,"Arial Black",Arial,sans-serif;line-height:1.05;margin:0 0 12px}
h1{font-size:44px;color:#ed008e}h2{font-size:26px;margin-top:40px;padding-top:16px;border-top:2px solid #11138d}h3{font-size:20px}
.k{font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase}
.box{padding:20px 22px;background:#fff;border:2px solid #11138d;white-space:pre-line}
.e{display:grid;grid-template-columns:40px 1fr;gap:4px 16px;padding:18px 0;border-bottom:1px solid #11138d44}
.n{width:36px;height:36px;border-radius:99px;background:#ed008e;color:#07061f;display:grid;place-items:center;font-weight:800;grid-row:1/span 9}
.e>*:not(.n){grid-column:2;margin:0}.p{font-style:italic;padding-left:12px;border-left:3px solid #11138d55}
.d{display:inline-block;padding:4px 10px;border:2px solid #ed008e;border-radius:99px;font-size:12px;font-weight:700;text-transform:uppercase}
img{max-width:320px;width:100%;margin:6px 0}table{border-collapse:collapse;width:100%}td,th{text-align:left;padding:8px;border-bottom:1px solid #11138d44}
footer{margin-top:48px;font-size:13px}@media print{body{background:#fff}h2{break-after:avoid}.e{break-inside:avoid}}
</style></head><body><main>${cuerpo}<footer>Generado con ${esc(M.nombre)} v${esc(M.version)} · plataforma del perfil curricular IACH · CyAD, UAM Azcapotzalco · ${esc(fecha(hoy()))}</footer></main></body></html>`;
    const blob = new Blob([doc], { type: 'text/html' });
    const a = h('a', { href: URL.createObjectURL(blob), download: nombre });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  };

  /* =====================================================================
     CUENTA · registro e inicio de sesión
     ===================================================================== */
  const Cuenta = (() => {
    const dialog = $('[data-account]');
    const usuarios = () => store.get(KEYS.usuarios, []);
    let actual = usuarios().find(u => u.id === store.get(KEYS.sesion, null)) || null;
    const publico = u => u && { id: u.id, nombre: u.nombre, correo: u.correo, rol: u.rol, licenciatura: u.licenciatura, codigo: u.codigo, creado: u.creado };

    const hash = async (salt, clave) => {
      const texto = `${salt}:${clave}`;
      if (crypto?.subtle) {
        const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texto));
        return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
      }
      let x = 5381; for (const c of texto) x = (x * 33) ^ c.charCodeAt(0);
      return (x >>> 0).toString(16);
    };

    const emitir = () => { pintar(); document.dispatchEvent(new CustomEvent('trazo:sesion', { detail: publico(actual) })); };

    const pintar = () => {
      const nombreCorto = actual ? actual.nombre.trim().split(/\s+/)[0] : null;
      $$('[data-account-label]').forEach(el => { el.textContent = actual ? `Hola, ${nombreCorto}` : 'Ingresar'; });
      $$('[data-account-initial]').forEach(el => { el.textContent = actual ? nombreCorto[0].toUpperCase() : '+'; });
      $$('.nav__account').forEach(el => el.toggleAttribute('data-in', !!actual));
    };

    const mostrar = panel => {
      const panels = $$('[data-panel]', dialog);
      panels.forEach(p => { p.hidden = p.dataset.panel !== panel; });
      $('[data-account-tabs]', dialog).hidden = panel === 'me';
      $$('[data-tab]', dialog).forEach(t => { const on = t.dataset.tab === panel; t.setAttribute('aria-selected', on); t.setAttribute('aria-pressed', on); });
      $('[data-account-title]', dialog).textContent = panel === 'me' ? 'Tu cuenta.' : panel === 'registro' ? 'Crea tu cuenta.' : 'Entra a tu cuenta.';
      $$('[data-account-status]', dialog).forEach(s => { s.textContent = ''; });
      if (panel === 'me' && actual) {
        const n = store.get(KEYS.diag, []).filter(r => r.usuarioId === actual.id).length;
        const filas = [['Nombre', actual.nombre], ['Correo', actual.correo], ['Perfil', actual.rol], ['Licenciatura', actual.licenciatura], ['Código de investigación', actual.codigo], ['Autodiagnósticos enviados', String(n)]];
        $('[data-account-me]', dialog).replaceChildren(...filas.map(([k, v]) => h('div', {}, h('dt', { text: k }), h('dd', { text: v }))));
      }
    };

    const abrir = panel => { mostrar(panel || (actual ? 'me' : 'login')); if (!dialog.open) dialog.showModal(); };

    document.addEventListener('click', e => {
      const btn = e.target.closest('[data-account-open]');
      if (!btn) return;
      e.preventDefault();
      const menu = $('#menu');
      if (menu && !menu.hidden) $('.nav__close')?.click();
      abrir(btn.dataset.accountOpen || null);
    });
    $$('[data-account-close]', dialog).forEach(b => b.addEventListener('click', () => dialog.close()));
    dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
    $$('[data-tab], [data-goto]', dialog).forEach(b => b.addEventListener('click', () => mostrar(b.dataset.tab || b.dataset.goto)));

    $('[data-panel="registro"]', dialog).addEventListener('submit', async e => {
      e.preventDefault();
      const f = e.currentTarget, st = $('[data-account-status]', f), d = new FormData(f);
      const nombre = (d.get('nombre') || '').trim(), correo = (d.get('correo') || '').trim().toLowerCase(), clave = d.get('clave') || '';
      const faltan = [];
      if (!nombre) faltan.push('nombre');
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(correo)) faltan.push('un correo válido');
      if (clave.length < 8) faltan.push('una contraseña de al menos 8 caracteres');
      if (!d.get('consentimiento')) faltan.push('aceptar el uso de datos para la investigación');
      if (faltan.length) { st.textContent = `Falta: ${faltan.join(', ')}.`; return; }
      const lista = usuarios();
      if (lista.some(u => u.correo === correo)) { st.textContent = 'Ya existe una cuenta con ese correo. Inicia sesión.'; return; }
      const salt = uid() + uid();
      const usuario = {
        id: uid() + uid(), nombre, correo, rol: d.get('rol'), licenciatura: d.get('licenciatura'),
        matricula: (d.get('matricula') || '').trim(), codigo: `P-${uid().toUpperCase().slice(0, 4)}`,
        creado: new Date().toISOString(), salt, hash: await hash(salt, clave)
      };
      lista.push(usuario);
      try { store.set(KEYS.usuarios, lista); store.set(KEYS.sesion, usuario.id); } catch { st.textContent = 'No se pudo crear la cuenta.'; return; }
      actual = usuario;
      f.reset();
      emitir();
      mostrar('me');
    });

    $('[data-panel="login"]', dialog).addEventListener('submit', async e => {
      e.preventDefault();
      const f = e.currentTarget, st = $('[data-account-status]', f), d = new FormData(f);
      const correo = (d.get('correo') || '').trim().toLowerCase();
      const u = usuarios().find(x => x.correo === correo);
      if (!u || u.hash !== await hash(u.salt, d.get('clave') || '')) { st.textContent = 'Correo o contraseña incorrectos.'; return; }
      actual = u;
      store.set(KEYS.sesion, u.id);
      f.reset();
      emitir();
      dialog.close();
    });

    $('[data-account-logout]', dialog).addEventListener('click', () => {
      actual = null;
      store.del(KEYS.sesion);
      emitir();
      dialog.close();
    });

    pintar();
    return { usuario: () => publico(actual), abrir };
  })();

  /* =====================================================================
     SECCIÓN 1 · AUTODIAGNÓSTICO
     ===================================================================== */
  (() => {
    const form = $('#competencias .diag__form');
    const holder = $('[data-diag-dims]', form);
    const ticket = $('[data-diag-ticket]');
    if (!form || !holder || !ticket) return;
    const svg = $('[data-radar]', ticket);
    const progress = $('[data-diag-progress]', ticket);
    const wait = $('[data-diag-wait]', ticket);
    const result = $('[data-diag-result]', ticket);
    const status = $('[data-diag-status]', ticket);
    const sendStatus = $('[data-diag-send-status]', form);
    const saveBtn = $('[data-diag-save]', ticket);
    const total = D.dimensiones.reduce((n, d) => n + d.items.length, 0);
    let enviado = null;      // último resultado enviado
    let pendiente = null;    // resultado enviado sin sesión, se guarda al ingresar

    const etiquetas = ['Nada de acuerdo', 'Poco de acuerdo', 'Más o menos', 'De acuerdo', 'Totalmente de acuerdo'];
    D.dimensiones.forEach(dim => {
      holder.append(h('div', { class: 'diag__dim' },
        h('div', { class: 'diag__dim-head' },
          h('span', { class: 'diag__no', 'aria-hidden': 'true', text: dim.letra }),
          h('h3', { class: 'm-text-6', text: dim.nombre }),
          h('p', { class: 'm-text-4', text: '1 nada de acuerdo · 5 totalmente de acuerdo' })
        ),
        dim.items.map((texto, i) => {
          const qid = `q-${dim.id}-${i}`;
          return h('div', { class: 'diag__item' },
            h('p', { id: qid, text: texto }),
            h('div', { class: 'diag__scale', role: 'radiogroup', 'aria-labelledby': qid },
              [1, 2, 3, 4, 5].map(v => h('label', { class: 'diag__pt' },
                h('input', { type: 'radio', name: `${dim.id}-${i}`, value: v, 'aria-label': `${v}, ${etiquetas[v - 1]}` }),
                h('span', { 'aria-hidden': 'true', text: v })
              ))
            )
          );
        })
      ));
    });

    /* Quién responde */
    const pintarSesion = () => {
      const u = Cuenta.usuario();
      $('[data-diag-who]', form).textContent = u ? `${u.nombre} · ${u.codigo}` : 'Sin sesión';
      $('[data-diag-login]', form).hidden = !!u;
      saveBtn.hidden = !!u || !pendiente;
    };

    /* Radar */
    const NS = 'http://www.w3.org/2000/svg';
    const C = 120, R = 96;
    const s = (tag, attrs) => { const el = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v); return el; };
    const angle = i => -Math.PI / 2 + i * (2 * Math.PI / D.dimensiones.length);
    const pt = (i, v) => [C + Math.cos(angle(i)) * R * v / 5, C + Math.sin(angle(i)) * R * v / 5];
    const poly = punt => D.dimensiones.map((d, i) => pt(i, punt?.[d.id] ?? 0).join(',')).join(' ');
    for (let ring = 1; ring <= 5; ring++) svg.append(s('polygon', { class: 'radar__ring', points: D.dimensiones.map((_, i) => pt(i, ring).join(',')).join(' ') }));
    D.dimensiones.forEach((dim, i) => {
      const [x, y] = pt(i, 5);
      svg.append(s('line', { class: 'radar__axis', x1: C, y1: C, x2: x, y2: y }));
      const [lx, ly] = pt(i, 6.1);
      const anchor = Math.abs(Math.cos(angle(i))) < 0.2 ? 'middle' : Math.cos(angle(i)) > 0 ? 'start' : 'end';
      const label = s('text', { class: 'radar__label', x: lx, y: ly + 4, 'text-anchor': anchor });
      label.textContent = dim.nombre;
      svg.append(label);
    });
    const prePoly = s('polygon', { class: 'radar__pre', points: '' });
    const shape = s('polygon', { class: 'radar__shape', points: poly(null) });
    svg.append(shape, prePoly);

    const read = () => {
      const respuestas = {}, puntajes = {};
      let n = 0;
      D.dimensiones.forEach(dim => {
        const vals = dim.items.map((_, i) => {
          const c = form.querySelector(`input[name="${dim.id}-${i}"]:checked`);
          if (c) { respuestas[`${dim.id}-${i}`] = +c.value; n++; return +c.value; }
          return null;
        }).filter(v => v != null);
        puntajes[dim.id] = vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length * 100) / 100 : null;
      });
      return {
        momento: form.querySelector('input[name="momento"]:checked').value,
        respuestas, puntajes,
        caso: form.querySelector('input[name="caso"]:checked')?.value || null,
        porque: $('#diag-why', form).value.trim(),
        contestadas: n
      };
    };

    const preDe = usuarioId => store.get(KEYS.diag, []).filter(r => r.momento === 'pre' && r.usuarioId === usuarioId).at(-1);

    /* Arma la descripción del perfil a partir de los puntajes y del caso */
    const describir = (r, pre) => {
      const vals = D.dimensiones.map(d => r.puntajes[d.id]);
      const prom = vals.reduce((a, b) => a + b, 0) / vals.length;
      const nivel = D.nivel(prom).unesco;
      const orden = [...D.dimensiones].sort((a, b) => r.puntajes[b.id] - r.puntajes[a.id]);
      const fuerte = orden[0], debil = orden.at(-1);
      const pareja = r.puntajes[fuerte.id] - r.puntajes[debil.id] < 0.5;
      const arquetipo = pareja ? D.perfiles.equilibrado.arquetipo : D.perfiles[fuerte.id].arquetipo;
      const f1 = n => n.toFixed(1);
      const parrafos = [D.nivelTexto[nivel]];
      if (pareja) parrafos.push(`Tus cuatro dimensiones están parejas (entre ${f1(r.puntajes[debil.id])} y ${f1(r.puntajes[fuerte.id])}): no hay un área que domine ni una que se quede atrás, así que conviene avanzar en todas a la vez.`);
      else parrafos.push(`Tu dimensión más fuerte es ${fuerte.nombre} (${f1(r.puntajes[fuerte.id])}): ${D.perfiles[fuerte.id].fuerte}.`);
      if (r.puntajes[debil.id] < 4 && !pareja) parrafos.push(`Lo que más conviene trabajar es ${debil.nombre} (${f1(r.puntajes[debil.id])}): ${D.perfiles[debil.id].debil}.`);
      else if (r.puntajes[debil.id] >= 4) parrafos.push('Ninguna dimensión queda por debajo de 4: el contraste con la rúbrica docente dirá si tu percepción coincide con tu desempeño.');
      if (r.caso) parrafos.push(D.lecturaCaso[r.caso]);
      if (r.momento === 'post' && pre) {
        const cambios = D.dimensiones.map(d => { const dv = r.puntajes[d.id] - pre.puntajes[d.id]; return `${d.nombre} ${dv >= 0 ? '+' : '−'}${f1(Math.abs(dv))}`; });
        parrafos.push(`Frente a tu pre-test del ${fecha(pre.fecha.slice(0, 10))} (contorno punteado): ${cambios.join(', ')}.`);
      }
      return { arquetipo, nivel, promedio: Math.round(prom * 100) / 100, parrafos };
    };

    const ruta = r => {
      const sorted = [...D.dimensiones].sort((a, b) => r.puntajes[a.id] - r.puntajes[b.id]);
      const weakest = sorted.filter(d => r.puntajes[d.id] < 4).slice(0, 2);
      return (weakest.length ? weakest : [sorted[0]]).flatMap(d => d.ruta.map(x => ({ ...x, dim: d.nombre }))).slice(0, 3);
    };

    const pintarResultado = (r, pre) => {
      const perfil = describir(r, pre);
      r.perfil = { arquetipo: perfil.arquetipo, nivel: perfil.nivel, promedio: perfil.promedio };
      $('[data-diag-kind]', ticket).textContent = r.momento === 'pre' ? 'Tu perfil · pre-test' : 'Tu perfil · post-test';
      $('[data-diag-arch]', ticket).textContent = `Perfil ${perfil.arquetipo} · nivel ${perfil.nivel}`;
      $('[data-diag-desc]', ticket).replaceChildren(...perfil.parrafos.map(t => h('p', { text: t })));
      $('[data-diag-lines]', ticket).replaceChildren(...D.dimensiones.map(d => {
        const p = r.puntajes[d.id], lv = D.nivel(p);
        return h('div', {},
          h('dt', { text: d.nombre }),
          h('dd', {}, h('span', { text: `${p.toFixed(1)} / 5` }), h('i', { class: `sem sem--${lv.clave}`, 'aria-hidden': 'true' })),
          h('p', { class: 'ticket__lvl', text: `${lv.semaforo} · nivel ${lv.unesco}` })
        );
      }));
      $('[data-diag-route]', ticket).replaceChildren(...ruta(r).map(x => h('li', {}, h('a', { class: 'm-link', href: x.href, text: x.texto }), h('span', { text: ` · ${x.dim}` }))));
      prePoly.setAttribute('points', r.momento === 'post' && pre ? poly(pre.puntajes) : '');
      wait.hidden = true;
      result.hidden = false;
      return perfil;
    };

    const guardar = (r, u) => {
      const registros = store.get(KEYS.diag, []);
      const reg = { id: uid(), usuarioId: u.id, codigo: u.codigo, fecha: new Date().toISOString(), ...r };
      delete reg.contestadas;
      registros.push(reg);
      try { store.set(KEYS.diag, registros); } catch { status.textContent = 'No se pudo guardar el resultado.'; return false; }
      const n = registros.filter(x => x.usuarioId === u.id).length;
      status.textContent = `Guardado en tu cuenta como ${r.momento === 'pre' ? 'pre-test' : 'post-test'} (${n} ${n === 1 ? 'envío' : 'envíos'}).`;
      return true;
    };

    const update = () => {
      const r = read();
      progress.textContent = `${r.contestadas} de ${total}`;
      shape.setAttribute('points', poly(r.puntajes));
      if (enviado) status.textContent = 'Cambiaste respuestas: vuelve a enviar para actualizar tu perfil.';
    };

    form.addEventListener('change', update);
    form.addEventListener('input', update);
    form.addEventListener('submit', e => {
      e.preventDefault();
      const r = read();
      const faltan = [];
      if (r.contestadas < total) faltan.push(`${total - r.contestadas} ${total - r.contestadas === 1 ? 'enunciado' : 'enunciados'}`);
      if (!r.caso) faltan.push('el caso de decisión');
      if (faltan.length) { sendStatus.textContent = `Para enviar falta responder ${faltan.join(' y ')}.`; return; }
      sendStatus.textContent = '';
      const u = Cuenta.usuario();
      pintarResultado(r, u ? preDe(u.id) : null);
      enviado = r;
      if (u) { pendiente = null; guardar(r, u); }
      else { pendiente = r; status.textContent = 'Tu perfil está listo. Ingresa o crea tu cuenta para guardarlo.'; }
      pintarSesion();
      if (matchMedia('(max-width: 899px)').matches) ticket.scrollIntoView({ behavior: smooth(), block: 'start' });
      window.motionKit?.remeasure?.();
    });

    document.addEventListener('trazo:sesion', e => {
      const u = e.detail;
      if (u && pendiente) {
        pintarResultado(pendiente, preDe(u.id));
        if (guardar(pendiente, u)) pendiente = null;
      }
      pintarSesion();
    });

    $('[data-diag-download]', ticket).addEventListener('click', () => {
      if (!enviado) return;
      const u = Cuenta.usuario();
      const p = describir(enviado, u ? preDe(u.id) : null);
      const filas = D.dimensiones.map(d => { const v = enviado.puntajes[d.id], lv = D.nivel(v); return `<tr><td>${esc(d.nombre)}</td><td>${v.toFixed(1)} / 5</td><td>${esc(lv.semaforo)} · ${esc(lv.unesco)}</td></tr>`; }).join('');
      const cuerpo = `<p class="k">${esc(M.nombre)} · Perfil IACH · ${enviado.momento === 'pre' ? 'pre-test' : 'post-test'}</p>
<h1>Perfil ${esc(p.arquetipo)} · nivel ${esc(p.nivel)}</h1>
<p>${u ? `${esc(u.nombre)} · ${esc(u.codigo)}` : 'Sin sesión'} · ${esc(fecha(hoy()))}</p>
<h2>Descripción</h2>${p.parrafos.map(t => `<p>${esc(t)}</p>`).join('')}
<h2>Puntajes por dimensión</h2><table><tr><th>Dimensión</th><th>Puntaje</th><th>Nivel</th></tr>${filas}</table>
<h2>Ruta sugerida</h2><ul>${ruta(enviado).map(x => `<li>${esc(x.texto)} · ${esc(x.dim)}</li>`).join('')}</ul>
<h2>Caso de decisión</h2><p>${esc(D.casos[enviado.caso])}${enviado.porque ? `<br><i>${esc(enviado.porque)}</i>` : ''}</p>`;
      descargarHTML(`perfil-iach-${slug(u?.codigo || 'invitado')}-${enviado.momento}.html`, `Perfil IACH · ${M.nombre}`, cuerpo);
    });

    pintarSesion();
    update();
  })();

  /* =====================================================================
     SECCIÓN 2 · CATÁLOGO: filtros y ficha
     ===================================================================== */
  (() => {
    const section = $('#herramientas');
    if (!section) return;
    const chips = $$('.tools__filters .chip', section);
    const tools = $$('.tool', section);
    chips.forEach(chip => chip.addEventListener('click', () => {
      chips.forEach(c => c.setAttribute('aria-pressed', String(c === chip)));
      const fase = chip.dataset.fase;
      tools.forEach(t => t.toggleAttribute('data-dim', fase !== 'todas' && !t.dataset.fase.split(' ').includes(fase)));
    }));

    const dialog = $('[data-ficha]', section);
    const lines = $('[data-ficha-lines]', dialog);
    const site = $('[data-ficha-site]', dialog);
    const tutorial = $('[data-ficha-tutorial]', dialog);
    const nosite = $('[data-ficha-nosite]', dialog);
    const campos = [
      ['Fase del proceso', 'fase'], ['Licenciatura', 'licenciatura'], ['Control humano', 'control'],
      ['Nivel de IA (AIAS)', 'aias'], ['Condiciones de uso', 'condiciones'], ['Sesgos y alertas', 'sesgos'],
      ['Content Credentials (C2PA)', 'c2pa'], ['Fecha de revisión', 'revision']
    ];
    const open = id => {
      const t = D.herramientas[id];
      if (!t) return;
      $('[data-ficha-name]', dialog).textContent = t.nombre;
      $('[data-ficha-cat]', dialog).textContent = t.categoria;
      lines.replaceChildren(...campos.map(([label, key]) => h('div', {}, h('dt', { text: label }), h('dd', { text: t[key] }))));
      site.hidden = !t.sitio;
      nosite.hidden = !!t.sitio;
      if (t.sitio) site.href = t.sitio;
      /* Tutorial: el curado por el equipo si existe; si no, una búsqueda en español */
      tutorial.href = t.tutorial || `https://www.youtube.com/results?search_query=${encodeURIComponent(`${t.nombre} tutorial en español`)}`;
      dialog.showModal();
    };
    tools.forEach(t => $('.tool__open', t).addEventListener('click', () => open(t.dataset.tool)));
    $('[data-ficha-close]', dialog).addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  })();

  /* =====================================================================
     SECCIÓN 3 · BITÁCORA
     ===================================================================== */
  (() => {
    const section = $('#bitacora');
    if (!section) return;
    const form = $('.bit__form', section);
    const list = $('[data-bit-entries]', section);
    const status = $('[data-bit-status]', section);
    const attr = $('[data-bit-attr]', section);
    const projectLabel = $('[data-bit-project]', section);
    const toolSelect = $('[data-tool-select]', form);
    const compSelect = $('[data-comp-select]', form);
    const fileInput = $('#bit-file', form);
    const c2paNote = $('[data-c2pa]', form);
    const c2paDefault = c2paNote.textContent;
    const decisiones = { aceptar: 'Aceptar', modificar: 'Modificar', descartar: 'Descartar' };

    Object.entries(D.herramientas).forEach(([id, t]) => toolSelect.append(h('option', { value: id, text: t.nombre })));
    toolSelect.value = 'firefly';
    compSelect.append(h('option', { value: '', text: 'Sin especificar' }));
    D.dimensiones.forEach(d => compSelect.append(h('optgroup', { label: d.nombre }, d.competencias.map(c => h('option', { value: `${d.id}|${c}`, text: c })))));

    const seed = () => ({
      proyecto: D.bitacoraEjemplo.proyecto,
      entradas: D.bitacoraEjemplo.entradas.map(e => ({ id: uid(), ejemplo: true, ...e }))
    });
    const clave = () => KEYS.bit(Cuenta.usuario()?.id);
    const cargar = () => store.get(clave(), null) || (Cuenta.usuario() ? { proyecto: '', entradas: [] } : seed());
    let state = cargar();
    const save = () => {
      try { store.set(clave(), state); return true; }
      catch { status.textContent = 'No hay espacio para guardar más imágenes. Prueba con una imagen más ligera.'; return false; }
    };

    const projectInput = $('#bit-proyecto', form);
    projectInput.value = state.proyecto;
    projectInput.addEventListener('input', () => { state.proyecto = projectInput.value; save(); renderMeta(); });

    const compLabel = value => {
      if (!value) return null;
      const [dimId, comp] = value.split('|');
      return `${dimById[dimId]?.nombre ?? ''} · ${comp}`;
    };
    const nombreTool = id => D.herramientas[id]?.nombre ?? id;
    const ordenadas = () => [...state.entradas].sort((a, b) => a.fecha.localeCompare(b.fecha));

    const fichaTexto = () => {
      const e = state.entradas, n = e.length;
      if (!n) return '';
      const count = k => e.filter(x => x.decision === k).length;
      const porHerramienta = {};
      e.forEach(x => {
        const t = nombreTool(x.herramienta);
        (porHerramienta[t] ||= { fases: new Set(), n: 0 }).n++;
        porHerramienta[t].fases.add(x.fase.toLowerCase());
      });
      const usos = Object.entries(porHerramienta).map(([t, v]) => `${t} (${[...v.fases].join(', ')}; ${v.n} ${v.n === 1 ? 'entrada' : 'entradas'})`).join('; ');
      const justificadas = e.filter(x => (x.justificacion || '').trim().length >= 15).length;
      const u = Cuenta.usuario();
      return `Declaración de uso de IA · ${state.proyecto || 'Proyecto sin nombre'}\n` +
        (u ? `Autor/a: ${u.nombre} (${u.licenciatura})\n` : '') +
        `Herramientas que intervinieron: ${usos}.\n` +
        `De ${n} salidas de IA: ${count('aceptar')} aceptadas sin cambios, ${count('modificar')} modificadas y ${count('descartar')} descartadas; ${justificadas === n ? 'todas' : `${justificadas} de ${n}`} con justificación registrada.\n` +
        `La intención, la selección final y la justificación de cada decisión son de la persona autora. La bitácora completa está disponible para revisión.\n` +
        `Proceso documentado con ${M.nombre} v${M.version}, plataforma del perfil curricular IACH (CyAD, UAM Azcapotzalco).`;
    };

    const renderMeta = () => {
      const e = state.entradas, n = e.length;
      const pct = x => n ? `${Math.round(x / n * 100)}%` : '0%';
      const count = k => e.filter(x => x.decision === k).length;
      $('[data-stat="total"]', section).textContent = n;
      $('[data-stat="aceptadas"]', section).textContent = pct(count('aceptar'));
      $('[data-stat="intervenidas"]', section).textContent = pct(count('modificar') + count('descartar'));
      $('[data-stat="justificadas"]', section).textContent = pct(e.filter(x => (x.justificacion || '').trim().length >= 15).length);
      projectLabel.textContent = state.proyecto || 'Proyecto sin nombre';
      attr.textContent = n ? fichaTexto() : 'Agrega entradas para generar la ficha.';
    };

    const render = () => {
      const ordered = ordenadas();
      if (!ordered.length) {
        list.replaceChildren(h('li', { class: 'bit__empty', text: 'Tu bitácora está vacía. La primera entrada abre la línea de tiempo.' }));
      } else {
        list.replaceChildren(...ordered.map((x, i) => {
          const t = nombreTool(x.herramienta);
          return h('li', { class: 'entry' },
            h('span', { class: 'entry__no', 'aria-hidden': 'true', text: i + 1 }),
            h('p', { class: 'entry__meta m-text-4', text: [fecha(x.fecha), x.fase, t, x.ejemplo ? 'ejemplo' : null].filter(Boolean).join(' · ') }),
            h('p', { class: 'entry__intent m-text-6', text: x.intencion || 'Sin intención previa registrada' }),
            x.prompt ? h('p', { class: 'entry__prompt', text: `“${x.prompt}”` }) : null,
            x.imagen ? h('figure', { class: 'entry__img m-photo' }, h('img', { src: x.imagen, alt: `Salida de ${t} registrada en la entrada ${i + 1}`, width: 640, height: 480 })) : null,
            h('div', { class: 'entry__top' },
              h('span', { class: `dec dec--${x.decision}`, text: decisiones[x.decision] }),
              compLabel(x.competencia) ? h('span', { class: 'm-text-4', text: compLabel(x.competencia) }) : null
            ),
            h('p', { class: 'entry__why' }, h('b', { text: 'Por qué: ' }), x.justificacion),
            h('div', { class: 'entry__foot' },
              x.c2pa ? h('span', { class: 'tag', text: 'C2PA detectado' }) : null,
              h('button', { class: 'm-link entry__del', type: 'button', text: 'Eliminar', 'aria-label': `Eliminar la entrada ${i + 1}`, onclick: () => {
                if (!confirm('¿Eliminar esta entrada de la bitácora?')) return;
                state.entradas = state.entradas.filter(y => y.id !== x.id);
                save(); render();
              } })
            )
          );
        }));
      }
      renderMeta();
      window.motionKit?.remeasure?.();
    };

    document.addEventListener('trazo:sesion', () => {
      state = cargar();
      projectInput.value = state.proyecto;
      status.textContent = '';
      render();
    });

    /* Imagen: se reduce a 640 px y se busca un manifiesto C2PA en los bytes */
    let pendingImage = null;
    fileInput.addEventListener('change', async () => {
      pendingImage = null;
      c2paNote.textContent = c2paDefault;
      const file = fileInput.files[0];
      if (!file) return;
      try {
        const bytes = new Uint8Array(await file.slice(0, 8 * 1024 * 1024).arrayBuffer());
        const sig = [0x63, 0x32, 0x70, 0x61]; // "c2pa"
        let c2pa = false;
        for (let i = 0; i < bytes.length - 4 && !c2pa; i++) if (bytes[i] === sig[0] && bytes[i + 1] === sig[1] && bytes[i + 2] === sig[2] && bytes[i + 3] === sig[3]) c2pa = true;
        const bmp = await createImageBitmap(file);
        const scale = Math.min(1, 640 / Math.max(bmp.width, bmp.height));
        const canvas = h('canvas', { width: Math.round(bmp.width * scale), height: Math.round(bmp.height * scale) });
        canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height);
        pendingImage = { data: canvas.toDataURL('image/jpeg', 0.72), c2pa };
        c2paNote.textContent = c2pa
          ? 'Este archivo trae Content Credentials (C2PA): tiene un registro firmado de cómo se creó.'
          : 'Este archivo no trae Content Credentials (C2PA). Registra a mano la herramienta y la versión.';
      } catch {
        c2paNote.textContent = 'No se pudo leer la imagen.';
      }
    });

    form.addEventListener('submit', e => {
      e.preventDefault();
      const data = new FormData(form);
      const faltan = [];
      if (!data.get('fase')) faltan.push('fase');
      if (!data.get('herramienta')) faltan.push('herramienta');
      if (!data.get('decision')) faltan.push('decisión humana');
      if (!(data.get('justificacion') || '').trim()) faltan.push('justificación');
      if (faltan.length) { status.textContent = `Falta: ${faltan.join(', ')}.`; return; }
      const entrada = {
        id: uid(), fecha: hoy(), uea: data.get('uea'), fase: data.get('fase'), herramienta: data.get('herramienta'),
        intencion: (data.get('intencion') || '').trim(), prompt: (data.get('prompt') || '').trim(),
        decision: data.get('decision'), justificacion: data.get('justificacion').trim(),
        competencia: data.get('competencia') || '', imagen: pendingImage?.data, c2pa: pendingImage?.c2pa || false
      };
      state.entradas.push(entrada);
      if (!save()) { state.entradas.pop(); return; }
      ['intencion', 'prompt', 'justificacion'].forEach(n => { form.elements[n].value = ''; });
      $$('input[name="decision"]', form).forEach(r => { r.checked = false; });
      fileInput.value = '';
      pendingImage = null;
      c2paNote.textContent = c2paDefault;
      render();
      status.textContent = `Entrada agregada a la línea de tiempo (${state.entradas.length} en total).`;
    });

    $('[data-bit-reset]', form).addEventListener('click', () => {
      if (!confirm('Esto reemplaza tus entradas por la bitácora de ejemplo. ¿Continuar?')) return;
      state = seed();
      projectInput.value = state.proyecto;
      save(); render();
      status.textContent = 'Se cargó la bitácora de ejemplo.';
    });

    const aviso = texto => {
      const done = $('[data-bit-copied]', section);
      done.textContent = texto;
      setTimeout(() => { done.textContent = ''; }, 2500);
    };

    $('[data-bit-copy]', section).addEventListener('click', async () => {
      if (!state.entradas.length) return aviso('No hay entradas todavía');
      try { await navigator.clipboard.writeText(fichaTexto()); aviso('Copiada'); }
      catch { aviso('Selecciona el texto y cópialo a mano'); }
    });

    /* Descarga la ficha de atribución y la línea de tiempo completa en un documento imprimible */
    $('[data-bit-download]', section).addEventListener('click', () => {
      if (!state.entradas.length) return aviso('No hay entradas todavía');
      const u = Cuenta.usuario();
      const entradas = ordenadas().map((x, i) => `<article class="e"><span class="n">${i + 1}</span>
<p class="k">${esc([fecha(x.fecha), x.uea, x.fase, nombreTool(x.herramienta)].filter(Boolean).join(' · '))}</p>
<h3>${esc(x.intencion || 'Sin intención previa registrada')}</h3>
${x.prompt ? `<p class="p">“${esc(x.prompt)}”</p>` : ''}
${x.imagen ? `<img src="${x.imagen}" alt="Salida registrada en la entrada ${i + 1}">` : ''}
<p><span class="d">${esc(decisiones[x.decision])}</span>${compLabel(x.competencia) ? ` &nbsp;${esc(compLabel(x.competencia))}` : ''}${x.c2pa ? ' &nbsp;· C2PA detectado' : ''}</p>
<p><b>Por qué:</b> ${esc(x.justificacion)}</p></article>`).join('\n');
      const st = k => $(`[data-stat="${k}"]`, section).textContent;
      const cuerpo = `<p class="k">${esc(M.nombre)} · Bitácora de co-creación</p>
<h1>${esc(state.proyecto || 'Proyecto sin nombre')}</h1>
<p>${u ? `${esc(u.nombre)} · ${esc(u.licenciatura)} · ` : ''}Exportada el ${esc(fecha(hoy()))}</p>
<h2>Ficha de atribución</h2><div class="box">${esc(fichaTexto())}</div>
<h2>Indicadores de proceso</h2><table><tr><td>Entradas</td><td>${st('total')}</td></tr><tr><td>Aceptadas sin cambios</td><td>${st('aceptadas')}</td></tr><tr><td>Modificadas o descartadas</td><td>${st('intervenidas')}</td></tr><tr><td>Con justificación</td><td>${st('justificadas')}</td></tr></table>
<h2>Línea de tiempo</h2>${entradas}`;
      descargarHTML(`bitacora-${slug(state.proyecto || 'proyecto')}.html`, `Bitácora · ${state.proyecto || 'Proyecto'}`, cuerpo);
      aviso('Descargada');
    });

    render();
  })();

  /* =====================================================================
     TOOLKIT · escala AIAS
     ===================================================================== */
  (() => {
    const list = $('[data-aias-list]');
    if (!list) return;
    list.replaceChildren(...D.aias.map(([n, nombre, texto]) => h('li', {}, h('span', { class: 'aias__n', text: n }), h('span', {}, h('b', { text: nombre }), ` · ${texto}`))));
  })();

  /* =====================================================================
     PARTICIPA · el formulario todavía no envía nada
     ===================================================================== */
  (() => {
    const form = $('#participa .contact__form');
    if (!form) return;
    const status = $('[data-sent]', form);
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      form.reset();
      status.hidden = false;
    });
  })();
})();
