import{useMemo as u,useRef as l}from"react";import{load as y,notifyError as d}from"../hubv2/amd";import{sameScope as f}from"./store";/**
 * Where the tab is, for the page: a place chosen in the bar as the list's scope, and what the page keeps of where the store has
 * gone to, in the pane, the address and the saved preference (amd/src/central/plans.js keepPlace()).
 *
 * The page is told once the store is there and never before, so that a place that was refused is written nowhere. It is told of a
 * place only when that is another: the context is the other tab's too, and the whole site leaves it as it is.
 *
 * @module     local_dimensions/plans/useplace
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const k=({contextid:o,context:{id:p,name:r,path:a,hidden:c}},e)=>e.get(o)??{id:p,name:a||r,ownname:r,hidden:c,frameworkcount:-1,templatecount:-1,contextid:o},g=({context:o,sitecontextid:p,start:r})=>{const a=l(r.asked.scope),c=l(new Map);return u(()=>({scopeOf:e=>{if(e.type==="system")return{kind:"context",contextid:p,context:{...o,type:"system",id:0,name:"",path:"",hidden:!1,needscategory:!1}};const{id:t,ownname:s,name:m,hidden:i,contextid:n}=e.category;return n===void 0?null:(c.current.set(n,e.category),{kind:"context",contextid:n,context:{...o,type:"coursecat",id:t,name:s,path:m,hidden:i,needscategory:!1}})},keep:({detail:{id:e},list:{asked:{scope:t}}})=>{const s=!f(t,a.current);a.current=t;const i=!s||t.kind==="locked"?{templateid:e}:t.kind==="whole"?{templateid:e,whole:!0}:{templateid:e,contexttype:t.context.type,category:t.context.type==="system"?null:k(t,c.current)};y("local_dimensions/central/plans").then(n=>n.keepPlace(i)).catch(d)}}),[])};export{g as usePlace};
