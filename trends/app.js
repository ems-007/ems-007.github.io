{
const D = window.DATA;
const S = D.series;
const BANDS = [["mid","$50M–$500M"],["upper","$500M–$2B"],["large","$2B+"]];
const METRICS = {GAP:["Days to collect minus days to pay","days"],DPO:["Days to pay suppliers (DPO)","days"],DSO:["Days to collect from customers (DSO)","days"],DIO:["Days of inventory on hand (DIO)","days"],OPM:["Operating margin","%"],GM:["Gross margin","%"],SGA:["Overhead (SG&A) as % of revenue","%"]};
const SECTORS = ["All sectors","Manufacturing","Wholesale distribution","Healthcare services","Insurance","Pharma & med devices","Retail","Software & IT services","Business & other services","Transport & telecom","Utilities","Mining & energy","Construction"];

const F = [
 {id:"payables",wk:1,theme:"Working capital",kind:"edgar",metric:"DPO",sector:"All sectors",
  title:"Large companies now take longer to pay suppliers. Mid-sized ones pay faster.",
  body:"Same companies, 2019 vs 2025. Firms with $2B+ in revenue stretched their payables. Firms with $50M–$500M in revenue went the other way, so they now pay their bills faster than the giants they often sell to."},
 {id:"freight",wk:2,theme:"Distribution",kind:"line",keys:["PCU484122484122","PCU484121484121","PCU493110493110","WPSFD4"],start:"2019-12",
  title:"Less-than-truckload freight prices are up 77% since 2019, and 22% in the last year alone.",
  body:"The freight slump of 2023–24 is over. Truckload and LTL rates have climbed all through 2026, far faster than prices across the economy."},
 {id:"physician",wk:3,theme:"Healthcare",kind:"line",keys:["CES6562000003","PCU621111621111","CUSR0000SA0","PCU622---622---"],start:"2019-12",
  title:"Healthcare wages are up 32% since 2019. What physician offices get paid is up 11%.",
  body:"Producer prices measure what providers actually receive per service. For physician practices they have badly trailed both inflation and the wages practices pay."},
 {id:"insurers",wk:4,theme:"Insurance",kind:"line",keys:["PCU524126524126","CES5552400003","CES5552400001"],start:"2019-12",
  title:"Insurance carriers employ fewer people than in early 2025, while premium prices keep rising.",
  body:"Insurance carrier and agency jobs peaked in February 2025 and are down about 3.5% since. Property and casualty pricing is up 6% over the past two years."},
 {id:"inventory",wk:5,theme:"Manufacturing",kind:"edgar",metric:"DIO",sector:"Manufacturing",
  title:"Large manufacturers hold 14 more days of inventory than in 2019. It never unwound.",
  body:"The just-in-case stockpiles built during the supply-chain crunch are still on balance sheets. That is cash sitting on shelves."},
 {id:"temp",wk:6,theme:"Workforce",kind:"line",keys:["CES0500000001","CES6056132001"],start:"2019-12",
  title:"Private-sector jobs are up 5% since 2019. Temp staffing jobs are down 15%.",
  body:"Temp help peaked in March 2022 and has fallen about 21% since, even as total employment grew. Companies have stopped flexing labor the old way."},
 {id:"liability",wk:7,theme:"Cost lines",kind:"line",keys:["PCU5241265241264","CUSR0000SA0","PCU5241265241263"],start:"2019-12",
  title:"Liability insurance prices are up 41% since 2019, well ahead of inflation.",
  body:"Non-auto liability coverage rose 9% in the past year alone. For many mid-sized firms it is one of the fastest-growing lines in overhead."},
 {id:"squeeze",wk:8,theme:"Manufacturing",kind:"edgar",metric:"OPM",sector:"Manufacturing",
  title:"$500M–$2B manufacturers lost a third of their operating margin. The giants held theirs.",
  body:"Median operating margin for the same manufacturers, 2019 vs 2025. The middle of the market fell from 8.2% to 5.6%. Companies with $2B+ in revenue stayed near 10.7%."},
 {id:"accounting",wk:9,theme:"Finance function",kind:"line",keys:["CES6054120003","CES0500000003","CES6054120001"],start:"2022-12",
  title:"Outsourced accounting is getting pricier, and it isn't getting bigger.",
  body:"Wages at accounting and bookkeeping firms are up 17% since December 2022. Headcount at those firms is flat, and about 2.6% below its January 2024 peak."},
 {id:"inputs",wk:10,theme:"Manufacturing",kind:"line",keys:["WPSID61","PCUOMFG--OMFG--"],start:"2019-12",mode:"yoy",
  title:"Manufacturers' input costs rose 14% in the past year. Their selling prices rose 11%.",
  body:"Year-over-year change. Since early 2025 the cost of processed inputs has risen faster than what manufacturers charge, and in November the gap was the widest since early 2022."},
 {id:"homecare",wk:11,theme:"Healthcare",kind:"line",keys:["CES6562160001","CES6562110001","CES6562200001","CES0500000001"],start:"2019-12",
  title:"Home health jobs are up 24% since 2019, twice the growth of hospital jobs.",
  body:"Care is moving out of the building. Home health employment has grown much faster than jobs in hospitals or physician offices."},
 {id:"recap",wk:12,theme:"Recap",kind:"edgar",metric:"GAP",sector:"All sectors",
  title:"Mid-sized companies now wait 12 days longer to get paid than they take to pay. Large ones get paid 6 days early.",
  body:"Days to collect from customers minus days to pay suppliers, for the same companies in 2019 and 2025, at the median. A positive gap is cash a business has to finance itself. For mid-sized firms it grew from 8 to 12 days. For $2B+ firms it went further negative, so their suppliers finance them."}
];

const FRED = {"PCU484122484122": "PCU484122484122", "PCU484121484121": "PCU484121484121", "PCU493110493110": "PCU493110493110", "WPSFD4": "PPIFIS", "CUSR0000SA0": "CPIAUCSL", "PCU621111621111": "PCU621111621111", "PCU622---622---": "PCU622622", "CES5552400001": "CES5552400001", "PCU524126524126": "PCU524126524126", "CES6056132001": "TEMPHELPS", "CES0500000001": "USPRIV", "PCU5241265241264": "PCU5241265241264", "PCU5241265241263": "PCU5241265241263", "CES6054120001": "CES6054120001", "CES0500000003": "CES0500000003", "WPSID61": "WPSID61", "PCUOMFG--OMFG--": "PCUOMFGOMFG", "CES6562160001": "CES6562160001", "CES6562110001": "CES6562110001", "CES6562200001": "CES6562200001"};
const srcUrl = k => FRED[k] ? "https://fred.stlouisfed.org/series/"+FRED[k] : "https://data.bls.gov/timeseries/"+k;
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const MON = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const fmtD = d => MON[+d.slice(5)-1]+" "+d.slice(0,4);
const pct = v => (v>0?"+":"")+v.toFixed(1)+"%";
const nav = $("#nav"), main = $("#main");
let state = {};

nav.innerHTML = `<a href="#overview">All 12</a>` + F.map(f=>`<a href="#${f.id}">${f.wk}. ${esc(f.theme)}</a>`).join("");

function seriesFrom(key,start,mode){
  const pts = S[key].pts;
  if(mode==="yoy"){
    const m = new Map(pts);
    return pts.filter(p=>p[0]>=start).map(([d,v])=>{const p=(+d.slice(0,4)-1)+d.slice(4);return m.has(p)?[d,(v/m.get(p)-1)*100]:null}).filter(Boolean);
  }
  const f = pts.filter(p=>p[0]>=start);
  if(!f.length) return [];
  const b = f[0][1];
  return f.map(([d,v])=>[d,v/b*100]);
}
function change(key,from,to){
  const m=new Map(S[key].pts); const last=S[key].pts.at(-1);
  to = to||last[0]; let a=m.get(from); if(a==null) return null; return (m.get(to)/a-1)*100;
}
function lastDate(key){return S[key].pts.at(-1)[0]}
function yearAgo(d){return (+d.slice(0,4)-1)+d.slice(4)}

function renderOverview(){
  main.innerHTML = `<section class="intro"><h1>What public data says about running a mid-sized company in 2026</h1>
  <p>Twelve findings from the Bureau of Labor Statistics and the SEC's filings database, each with a chart you can filter. Every number is an aggregate across many companies. No individual company is named or identifiable.</p></section>
  <div class="cards">${F.map(f=>`<a class="card" href="#${f.id}"><span class="wk">${f.wk} · ${esc(f.theme)}</span><strong>${esc(f.title)}</strong></a>`).join("")}</div>`;
}

function renderFinding(f){
  const i = F.indexOf(f);
  const prev = F[i-1], next = F[i+1];
  main.innerHTML = `<article id="f-${f.id}">
   <p class="wk">${f.wk} of 12 · ${esc(f.theme)}</p>
   <h1>${esc(f.title)}</h1>
   <p class="lede">${esc(f.body)}</p>
   <div class="figs" id="figs"></div>
   <div class="controls" id="controls"></div>
   <div class="chartbox" id="chart-${f.id}"><svg id="svg" role="img"></svg><div class="tip" id="tip" hidden></div></div>
   <div class="legend" id="legend"></div>
   <details><summary>Show the numbers</summary><div class="scroll" id="table"></div></details>
   <p class="src" id="src"></p>
   <nav class="pager">${prev?`<a href="#${prev.id}">← ${esc(prev.theme)}</a>`:`<a href="#overview">← All 12</a>`}${next?`<a href="#${next.id}">${esc(next.theme)} →</a>`:`<a href="#overview">All 12 →</a>`}</nav>
  </article>`;
  state = {f, start:f.start||"2019-12", mode:f.mode||"index", on:new Set(f.keys||[]), metric:f.metric, sector:f.sector};
  f.kind==="line" ? lineControls() : edgarControls();
  draw();
}

const COLORS = ["var(--s1)","var(--s2)","var(--s3)","var(--s4)"];
function lineControls(){
  const f=state.f;
  const starts=[["2017-01","2017"],["2019-12","Dec 2019"],["2022-12","Dec 2022"],[yearAgo(yearAgo(lastDate(f.keys[0]))),"Last 2 years"]];
  $("#controls").innerHTML = `<label>From <select id="start">${starts.map(([v,l])=>`<option value="${v}"${v===state.start?" selected":""}>${l}</option>`).join("")}</select></label>
   <label>Show <select id="mode"><option value="index"${state.mode==="index"?" selected":""}>Growth since start (start = 100)</option><option value="yoy"${state.mode==="yoy"?" selected":""}>Change vs a year earlier</option></select></label>
   <div class="chips">${f.keys.map((k,j)=>`<button type="button" class="chip" aria-pressed="true" data-k="${k}"><i style="background:${COLORS[j]}"></i>${esc(S[k].name)}</button>`).join("")}</div>`;
  $("#start").onchange=e=>{state.start=e.target.value;draw()};
  $("#mode").onchange=e=>{state.mode=e.target.value;draw()};
  document.querySelectorAll(".chip").forEach(b=>b.onclick=()=>{const k=b.dataset.k;if(state.on.has(k)){if(state.on.size>1)state.on.delete(k)}else state.on.add(k);b.setAttribute("aria-pressed",state.on.has(k));draw()});
  const k0=f.keys;
  $("#figs").innerHTML = k0.slice(0,3).map((k,j)=>{
    const l=lastDate(k), since=change(k,f.start||"2019-12"), yr=change(k,yearAgo(l));
    return `<div class="fig"><span class="sw" style="background:${COLORS[j]}"></span><b>${since==null?"–":pct(since)}</b><span>${esc(S[k].name)}, ${fmtD(f.start||"2019-12")} to ${fmtD(l)}</span><small>${yr==null?"":pct(yr)+" in the last 12 months"}</small></div>`}).join("");
  $("#src").innerHTML = "Source: U.S. Bureau of Labor Statistics, seasonally adjusted where available, through "+fmtD(lastDate(k0[0]))+". Recent months are preliminary and may be revised. Check each series: "+k0.map(k=>`<a href="${srcUrl(k)}" target="_blank" rel="noopener">${esc(S[k].name)}</a>`).join(" · ");
}
function edgarControls(){
  $("#controls").innerHTML = `<label>Measure <select id="metric">${Object.entries(METRICS).map(([k,[l]])=>`<option value="${k}"${k===state.metric?" selected":""}>${esc(l)}</option>`).join("")}</select></label>
   <label>Sector <select id="sector">${SECTORS.map(s=>`<option${s===state.sector?" selected":""}>${esc(s)}</option>`).join("")}</select></label>`;
  $("#metric").onchange=e=>{state.metric=e.target.value;draw()};
  $("#sector").onchange=e=>{state.sector=e.target.value;draw()};
  $("#src").innerHTML = "Source: <a href=\"https://www.sec.gov/search-filings/edgar-application-programming-interfaces\" target=\"_blank\" rel=\"noopener\">SEC EDGAR</a> XBRL financial data for U.S.-listed companies, calendar years 2019 and 2025. Medians for the same companies in both years (grouped by 2019 revenue). Banks and other lenders are excluded. Groups with fewer than 8 companies are hidden. Public companies of this size are a stand-in for the private mid-market, not a perfect match. <a href=\"method.html\">Full method</a>.";
}

function draw(){ state.f.kind==="line"?drawLine():drawEdgar(); }

function svgSetup(){
  const svg=$("#svg"), w=svg.clientWidth||600, h=Math.max(260,Math.min(420,w*0.55));
  svg.setAttribute("viewBox",`0 0 ${w} ${h}`); svg.setAttribute("height",h);
  return {svg,w,h};
}
function ticks(min,max,n){const st=Math.pow(10,Math.floor(Math.log10((max-min)/n)));const e=[1,2,2.5,5,10].map(x=>x*st).find(x=>(max-min)/x<=n)||st*10;const out=[];for(let v=Math.ceil(min/e)*e;v<=max+1e-9;v+=e)out.push(+v.toFixed(6));return out}

function drawLine(){
  const {svg,w,h}=svgSetup(); const f=state.f;
  const keys=f.keys.filter(k=>state.on.has(k));
  const ser=keys.map(k=>({k,c:COLORS[f.keys.indexOf(k)],pts:seriesFrom(k,state.start,state.mode)}));
  const all=ser.flatMap(s=>s.pts); if(!all.length){svg.innerHTML="";return}
  const dates=[...new Set(all.map(p=>p[0]))].sort();
  let lo=Math.min(...all.map(p=>p[1])), hi=Math.max(...all.map(p=>p[1]));
  if(state.mode==="yoy"){lo=Math.min(lo,0);hi=Math.max(hi,0)}
  const pad=(hi-lo)*0.08||1; lo-=pad; hi+=pad;
  const L=44,R=12,T=12,B=28, X=i=>L+(w-L-R)*i/(dates.length-1||1), Y=v=>T+(h-T-B)*(1-(v-lo)/(hi-lo));
  const di=new Map(dates.map((d,i)=>[d,i]));
  const yt=ticks(lo,hi,5); const years=dates.filter(d=>d.endsWith("-01"));
  const step=Math.ceil(years.length/Math.max(2,Math.floor(w/70)));
  const base=state.mode==="yoy"?0:100;
  svg.innerHTML = yt.map(v=>`<line class="grid" x1="${L}" x2="${w-R}" y1="${Y(v)}" y2="${Y(v)}"/><text class="ax" x="${L-6}" y="${Y(v)+4}" text-anchor="end">${state.mode==="yoy"?v+"%":v}</text>`).join("")
   + `<line class="base" x1="${L}" x2="${w-R}" y1="${Y(base)}" y2="${Y(base)}"/>`
   + years.filter((d,i)=>i%step===0).map(d=>`<text class="ax" x="${X(di.get(d))}" y="${h-8}" text-anchor="middle">${d.slice(0,4)}</text>`).join("")
   + ser.map(s=>`<path fill="none" stroke="${s.c}" stroke-width="2" stroke-linejoin="round" d="${s.pts.map((p,i)=>(i?"L":"M")+X(di.get(p[0])).toFixed(1)+","+Y(p[1]).toFixed(1)).join("")}"/>`).join("")
   + `<line id="xh" class="xh" y1="${T}" y2="${h-B}" visibility="hidden"/>` + ser.map((s,i)=>`<circle id="dot${i}" r="4" fill="${s.c}" stroke="var(--bg)" stroke-width="2" visibility="hidden"/>`).join("")
   + `<rect x="${L}" y="${T}" width="${w-L-R}" height="${h-T-B}" fill="transparent" id="hit"/>`;
  const tip=$("#tip"), maps=ser.map(s=>new Map(s.pts));
  const move=e=>{const r=svg.getBoundingClientRect();const x=(e.clientX-r.left)*(w/r.width);let i=Math.round((x-L)/((w-L-R)/(dates.length-1||1)));i=Math.max(0,Math.min(dates.length-1,i));const d=dates[i];
    const xh=$("#xh");xh.setAttribute("x1",X(i));xh.setAttribute("x2",X(i));xh.setAttribute("visibility","visible");
    ser.forEach((s,j)=>{const v=maps[j].get(d),c=$("#dot"+j);if(v==null){c.setAttribute("visibility","hidden");return}c.setAttribute("cx",X(i));c.setAttribute("cy",Y(v));c.setAttribute("visibility","visible")});
    tip.innerHTML=`<b>${fmtD(d)}</b>`+ser.map((s,j)=>{const v=maps[j].get(d);return v==null?"":`<div><i style="background:${s.c}"></i>${esc(S[s.k].name)}: <b>${state.mode==="yoy"?pct(v):pct(v-100)+" since "+fmtD(state.start)}</b></div>`}).join("");
    tip.hidden=false;const px=(X(i)/w)*r.width;tip.style.left=Math.min(px+12,r.width-tip.offsetWidth-4)+"px";tip.style.top="8px"};
  const hit=$("#hit"); hit.onpointermove=move; hit.onpointerdown=move; hit.onpointerleave=()=>{tip.hidden=true;$("#xh").setAttribute("visibility","hidden");ser.forEach((s,j)=>$("#dot"+j).setAttribute("visibility","hidden"))};
  $("#legend").innerHTML = ser.map(s=>`<span><i style="background:${s.c}"></i>${esc(S[s.k].name)}</span>`).join("");
  $("#table").innerHTML = `<table><thead><tr><th>Month</th>${ser.map(s=>`<th>${esc(S[s.k].name)}</th>`).join("")}</tr></thead><tbody>${dates.slice().reverse().map(d=>`<tr><td>${fmtD(d)}</td>${maps.map(m=>`<td>${m.has(d)?(state.mode==="yoy"?pct(m.get(d)):m.get(d).toFixed(1)):""}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
}

function drawEdgar(){
  const {svg,w,h}=svgSetup();
  const [ml,unit]=METRICS[state.metric];
  const rows=BANDS.map(([b,l])=>({b,l,c:D.edgar.find(c=>c.sector===state.sector&&c.band===b&&c.metric===state.metric)}));
  const have=rows.filter(r=>r.c);
  $("#figs").innerHTML = have.map(r=>{const d=r.c.v2025-r.c.v2019;return `<div class="fig"><b>${r.c.v2025}${unit==="%"?"%":" days"}</b><span>${r.l} revenue, 2025</span><small>${(d>0?"+":"")+d.toFixed(1)}${unit==="%"?" pts":" days"} vs 2019 · ${r.c.n} companies</small></div>`}).join("") || `<div class="fig"><span>Not enough companies in this sector for this measure. Try another.</span></div>`;
  if(!have.length){svg.innerHTML="";$("#legend").innerHTML="";$("#table").innerHTML="";return}
  const vals=have.flatMap(r=>[r.c.v2019,r.c.v2025]); let lo=Math.min(0,...vals), hi=Math.max(0,...vals); hi+= (hi-lo)*0.12;
  const L=130,R=16,T=16,B=28, band=(h-T-B)/3, Xv=v=>L+(w-L-R)*(v-lo)/(hi-lo||1);
  const xt=ticks(lo,hi,Math.max(3,Math.floor(w/90)));
  const bh=Math.min(22,band*0.3);
  svg.innerHTML = xt.map(v=>`<line class="grid" x1="${Xv(v)}" x2="${Xv(v)}" y1="${T}" y2="${h-B}"/><text class="ax" x="${Xv(v)}" y="${h-8}" text-anchor="middle">${v}${unit==="%"?"%":""}</text>`).join("")
   + `<line class="base" x1="${Xv(0)}" x2="${Xv(0)}" y1="${T}" y2="${h-B}"/>`
   + rows.map((r,i)=>{const y0=T+band*i+band/2;const lab=`<text class="lab" x="${L-10}" y="${y0+4}" text-anchor="end">${r.l}</text>`;if(!r.c)return lab+`<text class="ax" x="${L+4}" y="${y0+4}">Too few companies</text>`;
     return lab+[[r.c.v2019,"var(--s5)",-bh-1,"2019"],[r.c.v2025,"var(--s1)",1,"2025"]].map(([v,c,off,yr])=>{const x0=Xv(Math.min(0,v)),x1=Xv(Math.max(0,v));return `<rect class="bar" data-t="${r.l}, ${yr}: ${v}${unit==="%"?"%":" days"} (median of ${r.c.n} companies)" x="${x0}" y="${y0+off}" width="${Math.max(1,x1-x0)}" height="${bh}" rx="3" fill="${c}"/><text class="val" x="${x1+6}" y="${y0+off+bh/2+4}">${v}</text>`}).join("")}).join("");
  const tip=$("#tip");
  svg.querySelectorAll(".bar").forEach(b=>{b.onpointerenter=b.onpointerdown=e=>{tip.textContent=b.dataset.t;tip.hidden=false;const r=svg.getBoundingClientRect();tip.style.left=Math.min(e.clientX-r.left+10,r.width-tip.offsetWidth-4)+"px";tip.style.top=(e.clientY-r.top-40)+"px"};b.onpointerleave=()=>tip.hidden=true});
  $("#legend").innerHTML = `<span><i style="background:var(--s5)"></i>2019</span><span><i style="background:var(--s1)"></i>2025</span><span class="m">${esc(ml)}, median, ${esc(state.sector)}</span>`;
  $("#table").innerHTML = `<table><thead><tr><th>Revenue size</th><th>2019</th><th>2025</th><th>Companies</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${r.l}</td><td>${r.c?r.c.v2019:"–"}</td><td>${r.c?r.c.v2025:"–"}</td><td>${r.c?r.c.n:"under 8"}</td></tr>`).join("")}</tbody></table>`;
}

function route(){
  const id=location.hash.slice(1); const f=F.find(x=>x.id===id);
  nav.querySelectorAll("a").forEach(a=>a.toggleAttribute("aria-current",a.getAttribute("href")==="#"+(f?f.id:"overview")));
  f?renderFinding(f):renderOverview();
  window.scrollTo(0,0);
}
addEventListener("hashchange",route);
const ro=new ResizeObserver(()=>{if($("#svg"))draw()});
route();
ro.observe(main);
}
