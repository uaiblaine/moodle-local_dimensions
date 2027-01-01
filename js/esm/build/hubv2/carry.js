import{useState as c}from"react";import{keptOf as b}from"./pickreturn";import{ROOT as f,ancestors as p}from"./tree";/**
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
 */let t=null;const P=(r,e,o,d=null,m=[],i=!1,u)=>{const s=e.expanded.filter(n=>e.nodes[n]!==void 0).map(n=>({id:n,pathids:p(e,n)})).sort((n,l)=>n.pathids.length-l.pathids.length),a={};return Object.entries(e.branches).forEach(([n,l])=>{a[Number(n)]=l.ids.length}),{frameworkid:r,expanded:s,loaded:a,selected:o!==null&&o!==f&&e.nodes[o]?{id:o,pathids:p(e,o)}:null,pane:d,picked:b(e,m),several:i,...u?{view:u}:{}}},k=(r,e)=>r===null||r===document.body||r!==e&&e!==null&&r.contains(e),O=r=>{t=r},y=r=>{const e=t;return t=null,e&&e.frameworkid===r?e:null},w=r=>{const[e]=c(()=>({current:y(r)}));return e};export{P as carryOf,k as focusIsFree,O as hold,y as take,w as useCarried};
