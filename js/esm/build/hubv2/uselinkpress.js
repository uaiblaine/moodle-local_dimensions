import{useEffect as P,useRef as w}from"react";import{ownsPress as v,withinReach as y}from"./gestures";import{hearPresses as R}from"./mappress";import{QUICK as g}from"./usetreedrag";/**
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
 */const k=({x:u,y:d},c,n)=>{const{left:m,right:a,top:s,bottom:f}=c.getBoundingClientRect();return u>=m-n&&u<=a+n&&d>=s-n&&d<=f+n},x=(u,d,c)=>{const n=w(c);n.current=c,P(()=>{const m=u.current;if(!d||!m)return;let[a,s]=[!1,!1],f={left:0,top:0};const b=(e,o)=>k(e,o,n.current.round?.()??0),L=()=>{const e=s;return[a,s]=[!1,!1],e};return R(m,{item:n.current.item,takes:({pointerType:e,button:o,ctrlKey:t,metaKey:r},{item:i,target:l})=>(f=i?.getBoundingClientRect()??f,e!=="touch"&&o===0&&!t&&!r&&i!==null&&n.current.idOf(i)!==null&&!v(l)),begins:({item:e})=>{e&&n.current.lands?.(e)},follows:(e,{item:o})=>{const{line:t,idOf:r,lands:i}=n.current;if(!(!t||o===null)){if(!a&&!b(e,o)){i?.(o);const l=o.getBoundingClientRect();a=!0,s=t.begin(r(o),e,!y({x:f.left,y:f.top},{x:l.left,y:l.top}))}s&&t.follow(e)}},ends:({item:e,at:o},t)=>{if(!t.travelled||e===null)return!1;const{line:r,idOf:i}=n.current,l=i(e),p=L();return p&&t.at-o>=g&&r?.strayed(t.pointer)?r.drop():l!==null&&(t.at-o<g||b(t.pointer,e))?(p&&r?.drop(),n.current.press(l,{...t.pointer,at:t.at})):p&&r?.end(t.pointer),!0},drops:()=>{L()&&n.current.line?.drop()}}).release},[u,d])};export{x as useLinkPress};
