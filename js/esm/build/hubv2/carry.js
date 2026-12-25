import{useState as s}from"react";import{ROOT as p,ancestors as d}from"./tree";/**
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
 * what is held without a DOM, and that only a mount takes it with a component that is drawn again.
 *
 * @module     local_dimensions/hubv2/carry
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */let t=null;const y=(r,n,l,a=null)=>{const m=n.expanded.filter(e=>n.nodes[e]!==void 0).map(e=>({id:e,pathids:d(n,e)})).sort((e,o)=>e.pathids.length-o.pathids.length),u={};return Object.entries(n.branches).forEach(([e,o])=>{u[Number(e)]=o.ids.length}),{frameworkid:r,expanded:m,loaded:u,selected:l!==null&&l!==p&&n.nodes[l]?{id:l,pathids:d(n,l)}:null,pane:a}},f=(r,n)=>r===null||r===document.body||r!==n&&n!==null&&r.contains(n),h=r=>{t=r},c=r=>{const n=t;return t=null,n&&n.frameworkid===r?n:null},x=r=>{const[n]=s(()=>({current:c(r)}));return n};export{y as carryOf,f as focusIsFree,h as hold,c as take,x as useCarried};
