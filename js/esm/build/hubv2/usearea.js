import{useCallback as T,useEffect as v,useRef as a,useState as w}from"react";import{caught as D,heldTo as K,rectOf as O,startsArea as S}from"./areapick";import{ownsPress as $}from"./gestures";import{hearPresses as B}from"./mappress";import{pageSight as N}from"./scroller";/**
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
 */const q=".react-flow__renderer",V=".react-flow__node",j="(any-pointer: fine)",F=()=>{const[l,n]=w(()=>window.matchMedia(j).matches);return v(()=>{const c=window.matchMedia(j),s=()=>n(c.matches);return c.addEventListener("change",s),()=>c.removeEventListener("change",s)},[]),l},Q=(l,n,c)=>{const s=F(),[C,R]=w(!1),[H,d]=w(null),p=C&&n&&s,m=a(p);m.current=p;const{laid:L}=c,u=a(c);u.current=c;const P=a(null),k=a(null),y=a({x:0,y:0}),h=a({x:0,y:0});v(()=>{(!n||!s)&&R(!1)},[n,s]);const b=T(()=>{const[o,r]=[P.current,l.current?.getBoundingClientRect()];if(o&&r){const i=O(y.current,h.current);o.style.left=`${i.x-r.left}px`,o.style.top=`${i.y-r.top}px`,o.style.width=`${i.width}px`,o.style.height=`${i.height}px`}},[l]);v(()=>{const o=l.current;if(!n||!o)return;let r=[];const i=e=>{const[t,f]=[o.getBoundingClientRect(),N(o)];h.current=K(e,{left:t.left,right:t.right,top:Math.max(t.top,f.top),bottom:Math.min(t.bottom,f.bottom)});const M=o.querySelector(".react-flow")?.getBoundingClientRect()??t,g=O(y.current,h.current),x=D({...g,x:g.x-M.left,y:g.y-M.top},u.current.boxes(),u.current.viewport());b(),x.join()!==r.join()&&(r=x,d(x))},A=()=>{r=[],d(null)},E=B(o,{item:V,takes:(e,t)=>(y.current=t.from,S({pointer:e.pointerType,button:e.button,shift:e.shiftKey,other:e.ctrlKey||e.metaKey||e.altKey,tool:m.current,may:u.current.may(),onmap:t.target.closest(q)!==null&&!$(t.target)})),begins:({item:e})=>{u.current.lands?.(e?.dataset.id??null),d([])},follows:i,ends:(e,t)=>{if(!t.travelled)return m.current&&e.item===null;i(t.pointer);const f=r;return A(),f.length>0&&u.current.pick(f),!0},drops:A});return k.current=E,E.release},[l,n,L,b]);const _=T(()=>m.current||k.current?.drawing()===!0,[]);return{offered:s,on:p,touched:H,turn:R,active:_,layer:P,place:b}};export{Q as useArea};
