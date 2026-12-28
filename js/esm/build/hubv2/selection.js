import{entryKey as a,survivorKey as p}from"./keynav";/**
 * The workspace's one selection and its layouts: what picking an item does, where each pane's Tab
 * stop sits after a change, and which panes a layout draws.
 *
 * The outline and the map are two projections of one store (Hub.tsx's Workspace): one tree, one
 * selected competency, one move in progress. Each pane keeps only its own Tab stop, and both stops
 * follow the selection while the focus is elsewhere, so Tab enters either pane at the competency the
 * other one selected (APG Tree View).
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/selection
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const l=["outline","map","both"],m="local_dimensions:hubv2-layout",i="local_dimensions:hubv2-redraw",f=e=>l.includes(e),c=e=>({outline:e!=="map",map:e!=="outline"}),b=(e,o,n,r,t,s)=>s?o.some(u=>u.key===t)?{key:t,refocus:!1}:{key:p(e,o,t),refocus:!0}:{key:a(n,o,r),refocus:!1};export{l as LAYOUTS,m as LAYOUT_EVENT,i as REDRAW_EVENT,f as isLayout,b as nextStop,c as panesOf};
