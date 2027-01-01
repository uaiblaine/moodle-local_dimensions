import{useCallback as c,useEffect as d,useLayoutEffect as b,useMemo as K,useRef as m,useState as y}from"react";import{FRAMEWORK_ID as R}from"./graph";import{keepMapLeft as B,keepView as N,keptView as T,mapLeft as M,mapStood as S}from"./panelstate";import{siteBarHeight as C}from"./scroller";import{LAYOUT_EVENT as k,isLayout as h,panesOf as V}from"./selection";/**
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
 */const F=(e,t,r,o=!1)=>{const n=r?t??(e==="both"?"outline":e):e;return o&&n==="map"?"outline":n},H=()=>{const[e,t]=y(T);d(()=>N(e),[e]);const r=c(o=>t(n=>({...n,...o})),[]);return{view:e,keep:r}},_=(e,t)=>{const[r,o]=y(t);return b(()=>{const n=e.current;if(!n)return;const s=()=>o(n.clientWidth);s();const u=new ResizeObserver(s);return u.observe(n),()=>u.disconnect()},[e]),r},z=(e,t,r)=>K(()=>e&&!t&&r>0?C():0,[e,t,r]),D=e=>{const{opened:t,stacked:r,holds:o,narrow:n}=e,[s,u]=y(h(t)?t:"map"),i=m(e);i.current=e;const w=F(s,n,r,o),f=m(!1),L=m(!1),p=c(a=>{f.current=!0,V(a).outline||i.current.letGo()},[]);d(()=>{const a=v=>{const l=v.detail?.layout;h(l)&&(p(l),u(l))};return document.addEventListener(k,a),()=>document.removeEventListener(k,a)},[p]);const{map:E}=V(w);b(()=>()=>{L.current=!f.current},[E]),b(()=>{f.current=!1});const x=c(a=>{const{stacked:v,keep:l,show:O}=i.current;if(v){a!=="both"&&(p(a),l({narrow:a}));return}O(a).catch(()=>{p(a),u(a)})},[p]),g=c(()=>i.current.stacked||L.current,[]);return{chosen:s,layout:w,switchTo:x,returns:g}},I=e=>{const{frameworkid:t,subscribe:r}=e,o=m(e);o.current=e;const n=c(s=>{const{rests:u,current:i,shape:w}=o.current;u()&&B({frameworkid:t,view:s,current:i(),shape:w})},[t]);return d(()=>r(n),[r,n]),d(()=>n(o.current.read())),c(()=>{const s=o.current.returns()?M(t,o.current.shape):null;return s&&{view:s.view,stood:S(),follow:s.current!==o.current.current()}},[t])},U=(e,t,r)=>{const o=M(e,t);return o&&{view:o.view,stood:null,follow:r!==o.current&&r!==R}};export{F as drawnLayout,U as shapeLeft,H as useKeptView,I as useMapLeft,z as useSiteBar,_ as useStackedRoom,D as useView};
