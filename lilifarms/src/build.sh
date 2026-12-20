#!/bin/sh
# assemble lilifarms/index.html à partir des morceaux, avec la liste des images de véhicules
OUT=$(cd "$(dirname "$0")/.." && pwd)
SPR=$(python3 -c "import json,os;f='$OUT/img/b/sprites.json';d=json.load(open(f)) if os.path.exists(f) else {};print(json.dumps({k:[v['w'],v['h'],v['ax'],v['s'],v['slope']] for k,v in d.items()},separators=(',',':')))")
VEH=$(python3 -c "import json;print(json.dumps(json.load(open('$OUT/img/v/vehicules.json')),separators=(',',':')))")
cd "$(dirname "$0")" && cat p1.html p2.js p3.js p4.js p5.js | python3 -c "import sys;print(sys.stdin.read().replace('__VEH__',sys.argv[1]).replace('__SPR__',sys.argv[2]),end='')" "$VEH" "$SPR" > $OUT/index.html
node -e "const h=require('fs').readFileSync('$OUT/index.html','utf8');new Function(h.split('<script>')[1].split('</script>')[0]);console.log('ok')"
