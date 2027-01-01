import{ancestors as m}from"./tree";/**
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
 */const y={ids:[],anchor:null,base:[]},K=(e,n)=>e&&!n,f=e=>e.filter(n=>n.kind==="competency").map(n=>n.id),P=(e,n)=>{const t=e.ids.includes(n)?e.ids.filter(r=>r!==n):[...e.ids,n];return{ids:t,anchor:n,base:t}},g=(e,n,t,r)=>{const s=f(n),o=e.anchor!==null&&s.includes(e.anchor),l=o?e.anchor:t??r,a=o?e.base:e.ids,c=s.indexOf(l),i=s.indexOf(r);if(c<0||i<0)return e;const u=s.slice(Math.min(c,i),Math.max(c,i)+1);return{ids:[...a,...u.filter(d=>!a.includes(d))],anchor:l,base:a}},b=(e,n)=>{const t=n.filter(s=>!e.ids.includes(s));if(t.length===0)return e;const r=[...e.ids,...t];return{ids:r,anchor:e.anchor,base:r}},v=(e,n,t)=>{const r=n.find(o=>o.key===t);if(!r||r.parent===null)return e;const s=n.filter(o=>o.kind==="competency"&&o.parent===r.parent).map(o=>o.id);return b(e,s)},h=(e,n)=>e.ids.some(t=>n.includes(t))?{ids:e.ids.filter(t=>!n.includes(t)),anchor:e.anchor!==null&&n.includes(e.anchor)?null:e.anchor,base:e.base.filter(t=>!n.includes(t))}:e,w=(e,n)=>h(e,e.ids.filter(t=>n.nodes[t]===void 0)),G=(e,n,t)=>{const r=new Map;return n.filter(s=>!t.has(s)).forEach(s=>{const o=m(e,s).filter(l=>t.has(l)).pop();o!==void 0&&r.set(o,(r.get(o)??0)+1)}),r},N=e=>{const n=!!(e.ctrlKey||e.metaKey);return e.altKey?null:e.key===" "&&!n&&!e.shiftKey?"toggle":e.shiftKey&&!n&&(e.key==="ArrowUp"||e.key==="ArrowDown")?e.key==="ArrowUp"?"up":"down":n&&!e.shiftKey&&e.key.toLowerCase()==="a"?"level":null},I=(e,n=!1)=>e.shiftKey&&!e.altKey?"extend":n||!e.altKey&&(e.ctrlKey||e.metaKey)?"toggle":null;export{y as NONE,b as addTo,I as clickGesture,f as drawnCompetencies,g as extend,G as heldInside,K as mayPick,N as pickGesture,v as pickLevel,w as prune,h as release,P as toggle};
