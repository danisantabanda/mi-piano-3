// El enlace directo clase/?leccion=sarah-l2 abre esa lección en modo prueba (no toca el progreso), y un enlace raro no rompe nada.
// Uso: node pruebas/enlace-leccion.js
const { chromium } = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright');
const { instalar } = require('./_servir-web.js');
const BASE = process.env.CLASE_URL || 'http://localhost:8765/clase/', espera = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); let mal = 0;
  const caso = async (q, quiero) => { const n = (q.match(/leccion=([a-z]+)-/) || [, 'sarah'])[1];
    const cx = await b.newContext({ viewport: { width: 1280, height: 800 }, hasTouch: true, serviceWorkers: 'block' }); await instalar(cx, BASE); const pg = await cx.newPage(); const errs = [];
    pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await pg.goto(BASE + q); await pg.waitForFunction(() => window.__clase && window.__clase.listo, null, { timeout: 60000 }); // se anota desde dentro de la página la primera parada (una lección abierta o «¿quién viene?»): el niño simulado elige tan rápido que mirando cada 500 ms se podía llegar tarde
    await pg.evaluate(n => { window.__primera = null; const t = setInterval(() => { const e = __clase.estado(); if (e.leccion || e.pantalla === 'quien') { window.__primera = e; clearInterval(t); } }, 5); __clase.vel(15); __clase.nino('bueno', n); }, n);
    let st = null; for (let i = 0; i < 90; i++) { st = await pg.evaluate(() => window.__primera || __clase.estado()); if (st.leccion || st.pantalla === 'quien') break; await espera(500); }
    const hechas = await pg.evaluate(n => JSON.stringify(G.d.ninos[n].hechas || []), n);
    const ok = (quiero ? st.leccion === quiero && st.nino === n && hechas === '[]' : !st.leccion) && errs.length === 0;
    console.log((ok ? 'OK    ' : 'FALLA ') + q + ' → pantalla ' + st.pantalla + ', lección ' + st.leccion + ', niño ' + st.nino + ', hechas ' + hechas + (errs.length ? ', errores: ' + errs.join(' | ') : ''));
    if (!ok) mal++; await cx.close();
  };
  await caso('?leccion=sarah-l2', 'l2'); await caso('?leccion=sarah-l1', 'l1'); await caso('?leccion=sarah-l3', 'l3'); await caso('?leccion=david-l2', 'l2'); await caso('?leccion=sarah-zz9', null);
  await b.close(); process.exit(mal ? 1 : 0);
})();
