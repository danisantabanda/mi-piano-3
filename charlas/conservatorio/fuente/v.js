const fs=require('fs'),V=require('/tmp/ver/node_modules/verovio');
V.module.onRuntimeInitialized=()=>{const t=new V.toolkit();
const r=(f,o,w)=>{t.setOptions(Object.assign({breaks:'encoded',adjustPageHeight:true,header:'none',footer:'none',svgViewBox:true,pageMarginTop:20,pageMarginBottom:10,pageMarginLeft:10,pageMarginRight:40,scale:40,minLastJustification:0},o));t.loadData(fs.readFileSync(f,'utf8'));fs.writeFileSync(w,t.renderToSVG(1));console.log(w,t.getPageCount())};
r('/tmp/ver/min.xml',{pageWidth:2500,spacingSystem:6,mnumInterval:1},'/tmp/ver/min.svg');r('/tmp/ver/dia.xml',{pageWidth:2900,spacingSystem:8},'/tmp/ver/dia.svg')}
