import{useEffect as s,useRef as a}from"react";import{bringIntoSight as f}from"../hubv2/scroller";/**
 * The one Tab stop of a pane of the Learning plans tab, its list or its competencies, and where the focus goes as its rows change.
 *
 * Every row is in the page, so nothing is waited for longer than the next draw. A row is `role="treeitem"` with its id in
/**
 * The open template's row as the list is first drawn: the list's pane may be taller than what the window shows, and the row under
 * the window's end, or cut by it. The pane alone scrolls for it, never the page, once, and not for whoever has done anything
 * meanwhile.
 *
 * @module     local_dimensions/plans/usefirstsight
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const i=["wheel","touchstart","pointerdown","keydown","focusin"],d=({list:o,open:c,rows:u})=>{const r=a(!1);s(()=>{const e=()=>{r.current=!0},t={capture:!0,passive:!0};return i.forEach(n=>window.addEventListener(n,e,t)),()=>i.forEach(n=>window.removeEventListener(n,e,t))},[]),s(()=>{if(r.current||u===0)return;r.current=!0;const e=o.current?.querySelector(`[role="treeitem"][data-key="${c}"]`),t=o.current?.parentElement;e&&t&&f(t,e,0,"never")})};export{d as useFirstSight};
