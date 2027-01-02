const {chromium}=require('playwright');const fs=require('fs');
const src=fs.readFileSync('./lectura-sesion.js','utf8');const STUB=eval('('+src.match(/const STUB = (\(\) => \{[\s\S]*?\n\});/)[1]+')');
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const p=await b.newPage({viewport:{width:1366,height:768}});const er=[];p.on('pageerror',e=>er.push(e.message));await p.addInitScript(STUB);
const f=n=>p.screenshot({path:`/tmp/rev/u-${n}.jpg`,type:'jpeg',quality:85}),fase=x=>p.waitForFunction(x=>document.querySelector('.atril')?.dataset.fase===x,x,{timeout:25000});
await p.goto('http://localhost:8134/conservatorio/');await p.waitForFunction(()=>window.CONS&&CONS.listo);
await p.evaluate(()=>CONS.bd.ponerAjuste('lectura',{segundos:5,tempo:92,voz:false,extremos:{grave:21,aguda:108},manos:'',dedos:'comienzo'}));
await p.reload();await p.waitForFunction(()=>window.CONS&&CONS.listo);await p.waitForTimeout(500);await f('noche');
await p.click('#sentarme');await p.waitForTimeout(300);await p.click('#crono-saltar');await fase('mirar');console.log('Leer abre y se sienta sola',await p.evaluate(()=>location.hash));
for(let k=0;k<2;k++){await p.evaluate(()=>__pulsa(108));await p.waitForFunction(()=>CONS._tarea);await p.evaluate(()=>__aTempo(CONS._tarea.esperadas(),-1));await fase('comentar');await p.evaluate(()=>__pulsa(108));await fase('mirar')}
await p.evaluate(()=>__pulsa(21));await p.waitForSelector('.at-pausa');await p.evaluate(()=>__pulsa(71));await p.waitForSelector('.at-cierre');await p.waitForTimeout(500);await f('cierre');await p.evaluate(()=>__pulsa(71));await p.waitForTimeout(900);await f('tecnica');
console.log('después',await p.evaluate(()=>[location.hash,document.querySelector('#crono-bloque').textContent,document.querySelectorAll('.atril').length]));
await p.goto('http://localhost:8134/conservatorio/#registro');await p.waitForTimeout(700);const s=p.locator('#historial summary, #historial .sentada').first();if(await s.count())await s.click();await p.waitForTimeout(400);await f('registro');
await p.goto('http://localhost:8134/conservatorio/#lectura');await p.waitForTimeout(700);await f('lectura');console.log(er);await b.close()})().catch(e=>{console.error(e.message);process.exit(1)})
