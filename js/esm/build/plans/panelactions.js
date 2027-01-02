import{toggleFold as p}from"../hubv2/panelstate";/**
 * What the panel asks of the workspace, of the workspace's own parts.
 *
 * @module     local_dimensions/plans/panelactions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const m=({template:s,uses:o,panes:i,folds:r,keep:t,layers:a,plans:n})=>({template:s,retryUsage:o.retry,hide:()=>i.hide("button"),fold:e=>t({folds:p(r,e)}),list:e=>t({list:e}),window:e=>a.open({kind:"usage",of:e}),about:()=>n.describe(null)});export{m as panelActionsOf};
