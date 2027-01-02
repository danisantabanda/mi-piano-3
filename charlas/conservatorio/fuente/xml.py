import json,sys
R='/home/user/mi-piano-3/partituras/transcripciones/'
N=[('C',0),('C',1),('D',0),('D',1),('E',0),('F',0),('F',1),('G',0),('G',1),('A',0),('A',1),('B',0)]
TY={.5:('eighth',0),1:('quarter',0),2:('half',0),3:('half',1),4:('whole',0),1.5:('quarter',1)}
def staff(ns,bar,c,st,dig):
  a,b=c*bar,(c+1)*bar;out='';t=a;g=sorted({n[1] for n in ns if a<=n[1]<b})
  for k,o in enumerate(g):
    ch=[n for n in ns if n[1]==o];du=ch[0][2];ty,dot=TY[du];bm=''
    if du==.5:
      on={n[1] for n in ns if n[2]==.5 and a<=n[1]<b}
      p,q=(o-.5 in on and (st==2 or int(o)==int(o-.5) or True)),(o+.5 in on)
      bm='continue' if p and q else 'end' if p else 'begin' if q else ''
    for j,n in enumerate(ch):
      s,al=N[n[0]%12]
      out+='<note>'+('<chord/>' if j else '')+f'<pitch><step>{s}</step>'+(f'<alter>{al}</alter>' if al else '')+f'<octave>{n[0]//12-1}</octave></pitch><duration>{int(du*2)}</duration><voice>{st}</voice><type>{ty}</type>'+('<dot/>' if dot else '')+f'<staff>{st}</staff>'+(f'<beam number="1">{bm}</beam>' if bm and not j else '')
      f=dig.get((st,o)) if not j else None
      if f: out+=f'<notations><technical><fingering>{f}</fingering></technical></notations>'
      out+='</note>'
    t=o+du
  return out
def xml(D,I,bar,beats,fifths,bars,sal=(),dig={}):
  o='<?xml version="1.0"?><score-partwise version="3.1"><part-list><score-part id="P1"><part-name></part-name></score-part></part-list><part id="P1">'
  for c in range(bars):
    o+=f'<measure number="{c+1}">'+('<print new-system="yes"/>' if c in sal else '')
    if c==0:o+=f'<attributes><divisions>2</divisions><key><fifths>{fifths}</fifths></key><time><beats>{beats}</beats><beat-type>4</beat-type></time><staves>2</staves><clef number="1"><sign>G</sign><line>2</line></clef><clef number="2"><sign>F</sign><line>4</line></clef></attributes>'
    o+=staff(D,bar,c,1,dig)+f'<backup><duration>{int(bar*2)}</duration></backup>'+staff(I,bar,c,2,dig)
    if c==bars-1:o+='<barline location="right"><bar-style>light-heavy</bar-style></barline>'
    o+='</measure>'
  return o+'</part></score-partwise>'
d=json.load(open(R+'petzold-minueto-anh114-c1-16.json'))
dig={(1,0):5,(1,1):1,(1,6):3,(1,24):5,(1,25):1,(1,30):3,(1,33):5,(1,36):4,(2,24):2,(2,27):4,(2,33):2,(2,36):4}
open('/tmp/ver/min.xml','w').write(xml(d['melodia'],d['izquierda'],3,3,1,16,(4,8,12),dig))
d=json.load(open(R+'diabelli-op149-n1.json'))
m=[[a+12,b,c] for a,b,c in d['mel'] if b<64]
open('/tmp/ver/dia.xml','w').write(xml(m,[[a-24,b,c] for a,b,c in m],4,4,0,16,(4,8,12)))
