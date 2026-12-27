import{useEffect as r,useState as o}from"react";/**
 * What is worth saying of a wait: its words, once it has lasted a while. An answer that comes at once is not announced, or whoever
 * listens would hear of every branch that opens.
 *
 * @module     local_dimensions/hubv2/useslowly
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const s=500,c=t=>{const[e,n]=o("");return r(()=>{if(t==="")return;const i=window.setTimeout(()=>n(t),s);return()=>{window.clearTimeout(i),n("")}},[t]),e===t?e:""};export{s as SLOW,c as useSlowly};
