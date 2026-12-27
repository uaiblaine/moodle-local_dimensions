import{Fragment as I,useEffect as w,useId as _,useRef as s,useState as A}from"react";import{load as F,notifyError as $}from"./amd";import{BAR_TIP as D,SEARCH_STEP as O}from"./barfit";import{ContextButton as W,ContextList as q}from"./ContextPicker";import z from"./Popover";import B from"./Search";import{useBarFit as G}from"./usebarfit";import{jsx as o,jsxs as U}from"react/jsx-runtime";/**
 * The workspace's bar: where the hub is, which structure is shown, the search, the views and the tools, on one line.
 *
 * It measures itself and lets its words give way until it fits (usebarfit.ts). The last to go is the search's field, for which
 * a button stands that opens the same search in a popover. With no structure to show it has the context alone (EmptyHub.tsx).
 *
 * On a narrow workspace it is two lines, the structure on the first and the views, the search and the view options on the second
 * (BarMenu.tsx), which have the context and the tools. The parts keep their keys as the bar changes, so that what is typed in the
 * search is still there on a page made wide again.
 *
 * One of its layers is open at a time, told by whoever draws the bar: the tab is not drawn again over an open one.
 *
 * The page's own context line is covered while the bar is there. A bar that comes late, after that line was brought back for
 * want of one, covers it again.
 *
 * @module     local_dimensions/hubv2/Bar
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const J=360,K=160,C=(i,t)=>{i!==null&&i.contains(document.activeElement)&&t?.focus({preventScroll:!0})},Q=i=>{const{labels:t,context:y,rtl:g,stacked:R,weight:H="",buttons:u,layer:r,onLayer:n,onContext:k,search:l,structure:N,views:T,options:d,children:P}=i,m=s(null),E=s(null),a=s(null),f=s(null),L=s(null),[h,M]=A(!1),b=_(),p=`${b}-search`;G(m,{stacked:R,weight:H,onStep:e=>{const c=e>=O;c?C(E.current,a.current):(C(a.current,f.current),C(document.getElementById(p),f.current)),M(c)}});const v=r==="search"&&h&&l!==void 0;w(()=>{r==="search"&&!h&&n(null)},[r,h,n]),w(()=>{const e=m.current?.closest('[data-region="structure"]');e?.dataset.stalled&&(delete e.dataset.stalled,F("local_dimensions/central/context").then(c=>c.follow()).catch($))},[]);const S={views:T,field:l?o("div",{ref:E,className:"local-dimensions-hubv2-bar-search",children:o(B,{labels:t,frameworkid:l.frameworkid,onChoose:l.onChoose,fieldRef:f})}):null,find:l?o("button",{ref:a,type:"button",className:`${D} local-dimensions-hubv2-barbtn local-dimensions-hubv2-bar-find`,"data-dim-tip":t.hubv2_search,"aria-label":t.hubv2_search,"aria-haspopup":"dialog","aria-expanded":v,"aria-controls":v?p:void 0,onClick:()=>n(r==="search"?null:"search"),children:o("i",{className:"fa fa-magnifying-glass","aria-hidden":"true"})}):null},x=u.context.current??u.view.current;return U("div",{ref:m,"data-region":"hub-bar",className:R?"local-dimensions-hubv2-bar local-dimensions-hubv2-bar-stacked":"local-dimensions-hubv2-bar",children:[d?null:o(W,{labels:t,context:y,open:r==="context",listid:`${b}-context`,buttonRef:u.context,onPress:()=>n(r==="context"?null:"context")}),N,(d?["field","views","find"]:["field","find","views"]).map(e=>o(I,{children:S[e]},e)),d??P,v&&a.current?o(z,{label:t.hubv2_search,region:"bar-search",id:p,anchor:a.current,width:J,listroom:K,initialFocus:L,rtl:g,onClose:()=>n(null),head:null,children:o(B,{labels:t,frameworkid:l.frameworkid,fieldRef:L,onChoose:e=>{n(null),l.onChoose(e)}})}):null,r==="context"&&x?o(q,{labels:t,context:y,id:`${b}-context`,anchor:x,rtl:g,onClose:()=>n(null),onChoose:e=>{x.focus(),n(null),k(e)}}):null]})};var oe=Q;export{oe as default};
