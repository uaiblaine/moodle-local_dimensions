import{useEffect as N,useMemo as y,useRef as i,useState as O}from"react";/**
 * The one message of the Learning plans tab, as MoveToast.tsx draws it: what was done, with "Undo" or with a way to it, or what
 * went wrong.
 *
 * There is one offer to undo, of the last thing done. It ends with another message, with any later write of the page (end()), and
 * as the message goes: after its time, or closed. What went wrong is the exception: until it is closed it stands over what is told
 * after it, or until who told it knows more (forget()). Nothing else is stored, and no message opens anything.
 *
 * What is long on its way is told too (wait()), for as long as it is.
 *
 * @module     local_dimensions/plans/usenotice
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const h=e=>{if(!e?.failed)return e?.standing??[];const{serial:l,text:d,said:t}=e;return[...e.standing.filter(u=>u.said!==t),{serial:l,text:d,said:t,flight:null}]},a=({standing:e})=>{const l=e[e.length-1];return l?{...l,failed:!0,undo:!1,standing:e.slice(0,-1)}:null},L=e=>{const[l,d]=O(null),t=i(null),u=i(null),f=i(0),w=i(0),g=i(e);N(()=>{g.current=e});const b=y(()=>{const o=n=>{t.current=n,d(n)},m=n=>{const r=t.current;u.current=null,o(a(r)),r.notice?.back(),n()},v=()=>t.current?.notice?.undo??null;return{tell:({text:n,more:r,failed:s=!1,undo:T,way:c,back:k=()=>{}})=>{const p=r?`${n} ${r}`:n;return u.current=c?.go??null,o({text:n,said:p,failed:s,whole:!0,serial:++f.current,flight:null,undo:T!==void 0||c!==void 0,notice:{undo:T??null,back:k,...c?{way:c.word}:{}},standing:h(t.current)}),g.current(p),f.current},forget:n=>{const{current:r}=t;r?.serial===n?o(a(r)):r?.standing.some(s=>s.serial===n)&&o({...r,standing:r.standing.filter(s=>s.serial!==n)})},wait:n=>{u.current=null,o({text:n,said:n,failed:!1,going:!0,whole:!0,serial:++f.current,flight:null,undo:!1,standing:h(t.current)}),g.current(n)},waited:()=>{t.current?.going&&o(a(t.current))},end:()=>(t.current?.notice&&v()&&o({...t.current,undo:!1,notice:{...t.current.notice,undo:null}}),++w.current),isLast:n=>n===w.current,press:()=>{const n=v()??u.current;n&&m(n)},close:()=>{const n=t.current?.notice?.back;u.current=null,o(null),n?.()},told:()=>{t.current&&(u.current=null,o(a(t.current)))},undo:()=>{const n=v();return n&&m(n),n!==null}}},[]);return y(()=>({toast:l,...b}),[l,b])};export{L as useNotice};
