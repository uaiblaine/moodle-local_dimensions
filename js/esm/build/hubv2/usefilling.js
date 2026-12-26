import{useCallback as n,useEffect as V,useLayoutEffect as G,useMemo as J,useRef as v,useState as C}from"react";import{FRESH_CHECK as O}from"./findings";import{NONE as S}from"./multiselect";import{PLAIN as H,afterPick as Q,afterSelection as U,opened as j,putAside as W,wentBack as X,withPicks as b,without as P}from"./panelstate";/**
 * What fills the panel, the checker, a lens's list or the picks, where the person left each, and where the focus goes as they come
 * and go (panelstate.ts decides the rest).
 *
 * The focus is asked for with the change and given once it is drawn: what takes it, a heading or the name a list was left by,
 * is not there before.
 *
 * Where the checker and the list of the picks were left lives here and not in them, since the panel draws them anew each time they
 * are gone back to.
 *
 * @module     local_dimensions/hubv2/usefilling
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const Y={picked:S,pickedRef:{current:S}},ie=(a,o=Y)=>{const{heading:l,summary:s,listbutton:F,lensbutton:y}=a,{pickedRef:w}=o,d=o.picked.ids.length>0,[R,p]=C(H),r=J(()=>b(R,d),[R,d]),[x,E]=C(null),[T,M]=C(O),f=v(T),c=v(null),L=v(!1);G(()=>{const e=c.current;c.current=null,e==="heading"?l.current?.focus():e==="pressed"?(l.current?.closest("section")?.querySelector('button[aria-current="true"]')??l.current)?.focus():e==="opener"&&((L.current?s.current:null)??F.current??y.current)?.focus()},[r,l,s,F,y]);const t=n(e=>{const i=w.current.ids.length>0;p(u=>e(b(u,i),i))},[w]);V(()=>{d||(E(null),p(e=>b(e,!1)))},[d]);const k=n((e,i={})=>{c.current=i.quiet?null:"heading",L.current=i.fromsummary===!0,t(u=>j(u,e))},[t]),N=n(()=>{c.current="opener",t(e=>({...P(e,"list")}))},[t]),q=n(e=>t(i=>({...i,trail:e})),[t]),m=n(e=>{c.current="pressed",t(i=>X(i,e))},[t]),A=n(e=>t((i,u)=>U(i,e,u)),[t]),g=n(()=>t(e=>P(e,"list")),[t]),I=n(()=>p(H),[]),K=n(()=>t(Q),[t]),_=n(e=>E(e),[]),B=n(e=>{if(e){t(W);return}c.current="heading",t(i=>({...j(i,"picks"),asked:!0}))},[t]),z=n(()=>{r.filling==="list"?g():r.ways.includes("list")?m("list"):k("list")},[r,g,m,k]),h=n(e=>{f.current=e(f.current),M(f.current)},[]),D=n(()=>{h(()=>O),t(e=>P(e,"checker"))},[t,h]);return{content:r,open:k,toggleList:z,closeList:N,leave:q,back:m,selected:A,dropList:g,clear:I,pickedOn:K,togglePicks:B,picktrail:x,leavePicks:_,check:T,checkRef:f,turnCheck:h,endCheck:D}},ne=({content:a,closeList:o,dropList:l},s)=>{V(()=>{s&&(a.filling==="list"&&document.activeElement?.closest('[data-region="lens"]')?o():l())},[s,a,o,l])};export{ne as useEmptied,ie as useFilling};
