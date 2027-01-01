import{withinReach as E}from"./gestures";import{swallowClick as f}from"./usetreedrag";/**
 * A press on a pane that may become more than a click, heard before whoever else hears it: a rectangle over the map (usearea.ts),
 * or the press that relates two items (uselinkpress.ts).
 *
 * It is heard on the pane's box as it goes down, before React Flow and before React; what pans the map is stopped, and the click
 * that ends one that travelled can be kept from everybody. One that did not travel is what it always is: the click is its own. The
 * pointer is followed from the document, as the tree's drag does, and not by a capture: that can end with the button still down
 * (under ChromeDriver it does, between two moves), and what was begun with it.
 *
 * @module     local_dimensions/hubv2/mappress
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const h=(s,o)=>{let t=null,p=0,n="pressed";const u=()=>{t&&(n="spent",o.drops?.())},c=[["pointermove",e=>{const r={x:e.clientX,y:e.clientY};!t||p!==e.pointerId||n==="spent"||(n==="pressed"&&!E(t.from,r)&&(n="drawing",o.begins?.(t)),n==="drawing"&&o.follows?.(r,t))}],["pointerup",e=>{if(!t||p!==e.pointerId)return;const[r,i]=[t,n];d();const l={pointer:{x:e.clientX,y:e.clientY},at:e.timeStamp,travelled:i==="drawing"};(i==="spent"||o.ends(r,l))&&f()}],["pointercancel",e=>{t&&p===e.pointerId&&(u(),d())}],["keydown",e=>{t&&n==="drawing"&&e.key==="Escape"&&(e.preventDefault(),e.stopPropagation(),u())}]],d=()=>{t=null,n="pressed",c.forEach(([e,r])=>document.removeEventListener(e,r,!0))},m=e=>{const r=e.target,i={from:{x:e.clientX,y:e.clientY},at:e.timeStamp,target:r,item:r.closest(o.item)};t||!o.takes(e,i)||(t=i,p=e.pointerId,c.forEach(([l,v])=>document.addEventListener(l,v,!0)))},a=e=>{t&&(e.stopPropagation(),e.type==="mousedown"&&(t.item===null||e.shiftKey)&&e.preventDefault())};return s.addEventListener("pointerdown",m,!0),s.addEventListener("mousedown",a,!0),s.addEventListener("touchstart",a,{capture:!0,passive:!0}),{drawing:()=>t!==null&&n==="drawing",release:()=>{d(),o.drops?.(),s.removeEventListener("pointerdown",m,!0),s.removeEventListener("mousedown",a,!0),s.removeEventListener("touchstart",a,!0)}}};export{h as hearPresses};
