import{useEffect as g,useRef as w}from"react";import{ownsPress as y,withinReach as v}from"./gestures";import{hearPresses as R}from"./mappress";import{QUICK as P}from"./usetreedrag";/**
 * A press on an item of a pane while a press links two (uselinkmode.ts), for a hand that does not stay still: let go of on the item
 * it began on, or anywhere before QUICK has passed, it is a press on that item however far it went. Two presses are the way of
 * linking for whom a drag is hard.
 *
 * On the map one that leaves its card draws a line (useconnector.ts), and never before: a hand that trembles on a card would have
 * it flicker, and whoever was chosen let go of for a moment.
 *
 * It keeps the map where it is, which would go with the pointer from a card; a finger moves the map as ever, and its press is the
 * click the browser makes of it. A press that did not travel is that click too, so there is one way in for a mouse, a finger and
 * what presses for somebody.
 *
 * @module     local_dimensions/hubv2/uselinkpress
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const k=({x:f,y:u},d,t)=>{const{left:a,right:c,top:l,bottom:s}=d.getBoundingClientRect();return f>=a-t&&f<=c+t&&u>=l-t&&u<=s+t},H=(f,u,d)=>{const t=w(d);t.current=d,g(()=>{const a=f.current;if(!u||!a)return;let[c,l]=[!1,!1],s={left:0,top:0};const b=(n,o)=>k(n,o,t.current.round?.()??0),L=()=>{const n=l;return[c,l]=[!1,!1],n};return R(a,{item:t.current.item,takes:({pointerType:n,button:o,ctrlKey:e,metaKey:r},{item:i,target:m})=>(s=i?.getBoundingClientRect()??s,n!=="touch"&&o===0&&!e&&!r&&i!==null&&t.current.idOf(i)!==null&&!y(m)),follows:(n,{item:o})=>{const{line:e,idOf:r}=t.current;if(!(!e||o===null)){if(!c&&!b(n,o)){const i=o.getBoundingClientRect();c=!0,l=e.begin(r(o),n,!v({x:s.left,y:s.top},{x:i.left,y:i.top}))}l&&e.follow(n)}},ends:({item:n,at:o},e)=>{if(!e.travelled||n===null)return!1;const{line:r,idOf:i}=t.current,m=i(n),p=L();return p&&e.at-o>=P&&r?.strayed(e.pointer)?r.drop():m!==null&&(e.at-o<P||b(e.pointer,n))?(p&&r?.drop(),t.current.press(m,{...e.pointer,at:e.at})):p&&r?.end(e.pointer),!0},drops:()=>{L()&&t.current.line?.drop()}}).release},[f,u])};export{H as useLinkPress};
