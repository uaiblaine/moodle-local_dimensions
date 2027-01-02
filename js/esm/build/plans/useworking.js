import{useMemo as u,useRef as i,useState as c}from"react";/**
 * Whether anything that was asked for is being written still: what draws the tab anew waits for it, or nobody would be told how it
 * ended.
 *
 * @module     local_dimensions/plans/useworking
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const m=()=>{const[t,n]=c(0),o=i(0),s=u(()=>{const r=e=>{o.current+=e,n(o.current)};return{busy:()=>o.current>0,hold:e=>(r(1),e.finally(()=>r(-1)))}},[]);return{working:t>0,...s}};export{m as useWorking};
