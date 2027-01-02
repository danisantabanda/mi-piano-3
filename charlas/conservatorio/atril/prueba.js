const {chromium}=require('playwright');const [W,H,P]=[+process.argv[2]||1366,+process.argv[3]||768,process.argv[4]||'a'];
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const p=await b.newPage({viewport:{width:W,height:H}});
p.on('pageerror',e=>console.log('ERR',e.message));p.on('response',r=>r.status()>=400&&console.log(r.status(),r.url()));
await p.addInitScript(()=>{const e={id:'s',name:'Sim',state:'connected',onmidimessage:null};navigator.requestMIDIAccess=()=>Promise.resolve({inputs:new Map([['s',e]]),onstatechange:null});const m=d=>e.onmidimessage&&e.onmidimessage({data:d,timeStamp:performance.now()});window.T=n=>{m([0x90,n,80]);setTimeout(()=>m([0x80,n,0]),120)}});
await p.goto('http://localhost:8130/conservatorio/#lectura');await p.waitForTimeout(700);
await p.addStyleTag({url:'css/atril.css'});await p.addScriptTag({url:'js/frases.js'});await p.addScriptTag({url:'js/maestros.js'});await p.addScriptTag({url:'js/atril.js'});
const f=n=>p.screenshot({path:`/tmp/at/s/${P}-${n}.jpg`,type:'jpeg',quality:85});
await p.evaluate(async()=>{const G=CONS.generador;window.O=[];window.A=CONS.atril.abrir(document.body,{alOrden:(o,d)=>O.push([o,d])});
 window.hoja=async(pel,n,s,rep)=>{const ej=G.ejercicio(pel,n,s);let X=G.xml(ej);if(rep){const ms=X.match(/<measure[\s\S]*?<\/measure>/g),a=X.indexOf(ms[0]),z=X.lastIndexOf('</measure>')+10;let k=0,o='';for(let r=0;r<rep;r++)for(const q of ms){k++;o+=(r?q.replace(/<attributes>[\s\S]*?<\/attributes>/,'').replace(/<print[^>]*\/>/,'<print new-system="yes"/>'):q).replace(/number="\d+"/,'number="'+k+'"')}X=X.slice(0,a)+o+X.slice(z)}const m=await CONS.partitura.abrir(X,Math.min(1500,innerWidth-72),n>4?80:75,n>4&&!rep);return{m,pintar:h=>CONS.partitura.pintar(h,m)}}});
await p.evaluate(()=>{window.ap=A.aprender()});await p.waitForTimeout(500);await f('0');
console.log(await p.evaluate(async()=>{T(36);await new Promise(r=>setTimeout(r,300));T(40);await new Promise(r=>setTimeout(r,100));T(96);return ap}));
await p.evaluate(async()=>{window.x=await hoja(6,4,7);window.r=A.mirar({pintar:x.pintar,bpm:60,compas:[4,4],segundos:6,rotulo:'Terceras en la izquierda',notas:[48,79]})});
await p.waitForTimeout(2600);await f('1');
await p.evaluate(()=>{T(36)});await p.waitForTimeout(500);await f('2');
await p.evaluate(()=>{T(62);T(65)});await p.waitForTimeout(200);await p.evaluate(()=>T(60));
await p.waitForTimeout(300);await p.evaluate(()=>{T(60);T(96)});
console.log(await p.evaluate(()=>r),JSON.stringify(await p.evaluate(()=>O)),await p.evaluate(()=>[A.bpm,A.segundos]));
await p.evaluate(()=>A.contar(3,4));await p.waitForTimeout(350);await f('3');
await p.evaluate(()=>{A.compas(0);A.compas(1);A.pulso(1,4)});await p.waitForTimeout(500);await f('4');
await p.evaluate(()=>{window.c=A.comentar({frases:['p-sigue','n-c3','s-parecida'],pesos:{2:.8}})});await p.waitForTimeout(1500);await f('5');console.log('comentario ms',await p.evaluate(()=>c));
await p.evaluate(()=>{window.c=A.comentar({frases:['p-sigue',{texto:'Vamos con otra.'}]})});await p.waitForTimeout(900);console.log('callada',await p.evaluate(()=>document.querySelector('.at-cara').className),await p.evaluate(()=>c));
await p.evaluate(()=>{window.c=A.comentar({frases:['bk-ya','bk-nueva']})});await p.waitForTimeout(1500);await f('b');console.log('bartok ms',await p.evaluate(()=>c));const N=await p.evaluate(async()=>{window.x=await hoja(8,8,9,4);A.mirar({pintar:x.pintar,bpm:60,compas:[4,4],segundos:9,rotulo:'Esta es más larga'});await new Promise(r=>setTimeout(r,900));return[x.m.compases.length,document.querySelectorAll('.at-media').length,document.querySelector('.at-hoja').className]});console.log(N);await f('6');
if(N[1]){const i=await p.evaluate(()=>{const m=document.querySelectorAll('.at-media')[1];return +m.querySelector('g.measure').dataset.i});await p.evaluate(()=>T(96));await p.waitForTimeout(200);await p.evaluate(async i=>{A.pulso(0,4);for(let k=0;k<=i+1;k++)A.compas(k);},i);await p.waitForTimeout(900);await f('7');
await p.evaluate(()=>{A.comentar({frases:['x-buena'],pesos:{1:.5,14:1}})});await p.waitForTimeout(900);await f('8')}
await p.evaluate(()=>{A.cerrar({hojas:14,minutos:11,frase:'La izquierda leyó más firme que ayer. Mañana, terceras.'})});await p.waitForTimeout(1300);await f('9');
await p.evaluate(()=>A.salir());console.log('queda',await p.evaluate(()=>document.querySelectorAll('.atril').length));
await b.close()})()
