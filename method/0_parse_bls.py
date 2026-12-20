import json,sys
out={}
for f in sys.argv[1:-1]:
  d=json.load(open(f))
  for s in d['Results']['series']:
    pts={}
    for p in s['data']:
        per=p['period']
        if per.startswith('M') and per!='M13': k=f"{p['year']}-{per[1:]}"
        elif per.startswith('Q') and per!='Q05': k=f"{p['year']}-{int(per[1:])*3:02d}"
        else: continue
        try: pts[k]=float(p['value'])
        except: pass
    out[s['seriesID']]=dict(sorted(pts.items()))
json.dump(out,open(sys.argv[-1],'w'))
