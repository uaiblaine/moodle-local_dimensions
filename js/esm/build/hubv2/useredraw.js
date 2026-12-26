import{useEffect as s,useMemo as c,useRef as m}from"react";import{REDRAW_EVENT as u}from"./selection";import{whenFree as i}from"./whenfree";/**
 * Whoever is on the page answers when the tab is about to draw itself again: at once, or when what is open is closed.
 *
 * The tab asks by an event (selection.REDRAW_EVENT), since the one that asked for the drawing may be gone. The workspace over
 * a structure and the one with none (EmptyHub.tsx) both listen, each with what it may have open: with nobody listening the tab
 * draws at once, over a form being filled in or a list being read.
 *
 * @module     local_dimensions/hubv2/useredraw
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const p=(r,d)=>{const t=m(r);t.current=r;const e=c(()=>i(()=>t.current.busy()),[]);s(()=>e.settle(),[e,...d]),s(()=>{const o=n=>{n.preventDefault();const{task:a}=n.detail;e.run(()=>{t.current.before?.(),a()})};return document.addEventListener(u,o),()=>document.removeEventListener(u,o)},[e])};export{p as useRedraw};
