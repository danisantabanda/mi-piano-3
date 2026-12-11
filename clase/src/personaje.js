'use strict';
// =====================================================================
//  PERSONAJE: cuadros completos (hojas) con pose, boca y ojos, que parpadean, hablan y miran al niño.
//  Cada personaje (bach, mozart, tic, sarah, david) tiene clase/personajes/<id>/hojas.json con sus cuadros PNG/WEBP
//  (mismo tamaño y mismo encuadre). Sin hojas.json se usa lo de antes (los recortes): nada se rompe. Ver clase/personajes/LEEME.md
// =====================================================================
const Pers = {
  datos: {}, inst: {}, base: 'personajes', ids: ['bach', 'mozart', 'tic', 'sarah', 'david'],
  tiene(id) { return !!Pers.datos[id]; },
  // carga los hojas.json que haya: los que armó el build (window.PERSONAJES) o, en pruebas, ?hojas=/ruta&hojasIds=bach (ruta/<id>/hojas.json)
  async cargar() {
    const lista = [], ext = Q.get('hojas');
    if (ext) { const ids = (Q.get('hojasIds') || 'bach').split(',').filter(Boolean); for (const id of ids) { try { const r = await fetch(ext.replace(/\/$/, '') + '/' + id + '/hojas.json'); if (r.ok) lista.push([id, await r.json(), ext.replace(/\/$/, '') + '/' + id]); } catch (e) { } } }
    else Object.keys(window.PERSONAJES || {}).forEach(id => lista.push([id, window.PERSONAJES[id], Pers.base + '/' + id]));
    await Promise.all(lista.map(([id, meta, dir]) => Pers.preparar(id, meta, dir)));
  },
  async preparar(id, meta, dir) {
    if (!meta || !meta.cuadros || !meta.cuadros.length) return;
    const cuadros = meta.cuadros.map(c => Object.assign({ pose: 'de-pie', boca: 'cerrada', ojos: 'abiertos' }, c, { url: dir + '/' + c.archivo }));
    await Promise.all(cuadros.map(c => new Promise(res => { const i = new Image(); i.onload = () => { c.w = i.naturalWidth; c.h = i.naturalHeight; res(); }; i.onerror = () => { c.malo = true; res(); }; i.src = c.url; })));
    const buenos = cuadros.filter(c => !c.malo); if (!buenos.length) return;
    const ancho = meta.ancho || buenos[0].w, alto = meta.alto || buenos[0].h, pie = meta.pie || [ancho / 2, alto - 4];
    buenos.forEach(c => { c.pie = c.pie || pie; });
    const poses = [...new Set(buenos.map(c => c.pose))];
    Pers.datos[id] = { id, ancho, alto, altoVisible: meta.altoVisible || alto, anchoVisible: meta.anchoVisible || ancho, pie, cara: meta.cara || null, cuadros: buenos, poses, base: poses.includes('de-pie') ? 'de-pie' : poses[0] };
  },
  // fase común (4,8 s) para que el cuerpo de Tic y su péndulo floten a la vez
  fase() { return '-' + ((performance.now() / 1000) % 4.8).toFixed(2) + 's'; },
  crear(id) { return Pers.inst[id] || (Pers.inst[id] = new Personaje(id)); },
  // la voz de Bach (un <audio>): la boca sigue el volumen real
  voz(id, audio, texto, dur) { if (!Pers.tiene(id)) return; const p = Pers.crear(id); if (!p.conectar(audio)) p.texto(texto, dur); },
  texto(id, texto, dur) { if (Pers.tiene(id)) Pers.crear(id).texto(texto, dur); },
  calla(id) { if (Pers.inst[id]) Pers.inst[id].calla(); },
  // patrón de boca por sílabas del texto (para quien aún no tiene voz): [{t seg, boca}], ~5,5 sílabas/s
  patron(texto) {
    const out = []; let t = 0; const pal = String(texto || '').replace(/[«»"]/g, '').split(/(\s+|[,.;:!?¡¿…]+)/).filter(x => x && x.trim() !== '' || /\s/.test(x));
    pal.forEach(w => {
      if (/^[,.;:!?¡¿…]+$/.test(w)) { out.push({ t, boca: 'cerrada' }); t += /[.!?…]/.test(w) ? .32 : .2; return; }
      if (/^\s+$/.test(w)) { out.push({ t, boca: 'cerrada' }); t += .05; return; }
      const sil = w.toLowerCase().match(/[aeiouáéíóúüy]+/g) || ['a'];
      sil.forEach(s => { const ab = /[aáoó]/.test(s) ? 'abierta' : /[eé]/.test(s) ? (Math.random() < .5 ? 'abierta' : 'media') : 'media'; out.push({ t, boca: 'media' }); out.push({ t: t + .05, boca: ab }); out.push({ t: t + .13, boca: 'cerrada' }); t += .18; });
    });
    out.push({ t, boca: 'cerrada' }); return { pasos: out, dur: t };
  },
  // retrato redondo (cartela) a partir del cuadro actual: usa «cara» [cx, cy, lado] del hojas.json
  caraCSS(id, c, px) { const D = Pers.datos[id]; if (!D || !D.cara || !c) return null; const k = px / D.cara[2]; return 'url(' + c.url + ') ' + (-(D.cara[0] - D.cara[2] / 2) * k).toFixed(1) + 'px ' + (-(D.cara[1] - D.cara[2] / 2) * k).toFixed(1) + 'px/' + (c.w * k).toFixed(1) + 'px ' + (c.h * k).toFixed(1) + 'px no-repeat'; },
};

function Personaje(id) {
  const D = this.D = Pers.datos[id]; this.id = id;
  const e = this.el = V.pj[id] = el('div', 'sp pers', V.capaPj); e.style.opacity = 0; if (id === 'tic') { e.classList.add('flota'); e.style.animationDelay = Pers.fase(); } else { e.style.animationDelay = '-' + ({ bach: 0, mozart: 1.1 }[id] != null ? { bach: 0, mozart: 1.1 }[id] : 2.3) + 's'; }
  this.imgs = D.cuadros.map((c, i) => { const im = new Image(); im.src = c.url; im.className = 'fr'; im.draggable = false; im.style.opacity = 0; e.appendChild(im); return im; });
  this.pose_ = D.base; this.boca = 'cerrada'; this.mira = false; this.parp = false; this.act = -1; this.zc = 1; this.k = 1; this.fuente = null; this.libre = false;
  this.proxParp = performance.now() + rnd(3000, 6000); this.finParp = 0; this.ultBoca = 0; this.cambios = { boca: 0, ojos: 0, pose: 0 }; this.hist = [];
  this.refrescar(true);
}
Personaje.prototype = {
  // el cuadro que mejor responde a lo pedido: la pose manda; luego la boca; luego los ojos (parpadeo > mirar > abiertos)
  elegir() {
    const D = this.D, want = this.parp ? 'cerrados' : this.mira ? 'mira-nino' : 'abiertos'; let mejor = 0, pm = -1;
    D.cuadros.forEach((c, i) => {
      let p = 0; if (c.pose === this.pose_) p += 100;
      if (c.boca === this.boca) p += 12; else if (c.boca === 'media' || this.boca === 'media') p += 5;
      if (c.ojos === want) p += this.parp ? 30 : 8; else if (want === 'mira-nino' && c.ojos === 'abiertos') p += 4; else if (want === 'abiertos' && c.ojos === 'mira-nino') p += 3;
      if (p > pm) { pm = p; mejor = i; }
    });
    // varios cuadros igual de buenos (p. ej. dos «boca media»: -o y -e): se alternan para dar variedad al hablar
    const iguales = []; D.cuadros.forEach((c, i) => { let p = 0; if (c.pose === this.pose_) p += 100; if (c.boca === this.boca) p += 12; else if (c.boca === 'media' || this.boca === 'media') p += 5; if (c.ojos === want) p += this.parp ? 30 : 8; else if (want === 'mira-nino' && c.ojos === 'abiertos') p += 4; else if (want === 'abiertos' && c.ojos === 'mira-nino') p += 3; if (p === pm) iguales.push(i); });
    if (iguales.length > 1) mejor = iguales[(this.alt = (this.alt || 0)) % iguales.length], this.alt++;
    return mejor;
  },
  // pinta el cuadro elegido: entre poses distintas, fundido cruzado de 150 ms entre cuadros completos; boca y ojos cambian en seco
  refrescar(forzar) {
    const i = this.elegir(); if (i === this.act && !forzar) return; const D = this.D, nuevo = this.imgs[i], viejo = this.imgs[this.act], cn = D.cuadros[i], cv = D.cuadros[this.act];
    this.imgs.forEach((im, j) => { if (j !== i && j !== this.act) { im.style.transition = 'none'; im.style.opacity = 0; } });
    nuevo.style.zIndex = ++this.zc; this.ajustarPie(i);
    if (viejo && cv && cv.pose !== cn.pose) {
      this.cambios.pose++; nuevo.style.transition = 'none'; nuevo.style.opacity = 0; void nuevo.offsetWidth; nuevo.style.transition = 'opacity 150ms linear'; nuevo.style.opacity = 1;
      setTimeout(() => { if (this.act === i && viejo !== nuevo) { viejo.style.transition = 'none'; viejo.style.opacity = 0; } }, 165);
    } else { if (viejo) { viejo.style.transition = 'none'; viejo.style.opacity = 0; } nuevo.style.transition = 'none'; nuevo.style.opacity = 1; if (cv) { if (cv.boca !== cn.boca) this.cambios.boca++; if (cv.ojos !== cn.ojos) this.cambios.ojos++; } }
    this.act = i; this.hist.push([Math.round(performance.now()), cn.pose, cn.boca, cn.ojos]); if (this.hist.length > 80) this.hist.shift();
    if (this.alCambiar) this.alCambiar(cn);
  },
  ajustarPie(i) { const c = this.D.cuadros[i], D = this.D, dx = (D.pie[0] - c.pie[0]) * this.k, dy = (D.pie[1] - c.pie[1]) * this.k; this.imgs[i].style.transform = dx || dy ? 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)' : ''; },
  pose(p) { if (p === this.pose_) return; this.pose_ = this.D.poses.includes(p) ? p : this.D.base; this.refrescar(); },
  // medidas: la altura del personaje (cabeza a pies, sin margen del cuadro) y su apoyo sobre el «pie» del cuadro
  colocar(o) {
    const D = this.D, k = this.k = o.alto / D.altoVisible, w = D.ancho * k, h = D.alto * k, vis = D.anchoVisible * k;
    const cx = o.lado === 'izq' ? 40 + vis / 2 : o.lado === 'centro' ? 640 : o.x != null ? o.x : 1280 - 36 - vis / 2, pieY = V.H - (o.bottom != null ? o.bottom : 8);
    const s = this.el.style; s.width = w + 'px'; s.height = h + 'px'; s.left = Math.max(0, Math.min(1280 - w, cx - D.pie[0] * k)) + 'px'; s.top = (pieY - D.pie[1] * k) + 'px'; s.zIndex = o.z || 6; s.opacity = o.op == null ? 1 : o.op; s.webkitMaskImage = s.maskImage = '';
    this.imgs.forEach(im => { im.style.width = w + 'px'; im.style.height = h + 'px'; }); if (this.act >= 0) this.ajustarPie(this.act);
    return this.el;
  },
  // la boca sigue el volumen real del <audio> de la voz (AnalyserNode sobre el elemento)
  conectar(audio) {
    try {
      if (!A.listo) return false; const ac = KitSonido.contexto(); if (!ac || !audio) return false;
      const src = ac.createMediaElementSource(audio), an = ac.createAnalyser(); an.fftSize = 512; an.smoothingTimeConstant = .35; src.connect(an); an.connect(ac.destination);
      this.an = an; this.buf = new Uint8Array(an.fftSize); this.fuente = 'audio'; this.audio = audio; this.pasos = null; this.ultBoca = 0; audio.addEventListener('ended', () => { if (this.audio === audio) this.calla(); }); return true;
    } catch (e) { return false; }
  },
  texto(txt, dur) { const p = Pers.patron(txt); this.pasos = p.pasos; this.t0 = T.vt; this.fuente = 'texto'; this.durT = dur || p.dur; },
  calla() { this.fuente = null; this.pasos = null; this.an = null; this.audio = null; this.mira = false; this.setBoca('cerrada', true); },
  setBoca(b, ya) { if (b === this.boca) return; const ahora = performance.now(); if (!ya && ahora - this.ultBoca < 80) return; this.ultBoca = ahora; this.boca = b; (this.bocaT = this.bocaT || []).push([Math.round(ahora), b, !!ya]); if (this.bocaT.length > 300) this.bocaT.shift(); this.refrescar(); },
  // cada cuadro de pantalla: parpadeo cada 3–6 s (ojos cerrados 120 ms), mirada al niño mientras habla, boca por volumen o por sílabas
  tick() {
    const ahora = performance.now(), vis = +this.el.style.opacity > .05;
    if (this.parp && ahora >= this.finParp) { this.parp = false; this.proxParp = ahora + rnd(3000, 6000); this.refrescar(); }
    else if (!this.parp && ahora >= this.proxParp) { if (vis) { this.parp = true; this.finParp = ahora + 120; this.cambios.parp = (this.cambios.parp || 0) + 1; this.refrescar(); } else this.proxParp = ahora + rnd(3000, 6000); }
    const habla = this.fuente || this.libre; if (habla !== this.mira) { this.mira = !!habla; this.refrescar(); }
    if (this.id !== 'tic') { const cl = this.el.classList; cl.toggle('respv', !this.sinResp); cl.toggle('quieta', !!habla); } // respiración: solo el pecho; en pausa mientras habla o aplaude
    if (this.fuente === 'audio' && this.an) {
      this.an.getByteTimeDomainData(this.buf); let s = 0; for (let j = 0; j < this.buf.length; j++) { const x = (this.buf[j] - 128) / 128; s += x * x; } const r = Math.sqrt(s / this.buf.length); this.nivel = r;
      this.setBoca(r < .02 ? 'cerrada' : r < .07 ? 'media' : 'abierta');
    } else if (this.fuente === 'texto' && this.pasos) {
      const t = T.vt - this.t0; let b = 'cerrada'; for (let j = 0; j < this.pasos.length && this.pasos[j].t <= t; j++) b = this.pasos[j].boca; if (t > this.durT + .3) { this.calla(); return; } this.setBoca(b);
    } else if (this.libre && !this.fuente) { const ph = Math.floor(ahora / 140) % 5; this.setBoca(ph === 0 || ph === 3 ? 'media' : ph === 1 || ph === 2 ? 'abierta' : 'cerrada'); }
    else if (!this.fuente && !this.libre && this.boca !== 'cerrada') this.setBoca('cerrada', true);
  },
};
Pers.cuadro = function () { Object.keys(Pers.inst).forEach(k => { try { Pers.inst[k].tick(); } catch (e) { } }); };
