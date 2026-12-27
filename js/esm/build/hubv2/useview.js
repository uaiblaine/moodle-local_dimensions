import{useCallback as l,useEffect as v,useLayoutEffect as f,useMemo as M,useRef as w,useState as y}from"react";import{keepMapLeft as N,keepView as R,keptView as T,mapLeft as g}from"./panelstate";import{siteBarHeight as B}from"./scroller";import{LAYOUT_EVENT as V,isLayout as h,panesOf as k}from"./selection";/**
 * Which of the workspace's views is drawn, and whether pressing one keeps it.
 *
 * The one chosen on a page wide enough is the person's: the tab, the address and the preference follow it. A workspace too narrow
 * for its panes side by side shows one of them at a time, and what is pressed there is written nowhere: it lasts for the visit
 * (panelstate.ts), and a page made wide again shows what was chosen there.
 *
 * The inline editor lives in the outline with the words typed in it. A width that changes does not take the outline from under
 * it: the view waits for it to close. A press on another view does, as it always did.
 *
 * @module     local_dimensions/hubv2/useview
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const C=(e,o,r,u=!1)=>{const t=r?o??(e==="both"?"outline":e):e;return u&&t==="map"?"outline":t},H=()=>{const[e,o]=y(T);v(()=>R(e),[e]);const r=l(u=>o(t=>({...t,...u})),[]);return{view:e,keep:r}},W=(e,o)=>{const[r,u]=y(o);return f(()=>{const t=e.current;if(!t)return;const n=()=>u(t.clientWidth);n();const a=new ResizeObserver(n);return a.observe(t),()=>a.disconnect()},[e]),r},z=(e,o,r)=>M(()=>e&&!o&&r>0?B():0,[e,o,r]),A=e=>{const{opened:o,stacked:r,holds:u,narrow:t}=e,[n,a]=y(h(o)?o:"map"),p=w(e);p.current=e;const b=C(n,t,r,u),m=w(!1),L=w(!1),c=l(s=>{m.current=!0,k(s).outline||p.current.letGo()},[]);v(()=>{const s=d=>{const i=d.detail?.layout;h(i)&&(c(i),a(i))};return document.addEventListener(V,s),()=>document.removeEventListener(V,s)},[c]);const{map:E}=k(b);f(()=>()=>{L.current=!m.current},[E]),f(()=>{m.current=!1});const x=l(s=>{const{stacked:d,keep:i,show:K}=p.current;if(d){s!=="both"&&(c(s),i({narrow:s}));return}K(s).catch(()=>{c(s),a(s)})},[c]),O=l(()=>p.current.stacked||L.current,[]);return{chosen:n,layout:b,switchTo:x,returns:O}},U=(e,o,r,u)=>{const t=w({current:r,returns:u});return t.current={current:r,returns:u},v(()=>o(n=>N({frameworkid:e,view:n,current:t.current.current()})),[e,o]),l(()=>{const n=t.current.returns()?g(e):null;return n&&{view:n.view,follow:n.current!==t.current.current()}},[e])};export{C as drawnLayout,H as useKeptView,U as useMapLeft,z as useSiteBar,W as useStackedRoom,A as useView};
