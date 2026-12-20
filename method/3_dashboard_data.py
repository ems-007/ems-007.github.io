import json,statistics as st,collections
b=json.load(open('/tmp/data/bls/all.json'))
keep={"PCU484122484122":"LTL trucking rates","PCU484121484121":"Truckload rates (long-distance)","PCU484110484110":"Local trucking rates","PCU493110493110":"Warehousing & storage rates","WPSFD4":"Producer prices, all final demand","CUSR0000SA0":"Consumer prices (CPI)",
"PCU621111621111":"Physician office prices","PCU622---622---":"Hospital prices","PCU623110623110":"Nursing home prices","PCU621610621610":"Home health prices","CES6562000003":"Healthcare hourly wages",
"CES5552400001":"Insurance carrier & agency jobs","PCU524126524126":"P&C insurance prices (all lines)","CES5552400003":"Insurance hourly wages",
"CES6056132001":"Temp help jobs","CES0500000001":"All private-sector jobs",
"PCU5241265241264":"Liability insurance prices (non-auto)","PCU5241265241263":"Commercial auto insurance prices",
"CES6054120001":"Accounting & bookkeeping services jobs","CES6054120003":"Accounting services hourly wages","CES0500000003":"All private hourly wages",
"WPSID61":"Processed input prices (intermediate demand)","PCUOMFG--OMFG--":"Manufacturers' selling prices",
"CES6562160001":"Home health care jobs","CES6562110001":"Physician office jobs","CES6562200001":"Hospital jobs","CES6562000001":"All healthcare jobs","CES3000000001":"Manufacturing jobs"}
series={k:{"name":n,"pts":[[d,v] for d,v in b[k].items()]} for k,n in keep.items()}
rows=json.load(open('/tmp/data/sec/panel.json'))
by=collections.defaultdict(dict)
for r in rows: by[r['cik']][r['y']]=r
def band(v): return 'mid' if 50e6<=v<500e6 else 'upper' if 5e8<=v<2e9 else 'large' if v>=2e9 else None
def m(r,k):
    rev=r['rev'];c=r['cogs']
    f={'DSO':lambda:r['ar']/rev*365 if r['ar'] is not None and r['sector']!='Insurance' else None,
       'DIO':lambda:r['inv']/c*365 if r['inv'] is not None and c and c>0 else None,
       'DPO':lambda:r['ap']/c*365 if r['ap'] is not None and c and c>0 else None,
       'SGA':lambda:r['sga']/rev*100 if r['sga'] is not None else None,
       'OPM':lambda:r['oi']/rev*100 if r['oi'] is not None else None,
       'GAP':lambda:(r['ar']/rev*365-r['ap']/c*365) if r['ar'] is not None and r['ap'] is not None and c and c>0 and r['sector']!='Insurance' else None,
       'GM':lambda:(rev-c)/rev*100 if c and r['sector']!='Insurance' else None}
    return f[k]()
out=collections.defaultdict(list)
for cik,d in by.items():
    if '2019' not in d or '2025' not in d: continue
    a,bb=d['2019'],d['2025']; bd=band(a['rev'])
    if not bd: continue
    for sec in (a['sector'],'All sectors'):
        for k in ['DSO','DIO','DPO','GAP','SGA','OPM','GM']:
            x,y=m(a,k),m(bb,k)
            if x is not None and y is not None and abs(x)<2000 and abs(y)<2000: out[(sec,bd,k)].append((x,y))
cells=[]
for (sec,bd,k),v in out.items():
    if len(v)>=8: cells.append({"sector":sec,"band":bd,"metric":k,"v2019":round(st.median(p[0] for p in v),1),"v2025":round(st.median(p[1] for p in v),1),"n":len(v)})
data={"series":series,"edgar":cells,"asof":"BLS data through Nov 2026; SEC filings for calendar years 2019 and 2025"}
open('/tmp/site/data.js','w').write('window.DATA='+json.dumps(data,separators=(',',':'))+';')
print(len(cells), round(len(open('/tmp/site/data.js').read())/1024),'KB')
for c in cells:
    if c['sector']=='All sectors' or c['sector']=='Manufacturing': print(c)
