'use strict';
// =====================================================================
//  LA HOJA DE LA ESCENA «Hora del lápiz» (1.1.7): la hoja aprobada (charlas/escena-1-1-7/hoja.js), una sola para los dos niños; solo
//  cambian el nombre y la cara de arriba. SVG en milímetros, A4. La usan la escena (clase/src/escena-lapiz.js) y la guía imprimible
//  (guia/?g=sarah-117 · guia/?g=david-117). Va en su propio archivo y se anota sola en Hojas, sin tocar hojas.js.
//  HojaLapiz.svg({ nino: 'Sarah' | 'David', base }) → <svg>…</svg> (base = carpeta de arte/; las caras van en escenas/lapiz/).
//  Las capas con class «uno», «col» y «neg» salen invisibles (opacity 0): la escena las enciende; en papel queda la hoja en blanco.
// =====================================================================
const HojaLapiz = (() => {
  const T='#1b1626',G='#6b6270',O='#c9971a',A='#1d3a8a',C={DO:'#ff5a5a',RE:'#ff9a3c',MI:'#ffd046'};
  const SE='Georgia,serif',SA="Andika,'Trebuchet MS',sans-serif";
  const tx=(x,y,t,s,o={})=>`<text x="${x}" y="${y}" font-family="${o.f||SA}" font-weight="700" font-size="${s}" text-anchor="${o.a||'middle'}" fill="${o.c||T}"${o.i?' font-style="italic"':''}${o.x||''}>${t}</text>`;
  const BLOQ=[[44,78],[128,76],[210,72]];
  const cab=(y,n,t,ins)=>`<circle cx="21" cy="${y+10}" r="5" fill="#fffdf7" stroke="${O}" stroke-width=".9"/>${tx(21,y+12,n,5.8,{c:A,f:SE})}${tx(30,y+10.4,t,8,{a:'start',f:SE,i:1})}${tx(30,y+16.4,ins,4.2,{a:'start',c:G})}`;
  const PUN={izq:[[38,332],[191,82],[337,38],[461,90],[555,217]],der:[[552,332],[396,82],[249,38],[126,90],[30,217]]};
  /* número para repasar: en gris claro */
  const rep=(x,y,t,s)=>`<text x="${x}" y="${y}" font-family="${SA}" font-weight="700" font-size="${s}" text-anchor="middle" fill="#c3bccb">${t}</text>`;
  function mano(op,lado,x,y,h){const ar=lado==='izq'?'der':'izq',k=h/679;let g=`<image href="${op.base}mano-${ar}-linea.png" x="${x}" y="${y}" width="${590*k}" height="${h}"/>`;
    PUN[ar].forEach(([px,py],i)=>{const X=x+px*k,Y=y+py*k;g+=`<circle cx="${X}" cy="${Y}" r="4.9" fill="#fff" stroke="${A}" stroke-width="1"/>${rep(X,Y+2.5,i+1,7)}`;g+=`<text class="uno" x="${X}" y="${Y+2.5}" font-family="${SA}" font-weight="700" font-size="7" text-anchor="middle" fill="${A}" opacity="0">${i+1}</text>`});return g}
  const b1=(op,y)=>cab(y,1,'Mis dos manos','Escribe el número de cada dedo.')+mano(op,'izq',38,y+20,49)+mano(op,'der',129,y+20,49)+tx(59.3,y+75,'izquierda',4.6)+tx(150.3,y+75,'derecha',4.6);
  function b2(op,y){let g=cab(y,2,'DO, RE y MI','Colorea DO de rojo, RE de naranja y MI de amarillo.');const x0=17,w=22,y0=y+21,h=49;
    for(let i=0;i<8;i++){const n=['DO','RE','MI'][i],x=x0+i*w;g+=`<rect x="${x}" y="${y0}" width="${w}" height="${h}" rx="1.6" fill="#fff" stroke="${T}" stroke-width=".6"/>`;if(n)g+=`<rect class="col" x="${x+.3}" y="${y0+.3}" width="${w-.6}" height="${h-.6}" rx="1.4" fill="${C[n]}" opacity="0"/>${tx(x+w/2,y0+h-11,n,9.4)}<circle cx="${x+w/2}" cy="${y0+h-5}" r="2.5" fill="${C[n]}" stroke="${T}" stroke-width=".4"/>`}
    for(const i of [1,2,4,5,6])g+=`<rect x="${x0+i*w-6.4}" y="${y0}" width="12.8" height="28" rx="1.2" fill="${T}"/>`;return g}
  const cabeza=(x,y,s,f,p,c)=>`<ellipse cx="${x}" cy="${y}" rx="${s*.64}" ry="${s*.45}" transform="rotate(-20 ${x} ${y})" fill="${f}" stroke="${p?'#8f8798':T}" stroke-width=".6"${p?' stroke-dasharray="1.1 .9"':''}${c||''}/>`;
  const palo=(x,y,s,l,p)=>`<path d="M${x+s*.58} ${y-s*.14}V${y-l}" stroke="${p?'#8f8798':T}" stroke-width="${p?.8:.85}" stroke-linecap="round"${p?' stroke-dasharray="1.6 1.5"':''}/>`;
  function b3(op,y){let g=cab(y,3,'La negra','Rellena las cuatro negras.')+cabeza(152,y+21,5.6,T)+palo(152,y+21,5.6,17.5)+tx(160,y+21.6,'tan',10,{a:'start',f:SE,i:1});
    const s=5.4,y0=y+27,B=y0+4*s,D=B+s;for(let i=0;i<5;i++)g+=`<path d="M17 ${y0+i*s}H193" stroke="${T}" stroke-width=".4"/>`;
    g+=clave(29,B-s,s*.76);
    [64,100,136,172].forEach((x,i)=>{g+=`<path d="M${x-6.4} ${D}H${x+6.4}" stroke="${T}" stroke-width=".5"/>`+palo(x,D,s*1.12,19,1)+cabeza(x,D,s*1.12,'#e9e6ee',1)+(i?'':cabeza(x,D,s*1.12,T,0,' class="neg" opacity="0"'))+tx(x,D+10,'DO',4.8)});return g}
  const clave=(x,y,s)=>{const p=v=>v.map(q=>(q*s).toFixed(2)).join(' ');return `<g transform="translate(${x} ${y})" fill="none" stroke="${T}" stroke-width="${s*.24}" stroke-linecap="round" stroke-linejoin="round"><path d="M${p([.1,3.2])}L${p([.1,-3.4])}C${p([.1,-5.6,1.9,-5.6,1.7,-3.6])}C${p([1.5,-1.9,-1.9,-1.4,-1.7,.8])}C${p([-1.5,2.3,.9,2.4,1.2,.6])}C${p([1.5,-1.2,-.6,-1.6,-.7,.2])}"/><path d="M${p([.1,3.2])}C${p([.1,4.4,-1.2,4.6,-1.2,3.5])}"/><circle cx="${-1.2*s}" cy="${3.5*s}" r="${.35*s}" fill="${T}" stroke="none"/></g>`};
  const BL=[b1,b2,b3];
  function svg(op){op={base:'arte/',...op};op.caras=op.base.replace('arte/','escenas/lapiz/');let g='<rect width="210" height="297" fill="#fff"/>';
    g+=`<circle cx="24" cy="23" r="10.5" fill="#8a1414"/><circle cx="24" cy="23" r="8.8" fill="none" stroke="#f3d9a0" stroke-width=".5" opacity=".7"/>${tx(24,25.6,'JSB',8,{f:SE,i:1,c:'#f3d9a0'})}${tx(40,23,'La hoja de '+op.nino,13.5,{a:'start',f:SE,i:1})}${tx(40,32,'Clase 1.1 · El cuaderno de Bach',4.8,{a:'start',c:G})}<image href="${op.caras}cara-${op.nino.toLowerCase()}.webp" x="160" y="4.5" width="36" height="36"/><path d="M14 41H196" stroke="${O}" stroke-width=".9"/>`;
    BL.forEach((f,i)=>g+=`<g class="blq" data-i="${i}"><rect x="10" y="${BLOQ[i][0]}" width="190" height="${BLOQ[i][1]}" rx="4" fill="#fff" stroke="${T}" stroke-width=".6"/>${f(op,BLOQ[i][0])}</g>`);
    g+=tx(105,290.5,'Lápiz y tres colores: rojo, naranja y amarillo.',4.2,{c:G});
    return `<svg viewBox="0 0 210 297" xmlns="http://www.w3.org/2000/svg">${g}</svg>`}
  return{svg,BLOQ}})();
// en la guía imprimible: una pestaña por niño (al final, para no cambiar la que se abre sola)
(() => {
  const svg = Hojas.svg, titulo = Hojas.titulo, MIAS = { 'sarah-117': 'Sarah', 'david-117': 'David' };
  Object.entries(MIAS).forEach(([id, nino]) => { Hojas.GUIAS[id] = { nino, leccion: 'Hora del lápiz', tab: 'Lápiz', cara: nino.toLowerCase(), bloques: [] }; Hojas.ORDEN.push(id); });
  Hojas.svg = (id, op) => MIAS[id] ? HojaLapiz.svg({ nino: MIAS[id], base: (op && op.base) || 'arte/' }) : svg(id, op);
  Hojas.titulo = id => MIAS[id] ? 'La hoja de ' + MIAS[id] + ' · Hora del lápiz' : titulo(id);
})();
