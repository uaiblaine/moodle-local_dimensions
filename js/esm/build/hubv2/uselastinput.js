import{useEffect as a,useState as d,useSyncExternalStore as c}from"react";import{CAPSULE as u}from"./focusreturn";import{isTextField as l}from"./gestures";/**
 * Whether the last thing pressed on the page was a key, for what is said of the keys to who uses them, as the browser's own
 * :focus-visible does for the ring. A key that only changes what another does is none, and neither is one typed in a field: a phone
 * has those too, and none of the others.
 *
 * Whoever shows it subscribes: the workspace itself is not drawn again for it.
 *
 * @module     local_dimensions/hubv2/uselastinput
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const m=["Shift","Control","Alt","Meta"],E=["ArrowDown","ArrowUp","ArrowLeft","ArrowRight","Tab","Enter","Escape"],f=`${u}, [data-region="link-search"], [data-region="made-list"], [data-region="sim-list"]`,y=()=>{const[e]=d(()=>{let o=!1;const r=new Set;return{keys:()=>o,subscribe:t=>(r.add(t),()=>{r.delete(t)}),take:t=>{t!==o&&(o=t,r.forEach(s=>s()))}}});return a(()=>{let o=!1;const r=n=>{const i=l(n.target)&&!E.includes(n.key);!m.includes(n.key)&&!i&&(o=!1,e.take(!0))},t=n=>{o=!0,n.target.closest?.(f)||e.take(!1)},s=n=>{n.detail>0&&o&&e.take(!1)};return document.addEventListener("keydown",r,!0),document.addEventListener("pointerdown",t,!0),document.addEventListener("click",s,!0),()=>{document.removeEventListener("keydown",r,!0),document.removeEventListener("pointerdown",t,!0),document.removeEventListener("click",s,!0)}},[e]),e},L=e=>c(e.subscribe,e.keys);export{L as useKeysLast,y as useLastInput};
