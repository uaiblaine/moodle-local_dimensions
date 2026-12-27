import{useLayoutEffect as c,useRef as a}from"react";/**
 * How tall the window really is, for what must stay whole in it: a dialogue's foot, the hits of a search.
 *
 * A phone lays its keyboard over the page, and its browser's bars too, without making the window of the page's layout any
 * shorter: what is fixed to that window's foot is then under them. What is in sight is the visual viewport, which a pinch makes
 * small as well, with nothing covered. Its height times its scale is the same for a pinch and less for a keyboard.
 *
 * Dialog.tsx and Popover.tsx call it, which hold fields. A menu has none, and keeps the layout's window. How low the window is for
 * a dialogue is measured here too, and not by a media query: that one reads the layout's window, which a keyboard leaves as tall.
 *
 * @module     local_dimensions/hubv2/visibleheight
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const d="--local-dimensions-hubv2-window",u="local-dimensions-hubv2-scrim--low",l="local-dimensions-hubv2-scrim--least",h=[[u,30],[l,15]],w=(e,t)=>{const n=parseFloat(getComputedStyle(document.documentElement).fontSize)||16;return h.filter(([o,i])=>{const s=e.classList.contains(o);return e.classList.toggle(o,t<=i*n)!==s}).length>0},r=()=>{const e=window.visualViewport;if(!e)return{height:window.innerHeight,top:0};const t=Math.abs(e.scale-1)>.01;return{height:Math.round(Math.min(window.innerHeight,e.height*e.scale)),top:t?0:Math.round(e.offsetTop)}},g=e=>{const t=a(e);t.current=e,c(()=>{const n=window.visualViewport;if(!n)return;let o=0;const i=()=>{o===0&&(o=window.requestAnimationFrame(()=>{o=0,t.current(r())}))};return t.current(r()),n.addEventListener("resize",i),n.addEventListener("scroll",i),()=>{window.cancelAnimationFrame(o),n.removeEventListener("resize",i),n.removeEventListener("scroll",i)}},[])};export{l as LEAST,u as LOW,d as WINDOW,r as inSight,w as markLow,g as useInSight};
