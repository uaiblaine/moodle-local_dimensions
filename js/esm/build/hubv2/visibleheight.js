import{useLayoutEffect as s,useRef as h}from"react";/**
 * How tall the window really is, for what must stay whole in it: a dialogue's foot, the hits of a search.
 *
 * A phone lays its keyboard over the page, and its browser's bars too, without making the window of the page's layout any
 * shorter: what is fixed to that window's foot is then under them. What is in sight is the visual viewport, which a pinch makes
 * small as well, with nothing covered. Its height times its scale is the same for a pinch and less for a keyboard.
 *
 * Dialog.tsx and Popover.tsx call it, which hold fields. A menu has none, and keeps the layout's window.
 *
 * @module     local_dimensions/hubv2/visibleheight
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const c="--local-dimensions-hubv2-window",r=()=>{const e=window.visualViewport;if(!e)return{height:window.innerHeight,top:0};const t=Math.abs(e.scale-1)>.01;return{height:Math.round(Math.min(window.innerHeight,e.height*e.scale)),top:t?0:Math.round(e.offsetTop)}},u=e=>{const t=h(e);t.current=e,s(()=>{const n=window.visualViewport;if(!n)return;let i=0;const o=()=>{i===0&&(i=window.requestAnimationFrame(()=>{i=0,t.current(r())}))};return t.current(r()),n.addEventListener("resize",o),n.addEventListener("scroll",o),()=>{window.cancelAnimationFrame(i),n.removeEventListener("resize",o),n.removeEventListener("scroll",o)}},[])};export{c as WINDOW,r as inSight,u as useInSight};
