// Pila de deshacer del editor. Esqueleto: aún no hay edición, pero el contrato ya está fijo:
// UN GESTO = UN PASO. Un arrastre entero (abrir…cerrar) cuenta como un solo Ctrl+Z.
// Cada orden es {nombre, deshacer(), rehacer()}; el historial no sabe qué hace, solo las guarda en orden.

export class Historial {
  constructor(limite = 200) {
    this.limite = limite;
    this.pasos = [];     // pasos ya hechos (el último es el que se deshace primero)
    this.rehechos = [];  // pasos deshechos que se pueden rehacer
    this.gesto = null;   // gesto abierto: {nombre, ordenes: []}
    this.oyentes = [];
  }

  alCambiar(fn) { this.oyentes.push(fn); }
  _avisar() { this.oyentes.forEach(fn => fn(this)); }

  get puedeDeshacer() { return this.pasos.length > 0; }
  get puedeRehacer() { return this.rehechos.length > 0; }
  get nombreDeshacer() { return this.puedeDeshacer ? this.pasos[this.pasos.length - 1].nombre : null; }
  get nombreRehacer() { return this.puedeRehacer ? this.rehechos[this.rehechos.length - 1].nombre : null; }

  // Gesto de un solo golpe (un clic, un botón): ya hecho, queda como un paso.
  registrar(orden) {
    if (this.gesto) { this.gesto.ordenes.push(orden); return; }
    this._empujar({ nombre: orden.nombre, ordenes: [orden] });
  }

  // Gesto largo (arrastre): abrir al empezar, cerrar al soltar. Todo lo del medio es un solo paso.
  abrirGesto(nombre) {
    if (this.gesto) throw new Error('ya hay un gesto abierto: «' + this.gesto.nombre + '»');
    this.gesto = { nombre, ordenes: [] };
  }

  cerrarGesto() {
    if (!this.gesto) return false;
    const g = this.gesto; this.gesto = null;
    if (!g.ordenes.length) return false; // un gesto sin cambios no deja paso
    this._empujar(g);
    return true;
  }

  cancelarGesto() { // Esc a mitad de un arrastre: se deshace lo hecho y no deja paso
    if (!this.gesto) return;
    const g = this.gesto; this.gesto = null;
    for (let i = g.ordenes.length - 1; i >= 0; i--) g.ordenes[i].deshacer();
    this._avisar();
  }

  _empujar(paso) {
    this.pasos.push(paso);
    this.rehechos = []; // un gesto nuevo borra lo que se podía rehacer
    if (this.pasos.length > this.limite) this.pasos.shift();
    this._avisar();
  }

  deshacer() {
    if (this.gesto) this.cerrarGesto();
    const p = this.pasos.pop();
    if (!p) return null;
    for (let i = p.ordenes.length - 1; i >= 0; i--) p.ordenes[i].deshacer();
    this.rehechos.push(p);
    this._avisar();
    return p.nombre;
  }

  rehacer() {
    const p = this.rehechos.pop();
    if (!p) return null;
    for (const o of p.ordenes) o.rehacer();
    this.pasos.push(p);
    this._avisar();
    return p.nombre;
  }

  vaciar() { this.pasos = []; this.rehechos = []; this.gesto = null; this._avisar(); }
}
