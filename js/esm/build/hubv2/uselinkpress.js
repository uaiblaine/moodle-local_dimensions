import{useEffect as L,useRef as P}from"react";import{ownsPress as w}from"./gestures";import{hearPresses as g}from"./mappress";import{QUICK as k}from"./usetreedrag";/**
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
 */const v=({x:l,y:s},u,e)=>{const{left:c,right:f,top:o,bottom:d}=u.getBoundingClientRect();return l>=c-e&&l<=f+e&&s>=o-e&&s<=d+e},I=(l,s,u)=>{const e=P(u);e.current=u,L(()=>{const c=l.current;if(!s||!c)return;let[f,o]=[!1,!1];const d=(n,r)=>v(n,r,e.current.round?.()??0),p=()=>{const n=o;return[f,o]=[!1,!1],n};return g(c,{item:e.current.item,takes:({pointerType:n,button:r,ctrlKey:t,metaKey:i},{item:m,target:a})=>n!=="touch"&&r===0&&!t&&!i&&m!==null&&e.current.idOf(m)!==null&&!w(a),follows:(n,{item:r})=>{const{line:t,idOf:i}=e.current;!t||r===null||(!f&&!d(n,r)&&(f=!0,o=t.begin(i(r))),o&&t.follow(n))},ends:({item:n,at:r},t)=>{if(!t.travelled||n===null)return!1;const{line:i,idOf:m}=e.current,a=m(n),b=p();return a!==null&&(t.at-r<k||d(t.pointer,n))?(b&&i?.drop(),e.current.press(a)):b&&i?.end(t.pointer),!0},drops:()=>{p()&&e.current.line?.drop()}}).release},[l,s])};export{I as useLinkPress};
