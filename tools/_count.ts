import { construct, Builder } from '@ah/kit';
import { plotSchedule } from '@ah/engine';
import italy from '@ah/italy';
const year=Number(process.argv[2]??2024);
const by:Record<string,[number,number]>={};
const cache=new Map<string,number>();
for(const p of italy.plots){ const lin=italy.lineages.find(l=>l.id===p.lineage)!; const sch=plotSchedule(lin,p as any) as any; 
 const arr=Array.isArray(sch)?sch:sch.entries; let cur:any=null; for(const e of arr) if((e.from??e.year)<=year) cur=e; if(!cur) continue;
 const st=lin.stages[cur.stageIndex??cur.stage??cur.index]; if(!st){console.log(Object.keys(cur));break;}
 const k=st.def.id; const t=cache.get(k+p.seed)??construct(st.def,p.seed,p.hero?0:1).triangles; by[k]??=[0,0]; by[k][0]++; by[k][1]+=t; }
let tot=0; for(const [k,[n,t]] of Object.entries(by).sort((a,b)=>b[1][1]-a[1][1])){tot+=t;console.log(k,n,t,Math.round(t/n));}
console.log('plots',tot);
let pt=0; const list:[string,number][]=[]; italy.site.props.forEach((p,i)=>{ if((p.since??-1e9)>year||(p.until??1e9)<=year)return; const b=new Builder(i+1); p.build(b,italy.site.relief); const t=b.finish().triangles; pt+=t; list.push([p.id,t]);});
list.sort((a,b)=>b[1]-a[1]); console.log(list.slice(0,25).map(x=>x.join(' ')).join('\n')); console.log('props',pt);
