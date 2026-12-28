import{useEffect as l}from"react";import{zoomValue as u}from"./viewportfeed";/**
 * The map's canvas carries its zoom for the stylesheet, written past React: a move of the view draws no card again. As a number to
 * divide by, and as an attribute for what is another shape at one step than at the next (cardstep.ts).
 *
 * @module     local_dimensions/hubv2/usezoom
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const a="--local-dimensions-hubv2-zoom",w="data-zoomstep",y=(i,n,t,m)=>{l(()=>{const o=i.current;if(!n||!o)return;let p="";const r=f=>{const e=u(f.zoom);e!==p&&(p=e,o.style.setProperty(a,e),o.setAttribute(w,e))};r(t());const s=m(r),c=window.requestAnimationFrame(()=>r(t()));return()=>{s(),window.cancelAnimationFrame(c)}},[i,n,t,m])};export{y as useZoom};
