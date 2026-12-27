import{ancestors as d}from"./tree";/**
 * The workspace's multi-selection: the competencies a manager picked for the bulk dock, beside the one competency
 * the panel shows (selection.ts).
 *
 * A set of competency ids, never the framework and never a "load more" item, with an anchor: the last competency
 * toggled, from which Shift+Up and Shift+Down extend. `base` is the set as it stood when the anchor was set, so a
 * range drawn from the anchor replaces the previous range instead of piling ranges up (the APG multi-select
 * listbox's Shift+arrow). The set survives opening and closing branches (it names ids, not rows) and loses the ids
 * that leave the tree (prune): a deleted competency, or one forgotten after a move.
 *
 * One rule says who may pick (mayPick), and every way of picking asks it: the box, the keys, a click held with a key, the area
 * and what a reload gives back.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/multiselect
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const y={ids:[],anchor:null,base:[]},K=(e,n)=>e&&n===null,f=e=>e.filter(n=>n.kind==="competency").map(n=>n.id),P=(e,n)=>{const r=e.ids.includes(n)?e.ids.filter(t=>t!==n):[...e.ids,n];return{ids:r,anchor:n,base:r}},g=(e,n,r,t)=>{const s=f(n),o=e.anchor!==null&&s.includes(e.anchor),l=o?e.anchor:r??t,u=o?e.base:e.ids,a=s.indexOf(l),c=s.indexOf(t);if(a<0||c<0)return e;const i=s.slice(Math.min(a,c),Math.max(a,c)+1);return{ids:[...u,...i.filter(m=>!u.includes(m))],anchor:l,base:u}},b=(e,n)=>{const r=n.filter(s=>!e.ids.includes(s));if(r.length===0)return e;const t=[...e.ids,...r];return{ids:t,anchor:e.anchor,base:t}},v=(e,n,r)=>{const t=n.find(o=>o.key===r);if(!t||t.parent===null)return e;const s=n.filter(o=>o.kind==="competency"&&o.parent===t.parent).map(o=>o.id);return b(e,s)},h=(e,n)=>e.ids.some(r=>n.includes(r))?{ids:e.ids.filter(r=>!n.includes(r)),anchor:e.anchor!==null&&n.includes(e.anchor)?null:e.anchor,base:e.base.filter(r=>!n.includes(r))}:e,w=(e,n)=>h(e,e.ids.filter(r=>n.nodes[r]===void 0)),G=(e,n,r)=>{const t=new Map;return n.filter(s=>!r.has(s)).forEach(s=>{const o=d(e,s).filter(l=>r.has(l)).pop();o!==void 0&&t.set(o,(t.get(o)??0)+1)}),t},N=e=>{const n=!!(e.ctrlKey||e.metaKey);return e.altKey?null:e.key===" "&&!n&&!e.shiftKey?"toggle":e.shiftKey&&!n&&(e.key==="ArrowUp"||e.key==="ArrowDown")?e.key==="ArrowUp"?"up":"down":n&&!e.shiftKey&&e.key.toLowerCase()==="a"?"level":null},I=(e,n=!1)=>e.shiftKey&&!e.altKey?"extend":n||!e.altKey&&(e.ctrlKey||e.metaKey)?"toggle":null;export{y as NONE,b as addTo,I as clickGesture,f as drawnCompetencies,g as extend,G as heldInside,K as mayPick,N as pickGesture,v as pickLevel,w as prune,h as release,P as toggle};
