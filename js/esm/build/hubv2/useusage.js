import{useCallback as s,useEffect as w,useMemo as K,useReducer as h,useRef as g}from"react";import{track as W}from"./pending";import{readUsage as E}from"./repository";import{FEW as S,failedKinds as x,offeredKinds as T,startUsage as M,usageReducer as C}from"./usage";/**
 * Asks where the selected competency is used, and holds the answers (usage.ts).
 *
 * The courses and the plan templates are asked for at once, in one request. The activities wait until the selection has
 * rested: the server opens each of their courses, and somebody running through the tree with the arrows looks at none of
 * them. A failure is said in the panel, in its place, and never as an error of the page.
 *
 * Nothing is asked for while the panel is hidden or the checker fills it, as nothing else shows it: what the selection
 * wants is noted, and asked for once, when it can be seen. The requests leave from an effect, so that a selection that
 * itself closes the checker is already known to have done so.
 *
 * @module     local_dimensions/hubv2/useusage
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const F=250,z=(R,p)=>{const[a,i]=h(C,R,M),d=g(a);d.current=a;const u=g(0),c=g(null),l=g(null),n=s(()=>{const e=l.current;return l.current=null,e?.end(),e?.wanted??null},[]),k=s(({ask:e,competencyid:t,kinds:r})=>{r.length!==0&&W("usage",E(r.map(o=>({competencyid:t,kind:o,limitnum:S}))).then(o=>(o.forEach((b,A)=>i({type:"answer",ask:e,kind:r[A],answer:b,origin:window.location.origin})),null))).catch(()=>null)},[]),m=s(e=>{if(k({...e,kinds:e.kinds.filter(r=>r!=="activities")}),!e.kinds.includes("activities"))return;const t={...e,kinds:["activities"]};W("usage",new Promise(r=>{const o=window.setTimeout(()=>{l.current=null,k(t),r()},F);l.current={wanted:t,end:()=>{window.clearTimeout(o),r()}}})).catch(()=>null)},[k]);w(()=>{if(!p){c.current=n()??c.current;return}const e=c.current;c.current=null,e&&m(e)},[p,a.ask,m,n]);const f=s(e=>{const t=++u.current;n(),c.current={ask:t,competencyid:e,kinds:T(d.current.access)},i({type:"select",ask:t,competencyid:e})},[n]),v=s(()=>{const{competencyid:e}=d.current,t=x(d.current);e!==null&&t.length>0&&(i({type:"retry",ask:u.current}),m({ask:u.current,competencyid:e,kinds:t}))},[m]),y=s((e,t)=>i({type:"access",kind:e,access:t}),[]),U=s(()=>{n(),c.current=null,i({type:"clear",ask:++u.current})},[n]);return w(()=>()=>{n()},[n]),K(()=>({state:a,read:f,retry:v,tell:y,clear:U}),[a,f,v,y,U])};export{F as REST_MS,z as useUsage};
