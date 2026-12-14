"""Recopie img/b/sprites.json dans le bloc SPR de index.html."""
import json,os,re
ICI=os.path.dirname(os.path.abspath(__file__));R=os.path.dirname(ICI)
d=json.load(open(os.path.join(R,'img/b/sprites.json')))
spr={k:[v['w'],v['h'],round(v['ax'],1),v['s'],round(v['slope'],3)] for k,v in d.items()}
p=os.path.join(R,'index.html');s=open(p).read()
a=s.index('//SPR-START');a=s.index('\n',a)+1;b=s.index('//SPR-END')
s=s[:a]+'const SPR='+json.dumps(spr,separators=(',',':'),ensure_ascii=False)+';\n'+s[b:]
open(p,'w').write(s);print(len(spr),'sprites')
