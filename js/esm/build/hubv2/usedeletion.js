import{useRef as y,useState as g}from"react";import{notifyError as d}from"./amd";import{isSameDeletion as G,refusalOf as W}from"./deletion";import{OPENING as N,isOut as R,mayLeave as T,nextDeletion as F}from"./deletionsteps";import{PATIENCE as H}from"./formphase";import{isGone as K,isRefusal as L,reasonOf as x}from"./moves";import{track as k}from"./pending";import{fill as w}from"./strings";import{useWhenGone as A}from"./whengone";/**
 * A deletion, of a competency or of a structure, from the press to its end (deletionsteps.ts).
 *
 * One window at a time. It is there from the press on, and stays until core has answered, so that a refusal stands where the
 * question was; it goes before what was deleted leaves the page, so that the focus is back on the row, and goes on
 * from there to its neighbour.
 *
 * A window can be left once its deletion has been out for long. What the person agreed to goes on, and what became of it is told
 * where they are (`tell`), the server's refusal and a deletion that was not made included. Its late answers change nothing of a
 * window opened since: each window has its number.
 *
 * What is being deleted counts as something written (`working`), whether its window is open or not.
 *
 * @module     local_dimensions/hubv2/usedeletion
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const V=s=>{const[h,j]=g(null),i=y(null),[I,D]=g(!1),c=y(0),P=y(0),_=A(h),v=e=>{const{subject:t}=e??i.current;i.current=e,j(e),t.mark?.(e!==null&&(e.deletion.step==="asks"||R(e.deletion.step)))},p=e=>i.current?.serial===e.serial,r=(e,t)=>{const n=i.current;return!n||!p(e)?!1:(v({...n,deletion:F(n.deletion,t)}),!0)},a=async e=>{if(p(e)){const t=_();v(null),await t}},f=async(e,t,n)=>{const{subject:o}=e;!n&&!p(e)||(K(t)?(await a(e),o.gone()):L(t)?m(e,null,x(t)):r(e,{type:"lost"})||o.tell(w(s.hubv2_delete_not_checked,o.name)))},m=(e,t,n)=>{const{kind:o,name:u,tell:l}=e.subject;if(!r(e,{type:"refused",involved:t,words:n})){const{lead:S,reasons:E}=W(s,o,t);l([`${w(s.hubv2_delete_blocked_title,u)}.`,...n?[n]:[S,...E]].join(" "))}},b=e=>{k("deletion",e.subject.check()).then(t=>{r(e,{type:"checked",involved:t})},t=>f(e,t,!1)).catch(d)},O=async(e,t)=>{const{subject:n}=e;let o;try{o=await n.check()}catch(l){await f(e,l,!0);return}if(!G(t,o)){o.candelete?r(e,{type:"checked",involved:o})||n.tell(w(s.hubv2_delete_not_changed,n.name)):m(e,o,"");return}n.wrote();let u=!1;try{u=await n.remove()}catch(l){if(L(l)){await f(e,l,!0);return}await a(e),await n.unknown();return}if(!u){m(e,await n.check().catch(()=>null),"");return}await a(e),await n.done(t)};return{layer:h,open:()=>i.current!==null,working:I,busy:()=>c.current>0,ask:e=>{if(i.current===null){const t={serial:++P.current,subject:e,deletion:N};v(t),b(t)}},again:()=>{const e=i.current;e?.deletion.step==="unread"&&(r(e,{type:"again"}),b(e))},agree:()=>{const e=i.current,t=e?.deletion.involved;if(!e||!t||e.deletion.step!=="asks")return;r(e,{type:"agreed"});const n=window.setTimeout(()=>r(e,{type:"waited"}),H);c.current++,D(!0),k("deletion",O(e,t)).catch(d).finally(()=>{window.clearTimeout(n),c.current--,D(c.current>0)})},dismiss:()=>{const e=i.current;e&&T(e.deletion.step)&&a(e).catch(d)},leaveFor:e=>{const t=i.current;t&&a(t).then(e).catch(d)}}};export{V as useDeletion};
