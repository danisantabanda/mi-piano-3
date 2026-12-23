// Pruebas de unidad de la pila de deshacer. Correr: node editor/historial.test.js
import assert from 'node:assert/strict';
import { Historial } from './historial.js';

let n = 0;
function prueba(nombre, fn) { fn(); n++; console.log('ok  ' + nombre); }
function cosa() { // un valor con órdenes que lo cambian
  const s = { v: 0 };
  s.poner = (h, nuevo, nombre = 'poner ' + nuevo) => {
    const antes = s.v; s.v = nuevo;
    h.registrar({ nombre, deshacer: () => { s.v = antes; }, rehacer: () => { s.v = nuevo; } });
  };
  return s;
}

prueba('vacío: no hay nada que deshacer ni rehacer', () => {
  const h = new Historial();
  assert.equal(h.puedeDeshacer, false); assert.equal(h.puedeRehacer, false);
  assert.equal(h.deshacer(), null); assert.equal(h.rehacer(), null);
});
prueba('un registro = un paso; deshacer y rehacer', () => {
  const h = new Historial(), s = cosa();
  s.poner(h, 5); s.poner(h, 9);
  assert.equal(h.nombreDeshacer, 'poner 9');
  h.deshacer(); assert.equal(s.v, 5);
  h.deshacer(); assert.equal(s.v, 0);
  h.rehacer(); assert.equal(s.v, 5);
  h.rehacer(); assert.equal(s.v, 9);
  assert.equal(h.puedeRehacer, false);
});
prueba('un arrastre entero es un solo Ctrl+Z', () => {
  const h = new Historial(), s = cosa();
  h.abrirGesto('Mover');
  for (let i = 1; i <= 30; i++) s.poner(h, i);
  assert.equal(h.puedeDeshacer, false, 'abierto aún no cuenta');
  assert.equal(h.cerrarGesto(), true);
  assert.equal(h.pasos.length, 1);
  h.deshacer(); assert.equal(s.v, 0);
  h.rehacer(); assert.equal(s.v, 30);
});
prueba('un gesto sin cambios no deja paso', () => {
  const h = new Historial();
  h.abrirGesto('Nada'); assert.equal(h.cerrarGesto(), false); assert.equal(h.puedeDeshacer, false);
});
prueba('un gesto nuevo borra lo que se podía rehacer', () => {
  const h = new Historial(), s = cosa();
  s.poner(h, 1); s.poner(h, 2); h.deshacer(); assert.equal(h.puedeRehacer, true);
  s.poner(h, 7); assert.equal(h.puedeRehacer, false);
});
prueba('cancelar un gesto a medias lo deshace y no deja paso', () => {
  const h = new Historial(), s = cosa();
  h.abrirGesto('Mover'); s.poner(h, 3); s.poner(h, 4);
  h.cancelarGesto();
  assert.equal(s.v, 0); assert.equal(h.puedeDeshacer, false);
});
prueba('no se abre un gesto dentro de otro', () => {
  const h = new Historial(); h.abrirGesto('A');
  assert.throws(() => h.abrirGesto('B'));
});
prueba('deshacer con un gesto abierto lo cierra primero', () => {
  const h = new Historial(), s = cosa();
  h.abrirGesto('Mover'); s.poner(h, 8); h.deshacer(); assert.equal(s.v, 0);
});
prueba('el límite descarta lo más viejo', () => {
  const h = new Historial(3), s = cosa();
  for (let i = 1; i <= 5; i++) s.poner(h, i);
  assert.equal(h.pasos.length, 3);
  h.deshacer(); h.deshacer(); h.deshacer(); assert.equal(s.v, 2);
});
prueba('avisa a los oyentes en cada cambio', () => {
  const h = new Historial(), s = cosa(); let k = 0; h.alCambiar(() => k++);
  s.poner(h, 1); h.deshacer(); h.rehacer(); assert.equal(k, 3);
});
console.log(n + ' pruebas pasaron');
