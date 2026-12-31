const a = require('assert'), { silabas, analiza } = require('./revisar-texto.js');
const S = { mariposa:'ma-ri-po-sa', luna:'lu-na', perro:'pe-rro', guitarra:'gui-ta-rra', queso:'que-so', árbol:'ár-bol', planta:'plan-ta', abrazo:'a-bra-zo', tierra:'tie-rra', agua:'a-gua', día:'dí-a', leer:'le-er', país:'pa-ís', instante:'ins-tan-te', campo:'cam-po', rey:'rei', pingüino:'pin-güi-no', noche:'no-che', cuaderno:'cua-der-no', muu:'mu-u' };
for (const [p, s] of Object.entries(S)) a.equal(silabas(p).join('-'), s, p);
const P = { rana:'s-rr', pera:'s-r', enredo:'s-rr', cena:'s-z', cama:'s-c', gente:'s-j', gato:'s-g', campo:'s-final', puerta:'s-dip', tren:'s-tr', flor:'s-tl', taxi:'l-raras' };
for (const [p, k] of Object.entries(P)) a(analiza(p).pide.includes(k), p + ' ' + analiza(p).pide);
a(!analiza('gato').pide.includes('s-dip')); a(!analiza('guitarra').pide.includes('s-dip')); a(!analiza('rana').pide.includes('s-r'));
console.log('bien');
