import json,time,urllib.request,os,threading
from concurrent.futures import ThreadPoolExecutor
ciks=json.load(open('/tmp/data/sec/ciks.json'))
outp='/tmp/data/sec/sic.json'
out=json.load(open(outp)) if os.path.exists(outp) else {}
todo=[c for c in ciks if str(c) not in out]
lock=threading.Lock(); last=[0.0]
def fetch(c):
    with lock:
        w=last[0]+0.125-time.time()
        if w>0: time.sleep(w)
        last[0]=time.time()
    req=urllib.request.Request(f"https://data.sec.gov/submissions/CIK{c:010d}.json",headers={'User-Agent':'public-data-research-client'})
    for a in range(3):
        try:
            d=json.load(urllib.request.urlopen(req,timeout=30))
            return c,{'sic':d.get('sic'),'sicd':d.get('sicDescription'),'cat':d.get('category'),'st':(d.get('addresses') or {}).get('business',{}).get('stateOrCountry')}
        except Exception: time.sleep(3)
    return c,None
with ThreadPoolExecutor(6) as ex:
    for i,(c,r) in enumerate(ex.map(fetch,todo)):
        if r: out[str(c)]=r
        if i%300==0: json.dump(out,open(outp,'w')); print(i,len(out),flush=True)
json.dump(out,open(outp,'w')); print('done',len(out),flush=True)
