import{Fragment as N,useEffect as g,useState as C}from"react";import k,{LOW_CAPSULE as L}from"./Capsule";import{hintWords as w,plainAll as W}from"./simwords";import P from"./SimList";import{useKeysLast as R}from"./uselastinput";import{Fragment as H,jsx as a,jsxs as t}from"react/jsx-runtime";/**
 * What says that a press marks a competency in a simulation, for whom the simulation holds, what the last mark led to, and the way
 * out.
 *
 * Its first line is never cut: a rule does not do the same to somebody who is rated already, so without it every answer would be
 * wrong for them, and it says that the marks are not saved. Under it stands what follows, the result first and each name cut by
 * itself; all of it is in the tooltip, and was heard. On a low map and in a low window, where a line is short, the first says both
 * in fewer words, and the second what came of it alone, whose that is last. Why a press marked nobody takes that place until the
 * next one, or until that is not so any more, and so does that the page has something new to show, until something is marked
 * again.
 *
 * Its buttons are the list of what follows (SimList.tsx), what takes every mark off, and the way out.
 *
 * The way out never says that anything is completed, which here would read as completing the competency.
 *
 * It says nothing to a screen reader by itself: the workspace's live region says each sentence, once.
 *
 * @module     local_dimensions/hubv2/SimCapsule
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const E="local-dimensions-hubv2-capsule--slim",M="local-dimensions-hubv2-capsule-says local-dimensions-hubv2-capsule-follows",A="local-dimensions-hubv2-capsule-says local-dimensions-hubv2-capsule-says--refused",D=(e,s)=>{const[l,n]=C(null);return g(()=>{n(o=>e?o??{last:s}:null)},[e,s]),e&&l!==null&&l.last===s},F=({all:e})=>e.map((s,l)=>t(N,{children:[l===0?null:" ",a("span",{className:"local-dimensions-hubv2-capsule-sentence",children:s.map(({text:n,name:o},i)=>o?a("bdi",{className:"local-dimensions-hubv2-capsule-name",children:n},i):a("span",{children:n},i))})]},l)),I=({labels:e,says:s,brief:l,of:n,low:o},i)=>(o?l&&[l]:s)??[o&&!i?[{text:e.hubv2_sim_press,name:!1}]:w(e,o?null:n,i)],x=e=>{const{labels:s,place:l,mode:n,whole:o,refused:i,waits:m,low:p,slim:r=!1,input:d,onClear:b,onDone:v,onRoom:h,list:f}=e,_=R(d),y=D(m,n.last),u=i??(y?s.hubv2_sim_waiting:null),c=I(e,_),S=n.marks.length===0;return t(k,{label:s.hubv2_sim,region:"sim-capsule",place:l,next:['[data-action="link-done"]'],onRoom:h,classes:["local-dimensions-hubv2-capsule--sim",...p?[L]:[],...r?[E]:[]].join(" "),children:[t("div",{className:"local-dimensions-hubv2-capsule-words",children:[a("p",{"data-region":"sim-about",dir:"auto",className:"local-dimensions-hubv2-capsule-about",children:p?a("span",{children:s.hubv2_sim_brief_about}):t(H,{children:[a("span",{children:s.hubv2_sim_whom})," \xB7 ",a("span",{children:s.hubv2_sim_notsaved})]})}),u===null?a("p",{"data-region":"sim-says",dir:"auto",className:M,title:o||W(c),children:a(F,{all:c})}):t("p",{"data-region":"sim-says",className:i===null?"local-dimensions-hubv2-capsule-says":A,title:u,children:[a("i",{className:"fa fa-circle-info","aria-hidden":"true"})," ",a("span",{children:u})]})]}),t("div",{className:"local-dimensions-hubv2-capsule-acts",children:[a(P,{labels:s,...f}),t("button",{type:"button","data-action":"sim-clear","aria-disabled":S||void 0,title:s.hubv2_sim_clear,className:"btn btn-outline-secondary local-dimensions-hubv2-capsule-find","aria-label":s.hubv2_sim_clear,onClick:b,children:[a("i",{className:"fa fa-rotate-left","aria-hidden":"true"}),a("span",{children:s.hubv2_sim_clear})]}),t("button",{type:"button","data-action":"link-done",className:"btn btn-outline-secondary",title:s.hubv2_sim_leave,"aria-label":s.hubv2_sim_leave,onClick:v,children:[a("span",{className:"local-dimensions-hubv2-capsule-leave",children:s.hubv2_sim_leave}),a("span",{className:"local-dimensions-hubv2-capsule-leaveshort",children:s.hubv2_sim_leaveshort})]})]})]})};var j=x;export{j as default};
