'use strict';
/* Registro de Mi Guitarra. Llave propia: no toca el registro del piano. Una fila por ejercicio.
   Lo que comparten los dos instrumentos usa el mismo id del mapa del piano (e-altura, r-pulso…); lo propio empieza por g-.
   «sello» dice cómo se supo. Solo mic y ataque son del oído de la app; sin_comprobar nunca cuenta como logro ni como error. */
const RegistroG=(()=>{
const LL='mi-guitarra-registro-v1';let D=null;
const lee=()=>{if(D)return D;try{D=JSON.parse(localStorage.getItem(LL))}catch(e){}if(!D||D.v!==1)D={v:1,instrumento:'guitarra',filas:[]};return D};
const guarda=()=>{try{localStorage.setItem(LL,JSON.stringify(D))}catch(e){console.warn('No se pudo guardar',e)}};
function abrir(o){lee();const d=new Date,f={id:Math.random().toString(36).slice(2,9)+'-'+Date.now(),instrumento:'guitarra',fecha:`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,t:Date.now(),ayuda:0,pedidos:0,ok:0,sellos:{},eventos:[],fin:'cortado',...o};let c=false;
  return{fila:f,pide(){f.pedidos++},
    /* res: ok · mal · no_se_pudo_oir · omitida */
    anota(pedida,sonada,res,sello,desfase=null){f.eventos.push([pedida,sonada,Date.now()-f.t,res,sello,desfase]);if(res==='ok')f.ok++;if(res==='ok'||res==='no_se_pudo_oir')f.sellos[sello]=(f.sellos[sello]||0)+1},
    ayuda(k){f.ayuda=Math.max(f.ayuda,k)},
    cerrar(fin='completo'){if(c)return f;c=true;f.fin=fin;if(f.nino&&f.nino!=='prueba'&&(f.eventos.length||f.pedidos)){D.filas.push(f);D.filas=D.filas.slice(-3000);guarda()}return f}}}
return{abrir,get datos(){return lee()},copia:()=>JSON.stringify(lee()),LL}})();
