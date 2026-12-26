// Prueba de los gestos de ECOSET en la maqueta del editor. Uso: node herramientas/editor/prueba-gestos.js
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1366,height:768}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'../../charlas/editor-maqueta/index.html'));await p.waitForTimeout(500);
const info=async()=>p.evaluate(()=>({n:P[2].clips.length,c:P[2].clips.map(c=>c.t+':'+c.a.toFixed(1)+'-'+c.b.toFixed(1)).join(' | '),g:document.querySelector('.guardado').textContent,PX}));
console.log('ini',await info());
// clic en bloque bach 1 y arrastrar
const cl=p.locator('.clip[data-p="2"][data-c="1"]');const bb=await cl.boundingBox();
await p.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2);await p.mouse.down();await p.mouse.move(bb.x+bb.width/2+42,bb.y+bb.height/2,{steps:5});await p.mouse.up();
console.log('mover',await info());
await p.keyboard.press('Control+z');console.log('undo',await info());
// borde derecho
const bb2=await p.locator('.clip[data-p="2"][data-c="1"]').boundingBox();
await p.mouse.move(bb2.x+bb2.width-2,bb2.y+8);await p.mouse.down();await p.mouse.move(bb2.x+bb2.width-30,bb2.y+8,{steps:4});await p.mouse.up();
console.log('estirar',await info());
await p.evaluate(()=>{t=8;actualizar()});await p.keyboard.press('x');console.log('partir',await info());
await p.keyboard.press('Control+d');console.log('dup',await info());
await p.keyboard.press('Delete');console.log('quitar',await info());
await p.keyboard.press('Control+z');await p.keyboard.press('Control+z');await p.keyboard.press('Control+z');await p.keyboard.press('Control+z');console.log('4undo',await info());
const bb3=await p.locator('.clip[data-p="2"][data-c="1"]').boundingBox();await p.mouse.dblclick(bb3.x+20,bb3.y+8);await p.keyboard.press('Control+a');await p.keyboard.type('De pie · saluda');await p.keyboard.press('Enter');console.log('renombre',await info());
await p.mouse.move(700,600);await p.keyboard.down('Control');await p.mouse.wheel(0,-200);await p.keyboard.up('Control');console.log('zoom',await info());
await p.keyboard.press('Shift+?');await p.waitForTimeout(200);
console.log('errs',errs);await b.close()})();
