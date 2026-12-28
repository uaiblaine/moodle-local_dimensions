import{useEffect as s,useMemo as l,useRef as c}from"react";import{withinReach as u}from"./gestures";/**
 * Whether the person has done anything since a press but press again.
 *
 * An item that lies under the pointer at the next press may have come there by itself: a branch that opened, a line of words more
 * over the panes. It has not once the pointer went away and came back, the wheel turned, a finger scrolled or a key was pressed:
 * what is there then is what the person brought there.
 *
 * @module     local_dimensions/hubv2/usestill
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const i=["wheel","touchmove","keydown"],v=()=>{const o=c(null);return s(()=>{const e=()=>{o.current=null},r=t=>{o.current&&!u(o.current,{x:t.clientX,y:t.clientY})&&e()},n={capture:!0,passive:!0};return window.addEventListener("pointermove",r,n),i.forEach(t=>window.addEventListener(t,e,n)),()=>{window.removeEventListener("pointermove",r,n),i.forEach(t=>window.removeEventListener(t,e,n))}},[]),l(()=>({still:()=>o.current!==null,pressed:e=>{o.current={x:e.x,y:e.y}}}),[])};export{v as useStill};
