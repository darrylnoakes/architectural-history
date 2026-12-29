import { construct } from '@ah/kit'; import israel from '@ah/israel';
const [lin,id]=process.argv.slice(2); const d=israel.lineages.find(l=>l.id===lin)!.stages.find(s=>s.def.id===id)!.def;
for (const c of [false,true]) { let n=0; construct(d,1,0,c).object.traverse((o:any)=>{ if(o.isMesh) n+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;}); console.log(id,c,n); }
