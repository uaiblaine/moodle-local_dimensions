import{useCallback as k,useEffect as v,useMemo as j,useRef as p,useState as E}from"react";import{notifyError as K}from"./amd";import{NONE as y,addTo as f,extend as F,pickLevel as G,prune as x,release as T,toggle as I}from"./multiselect";import{bring as q,forget as C,keptOf as H,lastSet as O,remember as P}from"./pickreturn";/**
 * Several competencies picked in the workspace: every way of picking and of letting go, what is told of it, and where the focus
 * goes once nothing is picked any more.
 *
 * Picking never selects, never moves the panel's competency, and pans nothing. Every way of it asks may() first, the one rule
 * (multiselect.mayPick()), and hands the panel the news through changed().
 *
 * What stands in the dock and in the panel's list goes with the last pick, by its own press, and the browser then gives the focus
 * to the page's body. One rule, here: it goes to the Tab stop of the pane last acted in, and from nobody who has it.
 *
 * A set that is cleared can be had back twice: at once, by the message's "Undo", and later by a command, as can the one that the
 * workspace leaves with (pickreturn.ts).
 *
 * @module     local_dimensions/hubv2/usebulk
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const D=(o,R,t)=>{const[d,N]=E(y),n=p(y),m=p(!1),s=p(!0),B=p(0),i=k(e=>{n.current=e(n.current),N(n.current)},[]),u=k((e,r=0,l=!1)=>{const a=t.current;if(!a?.may())return!1;const c=n.current;return i(e),(n.current!==c||r>0)&&a.changed(c.ids.length,n.current.ids.length,r,l),!0},[t,i]);v(()=>i(e=>x(e,R)),[R,i]),v(()=>{const e=B.current;B.current=d.ids.length,e>0&&d.ids.length===0&&t.current?.focusPlace()==="nothing"&&t.current.focusStop()},[d,t]),v(()=>(s.current=!0,()=>{s.current=!1,t.current&&P(o,H(t.current.tree(),n.current.ids))}),[o,t]);const b=k(async(e,r=!1)=>{if(m.current||e.placed.length===0||!t.current)return;m.current=!0;const l=t.current.returning,a=e.placed.map(({id:c})=>c);try{const{back:c,gone:g,left:S}=await q(e,l);s.current&&u(h=>f(h,c),g+S,r)&&C(o)}catch(c){s.current&&(P(o,e),u(g=>f(g,a.filter(l.has)),0,r),K(c))}finally{m.current=!1}},[u,o,t]);return j(()=>({picked:d,pickedRef:n,last:()=>O(o)?.placed.length??0,pick:e=>{u(r=>t.current?.tree().nodes[e]?I(r,e):r)},extendTo:(e,r)=>{u(l=>F(l,t.current?.order()??[],e,r))},level:e=>{u(r=>G(r,t.current?.order()??[],e))},area:e=>{u(r=>f(r,e))},letGo:e=>{u(r=>T(r,[e]))},release:e=>i(r=>T(r,e)),clear:()=>{const[e,r]=[t.current,n.current];!e||r.ids.length===0||(P(o,H(e.tree(),r.ids)),i(()=>y),e.cleared(()=>{const l=n.current.ids.length,a=x(r,e.tree());i(c=>c.ids.length===0?a:f(c,a.ids)),e.changed(l,n.current.ids.length,0,!1)}))},takeBack:b,again:()=>b(O(o)??{placed:[],loaded:{}})}),[d,o,t,u,i,b])};export{D as useBulk};
