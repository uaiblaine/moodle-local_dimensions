import{useEffect as o,useState as a}from"react";import{focusIsFree as u}from"./carry";/**
 * Where the focus goes in the bar once the tab is drawn again: to the button that asked for it.
 *
 * Another structure or another context reloads the tab, and the bar with the button that was pressed goes. What asks for the
 * reload notes the button here, and the next workspace on the page takes the note, whatever it shows: another structure, or
 * none (EmptyHub.tsx). A reload that fails leaves the bar where it was and empties the note, or a later one would take it.
 *
 * What the reload keeps of the tree is carry.ts's.
 *
 * @module     local_dimensions/hubv2/barfocus
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */let n=null;const B=e=>{n=e},s=()=>{const e=n;return n=null,e},f=e=>Object.keys(e).find(t=>e[t].current!==null&&e[t].current===document.activeElement)??null,d=(e,t)=>{const[l]=a(()=>({place:s(),done:!1}));return o(()=>{const{place:c,done:r}=l;l.done=!0,!r&&c!==null&&u(document.activeElement,e.current)&&t(c)?.focus({preventScroll:!0})},[l,e]),l.place!==null};export{B as noteFocus,f as placeInBar,s as takeFocus,d as useBarFocus};
