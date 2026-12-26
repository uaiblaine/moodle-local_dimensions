import{useCallback as g,useEffect as v,useMemo as E,useRef as p,useState as K}from"react";import{notifyError as F}from"./amd";import{NONE as y,addTo as f,extend as G,pickLevel as I,prune as x,release as T,toggle as q}from"./multiselect";import{bring as C,forget as L,keptOf as H,lastSet as O,remember as P}from"./pickreturn";/**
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
 */const D=(c,R,t)=>{const[d,N]=K(y),o=p(y),m=p(!1),s=p(!0),B=p(0),a=g(e=>{o.current=e(o.current),N(o.current)},[]),n=g((e,r=0,u=!1)=>{const l=t.current;if(!l?.may())return!1;const i=o.current;return a(e),(o.current!==i||r>0)&&l.changed(i.ids.length,o.current.ids.length,r,u),!0},[t,a]);v(()=>a(e=>x(e,R)),[R,a]),v(()=>{const e=B.current;B.current=d.ids.length,e>0&&d.ids.length===0&&t.current?.focusPlace()==="nothing"&&t.current.focusStop()},[d,t]),v(()=>(s.current=!0,()=>{s.current=!1,t.current&&P(c,H(t.current.tree(),o.current.ids))}),[c,t]);const b=g(async(e,r=!1)=>{if(m.current||e.placed.length===0||!t.current)return;m.current=!0;const u=t.current.returning,l=e.placed.map(({id:i})=>i);try{const{back:i,gone:k,left:S}=await C(e,u);s.current&&n(j=>f(j,i),k+S,r)&&L(c)}catch(i){s.current&&(P(c,e),n(k=>f(k,l.filter(u.has)),0,r),F(i))}finally{m.current=!1}},[n,c,t]);return E(()=>({picked:d,pickedRef:o,last:()=>O(c)?.placed.length??0,pick:e=>{n(r=>t.current?.tree().nodes[e]?q(r,e):r)},extendTo:(e,r)=>{n(u=>G(u,t.current?.order()??[],e,r))},level:e=>{n(r=>I(r,t.current?.order()??[],e))},area:e=>{n(r=>f(r,e))},letGo:e=>{n(r=>T(r,[e]))},release:e=>a(r=>T(r,e)),clear:()=>{const[e,r]=[t.current,o.current];!e||r.ids.length===0||(P(c,H(e.tree(),r.ids)),a(()=>y),e.cleared(()=>{const u=x(r,e.tree());n(l=>l.ids.length===0?u:f(l,u.ids))}))},takeBack:b,again:()=>b(O(c)??{placed:[],loaded:{}})}),[d,c,t,n,a,b])};export{D as useBulk};
