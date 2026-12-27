import{ROOT as x,hasBranch as b,isExpanded as m,setExpanded as i,visibleItems as c}from"./tree";/**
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
 */const S=500,s=n=>c(n).filter(d=>d.kind==="competency").length,T=(n,d,h,f=new Set)=>{const a=c(n).flatMap(e=>e.kind==="competency"&&n.nodes[e.id]?.haschildren&&!f.has(e.id)&&(!m(n,e.id)||!b(n,e.id))?[{id:e.id,depth:e.depth}]:[]);if(a.length===0)return{open:[],load:[],capped:!1};const u=Math.min(...a.map(e=>e.depth)),p={open:[],load:[],capped:!1};let l=s(n),o=n;for(const e of a.filter(t=>t.depth===u)){const t=n.branches[e.id]!==void 0,r=t?s(i(o,e.id,!0))-s(o):h;if(l+r>d){p.capped=!0;break}l+=r,t?(o=i(o,e.id,!0),p.open.push(e.id)):p.load.push(e.id)}return p},y=n=>n.expanded.length===0?n:{...n,expanded:[],failed:n.failed.filter(d=>d===x)};export{S as EXPAND_ALL_BOUND,y as collapseAll,T as expandStep,s as visibleCount};
