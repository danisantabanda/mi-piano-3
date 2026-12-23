# Pedidos al esquema v2 (campos que el editor necesita y no existen)

El editor lee `clases/u01-l002/` tal cual. Para dibujar usa estos apaños; conviene que el esquema los traiga:

1. **Clips sin `inicio` ni `dur`** (`plantilla`, `texto_guia`, `voz` y `dibujo` de las escenas e01, e05, e08 y parte de e07). Hoy se dibujan como marcas
   (duración 0) puestas a continuación del clip anterior, con opacidad baja. Hace falta `inicio` y `dur` (o `dur_estimada`) para poder editarlos.
2. **Clips `elastica:true` traen `dur:null` y no traen `dur_estimada`** (solo `espera_max_seg`). El editor dibuja `espera_max_seg`, o 6 s si falta.
   Pedido: que `dur_estimada` sea un número (no un booleano) para estos clips, o un campo `dur_dibujo`.
3. **`dur_estimada` es un booleano** en los clips de teclado; para las elásticas haría falta además la cifra estimada.
4. **Duración total de la escena** (`dur` en la escena). Hoy se calcula como el máximo de `inicio + dur` (mínimo 10 s).
5. **Pista `escenario`**: no hay clips de escenario, está en `escena.escenario`. El editor dibuja un clip sintético que cubre toda la escena.
   Para cambios de fondo a mitad de escena haría falta que fueran clips con `pista:"escenario"`.
6. **Pistas `musica_sfx` y `otros`**: sin datos todavía en u01-l002; las filas salen vacías.
