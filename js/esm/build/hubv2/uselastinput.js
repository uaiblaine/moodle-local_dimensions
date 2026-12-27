import{useEffect as r,useState as a,useSyncExternalStore as i}from"react";/**
 * Whether the last thing pressed on the page was a key, for what is said of the keys to who uses them, as the browser's own
 * :focus-visible does for the ring. A key that only changes what another does is none.
 *
 * Whoever shows it subscribes: the workspace itself is not drawn again for it.
 *
 * @module     local_dimensions/hubv2/uselastinput
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const d=["Shift","Control","Alt","Meta"],u='[data-region="link-capsule"], [data-region="link-search"], [data-region="made-list"]',l=()=>{const[t]=a(()=>{let n=!1;const o=new Set;return{keys:()=>n,subscribe:e=>(o.add(e),()=>{o.delete(e)}),take:e=>{e!==n&&(n=e,o.forEach(s=>s()))}}});return r(()=>{const n=e=>{d.includes(e.key)||t.take(!0)},o=e=>{e.target.closest?.(u)||t.take(!1)};return document.addEventListener("keydown",n,!0),document.addEventListener("pointerdown",o,!0),()=>{document.removeEventListener("keydown",n,!0),document.removeEventListener("pointerdown",o,!0)}},[t]),t},v=t=>i(t.subscribe,t.keys);export{v as useKeysLast,l as useLastInput};
