import{useEffect as d,useMemo as m,useRef as w,useState as v}from"react";import{REDRAW_EVENT as f}from"./selection";import{whenFree as E}from"./whenfree";/**
 * Whoever is on the page answers when the tab is about to draw itself again: at once, or when what is open is closed.
 *
 * The tab asks by an event (selection.REDRAW_EVENT), since the one that asked for the drawing may be gone. The workspace over
 * a structure and the one with none (EmptyHub.tsx) both listen, each with what it may have open: with nobody listening the tab
 * draws at once, over a form being filled in or a list being read.
 *
 * @module     local_dimensions/hubv2/useredraw
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const k=(r,i)=>{const t=w(r);t.current=r;const[c,o]=v(!1),e=m(()=>E(()=>t.current.busy()),[]);return d(()=>e.settle(),[e,...i]),d(()=>{const s=n=>{n.preventDefault();const{task:l}=n.detail;let[a,u]=[!1,!1];e.run(()=>{a=!0,u&&o(!1),t.current.before?.(),l()}),a||(u=!0,o(!0))};return document.addEventListener(f,s),()=>document.removeEventListener(f,s)},[e]),c};export{k as useRedraw};
