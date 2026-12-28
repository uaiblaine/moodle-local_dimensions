import{useCallback as R,useEffect as m,useMemo as z,useRef as f,useState as F}from"react";import{notifyError as D}from"./amd";import{NONE as x,addTo as b,extend as J,pickLevel as Q,prune as G,release as I,toggle as U}from"./multiselect";import{bring as V,forget as W,keptOf as q,lastSet as A,remember as O}from"./pickreturn";/**
 * Several competencies picked in the workspace: every way of picking and of letting go, what is told of it, and where the focus
 * goes once nothing is picked any more.
 *
 * Picking never selects, never moves the panel's competency, and pans nothing. Every way of it asks may() first, the one rule
 * (multiselect.mayPick()), and hands the panel the news through changed().
 *
 * What stands in the dock and in the panel's list goes with the last pick, by its own press, and the browser then gives the focus
 * to the page's body. One rule, here: it goes to the Tab stop of the pane last acted in, and from nobody who has it.
 *
 * On a narrow workspace several can be picked by pressing them, where a finger has no box to press: a mode, turned on from the view
 * options, in which a press picks or lets go, and the dock is there with nothing picked too. The mode alone changes what a press
 * means, never the picks. Letting go of everything ends it, and a competency whose new parent is asked for; a workspace made wide
 * has no use for it and keeps the picks, and has it again once it is narrow with some of them held.
 *
 * A set that is cleared can be had back twice: at once, by the message's "Undo", and later by a command, as can the one that the
 * workspace leaves with (pickreturn.ts).
 *
 * @module     local_dimensions/hubv2/usebulk
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const $=(o,T,t,g={stacked:!1,linking:!1})=>{const[a,C]=F(x),u=f(x),v=f(!1),p=f(!0),H=f(0),[P,k]=F(!1),S=f(P);S.current=P;const d=P&&g.stacked&&!g.linking,l=R(e=>{u.current=e(u.current),C(u.current)},[]),c=R((e,r=0,i=!1)=>{const s=t.current;if(!s?.may())return!1;const n=u.current;return l(e),(u.current!==n||r>0)&&s.changed(n.ids.length,u.current.ids.length,r,i),!0},[t,l]);m(()=>l(e=>G(e,T)),[T,l]);const{stacked:N,linking:j}=g,E=a.ids.length===0;m(()=>{(j||!N&&E)&&k(!1)},[N,j,E]),m(()=>{const e=H.current;H.current=a.ids.length,e>0&&a.ids.length===0&&t.current?.focusPlace()==="nothing"&&t.current.focusStop()},[a,t]);const K=f(!1);m(()=>{const e=K.current;K.current=d,e&&!d&&t.current?.focusPlace()==="nothing"&&t.current.focusStop()},[d,t]),m(()=>(p.current=!0,()=>{p.current=!1,t.current&&O(o,q(t.current.tree(),u.current.ids))}),[o,t]);const y=R(async(e,r=!1)=>{if(v.current||e.placed.length===0||!t.current)return;v.current=!0;const i=t.current.returning,s=e.placed.map(({id:n})=>n);try{const{back:n,gone:B,left:L}=await V(e,i);p.current&&c(M=>b(M,n),B+L,r)&&W(o)}catch(n){p.current&&(O(o,e),c(B=>b(B,s.filter(i.has)),0,r),D(n))}finally{v.current=!1}},[c,o,t]);return z(()=>({picked:a,pickedRef:u,mode:d,some:d||a.ids.length>0,turnOn:()=>{t.current?.may()&&k(!0)},last:()=>A(o)?.placed.length??0,pick:e=>{c(r=>t.current?.tree().nodes[e]?U(r,e):r)},extendTo:(e,r)=>{c(i=>J(i,t.current?.order()??[],e,r))},level:e=>{c(r=>Q(r,t.current?.order()??[],e))},area:e=>{c(r=>b(r,e))},letGo:e=>{c(r=>I(r,[e]))},release:e=>l(r=>I(r,e)),clear:()=>{const[e,r,i]=[t.current,u.current,S.current];k(!1),!(!e||r.ids.length===0)&&(O(o,q(e.tree(),r.ids)),l(()=>x),e.cleared(()=>{const s=G(r,e.tree());c(n=>n.ids.length===0?s:b(n,s.ids))&&i&&k(!0)}))},takeBack:y,again:()=>y(A(o)??{placed:[],loaded:{}})}),[a,d,o,t,c,l,y])};export{$ as useBulk};
