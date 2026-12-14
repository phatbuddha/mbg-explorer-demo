import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const html=fs.readFileSync(new URL('./index.html',import.meta.url),'utf8');
const data=html.match(/<script id="graph-data" type="application\/json">([\s\S]*?)<\/script>/)[1];
const witness=JSON.parse(data);
const B={1:0,2:1,3:2,4:4,5:5,6:6,7:8,8:12,9:10,10:12,11:13,12:15,13:18,14:21,15:24,16:32,17:22,18:23,19:25,20:26,21:28,22:31,30:60,32:80};
for(const g of Object.values(witness)){
 const {n,edges,plans}=g;
 assert.equal(edges.length,B[n],`B(${n})`);
 const edgeSet=new Set(edges.map(([a,b])=>[a,b].sort((a,b)=>a-b).join(',')));
 assert.equal(edgeSet.size,edges.length);
 assert.equal(plans.length,n);
 for(let root=0;root<n;root++){
  const plan=plans[root],informed=new Set([root]);
  assert.equal(plan.length,Math.ceil(Math.log2(n)));
  for(const calls of plan){
   const used=new Set();
   for(const [a,b] of calls){
    assert(informed.has(a)&&!informed.has(b));
    assert(!used.has(a)&&!used.has(b));
    assert(edgeSet.has([a,b].sort((a,b)=>a-b).join(',')));
    used.add(a);used.add(b);
   }
   for(const [,b] of calls)informed.add(b);
  }
  assert.equal(informed.size,n);
 }
}
const code=html.match(/<script>\s*([\s\S]*?)<\/script>/)[1];
const context=vm.createContext({document:{getElementById:id=>({textContent:data})}});
vm.runInContext(code.split('$("order").replaceChildren')[0],context);
const result=vm.runInContext(`
(()=>{let count=0;for(const n of ORDERS)for(const mode of ["mbg","path","complete"]){
 const g=getGraph(n,mode);validate(g);const times=g.plans.map(p=>p.length);
 if(mode==="mbg"||mode==="complete"){if(times.some(t=>t!==target(n)))throw Error("Nonoptimal broadcast");}
 else for(let r=0;r<n;r++){
 const l=r,rr=n-1-r,optimal=l===0||rr===0?Math.max(l,rr):Math.max(Math.max(l,rr),Math.min(l,rr)+1);
 if(times[r]!==optimal)throw Error("Nonoptimal path schedule");}
 const p=layout(g,mode);if(p.length!==n||p.some(([x,y])=>!Number.isFinite(x)||!Number.isFinite(y)))throw Error("Invalid layout");
 count+=g.plans.length;
 }return count;})()`,context);
// Upload checker: every built-in witness and the bundled sample must pass; broken files must fail.
const uploads=vm.runInContext(`
(()=>{const ok=g=>{const r=checkCertificate(JSON.parse(JSON.stringify(g)));if(!r.graph)throw Error("Rejected valid certificate n="+g.n+": "+r.errors[0]);return r;};
 for(const n of ORDERS)ok(WITNESSES[n]);
 const roundTrip=checkCertificate(JSON.parse(certificateJSON(WITNESSES[8],"x")));if(!roundTrip.graph)throw Error("Export does not round-trip");
 const bad=(label,mutate)=>{const g=JSON.parse(JSON.stringify(WITNESSES[8]));mutate(g);if(checkCertificate(g).graph)throw Error("Accepted broken certificate: "+label);};
 bad("missing edge",g=>g.edges.pop());
 bad("uninformed caller",g=>{g.plans[0][0]=[[1,0]];});
 bad("double call",g=>{g.plans[0][1]=[[0,2],[0,4]];});
 bad("recipient already informed",g=>{g.plans[0][1].push([1,0]);});
 bad("incomplete",g=>{g.plans[0][2].pop();});
 bad("too few plans",g=>g.plans.pop());
 bad("out of range",g=>g.edges.push([0,8]));
 bad("duplicate edge",g=>g.edges.push([1,0]));
 bad("not an object",g=>{for(const k of Object.keys(g))delete g[k];});
 const keyed=JSON.parse(JSON.stringify(WITNESSES[8]));keyed.plans=Object.fromEntries(keyed.plans.map((p,i)=>[String(i),p]));if(!checkCertificate(keyed).graph)throw Error("Rejected plans keyed by origin");
 bad("keyed plans with a gap",g=>{g.plans=Object.fromEntries(g.plans.slice(1).map((p,i)=>[String(i+1),p]));});
 bad("no plans field",g=>{g.schedules=g.plans;delete g.plans;});
 return 1;})()`,context);
const sample=JSON.parse(fs.readFileSync(new URL('./knodel-w4-20-certificate.json',import.meta.url),'utf8'));
context.sample=sample;
const sampleResult=vm.runInContext(`(()=>{const r=checkCertificate(sample);if(!r.graph||r.warnings.length)throw Error("Sample rejected");const g=r.graph;if(g.plans.some(p=>p.length!==target(g.n)))throw Error("Sample not optimal");return g.n+" vertices, "+g.edges.length+" edges";})()`,context);
console.log(`Upload checker accepts all built-in certificates and the Knödel sample (${sampleResult}), and accepts plans keyed by origin, and rejects 11 broken ones.`);
console.log(`Verified ${Object.keys(witness).length} minimum graphs, ${Object.keys(witness).reduce((a,n)=>a+Number(n),0)} MBG source certificates, and ${result} source schedules across all three network types.`);
