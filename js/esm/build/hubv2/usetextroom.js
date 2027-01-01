import{useLayoutEffect as i,useRef as l,useState as m}from"react";/**
 * How much room the window leaves the page's text, by the size of that text: a browser's larger letters make a wide window narrow
 * and a tall one low, which no media query tells of a size that the page itself sets.
 *
 * @module     local_dimensions/hubv2/usetextroom
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const d=30,u=17,a=()=>{const e=parseFloat(window.getComputedStyle(document.documentElement).fontSize)||16;return{low:window.innerHeight<=d*e,slim:window.innerWidth<=u*e}},c=e=>{const[t,r]=m({low:!1,slim:!1}),n=l(()=>{});return n.current=()=>{const{low:o,slim:s}=e?a():{low:!1,slim:!1};(o!==t.low||s!==t.slim)&&r({low:o,slim:s})},i(()=>n.current()),i(()=>{if(!e)return;const o=()=>n.current();return window.addEventListener("resize",o),()=>window.removeEventListener("resize",o)},[e]),t};export{c as useTextRoom};
