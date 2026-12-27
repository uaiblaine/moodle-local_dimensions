import{useEffect as i,useState as a,useSyncExternalStore as d}from"react";import{isTextField as c}from"./gestures";/**
 * Whether the last thing pressed on the page was a key, for what is said of the keys to who uses them, as the browser's own
 * :focus-visible does for the ring. A key that only changes what another does is none, and neither is one typed in a field: a phone
 * has those too, and none of the others.
 *
 * Whoever shows it subscribes: the workspace itself is not drawn again for it.
 *
 * @module     local_dimensions/hubv2/uselastinput
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const u=["Shift","Control","Alt","Meta"],l=["ArrowDown","ArrowUp","ArrowLeft","ArrowRight","Tab","Enter","Escape"],E='[data-region="link-capsule"], [data-region="link-search"], [data-region="made-list"]',m=()=>{const[t]=a(()=>{let n=!1;const r=new Set;return{keys:()=>n,subscribe:o=>(r.add(o),()=>{r.delete(o)}),take:o=>{o!==n&&(n=o,r.forEach(e=>e()))}}});return i(()=>{const n=e=>{const s=c(e.target)&&!l.includes(e.key);!u.includes(e.key)&&!s&&t.take(!0)},r=e=>{e.target.closest?.(E)||t.take(!1)},o=e=>{e.detail>0&&t.take(!1)};return document.addEventListener("keydown",n,!0),document.addEventListener("pointerdown",r,!0),document.addEventListener("click",o,!0),()=>{document.removeEventListener("keydown",n,!0),document.removeEventListener("pointerdown",r,!0),document.removeEventListener("click",o,!0)}},[t]),t},p=t=>d(t.subscribe,t.keys);export{p as useKeysLast,m as useLastInput};
