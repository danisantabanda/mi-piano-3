// node build.js → web/ (lo que se publica en app.ecofamiliar.org/pruebas/mi-piano-3/)
// web/ no se guarda en git: lo arma este script (en el PC o en la publicación automática).
// El juego de la ciudad (noviembre) vive en la rama archivo/ciudad-belen.
const fs = require('fs'), path = require('path');
const WEB = path.join(__dirname, 'web');
fs.mkdirSync(WEB, { recursive: true });
// la portada del sitio lleva directo a la clase
fs.writeFileSync(path.join(WEB, 'index.html'), '<!doctype html><meta charset="utf-8"><title>Mi Piano · El cuaderno de Bach</title><meta http-equiv="refresh" content="0; url=clase/"><a href="clase/">Mi Piano · El cuaderno de Bach</a>\n');
// el piano Salamander (≈ 9 MB): la clase lo pide en ../piano-datos.js
fs.copyFileSync(path.join(__dirname, 'clase', 'piano', 'piano-datos.js'), path.join(WEB, 'piano-datos.js'));
require('./clase/build-clase.js');
