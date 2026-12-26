import{useEffect as c,useLayoutEffect as a,useRef as p}from"react";import{coverPage as f}from"./coverpage";import{escapeUse as i}from"./escape";/**
 * The workspace over the whole page: what is under it out of reach (coverpage.ts), and the Escape that gives the page back.
 *
 * Whose the key is (escape.ts) is noted as it goes down, before anybody acts on it, and the page comes back only if the key was
 * nobody else's and nobody took it. A key held down goes on being pressed after what it closed: it does not count.
 *
 * @module     local_dimensions/hubv2/useexpanded
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const v=(n,t,o)=>{const r=p(o);r.current=o,a(()=>t&&n.current?f(n.current):void 0,[n,t]),c(()=>{if(!t)return;let d=null;const s=e=>{d=e.key==="Escape"&&!e.repeat?i({...r.current.uses(),expanded:!0}):null},u=e=>{d==="expanded"&&!e.defaultPrevented&&(e.preventDefault(),r.current.leave())};return document.addEventListener("keydown",s,!0),document.addEventListener("keydown",u),()=>{document.removeEventListener("keydown",s,!0),document.removeEventListener("keydown",u)}},[t])};export{v as useExpanded};
