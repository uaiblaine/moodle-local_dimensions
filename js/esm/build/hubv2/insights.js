/**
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
 */const c=["none","usage","rules","relations"],i=e=>c.includes(e),l=(e,{current:s,usagelevel:t,canmanage:r})=>e!=="usage"||e===s?!0:t===null?r:t!=="none",p=e=>c.filter(s=>l(s,e)),g=["courses","modules","templates","plans"],m=e=>{const s=new Map;e.usage.forEach(n=>s.set(n.competencyid,n));const t=new Map,r=new Map;e.rules.forEach(n=>{t.set(n.competencyid,n),n.children.forEach(u=>r.set(u.id,{parent:n.competencyid,points:u.points,required:u.required}))});const a=new Map;e.relations.forEach(n=>a.set(n.competencyid,n.count));const o=new Map;return e.checks.forEach(n=>{o.set(n.competencyid,[...o.get(n.competencyid)??[],n])}),{answer:e,usage:s,rules:t,ruled:r,relations:a,checks:o}},h=(e,s,t)=>e.usage.get(s)?.[t]??0,d=()=>{let e=0;return{begin:()=>++e,current:s=>s===e,drop:()=>{e++}}},b={status:"idle",index:null},I=e=>i(e)?e:"none",y=e=>e?{usagelevel:e.answer.usagelevel,findings:e.answer.checks.length,summary:e.answer.summary,checks:e.answer.checks}:{usagelevel:null,findings:null,summary:null,checks:[]};export{b as IDLE,c as LENSES,g as MEASURES,m as indexInsights,y as insightFacts,i as isLens,d as latest,I as lensOf,l as lensOffered,p as offeredLenses,h as usageOf};
