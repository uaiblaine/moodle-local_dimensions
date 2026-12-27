import{outlineRows as m}from"./outlinerows";import{ROOT as c,isWithin as p}from"./tree";/**
 * The "Move to" dialogue's choices: the parents a competency may move under, as a tree of its own over
 * the workspace's store, and the search hits it may take.
 *
 * The dialogue's tree is the workspace's tree with the dialogue's own opened branches: what it loads
 * goes into the shared store (so the panes reuse it), and what it opens leaves the panes alone. The
 * framework is the root, standing for the top level. The competency being moved is drawn and cannot be
 * chosen, and it never opens, so none of its descendants is ever offered (core would make the move a
 * cycle; the canvas refuses before asking). Its current parent is marked, and can be chosen: another
 * position under it is a move too. The bulk dock moves several competencies at once, as a block: each of them is
 * closed and cannot be chosen, and a parent is marked current only when it is every one's parent already.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/moveparents
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const a=e=>Array.isArray(e)?e:[e],d=(e,n,r)=>{const s=a(r),o={...e.nodes};return s.forEach(t=>{o[t]&&(o[t]={...o[t],haschildren:!1})}),{nodes:o,branches:e.branches,failed:[],expanded:n.filter(t=>!s.includes(t)&&e.branches[t]!==void 0&&!!e.nodes[t]?.haschildren)}},h=(e,n,r)=>n===c||!p(e,n,r),f=(e,n)=>{const r=new Set(n.map(s=>e.nodes[s]?.parentid??c));return r.size===1?[...r][0]:null},x=(e,n,r,s)=>{const o=a(r),t=f(e,o);return m(d(e,n,o),s).map(u=>{if(u.kind==="more")return{...u,disabled:!1,current:!1};const i=u.id===t,b=o.every(l=>h(e,u.id,l));return{...u,current:i,disabled:!b}})},O=(e,n)=>a(n).every(r=>e.id!==r&&!e.pathids.includes(r));export{h as canMoveUnder,O as hitSelectable,x as parentChoices,d as pickerTree,f as sharedParent};
