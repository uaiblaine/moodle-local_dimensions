import{useEffect as u,useRef as m}from"react";import{asksForKeys as f}from"../hubv2/shortcuts";import{keyCommand as y,takesUndo as l}from"./commands";/**
 * The keys that are the whole tab's: the one that undoes the last thing done, and "?" for the list of the keys.
 *
 * The first is heard on the document, since the focus may be on nothing after a press; it is the tab's while the focus is in the
 * workspace or on nothing, in no text field and with nothing over the page. A list whose row took the key did its work already. "?"
 * is heard on a row and on the buttons of the bar alone (hubv2/shortcuts.ts asksForKeys()).
 *
 * @module     local_dimensions/plans/usetabkeys
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const p=a=>{const o=m(a);return o.current=a,u(()=>{const e=t=>{const{root:r,covered:s,undo:d}=o.current,n=t.target,c=n===document.body||r.current?.contains(n);!t.defaultPrevented&&c&&y(t,"list",!1)==="undo"&&l(n,s())&&d()&&t.preventDefault()};return document.addEventListener("keydown",e),()=>document.removeEventListener("keydown",e)},[]),e=>{const{covered:t,keys:r}=o.current;!e.defaultPrevented&&!t()&&f(e,e.target)&&(e.preventDefault(),r())}};export{p as useTabKeys};
