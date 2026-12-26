import{useEffect as c,useRef as u}from"react";import{escapeUse as p}from"./escape";/**
 * The Escape that ends the area tool or the picks, wherever the focus is in the workspace, and on nothing at all: the tool's button
 * is pressed with a mouse, to which WebKit gives no focus.
 *
 * Whose the key is (escape.ts) is noted as it goes down, before anybody acts on it, as the workspace over the whole page does
 * (useexpanded.ts): one Escape ends one thing. A key held down goes on being pressed after what it ended: it does not count.
 *
 * @module     local_dimensions/hubv2/useescape
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const l=(s,o)=>{const t=u(o);t.current=o,c(()=>{if(!s)return;let n=null;const d=e=>{n=e.key==="Escape"&&!e.repeat?p({...t.current.uses(),expanded:!1}):null},r=e=>{const a=n===null?void 0:t.current.ends[n];a&&!e.defaultPrevented&&(e.preventDefault(),a())};return document.addEventListener("keydown",d,!0),document.addEventListener("keydown",r),()=>{document.removeEventListener("keydown",d,!0),document.removeEventListener("keydown",r)}},[s])};export{l as useEscape};
