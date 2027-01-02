import{useMemo as V,useRef as L}from"react";import{notifyError as y}from"../hubv2/amd";import{isMac as P,spokenShortcut as H}from"../hubv2/commands";import{isRefusal as O}from"../hubv2/moves";import{track as R}from"../hubv2/pending";import{fill as l}from"../hubv2/strings";import{getTemplate as D,setVisibility as E}from"./repository";import{placeOf as M}from"./store";/**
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
 */const G="template_gone",S=(o,r,p,a)=>{if(!p)return l(o.hubplans_nowhidden,r);const i=a!==null&&a.counts.cohorts>0&&!a.template.past;return l(o.hubplans_nowvisible,r)+(i?` ${o.hubplans_cohortsget}`:"")},W=o=>{let r=0;const p=async({id:i,name:n},c)=>{const{plans:t,notice:u,labels:s}=o();try{const e=await D(i,M(t.now().list.asked.scope));if(e.found&&e.template.visible!==c)return!0;e.found&&u.tell({text:l(s.hubplans_notundone,n),failed:!0})}catch(e){y(e)}return!1},a=(i,n,c)=>{const{id:t,name:u}=i,s=++r,{plans:e,notice:k,labels:m,back:_}=o(),N=k.end();e.change({type:"flies",id:t,visible:n,serial:s});const h=()=>{_(t)},x=()=>a(i,!n,!0),T=async w=>{if(c&&!await p(i,n)){e.change({type:"landed",id:t,serial:s,visible:null}),await e.readTemplate(t,!0);return}if(!w())return;let g=!1;try{g=(await E(t,n)).success}catch(f){if(O(f)){e.change({type:"landed",id:t,serial:s,visible:null}),f.errorcode!==G&&y(f),await e.readTemplate(t,!0);return}o().notice.tell({text:l(m.hubplans_visibility_unknown,u),failed:!0,back:h}),await e.readTemplate(t,!0),e.change({type:"landed",id:t,serial:s,visible:null}),e.wrote();return}e.change({type:"landed",id:t,serial:s,visible:g?n:null}),e.wrote();const d=await e.readTemplate(t,!0);if(d.kind==="gone"||!o().notice.isLast(N)||!w())return;const b=d.kind==="read"?d.detail:null,v=b?.template.visible??n;o().notice.tell({text:S(m,b?.template.shortname??u,v,b),back:h,...c||v!==n?{}:{undo:x,more:l(m.hubv2_undo_key,H({key:"Z",mod:!0},P()))}})};R("planvisibility",e.laneOf(t).run(T,t)).catch(y)};return(i,n)=>a(i,n,!1)},F=o=>{const r=L(o);return r.current=o,V(()=>W(()=>r.current),[])};export{F as useVisibility,S as visibilityWords};
