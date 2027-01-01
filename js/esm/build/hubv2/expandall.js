import{ROOT as s,hasBranch as b,isExpanded as T,setExpanded as c,visibleItems as x}from"./tree";/**
 * The outline's "Expand all" and "Collapse all": which closed branches to open next, and where to stop.
 *
 * The tree is lazy, so expanding all is a walk, level by level: each round opens every closed parent
 * at the shallowest depth that has one, loading the first page of those never opened, and the next
 * round looks again at what that revealed. It stops before the visible competencies would pass
 * EXPAND_ALL_BOUND, and says so; a parent's further pages stay behind its "load more" item, as they
 * do when it is opened by hand.
 *
 * Pure: the workspace loads and commits what a step names.
 *
 * @module     local_dimensions/hubv2/expandall
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const S=500,i=(e,d=s)=>x(e,{from:d}).filter(l=>l.kind==="competency").length,y=(e,d)=>d!==s&&b(e,d)?c(e,d,!0):e,O=(e,d,l,f=new Set,p=s)=>{const r=x(e,{from:p}).flatMap(n=>n.kind==="competency"&&e.nodes[n.id]?.haschildren&&!f.has(n.id)&&(!T(e,n.id)||!b(e,n.id))?[{id:n.id,depth:n.depth}]:[]);if(r.length===0)return{open:[],load:[],capped:!1};const m=Math.min(...r.map(n=>n.depth)),o={open:[],load:[],capped:!1};let u=i(e,p),t=e;for(const n of r.filter(a=>a.depth===m)){const a=e.branches[n.id]!==void 0,h=a?i(c(t,n.id,!0),p)-i(t,p):l;if(u+h>d){o.capped=!0;break}u+=h,a?(t=c(t,n.id,!0),o.open.push(n.id)):o.load.push(n.id)}return o},g=e=>e.expanded.length===0?e:{...e,expanded:[],failed:e.failed.filter(d=>d===s)};export{S as EXPAND_ALL_BOUND,g as collapseAll,O as expandStep,y as rootOpened,i as visibleCount};
