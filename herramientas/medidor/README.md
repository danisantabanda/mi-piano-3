# Medidor de clases

Un niño simulado juega una clase entera de «Mi Piano» y se cuenta lo que toca. No toca `charlas/`.

```bash
python3 charlas/mi-piano/armar.py /tmp/mp          # rama que tenga charlas/mi-piano (hoy claude/project-thread-sjn5gw)
node herramientas/medidor/medir.js /tmp/mp --clases 0.1,1.1,1.2 --ninos acierta,equivoca,tarda --salida /tmp/medidor
```
Tarda menos de 2 minutos para las tres clases. Sale `medidas.md` (tabla) y `medidas.json` (cada toque y cada fila del registro).

**Los tres niños:** `acierta` toca lo pedido; `equivoca` falla antes 3 de cada 10; `tarda` piensa 2,5 s (a veces 10) y, con Tic sonando, llega hasta medio segundo tarde.

**Qué cuenta y qué no**
- *Pedidas*: pedidos distintos del registro (un reintento no suma). *Tocadas*: todas las teclas, sin la de «ya terminé».
- *Minutos tocando*: la misma cuenta de «manos en las teclas» de la app (cada hueco vale hasta 7 s).
- *Nuevas / refuerzo*: según si la habilidad (`hab`) ya salió en una clase anterior de la misma corrida. No sustituye la matriz de Pedagogía.
- *Aciertos* son los del niño simulado: sirven para probar la clase, no dicen nada de Sarah ni de David.
- En una clase nueva: agregar el id a `--clases`. Si una actividad no la sabe tocar, sale como aviso o la clase se marca atascada con lo que se veía.

Si cambia cómo se arma la app y el medidor no encuentra dónde enchufarse, se detiene y lo dice.
