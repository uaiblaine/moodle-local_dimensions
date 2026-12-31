import{useEffect as E,useRef as m,useState as L}from"react";/**
 * Which cards have a finger on them, and what each showed as it came down. A browser tells every move of a finger to the element it
 * came down on, and to nobody once that has left the page: the map would stop under a finger that took its card past the edge of a
 * large one, or that pinched a card on the words, the box or the button a smaller zoom takes off it. And the map would never hear
 * that it was lifted. So the card stays, and as it was. A mouse is heard by the window.
 *
 * @module     local_dimensions/hubv2/usefingers
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const M=".react-flow__node",i=new Map,R=(d,a)=>{const[c,n]=L(i),p=m(a);return p.current=a,E(()=>{const r=d.current;if(!r)return;const e=new Map,u=({pointerType:o,pointerId:f,target:w})=>{const s=o==="touch"?w.closest(M)?.dataset.id:void 0;if(s!==void 0){const l=[...e.values()].find(([v])=>v===s);e.set(f,l??[s,p.current]),n(new Map(e.values()))}},t=({pointerId:o})=>{e.delete(o)&&n(e.size===0?i:new Map(e.values()))};return r.addEventListener("pointerdown",u,!0),window.addEventListener("pointerup",t,!0),window.addEventListener("pointercancel",t,!0),()=>{r.removeEventListener("pointerdown",u,!0),window.removeEventListener("pointerup",t,!0),window.removeEventListener("pointercancel",t,!0),n(i)}},[d]),c};export{M as CARD_NODE,R as useFingers};
