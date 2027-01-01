import{useEffect as o,useRef as c}from"react";/**
/**
 * Whoever waits for something that will take the focus, and goes elsewhere meanwhile: it is theirs no more from then on, however
 * long it takes and wherever the focus is by the time it comes. What they type is for where they are, and on a card its letters
 * are commands.
 *
 * A layer that closes as the wait begins gives the focus back first: who waits is where they are once that is drawn.
 *
 * @module     local_dimensions/hubv2/usewenton
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const d=(n,r)=>{const t=c({waits:n,went:r});t.current={waits:n,went:r};const e=c(null);o(()=>{const u=({target:l})=>{e.current&&l!==e.current.had&&t.current.waits()&&(e.current=null,t.current.went())};return document.addEventListener("focusin",u),()=>document.removeEventListener("focusin",u)},[]),o(()=>{e.current=n()?e.current??{had:document.activeElement}:null})};export{d as useWentOn};
