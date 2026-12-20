import json,statistics as st,collections
D='/tmp/data/sec/'
sic=json.load(open(D+'sic.json'))
def load(t,y):
    try: return {r['cik']:r['val'] for r in json.load(open(f'{D}{t}_{y}.json'))['data']}
    except Exception: return {}
def sector(s):
    try: s=int(s)
    except: return None
    if 6000<=s<6300: return None  # banks/credit/securities excluded by rule
    if 6300<=s<6420: return 'Insurance'
    if 6420<=s<6800: return None
    if 2830<=s<2840 or 3840<=s<3852: return 'Pharma & med devices'
    if 8000<=s<8100: return 'Healthcare services'
    if 2000<=s<4000: return 'Manufacturing'
    if 5000<=s<5200: return 'Wholesale distribution'
    if 5200<=s<6000: return 'Retail'
    if 7370<=s<7380: return 'Software & IT services'
    if 4000<=s<4900: return 'Transport & telecom'
    if 4900<=s<5000: return 'Utilities'
    if 1000<=s<1500: return 'Mining & energy'
    if 1500<=s<1800: return 'Construction'
    if 7000<=s<9000: return 'Business & other services'
    return None
rows=[]
for y,yi in [('CY2019','CY2019Q4I'),('CY2025','CY2025Q4I')]:
    r1=load('Revenues',y); r2=load('RevenueFromContractWithCustomerExcludingAssessedTax',y)
    sga=load('SellingGeneralAndAdministrativeExpense',y); oi=load('OperatingIncomeLoss',y)
    c1=load('CostOfRevenue',y); c2=load('CostOfGoodsAndServicesSold',y)
    ie={}
    for t in ['InterestExpense','InterestExpenseNonoperating','InterestExpenseDebt']:
        for k,v in load(t,y).items(): ie.setdefault(k,v)
    ni=load('NetIncomeLoss',y)
    ar=load('AccountsReceivableNetCurrent',yi); inv=load('InventoryNet',yi); ap=load('AccountsPayableCurrent',yi); cash=load('CashAndCashEquivalentsAtCarryingValue',yi)
    for c in set(r1)|set(r2):
        rev=max(r1.get(c,0),r2.get(c,0))
        if rev<25e6: continue
        s=sic.get(str(c),{}); sec=sector(s.get('sic'))
        if not sec: continue
        if s.get('st') and not (len(s['st'])==2 and s['st'].isalpha() and s['st'] not in ('A0','A1')): pass
        cogs=c2.get(c) or c1.get(c)
        rows.append(dict(cik=c,y=y[2:],sector=sec,sic=s.get('sic'),st=s.get('st'),rev=rev,sga=sga.get(c),oi=oi.get(c),cogs=cogs,ie=ie.get(c),ni=ni.get(c),ar=ar.get(c),inv=inv.get(c),ap=ap.get(c),cash=cash.get(c)))
json.dump(rows,open(D+'panel.json','w'))
print(len(rows),collections.Counter((r['y'],r['sector']) for r in rows))
