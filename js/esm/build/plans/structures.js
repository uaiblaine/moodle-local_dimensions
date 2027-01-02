/**
 * The competencies of a template under the structures they are of: each structure and, in it, each competency they stand under, in
 * the order in which the plan first comes to one of theirs. It is a way to look at the plan, and no order of its own.
 *
 * Those of a structure's first level stand right under its name, whatever comes first in the plan: after others they would be read
 * as of the one named over those.
 *
 * Pure: Jest pins it.
 *
 * @module     local_dimensions/plans/structures
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const n=(a,t)=>{const r=new Map;return a.forEach(p=>r.set(t(p),[...r.get(t(p))??[],p])),[...r.values()]},u=a=>n(a,({frameworkid:t})=>t).map(t=>{const r=n(t,({parentid:e,path:o})=>o===""?0:e).map(e=>({parentid:e[0].path===""?0:e[0].parentid,path:e[0].path,rows:e})),[{frameworkid:p,frameworkname:m}]=t;return{frameworkid:p,name:m,count:t.length,parts:[...r.filter(({parentid:e})=>e===0),...r.filter(({parentid:e})=>e!==0)]}}),c=(a,t)=>t==="plan"?a:u(a).flatMap(({parts:r})=>r.flatMap(({rows:p})=>p));export{u as byStructure,c as inDrawnOrder};
