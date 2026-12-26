import{findingParts as p,orderFindings as c}from"./findings";/**
 * The framework's insights as the workspace keeps them: one answer of local_dimensions_get_framework_insights
 * per framework, indexed by competency for the lenses (lenses.ts) and the checker (findings.ts).
 *
 * The workspace asks once shortly after it mounts (so the checker's count can show), whenever a lens or the
 * checker is first asked for, after every action of the registry that changes what the answer says
 * (commands.ts `changes`), and on "Check again". Only the newest request's answer is kept (latest()): an
 * answer that arrives after a later request was made is dropped, whatever order the server answers in.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/insights
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const l=["none","usage","rules","relations"],g=e=>l.includes(e),m=(e,{current:t,usagelevel:s,canmanage:o})=>e!=="usage"||e===t?!0:s===null?o:s!=="none",h=e=>l.filter(t=>m(t,e)),b=["courses","modules","templates","plans"],I=e=>{const t=new Map;e.usage.forEach(n=>t.set(n.competencyid,n));const s=new Map,o=new Map;e.rules.forEach(n=>{s.set(n.competencyid,n),n.children.forEach(r=>o.set(r.id,{parent:n.competencyid,points:r.points,required:r.required}))});const a=new Map;e.relations.forEach(n=>a.set(n.competencyid,n.count));const i=new Map;e.checks.forEach(n=>{i.set(n.competencyid,[...i.get(n.competencyid)??[],n])});const u=c(e.checks);return{answer:e,usage:t,rules:s,ruled:o,relations:a,checks:i,findings:u,parts:p(u),branches:new Map(e.branches.map(({id:n,name:r})=>[n,r]))}},f=(e,t,s)=>e.usage.get(t)?.[s]??0,y=()=>{let e=0,t=Promise.resolve();return{begin:()=>++e,current:s=>s===e,drop:()=>{e++},keep:s=>{t=s.catch(()=>{})},idle:async()=>{let s=null;for(;s!==t;)s=t,await s}}},x={status:"idle",index:null},L=e=>g(e)?e:"none",M=e=>e?{usagelevel:e.answer.usagelevel,findings:e.findings.length,summary:e.answer.summary}:{usagelevel:null,findings:null,summary:null};export{x as IDLE,l as LENSES,b as MEASURES,I as indexInsights,M as insightFacts,g as isLens,y as latest,L as lensOf,m as lensOffered,h as offeredLenses,f as usageOf};
