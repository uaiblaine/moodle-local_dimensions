import{ROOT as r,hasBranch as m,isExpanded as E,setExpanded as u,visibleItems as b}from"./tree";/**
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
 */const T=500,i=(n,d=r)=>b(n,{from:d}).filter(s=>s.kind==="competency").length,y=(n,d,s,f=new Set,p=r)=>{const l=b(n,{from:p}).flatMap(e=>e.kind==="competency"&&n.nodes[e.id]?.haschildren&&!f.has(e.id)&&(!E(n,e.id)||!m(n,e.id))?[{id:e.id,depth:e.depth}]:[]);if(l.length===0)return{open:[],load:[],capped:!1};const x=Math.min(...l.map(e=>e.depth)),o={open:[],load:[],capped:!1};let c=i(n,p),t=n;for(const e of l.filter(a=>a.depth===x)){const a=n.branches[e.id]!==void 0,h=a?i(u(t,e.id,!0),p)-i(t,p):s;if(c+h>d){o.capped=!0;break}c+=h,a?(t=u(t,e.id,!0),o.open.push(e.id)):o.load.push(e.id)}return o},g=n=>n.expanded.length===0?n:{...n,expanded:[],failed:n.failed.filter(d=>d===r)};export{T as EXPAND_ALL_BOUND,g as collapseAll,y as expandStep,i as visibleCount};
