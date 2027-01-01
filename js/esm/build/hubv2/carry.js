import{useState as b}from"react";import{keptOf as y}from"./pickreturn";import{ROOT as f,ancestors as a}from"./tree";/**
 * What the workspace keeps across a reload of its pane: the branches the viewer opened, the selection and the picks.
 *
 * An edit of the framework (its name, its taxonomies, its scale) and "Refresh" reload the Competencies tab's pane, so the bar,
 * the root node and every competency's taxonomy are the server's again; the workspace is mounted afresh. Before the reload the
 * workspace holds what the viewer had opened, and the new mount takes it back when it shows the same framework, opening the same
 * branches (as many children loaded as before), selecting the same item, picking the same ones, in closed branches too
 * (pickreturn.ts), with the map showing what it did, whatever is saved, and giving the focus back to the item acted on, which the
 * reload took away. Another framework takes nothing.
 *
 * Node-local by nature: it lives in this page's module, for one reload. The tree is pure (tree.ts), so Jest pins
 * what is held without a DOM, and that only a mount takes it with a component that is drawn again.
 *
 * @module     local_dimensions/hubv2/carry
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const g=e=>e?.only??(e?.view?.only?{id:e.view.only,name:""}:null);let d=null;const k=(e,n,l,p=null,i=[],s=!1,t)=>{const c=n.expanded.filter(r=>n.nodes[r]!==void 0).map(r=>({id:r,pathids:a(n,r)})).sort((r,u)=>r.pathids.length-u.pathids.length),m={};Object.entries(n.branches).forEach(([r,u])=>{m[Number(r)]=u.ids.length});const o=t?.only??null;return{frameworkid:e,expanded:c,loaded:m,selected:l!==null&&l!==f&&n.nodes[l]?{id:l,pathids:a(n,l)}:null,pane:p,picked:y(n,i),several:s,...t?{view:t}:{},...o!==null&&n.nodes[o]?{only:{id:o,pathids:a(n,o),name:n.nodes[o].shortname}}:{}}},w=(e,n)=>e===null||e===document.body||e!==n&&n!==null&&e.contains(n),O=e=>{d=e},h=e=>{const n=d;return d=null,n&&n.frameworkid===e?n:null},E=e=>{const[n]=b(()=>({current:h(e)}));return n};export{g as carriedBranch,k as carryOf,w as focusIsFree,O as hold,h as take,E as useCarried};
