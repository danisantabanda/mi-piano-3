const A=require('./academia-comun.js'),eq=require('assert').deepStrictEqual,di=require('assert');
const caja=()=>{const m=new Map;return{getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>{m.set(k,String(v))},removeItem:k=>m.delete(k),key:i=>[...m.keys()][i],get length(){return m.size}}};
let t=new Date(2027,0,5,10).getTime();const D=864e5,c=caja(),a=A.crear(c,()=>t);
a.alumno({id:'sarah',apodo:'Sarah',cara:'sarah',entrada:{piano:'1.1'}});a.alumno({id:'david',apodo:'David',entrada:{piano:'0.1'}});const p=a.alumno({apodo:'Primo'});
eq(a.alumnos().length,3);di(p.id.length>4);eq(a.alumno({id:'sarah',apodo:'Otra'}).apodo,'Sarah');
const n=(o)=>a.anota({alumno:'david',materia:'numeros',clase:'0.1',hab:'contar-5',modo:'pide',ok:true,...o}),e=()=>a.estado('david','numeros','contar-5');
eq(e(),'sin-ver');n({modo:'explica',ok:null});eq(e(),'vista');n({modo:'explora',ok:null});eq(e(),'vista');n({modo:'guiada'});eq(e(),'guiada');n({apoyo:2});eq(e(),'con-ayuda');
n({quien:'nadie'});eq(e(),'con-ayuda');for(let i=0;i<4;i++)n({});eq(e(),'sola');for(let i=0;i<9;i++)n({});eq(e(),'sola','un solo día no consolida');
t+=D;for(let i=0;i<4;i++)n({apoyo:4});eq(e(),'sola','con ayuda no consolida');t+=D;for(let i=0;i<5;i++)n({ok:i!==2});eq(e(),'consolidada');
t+=D;n({ok:false});eq(e(),'consolidada','un tropiezo no quita');n({ok:false});eq(e(),'por-repasar');
eq(a.estado('sarah','numeros','contar-5'),'sin-ver','no se mezclan alumnos');eq(a.filas('david','ciencias'),[]);
/* ciencias: pocas veces por día, comprobado por un adulto */
for(let i=0;i<2;i++){t+=D;a.anota({alumno:'sarah',materia:'ciencias',clase:'1.1',hab:'predecir',modo:'pide',ok:true,quien:'adulto'})}eq(a.estado('sarah','ciencias','predecir',{intentos:1}),'consolidada');eq(a.estado('sarah','ciencias','predecir'),'con-ayuda');
const G=[{clase:'0.1',pide:[]},{clase:'0.12',pide:['predecir']},{clase:'1.1',pide:['predecir','comparar']}];eq(a.ubica('sarah','ciencias',G,{intentos:1}),{clase:'0.12',falta:['comparar']});eq(a.ubica('david','ciencias',G),{clase:'0.1',falta:['predecir']});
/* lo último del día manda, y lo contado (ok null) no mueve nada */
{const b=A.crear(caja(),()=>t);b.alumno({id:'x',apodo:'X'});const m=(hab,ok,o={})=>b.anota({alumno:'x',materia:'n',clase:'0.1',hab,modo:'pide',ok,...o}),st=(h,c)=>b.estado('x','n',h,c);
for(const k of [false,false,true,true,true,false,true,true])m('ver',k);eq(st('ver'),'sola');for(let i=0;i<9;i++)m('ver',null,{extra:{conto:true}});eq(st('ver'),'sola');
for(const k of [true,true,true,true,false,false])m('cae',k);eq(st('cae'),'con-ayuda');m('dos',false);m('dos',true);m('dos',true);eq(st('dos',{intentos:2}),'sola');eq(st('dos',{intentos:2,por:{dos:{intentos:3}}}),'con-ayuda');for(let i=0;i<4;i++)m('solo-conto',null);eq(st('solo-conto'),'vista')}
a.entra('sarah','ciencias','0.12');eq(a.de('sarah').entrada,{piano:'1.1',ciencias:'0.12'});
eq(Object.keys(a.copia('sarah').evidencia),['ciencias']);a.borra('sarah');eq(a.alumnos().length,2);eq(a.perfil('sarah','ciencias'),{});eq(e(),'por-repasar');
di.throws(()=>a.anota({alumno:'nadie',materia:'x',clase:'1',hab:'y',modo:'pide'}));di.throws(()=>n({modo:'raro'}));
c.setItem('academia-v1','{roto');eq(a.alumnos(),[]);eq(c.getItem('academia-v1:danado'),'{roto');console.log('Corazón común: todo bien');
