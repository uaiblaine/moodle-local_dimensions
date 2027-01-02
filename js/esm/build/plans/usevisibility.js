import{useMemo as H,useRef as L}from"react";import{notifyError as h}from"../hubv2/amd";import{isMac as P,spokenShortcut as O}from"../hubv2/commands";import{isRefusal as R}from"../hubv2/moves";import{track as D}from"../hubv2/pending";import{fill as l}from"../hubv2/strings";import{getTemplate as E,setVisibility as M}from"./repository";import{placeOf as G}from"./store";/**
 * Hiding a template and showing it, with the offer to undo that.
 *
 * The row and the title change at once, marked busy. Then the service writes, the template is read again, and the message says what
 * it is now, by that reading. The writes of one template go one after the other, and only the last thing the page wrote is told.
 * Before an undo writes, the template is read: what somebody else made of it meanwhile is theirs, and is left.
 *
 * A write that is refused puts the row back. One that nobody answered may be done or not, so the message says that it is not known,
 * and the row what is read next.
 *
 * Core's hourly task gives a plan to every member of a template's cohorts who has none, whatever the reason, once the template is
 * visible and was changed: a message about one that is shown says so where that can be.
 *
 * @module     local_dimensions/plans/usevisibility
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const S="template_gone",W=(o,i,m,a)=>{if(!m)return l(o.hubplans_nowhidden,i);const r=a!==null&&a.counts.cohorts>0&&!a.template.past;return l(o.hubplans_nowvisible,i)+(r?` ${o.hubplans_cohortsget}`:"")},Z=o=>{let i=0;const m=async({id:r,name:n},c)=>{const{plans:t,notice:u,labels:s}=o();try{const e=await E(r,G(t.now().list.asked.scope));if(e.found&&e.template.visible!==c)return!0;e.found&&u.tell({text:l(s.hubplans_notundone,n),failed:!0})}catch(e){h(e)}return!1},a=(r,n,c)=>{const{id:t,name:u}=r,s=++i,{plans:e,notice:v,labels:d,back:_,hold:N=p=>p}=o(),x=v.end();e.change({type:"flies",id:t,visible:n,serial:s});const w=()=>{_(t)},T=()=>a(r,!n,!0),V=async p=>{if(c&&!await m(r,n)){e.change({type:"landed",id:t,serial:s,visible:null}),await e.readTemplate(t,!0);return}if(!p())return;let g=!1;try{g=(await M(t,n)).success}catch(y){if(R(y)){e.change({type:"landed",id:t,serial:s,visible:null}),y.errorcode!==S&&h(y),await e.readTemplate(t,!0);return}o().notice.tell({text:l(d.hubplans_visibility_unknown,u),failed:!0,back:w}),await e.readTemplate(t,!0),e.change({type:"landed",id:t,serial:s,visible:null}),e.wrote();return}e.change({type:"landed",id:t,serial:s,visible:g?n:null}),e.wrote();const b=await e.readTemplate(t,!0);if(b.kind==="gone"||!o().notice.isLast(x)||!p())return;const f=b.kind==="read"?b.detail:null,k=f?.template.visible??n;o().notice.tell({text:W(d,f?.template.shortname??u,k,f),back:w,...c||k!==n?{}:{undo:T,more:l(d.hubv2_undo_key,O({key:"Z",mod:!0},P()))}})};N(D("planvisibility",e.laneOf(t).run(V,t))).catch(h)};return(r,n)=>a(r,n,!1)},I=o=>{const i=L(o);return i.current=o,H(()=>Z(()=>i.current),[])};export{I as useVisibility,W as visibilityWords};
