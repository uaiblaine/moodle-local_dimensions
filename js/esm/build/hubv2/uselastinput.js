import{useEffect as a,useState as d,useSyncExternalStore as c}from"react";import{isTextField as u}from"./gestures";/**
 * Whether the last thing pressed on the page was a key, for what is said of the keys to who uses them, as the browser's own
 * :focus-visible does for the ring. A key that only changes what another does is none, and neither is one typed in a field: a phone
 * has those too, and none of the others.
 *
 * Whoever shows it subscribes: the workspace itself is not drawn again for it.
 *
 * @module     local_dimensions/hubv2/uselastinput
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const l=["Shift","Control","Alt","Meta"],E=["ArrowDown","ArrowUp","ArrowLeft","ArrowRight","Tab","Enter","Escape"],k='[data-region="link-capsule"], [data-region="link-search"], [data-region="made-list"]',m=()=>{const[e]=d(()=>{let n=!1;const r=new Set;return{keys:()=>n,subscribe:t=>(r.add(t),()=>{r.delete(t)}),take:t=>{t!==n&&(n=t,r.forEach(s=>s()))}}});return a(()=>{let n=!1;const r=o=>{const i=u(o.target)&&!E.includes(o.key);!l.includes(o.key)&&!i&&(n=!1,e.take(!0))},t=o=>{n=!0,o.target.closest?.(k)||e.take(!1)},s=o=>{o.detail>0&&n&&e.take(!1)};return document.addEventListener("keydown",r,!0),document.addEventListener("pointerdown",t,!0),document.addEventListener("click",s,!0),()=>{document.removeEventListener("keydown",r,!0),document.removeEventListener("pointerdown",t,!0),document.removeEventListener("click",s,!0)}},[e]),e},p=e=>c(e.subscribe,e.keys);export{p as useKeysLast,m as useLastInput};
