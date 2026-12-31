import{useCallback as p,useEffect as v,useLayoutEffect as f,useMemo as K,useRef as w,useState as y}from"react";import{keepMapLeft as B,keepView as N,keptView as R,mapLeft as M,mapStood as T}from"./panelstate";import{siteBarHeight as S}from"./scroller";import{LAYOUT_EVENT as h,isLayout as V,panesOf as k}from"./selection";/**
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
 */const C=(e,t,o,a=!1)=>{const r=o?t??(e==="both"?"outline":e):e;return a&&r==="map"?"outline":r},W=()=>{const[e,t]=y(R);v(()=>N(e),[e]);const o=p(a=>t(r=>({...r,...a})),[]);return{view:e,keep:o}},z=(e,t)=>{const[o,a]=y(t);return f(()=>{const r=e.current;if(!r)return;const n=()=>a(r.clientWidth);n();const s=new ResizeObserver(n);return s.observe(r),()=>s.disconnect()},[e]),o},A=(e,t,o)=>K(()=>e&&!t&&o>0?S():0,[e,t,o]),U=e=>{const{opened:t,stacked:o,holds:a,narrow:r}=e,[n,s]=y(V(t)?t:"map"),l=w(e);l.current=e;const b=C(n,r,o,a),m=w(!1),L=w(!1),c=p(u=>{m.current=!0,k(u).outline||l.current.letGo()},[]);v(()=>{const u=d=>{const i=d.detail?.layout;V(i)&&(c(i),s(i))};return document.addEventListener(h,u),()=>document.removeEventListener(h,u)},[c]);const{map:E}=k(b);f(()=>()=>{L.current=!m.current},[E]),f(()=>{m.current=!1});const x=p(u=>{const{stacked:d,keep:i,show:O}=l.current;if(d){u!=="both"&&(c(u),i({narrow:u}));return}O(u).catch(()=>{c(u),s(u)})},[c]),g=p(()=>l.current.stacked||L.current,[]);return{chosen:n,layout:b,switchTo:x,returns:g}},Y=(e,t,o,a,r="columns")=>{const n=w({current:o,returns:a,shape:r});return n.current={current:o,returns:a,shape:r},v(()=>t(s=>B({frameworkid:e,view:s,current:n.current.current(),shape:n.current.shape})),[e,t]),p(()=>{const s=n.current.returns()?M(e,n.current.shape):null;return s&&{view:s.view,stood:T(),follow:s.current!==n.current.current()}},[e])},_=(e,t)=>{const o=M(e,t);return o&&{view:o.view,stood:null,follow:!0}};export{C as drawnLayout,_ as shapeLeft,W as useKeptView,Y as useMapLeft,A as useSiteBar,z as useStackedRoom,U as useView};
