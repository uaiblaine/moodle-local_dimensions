import{findingParts as l,orderFindings as g}from"./findings";/**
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
 */const p=["none","usage","rules","relations"],c=e=>p.includes(e),m=(e,{current:s,usagelevel:t,canmanage:o})=>e!=="usage"||e===s?!0:t===null?o:t!=="none",h=e=>p.filter(s=>m(s,e)),b=["courses","modules","templates","plans"],I=e=>{const s=new Map;e.usage.forEach(n=>s.set(n.competencyid,n));const t=new Map,o=new Map;e.rules.forEach(n=>{t.set(n.competencyid,n),n.children.forEach(r=>o.set(r.id,{parent:n.competencyid,points:r.points,required:r.required}))});const i=new Map;e.relations.forEach(n=>i.set(n.competencyid,n.count));const a=new Map;e.checks.forEach(n=>{a.set(n.competencyid,[...a.get(n.competencyid)??[],n])});const u=g(e.checks);return{answer:e,usage:s,rules:t,ruled:o,relations:i,checks:a,findings:u,parts:l(u),branches:new Map(e.branches.map(({id:n,name:r})=>[n,r]))}},f=(e,s,t)=>e.usage.get(s)?.[t]??0,y=()=>{let e=0;return{begin:()=>++e,current:s=>s===e,drop:()=>{e++}}},x={status:"idle",index:null},L=e=>c(e)?e:"none",M=e=>e?{usagelevel:e.answer.usagelevel,findings:e.findings.length,summary:e.answer.summary}:{usagelevel:null,findings:null,summary:null};export{x as IDLE,p as LENSES,b as MEASURES,I as indexInsights,M as insightFacts,c as isLens,y as latest,L as lensOf,m as lensOffered,h as offeredLenses,f as usageOf};
