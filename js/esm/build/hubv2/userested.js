import{useEffect as s,useRef as c}from"react";import{track as d}from"./pending";/**
 * Runs a search once the text in its field has rested.
 *
 * @module     local_dimensions/hubv2/userested
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const u=300,f=(e,t)=>{const o=c(t);o.current=t,s(()=>{let n=()=>{};return d("linkswindow",new Promise(r=>{const i=window.setTimeout(()=>{o.current(),r()},e===""?0:u);n=()=>{window.clearTimeout(i),r()}})).catch(()=>null),()=>n()},[e])};export{u as DEBOUNCE_MS,f as useRested};
