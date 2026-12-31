import{useCallback as T,useEffect as v,useRef as u,useState as w}from"react";import{caught as D,heldTo as K,rectOf as O,startsArea as S}from"./areapick";import{ownsPress as $}from"./gestures";import{hearPresses as B}from"./mappress";import{pageSight as N}from"./scroller";/**
 * Picking by area on the map: the tool that turns it on, and the rectangle while it is drawn (areapick.ts decides what it means).
 *
 * The press is heard before React Flow hears it (mappress.ts), and the click that ends a rectangle reaches nobody, so nothing is
 * selected by it. A press that did not travel is what it always is, but on the empty map with the tool on, where it does nothing: a
 * rectangle that failed must not change what the panel describes.
 *
 * One that is drawn as the cards take other places is given up: what is under it is no longer what the person drew it round.
 *
 * The rectangle is placed past React, since it follows the pointer; what it touches is told only when that changes.
 *
 * @module     local_dimensions/hubv2/usearea
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const q=".react-flow__renderer",V=".react-flow__node",j="(any-pointer: fine)",F=()=>{const[l,n]=w(()=>window.matchMedia(j).matches);return v(()=>{const c=window.matchMedia(j),i=()=>n(c.matches);return c.addEventListener("change",i),()=>c.removeEventListener("change",i)},[]),l},Q=(l,n,c)=>{const i=F(),[C,R]=w(!1),[H,p]=w(null),d=C&&n&&i,m=u(d);m.current=d;const{laid:L}=c,a=u(c);a.current=c;const P=u(null),A=u(null),y=u({x:0,y:0}),h=u({x:0,y:0});v(()=>{(!n||!i)&&R(!1)},[n,i]);const b=T(()=>{const[t,r]=[P.current,l.current?.getBoundingClientRect()];if(t&&r){const s=O(y.current,h.current);t.style.left=`${s.x-r.left}px`,t.style.top=`${s.y-r.top}px`,t.style.width=`${s.width}px`,t.style.height=`${s.height}px`}},[l]);v(()=>{const t=l.current;if(!n||!t)return;let r=[];const s=o=>{const[e,f]=[t.getBoundingClientRect(),N(t)];h.current=K(o,{left:e.left,right:e.right,top:Math.max(e.top,f.top),bottom:Math.min(e.bottom,f.bottom)});const M=t.querySelector(".react-flow")?.getBoundingClientRect()??e,g=O(y.current,h.current),x=D({...g,x:g.x-M.left,y:g.y-M.top},a.current.boxes(),a.current.viewport());b(),x.join()!==r.join()&&(r=x,p(x))},E=()=>{r=[],p(null)},k=B(t,{item:V,takes:(o,e)=>(y.current=e.from,S({pointer:o.pointerType,button:o.button,shift:o.shiftKey,other:o.ctrlKey||o.metaKey||o.altKey,tool:m.current,may:a.current.may(),onmap:e.target.closest(q)!==null&&!$(e.target)})),begins:()=>p([]),follows:s,ends:(o,e)=>{if(!e.travelled)return m.current&&o.item===null;s(e.pointer);const f=r;return E(),f.length>0&&a.current.pick(f),!0},drops:E});return A.current=k,k.release},[l,n,L,b]);const _=T(()=>m.current||A.current?.drawing()===!0,[]);return{offered:i,on:d,touched:H,turn:R,active:_,layer:P,place:b}};export{Q as useArea};
