/**
 * How the keyboard walks a list of a popover: the context's, one button a row, and the structures', whose rows have their own
 * buttons after the name.
 *
 * The list is a grid with one Tab stop: a screen reader keeps the arrows for itself in a list of buttons, and hands them on in
 * a grid. Down and Up change the row and stay in the column, on the name where the row has no such button; the arrows sideways
 * walk a row's own buttons, the other way round in a page written right to left. Nothing wraps: the list may be a page of many.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/pickgrid
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const m=(o,e)=>e.key==="ArrowDown"&&!e.altKey&&o>0?{row:0,column:0}:null,a=(o,e,r,c)=>{if(r.altKey||r.ctrlKey||r.metaKey||r.shiftKey)return null;const l=n=>({to:"cell",cell:{row:n,column:e.column<o[n]?e.column:0}}),t=o.length-1,u=c?"ArrowLeft":"ArrowRight";switch(r.key){case"ArrowDown":return l(Math.min(e.row+1,t));case"ArrowUp":return e.row===0?{to:"search"}:l(e.row-1);case"Home":return l(0);case"End":return l(t);case"ArrowLeft":case"ArrowRight":{const n=e.column+(r.key===u?1:-1);return{to:"cell",cell:{row:e.row,column:Math.max(0,Math.min(n,o[e.row]-1))}}}default:return null}};export{m as enterGrid,a as gridStep};
