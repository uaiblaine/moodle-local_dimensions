import{useCallback as t,useEffect as T,useLayoutEffect as S,useRef as v,useState as h}from"react";import{PLAIN as d,afterSelection as R,withoutList as j}from"./panelstate";/**
 * What fills the panel, the checker or a lens's list, and where the focus goes as they come and go (panelstate.ts decides the
 * rest).
 *
 * The focus is asked for with the change and given once it is drawn: what takes it, a heading or the name a list was left by,
 * is not there before.
 *
 * @module     local_dimensions/hubv2/usefilling
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const M=a=>{const{heading:l,summary:i,listbutton:r,lensbutton:g}=a,[n,o]=h(d),s=v(null),p=v(!1);S(()=>{const e=s.current;s.current=null,e==="heading"?l.current?.focus():e==="name"?(l.current?.closest("section")?.querySelector(`[data-name="${n.trail?.name}"]`)??l.current)?.focus():e==="opener"&&((p.current?i.current:null)??r.current??g.current)?.focus()},[n,l,i,r,g]);const u=t((e,c={})=>{s.current=c.quiet?null:"heading",p.current=c.fromsummary===!0,o({filling:e,trail:null})},[]),b=t(()=>{s.current="opener",o({...d})},[]),y=t(e=>o({filling:"list",trail:e}),[]),f=t(()=>{s.current="name",o(({trail:e})=>({filling:"list",trail:e}))},[]),L=t(e=>o(c=>R(c,e)),[]),E=t(()=>o(j),[]),m=t(()=>o(d),[]),F=t(()=>{n.filling==="list"?m():n.filling===null&&n.trail?f():u("list")},[n,m,f,u]);return{content:n,open:u,toggleList:F,closeList:b,leave:y,back:f,selected:L,dropList:E,clear:m}},O=({content:a,closeList:l,dropList:i},r)=>{T(()=>{r&&(a.filling==="list"&&document.activeElement?.closest('[data-region="lens"]')?l():i())},[r,a,l,i])};export{O as useEmptied,M as useFilling};
