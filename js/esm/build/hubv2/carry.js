import{useState as s}from"react";import{keptOf as c}from"./pickreturn";import{ROOT as i,ancestors as d}from"./tree";/**
 * What the workspace keeps across a reload of its pane: the branches the viewer opened, the selection and the picks.
 *
 * An edit of the framework (its name, its taxonomies, its scale) and "Refresh" reload the Competencies tab's pane, so the
 * bar, the root node and every competency's taxonomy are the server's again; the workspace is mounted afresh. Before the
 * reload the workspace holds what the viewer had opened, and the new mount takes it back when it shows the same framework,
 * opening the same branches (as many children loaded as before), selecting the same item, picking the same ones, in closed
 * branches too (pickreturn.ts), and giving the focus back to the item acted on, which the reload took away. Another framework
 * takes nothing.
 *
 * Node-local by nature: it lives in this page's module, for one reload. The tree is pure (tree.ts), so Jest pins
 * what is held without a DOM, and that only a mount takes it with a component that is drawn again.
 *
 * @module     local_dimensions/hubv2/carry
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */let o=null;const x=(n,r,t,p=null,a=[])=>{const m=r.expanded.filter(e=>r.nodes[e]!==void 0).map(e=>({id:e,pathids:d(r,e)})).sort((e,l)=>e.pathids.length-l.pathids.length),u={};return Object.entries(r.branches).forEach(([e,l])=>{u[Number(e)]=l.ids.length}),{frameworkid:n,expanded:m,loaded:u,selected:t!==null&&t!==i&&r.nodes[t]?{id:t,pathids:d(r,t)}:null,pane:p,picked:c(r,a)}},C=(n,r)=>n===null||n===document.body||n!==r&&r!==null&&n.contains(r),P=n=>{o=n},b=n=>{const r=o;return o=null,r&&r.frameworkid===n?r:null},k=n=>{const[r]=s(()=>({current:b(n)}));return r};export{x as carryOf,C as focusIsFree,P as hold,b as take,k as useCarried};
