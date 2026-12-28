import{useEffect as P,useRef as w}from"react";import{ownsPress as y,withinReach as v}from"./gestures";import{hearPresses as R}from"./mappress";import{QUICK as g}from"./usetreedrag";/**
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
 */const k=({x:f,y:u},d,e)=>{const{left:a,right:c,top:l,bottom:s}=d.getBoundingClientRect();return f>=a-e&&f<=c+e&&u>=l-e&&u<=s+e},H=(f,u,d)=>{const e=w(d);e.current=d,P(()=>{const a=f.current;if(!u||!a)return;let[c,l]=[!1,!1],s={left:0,top:0};const b=(t,o)=>k(t,o,e.current.round?.()??0),L=()=>{const t=l;return[c,l]=[!1,!1],t};return R(a,{item:e.current.item,takes:({pointerType:t,button:o,ctrlKey:n,metaKey:r},{item:i,target:p})=>(s=i?.getBoundingClientRect()??s,t!=="touch"&&o===0&&!n&&!r&&i!==null&&e.current.idOf(i)!==null&&!y(p)),follows:(t,{item:o})=>{const{line:n,idOf:r}=e.current;if(!(!n||o===null)){if(!c&&!b(t,o)){const i=o.getBoundingClientRect();c=!0,l=n.begin(r(o),t,!v({x:s.left,y:s.top},{x:i.left,y:i.top}))}l&&n.follow(t)}},ends:({item:t,at:o},n)=>{if(!n.travelled||t===null)return!1;const{line:r,idOf:i}=e.current,p=i(t),m=L();return m&&n.at-o>=g&&r?.strayed(n.pointer)?r.drop():p!==null&&(n.at-o<g||b(n.pointer,t))?(m&&r?.drop(),e.current.press(p)):m&&r?.end(n.pointer),!0},drops:()=>{L()&&e.current.line?.drop()}}).release},[f,u])};export{H as useLinkPress};
