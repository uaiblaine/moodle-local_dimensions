import{useEffect as n,useRef as t}from"react";/**
 * What waits for a layer to be out of the page.
 *
 * A dialogue gives the focus back as it goes (Dialog.tsx). What follows its closing, another dialogue, an editor, a row that leaves
 * the tree, has to come after that, or the focus would be given back to what it was taken from, or to what is no longer there.
 *
 * @module     local_dimensions/hubv2/whengone
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const u=r=>{const o=t([]);return n(()=>{r===null&&o.current.splice(0).forEach(e=>e())},[r]),n(()=>()=>o.current.splice(0).forEach(e=>e()),[]),()=>new Promise(e=>{o.current.push(e)})},s=(r,o)=>{const e=t(o);e.current=o,n(()=>{r&&e.current()},[r])};export{s as useClosedOver,u as useWhenGone};
