import{Fragment as D,useEffect as N,useId as W,useRef as c,useState as j}from"react";import{load as G,notifyError as q}from"./amd";import{BAR_TIP as z,SEARCH_STEP as J}from"./barfit";import{ContextButton as K,ContextList as Q}from"./ContextPicker";import U from"./Popover";import V from"./Search";import{TAB_REGION as X}from"./tabregion";import{useBarFit as Y}from"./usebarfit";import{jsx as n,jsxs as oe}from"react/jsx-runtime";/**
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
 */const Z=360,ee=160,y=(i,r)=>{i!==null&&i.contains(document.activeElement)&&r?.focus({preventScroll:!0})},te=i=>{const{labels:r,context:R,rtl:E,stacked:L,weight:T="",buttons:d,layer:l,onLayer:t,onContext:S,search:m,searchslot:I,noun:M,whole:u,structure:k,views:P,options:h,children:O}=i,f=c(null),g=c(null),s=c(null),b=c(null),B=c(null),[p,_]=j(!1),x=W(),v=`${x}-search`,o=I??(m&&{label:r.hubv2_search,draw:(e,a)=>n(V,{labels:r,frameworkid:m.frameworkid,fieldRef:e,onChoose:$=>{a(),m.onChoose($)}})});Y(f,{stacked:L,weight:T,onStep:e=>{const a=e>=J;a?y(g.current,s.current):(y(s.current,b.current),y(document.getElementById(v),b.current)),_(a)}});const C=l==="search"&&p&&o!==void 0;N(()=>{l==="search"&&!p&&t(null)},[l,p,t]),N(()=>{const e=f.current?.closest(X);e?.dataset.stalled&&(delete e.dataset.stalled,G("local_dimensions/central/context").then(a=>a.follow()).catch(q))},[]);const A={views:P,field:o?n("div",{ref:g,className:"local-dimensions-hubv2-bar-search",children:o.draw(b,()=>{})}):null,find:o?n("button",{ref:s,type:"button",className:`${z} local-dimensions-hubv2-barbtn local-dimensions-hubv2-bar-find`,"data-dim-tip":o.label,"aria-label":o.label,"aria-haspopup":"dialog","aria-expanded":C,"aria-controls":C?v:void 0,onClick:()=>t(l==="search"?null:"search"),children:n("i",{className:"fa fa-magnifying-glass","aria-hidden":"true"})}):null},w=d.context.current??d.view.current,H=()=>{w?.focus(),t(null)},F=u&&{...u,onChoose:()=>{H(),u.onChoose()}};return oe("div",{ref:f,"data-region":"hub-bar",className:L?"local-dimensions-hubv2-bar local-dimensions-hubv2-bar-stacked":"local-dimensions-hubv2-bar",children:[h?null:n(K,{labels:r,context:R,open:l==="context",listid:`${x}-context`,buttonRef:d.context,whole:u,onPress:()=>t(l==="context"?null:"context")}),k,(h?["field","views","find"]:["field","find","views"]).map(e=>n(D,{children:A[e]},e)),h??O,C&&s.current?n(U,{label:o.label,region:"bar-search",id:v,anchor:s.current,width:Z,listroom:ee,initialFocus:B,rtl:E,onClose:()=>t(null),head:null,children:o.draw(B,()=>t(null))}):null,l==="context"&&w?n(Q,{labels:r,context:R,id:`${x}-context`,anchor:w,rtl:E,noun:M,whole:F,onClose:()=>t(null),onChoose:e=>{H(),S(e)}}):null]})};var de=te;export{de as default};
