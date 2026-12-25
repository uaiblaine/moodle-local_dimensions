import{useEffect as l}from"react";import{zoomValue as u}from"./viewportfeed";/**
 * The map's canvas carries its zoom for the stylesheet, written past React: a move of the view draws no card again.
 *
 * @module     local_dimensions/hubv2/usezoom
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const w="--local-dimensions-hubv2-zoom",y=(r,i,e,n)=>{l(()=>{const m=r.current;if(!i||!m)return;let p="";const o=s=>{const t=u(s.zoom);t!==p&&(p=t,m.style.setProperty(w,t))};o(e());const c=n(o),f=window.requestAnimationFrame(()=>o(e()));return()=>{c(),window.cancelAnimationFrame(f)}},[r,i,e,n])};export{y as useZoom};
