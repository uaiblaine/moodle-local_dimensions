import{ROOT as p,ancestors as d}from"./tree";/**
 * What the workspace keeps across a reload of its pane: the branches the viewer opened and the selection.
 *
 * An action on the framework (an edit of its name or taxonomies, its scale, its visibility, a duplicate) reloads
 * the Competencies tab's pane, so the framework select, the root node and every competency's taxonomy are the
 * server's again; the workspace is mounted afresh. Before the reload the workspace holds what the viewer had
 * opened, and the new mount takes it back when it shows the same framework, opening the same branches (as
 * many children loaded as before), selecting the same item and giving the focus back to the item acted on, which
 * the reload took away. Another framework takes nothing.
 *
 * Node-local by nature: it lives in this page's module, for one reload. The tree is pure (tree.ts), so Jest pins
 * what is held without a DOM.
 *
 * @module     local_dimensions/hubv2/carry
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */let u=null;const b=(e,n,l,a=null)=>{const m=n.expanded.filter(r=>n.nodes[r]!==void 0).map(r=>({id:r,pathids:d(n,r)})).sort((r,o)=>r.pathids.length-o.pathids.length),t={};return Object.entries(n.branches).forEach(([r,o])=>{t[Number(r)]=o.ids.length}),{frameworkid:e,expanded:m,loaded:t,selected:l!==null&&l!==p&&n.nodes[l]?{id:l,pathids:d(n,l)}:null,pane:a}},c=(e,n)=>e===null||e===document.body||e!==n&&n!==null&&e.contains(n),i=e=>{u=e},h=e=>{const n=u;return u=null,n&&n.frameworkid===e?n:null};export{b as carryOf,c as focusIsFree,i as hold,h as take};
