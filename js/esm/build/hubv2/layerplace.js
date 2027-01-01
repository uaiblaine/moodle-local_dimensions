import{useEffect as l,useRef as s}from"react";/**
 * Putting a layer that is measured on the page where it goes.
 *
 * Safari on a phone was seen to leave a menu where it had been measured, at the window's corner, for the eye and for the finger,
 * until the next press. So a layer that is new is taken out of the page before it gets its place, and is laid out there as if it
 * had never been elsewhere. All of it before the first paint, and past React, which would write the place in a step of its own.
 *
 * @module     local_dimensions/hubv2/layerplace
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const i=(e,o,r)=>{const t=r&&!e.contains(document.activeElement);t&&(e.style.display="none",e.getBoundingClientRect()),Object.entries(o).forEach(([c,n])=>{e.style[c]=n===null?"":`${n}px`}),t&&(e.style.display="")},m=()=>{const e=s(!0);return l(()=>{e.current=!1},[]),e};export{i as putLayer,m as useFresh};
