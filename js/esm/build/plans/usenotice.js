import{useEffect as h,useMemo as b,useRef as u,useState as N}from"react";/**
 * The one message of the Learning plans tab, as MoveToast.tsx draws it: what was done, with "Undo" or with a way to it, or what
 * went wrong.
 *
 * There is one offer to undo, of the last thing done. It ends with another message, with any later write of the page (end()), and
 * as the message goes: after its time, or closed. What went wrong is the exception: until it is closed it stands over what is told
 * after it. Nothing else is stored, and no message opens anything.
 *
 * @module     local_dimensions/plans/usenotice
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const O=e=>{if(!e?.failed)return e?.standing??[];const{serial:o,text:c,said:t}=e;return[...e.standing.filter(r=>r.said!==t),{serial:o,text:c,said:t,flight:null}]},p=({standing:e})=>{const o=e[e.length-1];return o?{...o,failed:!0,undo:!1,standing:e.slice(0,-1)}:null},x=e=>{const[o,c]=N(null),t=u(null),r=u(null),m=u(0),d=u(0),f=u(e);h(()=>{f.current=e});const g=b(()=>{const l=n=>{t.current=n,c(n)},v=n=>{const s=t.current;r.current=null,l(p(s)),s.notice?.back(),n()},a=()=>t.current?.notice?.undo??null;return{tell:({text:n,more:s,failed:y=!1,undo:w,way:i,back:k=()=>{}})=>{const T=s?`${n} ${s}`:n;r.current=i?.go??null,l({text:n,said:T,failed:y,whole:!0,serial:++m.current,flight:null,undo:w!==void 0||i!==void 0,notice:{undo:w??null,back:k,...i?{way:i.word}:{}},standing:O(t.current)}),f.current(T)},end:()=>(t.current?.notice&&a()&&l({...t.current,undo:!1,notice:{...t.current.notice,undo:null}}),++d.current),isLast:n=>n===d.current,press:()=>{const n=a()??r.current;n&&v(n)},close:()=>{const n=t.current?.notice?.back;r.current=null,l(null),n?.()},told:()=>{t.current&&(r.current=null,l(p(t.current)))},undo:()=>{const n=a();return n&&v(n),n!==null}}},[]);return b(()=>({toast:o,...g}),[o,g])};export{x as useNotice};
