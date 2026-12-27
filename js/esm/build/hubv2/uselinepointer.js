import{useEffect as E,useRef as v,useState as L}from"react";import{ownsPress as P}from"./gestures";import{REACH as x,linesAt as w}from"./relationlines";/**
 * Which relation's line is under the pointer.
 *
 * No line hears the pointer (graph.ts EDGE): the map asks where it is, once a frame, and tells only a change. A finger points at
 * nothing before it presses.
 *
 * @module     local_dimensions/hubv2/uselinepointer
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const b=".react-flow__renderer",A=".react-flow__node",R=e=>e.closest(b)!==null&&e.closest(A)===null&&!P(e),g=(e,o,n,c)=>{const l=(e.querySelector(".react-flow")??e).getBoundingClientRect();return w({x:(o.x-l.left-n.x)/n.zoom,y:(o.y-l.top-n.y)/n.zoom},c,x/n.zoom)},h=(e,o)=>{const[n,c]=L(null),l=v(o);l.current=o;const u=o.lines.length>0;return E(()=>{const t=e.current;if(!u||!t)return;let m=0,p=null;const a=()=>{m=0;const{lines:i,read:d,may:f}=l.current,s=p,y=s!==null&&s.buttons===0&&R(s.target)&&f();c(y?g(t,{x:s.clientX,y:s.clientY},d(),i)[0]??null:null)},r=i=>{p=i.pointerType==="touch"||i.type==="pointerleave"?null:i,m=m||window.requestAnimationFrame(a)};return t.addEventListener("pointermove",r),t.addEventListener("pointerdown",r),t.addEventListener("pointerleave",r),()=>{t.removeEventListener("pointermove",r),t.removeEventListener("pointerdown",r),t.removeEventListener("pointerleave",r),window.cancelAnimationFrame(m),c(null)}},[e,u]),n};export{R as isGround,g as linesUnder,h as useLinePointer};
