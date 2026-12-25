import{useCallback as l,useEffect as F,useLayoutEffect as T,useRef as d,useState as S}from"react";import{PLAIN as u,afterSelection as h,withoutList as R}from"./panelstate";/**
 * What fills the panel, the checker or a lens's list, and where the focus goes as they come and go (panelstate.ts decides the
 * rest).
 *
 * The focus is asked for with the change and given once it is drawn: what takes it, a heading or the name a list was left by,
 * is not there before.
 *
 * @module     local_dimensions/hubv2/usefilling
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const H=s=>{const{heading:t,summary:o,listbutton:i,lensbutton:m}=s,[a,n]=S(u),r=d(null),f=d(!1);T(()=>{const e=r.current;r.current=null,e==="heading"?t.current?.focus():e==="name"?(t.current?.closest("section")?.querySelector(`[data-name="${a.trail?.name}"]`)??t.current)?.focus():e==="opener"&&((f.current?o.current:null)??i.current??m.current)?.focus()},[a,t,o,i,m]);const p=l((e,c={})=>{r.current=c.quiet?null:"heading",f.current=c.fromsummary===!0,n({filling:e,trail:null})},[]),g=l(()=>{r.current="opener",n({...u})},[]),b=l(e=>n({filling:"list",trail:e}),[]),v=l(()=>{r.current="name",n(({trail:e})=>({filling:"list",trail:e}))},[]),y=l(e=>n(c=>h(c,e)),[]),L=l(()=>n(R),[]),E=l(()=>n(u),[]);return{content:a,open:p,closeList:g,leave:b,back:v,selected:y,dropList:L,clear:E}},M=({content:s,closeList:t,dropList:o},i)=>{F(()=>{i&&(s.filling==="list"&&document.activeElement?.closest('[data-region="lens"]')?t():o())},[i,s,t,o])};export{M as useEmptied,H as useFilling};
