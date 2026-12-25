import{outlineRows as m}from"./outlinerows";import{ROOT as l,isWithin as p}from"./tree";/**
 * The "Move to" dialogue's choices: the parents a competency may move under, as a tree of its own over
 * the workspace's store, and the search hits it may take.
 *
 * The dialogue's tree is the workspace's tree with the dialogue's own opened branches: what it loads
 * goes into the shared store (so the panes reuse it), and what it opens leaves the panes alone. The
 * framework is the root, standing for the top level. The competency being moved is drawn and cannot be
 * chosen, and it never opens, so none of its descendants is ever offered (core would make the move a
 * cycle; the canvas refuses before asking). Its current parent is marked, and can be chosen: another
 * position under it is a move too. The bulk dock moves several competencies at once, to the end of their new
 * parent: each of them is closed and cannot be chosen, and a parent is marked current, and refused, only when it is
 * every one's parent already (a competency already under the chosen parent is skipped, bulk.movePlan).
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/moveparents
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const a=e=>Array.isArray(e)?e:[e],d=(e,n,r)=>{const t=a(r),o={...e.nodes};return t.forEach(s=>{o[s]&&(o[s]={...o[s],haschildren:!1})}),{nodes:o,branches:e.branches,expanded:n.filter(s=>!t.includes(s)&&e.branches[s]!==void 0&&!!e.nodes[s]?.haschildren)}},h=(e,n,r)=>n===l||!p(e,n,r),f=(e,n)=>{const r=new Set(n.map(t=>e.nodes[t]?.parentid??l));return r.size===1?[...r][0]:null},x=(e,n,r,t)=>{const o=a(r),s=f(e,o);return m(d(e,n,o),t).map(u=>{if(u.kind==="more")return{...u,disabled:!1,current:!1};const c=u.id===s,b=o.every(i=>h(e,u.id,i));return{...u,current:c,disabled:c&&o.length>1||!b}})},O=(e,n,r)=>a(n).every(t=>e.id!==t&&!e.pathids.includes(t))&&(a(n).length<2||e.id!==r);export{h as canMoveUnder,O as hitSelectable,x as parentChoices,d as pickerTree,f as sharedParent};
