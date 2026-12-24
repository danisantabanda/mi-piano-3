'use strict';
/* Las hojas de lápiz, en SVG (A4, milímetros). Una sola hoja por clase; solo cambian el nombre y la cara. Lápiz y colores, nada de recortar. */
const Hojas=(()=>{
  const T='#1b1626',G='#6b6270',O='#c9971a',A='#1d3a8a',GR='#bcbcbc',C={DO:'#ff5a5a',RE:'#ff9a3c',MI:'#ffd046'},SE='Georgia,serif',SA="Andika,'Trebuchet MS',sans-serif";
  const tx=(x,y,t,s,o={})=>`<text x="${x}" y="${y}" font-family="${o.f||SA}" font-weight="700" font-size="${s}" text-anchor="${o.a||'middle'}" fill="${o.c||T}"${o.i?' font-style="italic"':''}>${t}</text>`;
  const cab=(y,n,t,ins)=>`<circle cx="21" cy="${y+10}" r="5" fill="#fffdf7" stroke="${O}" stroke-width=".9"/>${tx(21,y+12,n,5.8,{c:A,f:SE})}${tx(30,y+10.4,t,8,{a:'start',f:SE,i:1})}${tx(30,y+16.4,ins,4.2,{a:'start',c:G})}`;
  const caja=(y,h,g,i)=>`<g class="blq" data-i="${i}"><rect x="10" y="${y}" width="190" height="${h}" rx="4" fill="#fff" stroke="${T}" stroke-width=".6"/>${g}</g>`;
  const clave=(x,y,s)=>{const p=v=>v.map(q=>(q*s).toFixed(2)).join(' ');return`<g transform="translate(${x} ${y})" fill="none" stroke="${T}" stroke-width="${s*.24}" stroke-linecap="round" stroke-linejoin="round"><path d="M${p([.1,3.2])}L${p([.1,-3.4])}C${p([.1,-5.6,1.9,-5.6,1.7,-3.6])}C${p([1.5,-1.9,-1.9,-1.4,-1.7,.8])}C${p([-1.5,2.3,.9,2.4,1.2,.6])}C${p([1.5,-1.2,-.6,-1.6,-.7,.2])}"/><path d="M${p([.1,3.2])}C${p([.1,4.4,-1.2,4.6,-1.2,3.5])}"/><circle cx="${-1.2*s}" cy="${3.5*s}" r="${.35*s}" fill="${T}" stroke="none"/></g>`};
  const arriba=(n,cl)=>`<rect width="210" height="297" fill="#fff"/><circle cx="24" cy="23" r="10.5" fill="#8a1414"/><circle cx="24" cy="23" r="8.8" fill="none" stroke="#f3d9a0" stroke-width=".5" opacity=".7"/>${tx(24,25.6,'JSB',8,{f:SE,i:1,c:'#f3d9a0'})}${tx(40,23,'La hoja de '+n,13.5,{a:'start',f:SE,i:1})}${tx(40,32,cl,4.8,{a:'start',c:G})}<image href="a/cara-${n.toLowerCase()}.webp" x="160" y="4.5" width="36" height="36"/><path d="M14 41H196" stroke="${O}" stroke-width=".9"/>`;
  const fin=t=>tx(105,290.5,t,4.2,{c:G});
  const cierra=g=>`<svg viewBox="0 0 210 297" xmlns="http://www.w3.org/2000/svg">${g}</svg>`;
  const corazon=(x,y,s,f='#fff')=>`<path class="cor" d="M${x} ${y+s*.9}C${x-s*1.5} ${y-s*.1} ${x-s*.95} ${y-s*1.15} ${x} ${y-s*.35}C${x+s*.95} ${y-s*1.15} ${x+s*1.5} ${y-s*.1} ${x} ${y+s*.9}Z" fill="${f}" stroke="${T}" stroke-width="1.1" stroke-linejoin="round"/>`;
  /* 0.1 · dos bloques muy grandes, para una mano de cuatro años */
  function h01(n){let g=arriba(n,'Clase 0.1 · Llega Tic'),b=cab(44,1,'Un corazón por cada tic','Colorea los ocho corazones.')+`<image href="a/t-cerrada.webp" x="12" y="72" width="44" height="42"/>`;
    for(let i=0;i<8;i++)b+=corazon(75+(i%4)*32,88+(i>>2)*38,13.5);
    g+=caja(44,108,b,0);
    const cam='M52 262C40 226 64 196 84 212S72 262 100 262S118 196 138 206S124 250 158 240';
    let c=cab(156,2,'El camino de Tic','Traza el camino hasta la puerta azul.')+`<path d="${cam}" fill="none" stroke="#e9e3f0" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path class="cam" d="${cam}" fill="none" stroke="#8f8798" stroke-width="1.5" stroke-dasharray=".1 4.6" stroke-linecap="round"/><image href="a/t-cerrada.webp" x="17" y="243" width="36" height="34"/>`;
    c+=`<g transform="translate(163 206)"><path d="M0 68V17A15 15 0 0 1 30 17V68Z" fill="#fff" stroke="${T}" stroke-width="1.1"/><path d="M15 2V68M3.6 66V24H11.8V66ZM18.2 66V24H26.4V66Z" fill="none" stroke="${T}" stroke-width=".7"/><circle cx="12.6" cy="42" r="1.1" fill="${O}"/><circle cx="17.4" cy="42" r="1.1" fill="${O}"/></g>`;
    g+=caja(156,126,c,1);return cierra(g+fin('Un lápiz y tus colores.'))}
  const cabeza=(x,y,s,llena,p)=>`<ellipse cx="${x}" cy="${y}" rx="${s*.64}" ry="${s*.45}" transform="rotate(-20 ${x} ${y})" fill="${llena?T:'#fff'}" stroke="${p?'#8f8798':T}" stroke-width="${llena?.6:1}"${p?' stroke-dasharray="1.4 1.1"':''}/>`;
  const palo=(x,y,s,l,p)=>`<path d="M${x+s*.58} ${y-s*.14}V${y-l}" stroke="${p?'#8f8798':T}" stroke-width=".95" stroke-linecap="round"${p?' stroke-dasharray="1.6 1.5"':''}/>`;
  const penta=(y0,s)=>{let g='';for(let i=0;i<5;i++)g+=`<path d="M17 ${y0+i*s}H193" stroke="${T}" stroke-width=".4"/>`;return g+clave(29,y0+3*s,s*.76)};
  function h12(n){let g=arriba(n,'Clase 1.2 · El sonido largo');
    /* repaso: los tres nombres, sin letras de ayuda en la tecla */
    let a=cab(44,1,'Repaso: DO, RE y MI','Colorea DO de rojo, RE de naranja y MI de amarillo.');['RE','DO','MI','DO','MI','RE'].forEach((q,i)=>{const x=32+i*29.2;a+=`<circle cx="${x}" cy="78" r="11.5" fill="#fff" stroke="${T}" stroke-width=".9"/>${tx(x,81.8,q,9.6)}`});g+=caja(44,54,a,0);
    let b=cab(102,2,'La negra y la blanca','Rellena las negras. Las blancas se quedan huecas.')+cabeza(34,140,9,1)+palo(34,140,9,18)+tx(34.6,152,'tan',5.6,{f:SE,i:1})+cabeza(62,140,9,0)+palo(62,140,9,18)+tx(62.6,152,'taaan',5.6,{f:SE,i:1})+`<path d="M80 124V152" stroke="${GR}" stroke-width=".6"/>`;
    [1,0,1,0,0,1].forEach((k,i)=>{const x=95+i*18;b+=cabeza(x,141,9,0,k)+palo(x,141,9,19)+(k?`<circle cx="${x}" cy="152" r="1.3" fill="${T}"/>`:`<path d="M${x-4} 152H${x+4}" stroke="${T}" stroke-width="1.6" stroke-linecap="round"/>`)});g+=caja(102,58,b,1);
    let c=cab(164,3,'Dibuja las notas','Repasa las grises. Después dibújalas tú, en el renglón de abajo.');const s=5.4;
    for(const [y0,fant] of [[190,1],[236,0]]){c+=penta(y0,s);const B=y0+4*s;[['MI',B,70,1],['RE',B+s/2,112,1],['DO',B+s,154,0]].forEach(([q,y,x,ne])=>{if(q==='DO')c+=`<path d="M${x-6.6} ${y}H${x+6.6}" stroke="${T}" stroke-width=".5"/>`;if(fant)c+=`<g class="fan"><path d="M${x+3.5} ${y-.8}V${y-18}" stroke="${GR}" stroke-width="1.5" stroke-linecap="round"/><ellipse cx="${x}" cy="${y}" rx="3.9" ry="2.7" transform="rotate(-20 ${x} ${y})" fill="${ne?GR:'#fff'}" stroke="${GR}" stroke-width="1.3"/></g>`;
      /* abajo solo queda el puntito donde va la cabeza */else c+=`<circle cx="${x}" cy="${y}" r=".9" fill="${GR}"/>`;c+=`<circle cx="${x-8.5}" cy="${B+13.6}" r="2.3" fill="${C[q]}" stroke="${T}" stroke-width=".4"/>${tx(x-4.5,B+15.4,q,5.2,{a:'start'})}<ellipse cx="${x+9}" cy="${B+14.6}" rx="1.9" ry="1.35" transform="rotate(-20 ${x+9} ${B+14.6})" fill="${ne?T:'#fff'}" stroke="${T}" stroke-width=".55"/><path d="M${x+10.8} ${B+14.2}v-6.4" stroke="${T}" stroke-width=".55" stroke-linecap="round"/>${tx(x+13,B+15.4,ne?'negra':'blanca',4.4,{a:'start',c:G})}`})
      c+=`<path d="M134 ${y0}V${B}M193 ${y0}V${B}" stroke="${T}" stroke-width=".5"/>`}
    g+=caja(164,118,c,2);return cierra(g+fin('Un lápiz y tres colores: rojo, naranja y amarillo.'))}
  return{'0.1':h01,'1.2':h12}})();
