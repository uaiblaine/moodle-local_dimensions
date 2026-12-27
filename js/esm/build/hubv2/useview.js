import{useCallback as p,useEffect as y,useLayoutEffect as f,useMemo as K,useRef as w,useState as v}from"react";import{keepMapLeft as g,keepView as N,keptView as R,mapLeft as T,mapStood as B}from"./panelstate";import{siteBarHeight as S}from"./scroller";import{LAYOUT_EVENT as V,isLayout as h,panesOf as k}from"./selection";/**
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
 */const C=(e,o,r,u=!1)=>{const t=r?o??(e==="both"?"outline":e):e;return u&&t==="map"?"outline":t},W=()=>{const[e,o]=v(R);y(()=>N(e),[e]);const r=p(u=>o(t=>({...t,...u})),[]);return{view:e,keep:r}},z=(e,o)=>{const[r,u]=v(o);return f(()=>{const t=e.current;if(!t)return;const n=()=>u(t.clientWidth);n();const a=new ResizeObserver(n);return a.observe(t),()=>a.disconnect()},[e]),r},A=(e,o,r)=>K(()=>e&&!o&&r>0?S():0,[e,o,r]),U=e=>{const{opened:o,stacked:r,holds:u,narrow:t}=e,[n,a]=v(h(o)?o:"map"),l=w(e);l.current=e;const b=C(n,t,r,u),m=w(!1),L=w(!1),i=p(s=>{m.current=!0,k(s).outline||l.current.letGo()},[]);y(()=>{const s=d=>{const c=d.detail?.layout;h(c)&&(i(c),a(c))};return document.addEventListener(V,s),()=>document.removeEventListener(V,s)},[i]);const{map:M}=k(b);f(()=>()=>{L.current=!m.current},[M]),f(()=>{m.current=!1});const E=p(s=>{const{stacked:d,keep:c,show:O}=l.current;if(d){s!=="both"&&(i(s),c({narrow:s}));return}O(s).catch(()=>{i(s),a(s)})},[i]),x=p(()=>l.current.stacked||L.current,[]);return{chosen:n,layout:b,switchTo:E,returns:x}},Y=(e,o,r,u)=>{const t=w({current:r,returns:u});return t.current={current:r,returns:u},y(()=>o(n=>g({frameworkid:e,view:n,current:t.current.current()})),[e,o]),p(()=>{const n=t.current.returns()?T(e):null;return n&&{view:n.view,stood:B(),follow:n.current!==t.current.current()}},[e])};export{C as drawnLayout,W as useKeptView,Y as useMapLeft,A as useSiteBar,z as useStackedRoom,U as useView};
