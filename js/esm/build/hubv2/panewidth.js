/**
 * How a pane's divider changes its width: the keys, a drag, and the bounds of both. The outline (outlinewidth.ts) and the
 * panel (panelwidth.ts) each bring their own size; the divider that sizes them is one component (Splitter.tsx).
 *
 * A pane at the start of the page widens with the right arrow and one at its end with the left, and both mirror in a page
 * written right to left. The arrows move a step, Home and End go to the limits.
 *
 * A pane may have a second, softer bound, past which its neighbour would lose something (its rows' toolbar): the arrow
 * that widens and the drag stop there, and End goes past it. A pane already wider than that keeps its width, and never
 * jumps back to the bound.
 *
 * Pure: Jest pins it without a DOM.
 *
 * @module     local_dimensions/hubv2/panewidth
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const a=({minimum:e,maximum:t,room:n})=>Math.max(e,n>0?Math.min(t,Math.floor(n)):t),u=(e,t)=>{const n=Number.isFinite(t)?t:e.initial;return Math.round(Math.min(Math.max(n,e.minimum),a(e)))},m=(e,t,n)=>u(e,e.soft===void 0?t:Math.min(t,Math.max(e.soft,n))),o=e=>m(e,e.initial,e.minimum),s=(e,t,n,r)=>{const i=t.side==="start"===t.rtl?"ArrowLeft":"ArrowRight";switch(n){case"ArrowLeft":case"ArrowRight":return m(e,r+(n===i?e.step:-e.step),r);case"Home":return e.minimum;case"End":return a(e);default:return null}},p=(e,t,n,r)=>{const i=t.side==="start"===t.rtl?n.x-r:r-n.x;return m(e,n.width+i,n.width)};export{u as clampWidth,p as dragWidth,o as firstWidth,s as keyWidth,a as upperBound};
