import{useState as c}from"react";import{keptOf as i}from"./pickreturn";import{ROOT as b,ancestors as a}from"./tree";/**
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
 */let t=null;const C=(e,r,l,d=null,p=[],m=!1)=>{const s=r.expanded.filter(n=>r.nodes[n]!==void 0).map(n=>({id:n,pathids:a(r,n)})).sort((n,o)=>n.pathids.length-o.pathids.length),u={};return Object.entries(r.branches).forEach(([n,o])=>{u[Number(n)]=o.ids.length}),{frameworkid:e,expanded:s,loaded:u,selected:l!==null&&l!==b&&r.nodes[l]?{id:l,pathids:a(r,l)}:null,pane:d,picked:i(r,p),several:m}},P=(e,r)=>e===null||e===document.body||e!==r&&r!==null&&e.contains(r),k=e=>{t=e},f=e=>{const r=t;return t=null,r&&r.frameworkid===e?r:null},O=e=>{const[r]=c(()=>({current:f(e)}));return r};export{C as carryOf,P as focusIsFree,k as hold,f as take,O as useCarried};
